import { createServerFn } from "@tanstack/react-start";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Match } from "@/components/come/MatchCard";
import { autoTeams, inrLabel } from "./prize-breakup";
import {
  CONTEST_SCAN_PROMPT,
  CONTEST_SCAN_SCHEMA,
  normalizeScannedContests,
  scanResponseText,
  type ScannedContest,
} from "./contest-scan";

/** Admin-only: read a contests-page screenshot and extract contest name / entry fee / prize rows. */
export const scanContestScreenshot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { image: string }) => {
    if (!/^data:image\/(png|jpe?g|webp);base64,/.test(d.image) || d.image.length > 8_000_000)
      throw new Error("Screenshot image invalid");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");
    try {
      const response = await generateResponse({
        model: "openai/gpt-6-astra",
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: CONTEST_SCAN_PROMPT },
              { type: "input_image", image_url: data.image, detail: "high" },
            ],
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "contest_list",
            schema: CONTEST_SCAN_SCHEMA,
            strict: true,
          },
        },
      });
      const text = scanResponseText(response);
      const contests = normalizeScannedContests(text ? JSON.parse(text) : null);
      if (!contests.length)
        return { contests: [], error: "Screenshot me koi contest nahi mila. Saaf screenshot dobara bhejein." };
      return { contests, error: "" };
    } catch (error) {
      if (error instanceof GatewayError) {
        const hint =
          error.code === "rate_limited"
            ? "Thoda ruk kar dobara try karein."
            : error.code === "payment_required"
              ? "Gateway credits khatam hain."
              : "AI se padhne me dikkat hui.";
        return { contests: [], error: hint };
      }
      return { contests: [], error: "AI se padhne me dikkat hui." };
    }
  });

/** Admin-only: save reviewed contest rows for a match (private preview by default). */
export const saveScannedContests = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: {
    matchKey: string;
    match: Match;
    privatePreview: boolean;
    contests: ScannedContest[];
  }) => {
    if (
      !d?.matchKey ||
      !d?.match?.a?.code ||
      !d?.match?.b?.code ||
      !Array.isArray(d.contests) ||
      !d.contests.length ||
      d.contests.length > 30 ||
      JSON.stringify(d).length > 50000
    )
      throw new Error("Invalid contest list");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");
    const provider =
      data.match.providerId || (/^[0-9a-f-]{30,}$/i.test(data.match.id) ? data.match.id : null);
    const rows = data.contests.map((c) => {
      const prize = inrLabel(c.prize);
      const totalSpots = c.spots > 0 ? c.spots : autoTeams(prize);
      return {
        match_key: data.matchKey,
        match: data.match as never,
        provider_id: provider,
        title: c.name,
        prize,
        entry_fee: c.entryFee,
        total_spots: totalSpots,
        entries: [] as never,
        payout_config: { entryFee: c.entryFee, totalTeams: totalSpots } as never,
        private_testing: data.privatePreview,
        private_owner_id: data.privatePreview ? context.userId : null,
        updated_at: new Date().toISOString(),
      };
    });
    const { data: saved, error } = await context.supabase
      .from("match_contests")
      .insert(rows)
      .select("id");
    if (error || !saved) throw new Error("Contest save nahi ho sake");
    return { saved: saved.length };
  });
