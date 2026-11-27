import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isValidPhone, phoneToEmail } from "./phone";
import { completeOtpDelivery } from './otp-delivery';

const phoneSchema = z.object({ phone: z.string().refine(isValidPhone, "Invalid mobile number") });

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const RESEND_SECONDS = 60;
const VALID_MINUTES = 5;
const MAX_ATTEMPTS = 5;

export const sendLoginOtp = createServerFn({ method: "POST" })
  .validator((d) => phoneSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: prev, error: readError } = await supabaseAdmin.from("login_otps").select("sent_at").eq("phone", data.phone).maybeSingle();
    if (readError) return { ok: false as const, error: "Verification service unavailable" };
    if (prev && Date.now() - new Date(prev.sent_at).getTime() < RESEND_SECONDS * 1000) {
      return { ok: false as const, error: "Please wait before requesting a new code" };
    }

    const random = crypto.getRandomValues(new Uint32Array(1))[0];
    if (random === undefined) return { ok: false as const, error: "Verification service unavailable" };
    const code = String(random % 1000000).padStart(6, "0");
    const key = process.env["APITXT_API_KEY"];
    if (!key) return { ok: false as const, error: "Verification service unavailable" };

    try {
    const res = await fetch("https://apitxt.com/api/sendOTP", {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ authkey: key, mobile: `91${data.phone}`, otp: code }),
    });
    const result = await completeOtpDelivery(res, async () => supabaseAdmin.from("login_otps").upsert({
      phone: data.phone,
      code_hash: await sha256(`${data.phone}:${code}`),
      expires_at: new Date(Date.now() + VALID_MINUTES * 60_000).toISOString(),
      sent_at: new Date().toISOString(),
      attempts: 0,
    }));
    if (!result.ok) console.error("APITxT OTP delivery failed", res.status, result.error);
    return result;
    } catch {
      console.error("OTP delivery request or storage unavailable");
      return { ok: false as const, error: "SMS service is temporarily unavailable. Please try again later." };
    }
  });

export const verifyLoginOtp = createServerFn({ method: "POST" })
  .validator((d) => phoneSchema.extend({ code: z.string().regex(/^\d{6}$/) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("login_otps").select("*").eq("phone", data.phone).maybeSingle();
    if (!row || new Date(row.expires_at).getTime() < Date.now() || row.attempts >= MAX_ATTEMPTS) {
      return { ok: false as const, error: "Code expired. Request a new one." };
    }
    if ((await sha256(`${data.phone}:${data.code}`)) !== row.code_hash) {
      await supabaseAdmin.from("login_otps").update({ attempts: row.attempts + 1 }).eq("phone", data.phone);
      return { ok: false as const, error: "Incorrect verification code" };
    }
    // New number: create the account on first successful OTP (open signup, like a normal fantasy app).
    const { data: profile } = await supabaseAdmin.from("profiles").select("id").eq("phone", data.phone).maybeSingle();
    if (!profile) {
      const { data: created, error: cErr } = await supabaseAdmin.auth.admin.createUser({
        email: phoneToEmail(data.phone),
        password: crypto.randomUUID() + crypto.randomUUID(),
        email_confirm: true,
      });
      if (cErr || !created.user) return { ok: false as const, error: "Login failed. Try again." };
      const { error: pErr } = await supabaseAdmin.from("profiles").insert({ id: created.user.id, phone: data.phone, balance: 0, withdrawable: 0, username: `User${data.phone.slice(-6)}` });
      if (pErr) return { ok: false as const, error: "Login failed. Try again." };
    }
    const [, { data: link, error }] = await Promise.all([
      supabaseAdmin.from("login_otps").delete().eq("phone", data.phone),
      supabaseAdmin.auth.admin.generateLink({ type: "magiclink", email: phoneToEmail(data.phone) }),
    ]);
    if (error || !link.properties?.hashed_token) return { ok: false as const, error: "Login failed. Try again." };
    return { ok: true as const, tokenHash: link.properties.hashed_token };
  });
