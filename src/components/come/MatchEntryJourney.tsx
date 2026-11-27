import { shownFilled, boardNames } from "@/lib/board-fill";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { X, PlusCircle, ChevronRight, Ticket, Filter, Trophy, ArrowUp } from "lucide-react";
import { toast } from "sonner";
import type { Match } from "./MatchCard";
import { Flag } from "./Flag";
import { TeamPitch } from "./TeamPitch";
import { UpcomingContest, contestConfig, longRupees } from "./UpcomingContest";
import { getMatchSquad } from "@/lib/cricket.functions";
import { preparePaidContest, savePaidTeam, joinPaidContest } from "@/lib/entries.functions";
import { supabase } from "@/integrations/supabase/client";
import { megaKey } from "@/lib/mega";
import { useProfile } from "@/hooks/use-profile";
import type { Contest, ContestEntry } from "@/lib/contest-model";
import { payoutDistribution } from "@/lib/winning-calculator";
import { screenshotSquad, type SelectionPlayer } from "@/lib/reference-squad";
import { SavedTeamCard } from "./SavedTeamCard";
import { TeamBuilder } from "./TeamBuilder";
import { PracticeContest } from "./PracticeContest";
import { templatePayout, type ContestTemplate } from "@/lib/contest-catalog";
import { matchSections, referenceMegaPreview } from "@/lib/reference-contests";

export function MatchEntryJourney({ match }: { match: Match }) {
  const [practice, setPractice] = useState(false);
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const prepare = useServerFn(preparePaidContest),
    save = useServerFn(savePaidTeam),
    join = useServerFn(joinPaidContest);
  const [view, setView] = useState("list"),
    [tab, setTab] = useState("Contests"),
    [detailTab, setDetailTab] = useState("Winnings"),
    [selected, setSelected] = useState<SelectionPlayer[]>([]),
    [captain, setCaptain] = useState(""),
    [vice, setVice] = useState(""),
    [preview, setPreview] = useState(false),
    [confirm, setConfirm] = useState(false),
    [teamId, setTeamId] = useState(""),
    [busy, setBusy] = useState(false),
    [breakupMax, setBreakupMax] = useState(false),
    [error, setError] = useState("");
  const [slug, setSlug] = useState("mega");
  const { data: megaContest, isPending: contestPending } = useQuery({
    queryKey: ["paid-contest", megaKey(match)],
    queryFn: () => prepare({ data: { match } }),
    retry: false,
    staleTime: 5 * 60_000,
  });
  const { data: slugContest } = useQuery({
    queryKey: ["paid-contest", megaKey(match), slug],
    queryFn: () => prepare({ data: { match, slug } }),
    enabled: slug !== "mega",
    retry: false,
    staleTime: 5 * 60_000,
  });
  const { data: slugRows = [] } = useQuery({
    queryKey: ["match-slug-contests", megaKey(match)],
    queryFn: async () => {
      const { data } = await supabase
        .from("match_contests")
        .select("*")
        .eq("match_key", megaKey(match))
        .eq("private_testing", false)
        .is("finalized_at", null)
        .not("contest_slug", "is", null);
      return (data ?? []) as unknown as (Contest & { contest_slug: string })[];
    },
    staleTime: 30_000,
  });
  const contest = slug === "mega" ? megaContest : slugContest;
  const megaPreview = referenceMegaPreview(match);
  const shownContest = (tpl: ContestTemplate): Contest =>
    slugRows.find((r) => r.contest_slug === tpl.slug) ??
    ({
      id: `tpl-${tpl.slug}`,
      contest_slug: tpl.slug,
      match_key: megaKey(match),
      provider_id: match.providerId ?? null,
      title: tpl.kind,
      entry_fee: tpl.entry,
      total_spots: tpl.spots,
      match,
      entries: [],
      prize: `₹${tpl.pool.toLocaleString("en-IN")}`,
      private_testing: false,
      payout_config: templatePayout(tpl),
    } as unknown as Contest);
  const joinedContests = [megaContest, ...slugRows].filter(
    (c): c is Contest => !!c && c.entries.some((e) => e.userId === profile?.id),
  );
  const { data: squad = [] } = useQuery({
    queryKey: ["match-squad", match.providerId || match.id],
    queryFn: () => getMatchSquad({ data: { id: match.providerId || match.id, teams: [match.a.name, match.b.name], shorts: [match.a.code, match.b.code], start: match.start ?? 0 } }),
  });
  const { data: teams = [] } = useQuery({
    queryKey: ["own-fantasy-teams", megaKey(match), profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const { data } = await supabase
        .from("fantasy_teams")
        .select("id,entry")
        .eq("match_key", megaKey(match))
        .eq("user_id", profile?.id ?? "");
      return (data ?? []).map((t) => ({ id: t.id, entry: t.entry as unknown as ContestEntry }));
    },
  });
  const mine = joinedContests.flatMap((c) => c.entries.filter((e) => e.userId === profile?.id));
  const draft: ContestEntry = {
    id: "draft",
    user: profile?.username || "User",
    code: profile?.userCode ?? "",
    team: `T${teams.length + 1}`,
    players: selected,
    captain,
    viceCaptain: vice,
  };
  const begin = () => {
    setError("");
    // Like the original app: with exactly one saved team, go straight to the payment confirmation.
    if (teams.length === 1 && teams[0]) {
      setTeamId(teams[0].id);
      setView("detail");
      window.scrollTo(0, 0);
      setConfirm(true);
      return;
    }
    setView(teams.length ? "select" : "players");
  };
  const saveTeam = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await save({ data: { match, entry: draft } });
      setTeamId(result.id);
      void qc.invalidateQueries({ queryKey: ["own-fantasy-teams"] });
      setView(contest ? "detail" : "list");
      window.scrollTo(0, 0);
      setConfirm(true);
    } catch (e) {
      const m = e instanceof Error ? e.message : "Could not save team";
      setError(m);
      toast.error(m);
    } finally {
      setBusy(false);
    }
  };
  const pay = async () => {
    if (!contest || !teamId) {
      toast.error("Contest is still loading, try again");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await join({ data: { contestId: contest.id, teamId } });
      setConfirm(false);
      setView("list");
      setTab("My Contests");
      toast.success("Contest joined");
      for (const k of ["profile", "paid-contest", "my-contest-matches", "contests", "match-slug-contests"])
        void qc.invalidateQueries({ queryKey: [k] });
    } catch (e) {
      const m = e instanceof Error ? e.message : "Could not join contest";
      setError(m);
      toast.error(m);
    } finally {
      setBusy(false);
    }
  };
  const reference = screenshotSquad(match);
  const pool = squad.length
    ? squad.map((p) => ({ ...reference.find((r) => r.name === p.name), ...p }))
    : reference;
  if (practice) return <PracticeContest onClose={() => setPractice(false)} />;
  if (preview)
    return (
      <TeamPitch
        entry={draft}
        scores={[]}
        upcoming
        matchSides={[match.a, match.b]}
        women={/-W/.test(match.a.code)}
        onClose={() => setPreview(false)}
      />
    );
  return (
    <>
      {view === "players" || view === "captains" ? (
        <TeamBuilder
          match={match}
          teamNo={teams.length + 1}
          pool={pool}
          view={view}
          selected={selected}
          setSelected={setSelected}
          captain={captain}
          vice={vice}
          setCaptain={setCaptain}
          setVice={setVice}
          busy={busy}
          onBack={() => {
            if (view === "captains") setView("players");
            else setView("list");
          }}
          onNext={() => {
            window.scrollTo(0, 0);
            setView("captains");
          }}
          onPreview={() => setPreview(true)}
          onSave={saveTeam}
        />
      ) : view === "select" ? (
        <section className="rf-select-teams">
          <div className="rf-select-heading">
            <h2>Select Team</h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Back to contests"
              onClick={() => setView("list")}
            >
              <X />
            </Button>
          </div>
          {teams.map((t) => (
            <div key={t.id} className="rf-select-team">
              <SavedTeamCard
                entry={t.entry}
                onOpen={() => {
                  setSelected(t.entry.players);
                  setCaptain(t.entry.captain);
                  setVice(t.entry.viceCaptain);
                  setPreview(true);
                }}
              />
              <Button
                variant="outline"
                className="rf-select-action"
                onClick={() => {
                  setTeamId(t.id);
                  setView("detail");
                  window.scrollTo(0, 0);
                  setConfirm(true);
                }}
              >
                SELECT {t.entry.team}
                <ChevronRight />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              setSelected([]);
              setCaptain("");
              setVice("");
              setView("players");
            }}
          >
            <PlusCircle />
            CREATE TEAM
          </Button>
        </section>
      ) : view === "detail" && contest ? (
        <>
          <UpcomingContest contest={contest} detail onOpen={() => {}} onJoin={begin} />
          <nav className="reference-tabs rf-dtabs">
            {["Winnings", "Leaderboard"].map((t) => (
              <Button
                key={t}
                variant="ghost"
                aria-selected={detailTab === t}
                onClick={() => setDetailTab(t)}
              >
                {t}
              </Button>
            ))}
          </nav>
          {detailTab === "Winnings" ? (
            <>
              <div className="rf-seg">
                {["Guaranteed Breakup", "Maximum Breakup"].map((b, i) => (
                  <button
                    type="button"
                    key={b}
                    aria-pressed={breakupMax === (i === 1)}
                    onClick={() => setBreakupMax(i === 1)}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <div className="rf-ranks">
                <div className="rf-ranks-head">
                  <span>Rank</span>
                  <span>Winnings</span>
                </div>
                {(() => {
                  let tiers: { from: number; to: number; amount: number }[] = [];
                  try {
                    tiers = payoutDistribution(contestConfig(contest, breakupMax)).tiers.slice(
                      0,
                      40,
                    );
                  } catch {
                    tiers = [];
                  }
                  const row = (t: (typeof tiers)[number]) => (
                    <>
                      <span>
                        # {t.from}
                        {t.to !== t.from ? ` - ${t.to}` : ""}
                      </span>
                      <b>{longRupees(t.amount)}</b>
                    </>
                  );
                  return (
                    <>
                      <div className="rf-ranks-top">
                        {tiers.slice(0, 3).map((t, i) => (
                          <div key={t.from} className="rf-rank-row">
                            {row(t)}
                            {i === 0 && (
                              <p className="rf-rank-note">
                                <em>1st prize</em> will increase when the total spots increase{" "}
                                <ArrowUp className="h-[14px] w-[14px]" strokeWidth={3} />
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                      {tiers.slice(3).map((t) => (
                        <div key={t.from} className="rf-rank-row is-plain">
                          {row(t)}
                        </div>
                      ))}
                    </>
                  );
                })()}
              </div>
            </>
          ) : (
            <section>
              <div className="flex justify-between bg-result-info px-4 py-3 text-[13px] text-ink-grey">
                <span>All Teams ({shownFilled(contest).toLocaleString("en-IN")})</span>
                <span>Rank</span>
              </div>
              {[
                ...contest.entries.map((e) => ({
                  k: e.id,
                  user: e.user,
                  code: e.code,
                  team: e.team,
                })),
                ...boardNames(contest).map((b, i) => ({ k: `board-${i}`, ...b })),
              ].map((e) => (
                <div
                  key={e.k}
                  className="flex items-center justify-between border-b border-paper-line px-4 py-4"
                >
                  <div>
                    <b className="text-[14px]">
                      {e.user}
                      {e.code ? ` (${e.code})` : ""}
                    </b>
                    <span className="ml-2 rounded bg-paper-seg px-1 text-[11px]">{e.team}</span>
                  </div>
                  <span className="text-ink-grey">—</span>
                </div>
              ))}
            </section>
          )}
        </>
      ) : (
        <>
          <section className="rf-whowin">
            <p>
              <span className="rf-ab" aria-hidden>
                AB
              </span>
              Match Winner(Incl. Super Over)
              <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
            </p>
            <div>
              {[match.a, match.b].map((t) => (
                <button type="button" key={t.code}>
                  <Flag code={t.flag} team={t.name} size={24} />
                  {t.code}
                </button>
              ))}
            </div>
          </section>
          <nav role="tablist" aria-label="Match sections" className="reference-tabs rf-tabs">
            {["Contests", "My Contests", "Teams", "Stats"].map((t) => (
              <Button
                variant="ghost"
                role="tab"
                aria-selected={tab === t}
                key={t}
                onClick={() => setTab(t)}
              >
                {t}
                {t === "My Contests" && mine.length
                  ? ` (${mine.length})`
                  : t === "Teams" && teams.length
                    ? ` (${teams.length})`
                    : ""}
              </Button>
            ))}
          </nav>
          {tab === "Contests" ? (
            <>
              <div className="rf-chips">
                <div className="rf-chip-scroll">
                  <button type="button" className="rf-chip is-code">
                    <Ticket className="h-[15px] w-[15px]" strokeWidth={1.8} />
                    Code
                  </button>
                  {["Entry", "Spots", "Prize Pool", "% Winners"].map((t) => (
                    <button type="button" key={t} className="rf-chip">
                      {t}
                    </button>
                  ))}
                </div>
                <span className="rf-filter" aria-label="Filter">
                  <Filter strokeWidth={1.7} />
                </span>
              </div>
              <section className="rf-section">
                <h2 className="rf-h2">Mega Contest</h2>
                {megaContest ? (
                  <UpcomingContest
                    contest={megaContest}
                    onOpen={() => { setSlug("mega"); setView("detail"); }}
                    onJoin={() => { setSlug("mega"); begin(); }}
                  />
                ) : megaPreview ? (
                  <UpcomingContest contest={megaPreview} onOpen={() => toast('Paid contest is currently unavailable; try again shortly')} onJoin={() => toast('Paid contest is currently unavailable; try again shortly')} />
                ) : contestPending ? (
                  <div
                    aria-hidden
                    className="h-[150px] animate-pulse rounded-xl border border-paper-line bg-paper-seg"
                  />
                ) : (
                  <p className="py-5 text-ink-grey">Contest unavailable or entries closed.</p>
                )}
              </section>
              {matchSections(match).map((sec) => (
                <section key={sec.title} className="rf-section">
                  <h2 className="rf-h2">{sec.title}</h2>
                  <div className="space-y-3">
                    {sec.contests.map((tpl) => (
                      <UpcomingContest
                        key={tpl.slug}
                        contest={shownContest(tpl)}
                        onOpen={() => { setSlug(tpl.slug); setView("detail"); window.scrollTo(0, 0); }}
                        onJoin={() => { setSlug(tpl.slug); begin(); }}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </>
          ) : tab === "My Contests" ? (
            <section className="p-4">
              {joinedContests.length ? (
                <div className="space-y-4">
                  {joinedContests.map((c) => {
                    const s2 = (c as Contest & { contest_slug?: string | null }).contest_slug ?? "mega";
                    const n = c.entries.filter((e) => e.userId === profile?.id).length;
                    return (
                      <div key={c.id}>
                        <UpcomingContest
                          contest={c}
                          onOpen={() => { setSlug(s2); setView("detail"); }}
                          onJoin={() => { setSlug(s2); begin(); }}
                        />
                        <p className="border border-paper-line p-3 text-[12px]">
                          Joined with {n} team{n > 1 ? "s" : ""}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-10 text-center text-ink-grey">You haven't joined this contest.</p>
              )}
            </section>
          ) : tab === "Teams" ? (
            <section className="space-y-4 p-4">
              {teams.map((t) => (
                <SavedTeamCard
                  key={t.id}
                  entry={t.entry}
                  onCopy={() => {
                    setSelected(t.entry.players);
                    setCaptain(t.entry.captain);
                    setVice(t.entry.viceCaptain);
                    setView("players");
                  }}
                  onOpen={() => {
                    setSelected(t.entry.players);
                    setCaptain(t.entry.captain);
                    setVice(t.entry.viceCaptain);
                    setPreview(true);
                  }}
                />
              ))}
            </section>
          ) : (
            <p className="p-8 text-center text-ink-grey">No data available.</p>
          )}
          <div className="rf-create">
            <button type="button" onClick={() => toast("Private contests are coming soon")}>
              <Trophy strokeWidth={1.7} />
              CREATE NEW
            </button>
            <i />
            <button
              type="button"
              onClick={() => {
                setSelected([]);
                setCaptain("");
                setVice("");
                setView("players");
              }}
            >
              <PlusCircle strokeWidth={1.7} />
              CREATE TEAM
            </button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="p-4 text-brand-red">
          {error}
        </p>
      )}
      {confirm && (
        <div className="entry-overlay">
          <section role="dialog" aria-label="Confirmation" className="entry-confirm">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close confirmation"
              onClick={() => setConfirm(false)}
              className="absolute left-3 top-3"
            >
              <X />
            </Button>
            <h2 className="text-center text-[14px] font-bold">Confirmation</h2>
            <p className="text-center text-[12px] text-ink-grey">
              Your balance: ₹{profile?.balance.toLocaleString("en-IN") ?? "—"}
            </p>
            <div className="mt-5 flex justify-between text-[14px]">
              <span>Entry</span>
              <b>₹{Number(contest?.entry_fee ?? 49).toLocaleString("en-IN")}</b>
            </div>
            {/* Copied from the original: 25 Fantasy Coins = ₹1 off. Coins can't be spent here yet, so it stays unticked and disabled. */}
            <div className="-mx-4 my-4 flex items-center gap-3 bg-paper-box px-4 py-3 opacity-60">
              <input type="checkbox" disabled aria-label="Use 25 Fantasy Coins" className="h-5 w-5 rounded border-ink-grey" />
              <div className="flex-1">
                <p className="flex items-center gap-1.5 text-[15px] font-medium text-ink-grey"><span className="grid h-4 w-4 place-items-center rounded-full bg-brand-yellow text-[10px] font-black text-brand-red">C</span>25 Fantasy Coins</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-grey">Current balance: <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-brand-yellow text-[8px] font-black text-brand-red">C</span>0</p>
              </div>
              <span className="text-[15px] text-ink-grey">₹1</span>
            </div>
            <div className="mb-5 flex justify-between font-bold">
              <span>To Pay</span>
              <span>₹{Number(contest?.entry_fee ?? 49).toLocaleString("en-IN")}</span>
            </div>
            {error && (
              <p role="alert" className="mb-3 text-[13px] text-brand-red">
                {error}
              </p>
            )}
            <Button
              disabled={busy}
              onClick={pay}
              className="h-[42px] w-full bg-result-green text-[15px] font-black text-night-text"
            >
              {busy ? "JOINING…" : "JOIN CONTEST"}
            </Button>
          </section>
        </div>
      )}
    </>
  );
}
