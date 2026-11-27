import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trophy } from "lucide-react";
import { CricketIcon, FootballIcon, KabaddiIcon } from "@/components/come/sport-icons";
import { TopHeader } from "@/components/come/TopHeader";
import { SubHeader, Accordion } from "@/components/come/SubHeader";

export const Route = createFileRoute("/_authenticated/points")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>) => ({ tab: s["tab"] === "cricket" ? "cricket" : "how" }) as { tab: "how" | "cricket" },
  head: () => ({
    meta: [
      { title: "Point System – Come Sports" },
      { name: "description", content: "How to play fantasy cricket and how fantasy points are scored on Come Sports." },
      { property: "og:title", content: "Point System – Come Sports" },
      { property: "og:description", content: "How to play and fantasy cricket points." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Points,
});

type Row = [string, string];
const OTHER: Record<"football" | "kabaddi", { title: string; rows: Row[] }[]> = {
  football: [
    { title: "ATTACK", rows: [["Goal (Forward)", "+40"], ["Goal (Midfielder)", "+50"], ["Goal (Defender / Goalkeeper)", "+60"], ["Assist", "+20"], ["Shot on Target", "+6"], ["Chance Created", "+3"], ["Every 5 Passes Completed", "+1"]] },
    { title: "DEFENCE", rows: [["Tackle Won", "+4"], ["Interception Won", "+4"], ["Save (Goalkeeper)", "+6"], ["Penalty Saved", "+50"], ["Clean Sheet (GK / Defender)", "+20"], ["Every 2 Goals Conceded (GK / Defender)", "-2"]] },
    { title: "CARDS & OTHER", rows: [["Yellow Card", "-4"], ["Red Card", "-10"], ["Own Goal", "-8"], ["Penalty Missed", "-20"], ["In Announced Lineups", "+4"], ["Substitute Appearance", "+2"], ["Captain", "2x"], ["Vice-Captain", "1.5x"]] },
  ],
  kabaddi: [
    { title: "RAID", rows: [["Raid Touch Point", "+1"], ["Raid Bonus", "+1"], ["Unsuccessful Raid", "-1"]] },
    { title: "DEFENCE", rows: [["Successful Tackle", "+1"], ["Super Tackle", "+2"]] },
    { title: "TEAM & OTHER", rows: [["Pushing All Out", "+2"], ["Getting All Out", "-2"], ["Green Card", "-1"], ["Yellow Card", "-2"], ["Red Card", "-3"], ["In Starting 7", "+2"], ["Substitute Appearance", "+1"], ["Captain", "2x"], ["Vice-Captain", "1.5x"]] },
  ],
};
const FORMATS = ["T20", "ODI", "Test", "T10"] as const;
const DATA: Record<(typeof FORMATS)[number], { important: Row[]; batting: Row[]; bowling: Row[]; fielding: Row[]; extra: Row[] }> = {
  T20: {
    important: [["Run", "+1"], ["Dot Ball", "+1"], ["Wicket (Excluding Run Out)", "+30"]],
    batting: [["Boundary Bonus", "+4"], ["Six Bonus", "+6"], ["25 Run Bonus", "+4"], ["50 Run Bonus", "+8"], ["75 Run Bonus", "+12"], ["100 Run Bonus", "+16"], ["Dismissal for a Duck", "-2"]],
    bowling: [["LBW / Bowled Bonus", "+8"], ["3 Wicket Bonus", "+4"], ["4 Wicket Bonus", "+8"], ["5 Wicket Bonus", "+12"], ["Maiden Over", "+12"]],
    fielding: [["Catch", "+8"], ["3 Catch Bonus", "+4"], ["Stumping", "+12"], ["Run Out (Direct Hit)", "+12"], ["Run Out (Not a Direct Hit)", "+6"]],
    extra: [["Captain", "2x"], ["Vice-Captain", "1.5x"], ["In Announced Lineups", "+4"]],
  },
  ODI: {
    important: [["Run", "+1"], ["Dot Ball", "+1"], ["Wicket (Excluding Run Out)", "+30"]],
    batting: [["Boundary Bonus", "+4"], ["Six Bonus", "+6"], ["50 Run Bonus", "+4"], ["100 Run Bonus", "+8"], ["150 Run Bonus", "+12"], ["Dismissal for a Duck", "-3"]],
    bowling: [["LBW / Bowled Bonus", "+8"], ["4 Wicket Bonus", "+4"], ["5 Wicket Bonus", "+8"], ["6 Wicket Bonus", "+12"], ["Maiden Over", "+4"]],
    fielding: [["Catch", "+8"], ["3 Catch Bonus", "+4"], ["Stumping", "+12"], ["Run Out (Direct Hit)", "+12"], ["Run Out (Not a Direct Hit)", "+6"]],
    extra: [["Captain", "2x"], ["Vice-Captain", "1.5x"], ["In Announced Lineups", "+4"]],
  },
  Test: {
    important: [["Run", "+1"], ["Wicket (Excluding Run Out)", "+16"]],
    batting: [["Boundary Bonus", "+4"], ["Six Bonus", "+6"], ["50 Run Bonus", "+4"], ["100 Run Bonus", "+8"], ["150 Run Bonus", "+12"], ["200 Run Bonus", "+16"], ["Dismissal for a Duck", "-4"]],
    bowling: [["LBW / Bowled Bonus", "+8"], ["4 Wicket Bonus", "+4"], ["5 Wicket Bonus", "+8"], ["6 Wicket Bonus", "+12"]],
    fielding: [["Catch", "+8"], ["Stumping", "+12"], ["Run Out (Direct Hit)", "+12"], ["Run Out (Not a Direct Hit)", "+6"]],
    extra: [["Captain", "2x"], ["Vice-Captain", "1.5x"], ["In Announced Lineups", "+4"]],
  },
  T10: {
    important: [["Run", "+1"], ["Dot Ball", "+1"], ["Wicket (Excluding Run Out)", "+30"]],
    batting: [["Boundary Bonus", "+4"], ["Six Bonus", "+6"], ["25 Run Bonus", "+8"], ["50 Run Bonus", "+16"], ["Dismissal for a Duck", "-2"]],
    bowling: [["LBW / Bowled Bonus", "+8"], ["2 Wicket Bonus", "+8"], ["3 Wicket Bonus", "+16"], ["Maiden Over", "+16"]],
    fielding: [["Catch", "+8"], ["Stumping", "+12"], ["Run Out (Direct Hit)", "+12"], ["Run Out (Not a Direct Hit)", "+6"]],
    extra: [["Captain", "2x"], ["Vice-Captain", "1.5x"], ["In Announced Lineups", "+4"]],
  },
};

function Pts({ rows }: { rows: Row[] }) {
  return (
    <div>
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between border-t border-paper-line py-3 first:border-t-0">
          <span className="text-ink">{k}</span>
          <span className={`font-bold ${v.startsWith("-") ? "text-brand-red" : "text-brand-green"}`}>{v.endsWith("x") ? v : `${v} pts`}</span>
        </div>
      ))}
    </div>
  );
}

function Points() {
  const { tab: initTab } = Route.useSearch();
  const [tab, setTab] = useState<"how" | "cricket" | "football" | "kabaddi">(initTab);
  const [fmt, setFmt] = useState<(typeof FORMATS)[number]>("T20");
  const d = DATA[fmt];
  const tabs = [
    { id: "how", l: "How To Play", I: Trophy },
    { id: "cricket", l: "Cricket", I: CricketIcon },
    { id: "kabaddi", l: "Kabaddi", I: KabaddiIcon },
    { id: "football", l: "Football", I: FootballIcon },
  ] as const;

  return (
    <div className="min-h-screen bg-paper pb-10 font-roboto">
      <TopHeader />
      <SubHeader title="POINT SYSTEM" />
      {/* Original Point System tabs show the filled sport glyph on every tab, selected or not. */}
      <div className="home-sport-tabs home-sport-tabs-scroll" role="tablist">
        {tabs.map(({ id, l, I }) => {
          const a = tab === id;
          return (
            <button key={id} type="button" role="tab" aria-selected={a} onClick={() => setTab(id)} className="home-sport-tab" data-active={a || undefined}>
              <span className="home-sport-tab-label">
                {id === "how" ? <I className="home-sport-tab-icon" /> : <I className="home-sport-tab-icon" active />}
                {l}
              </span>
            </button>
          );
        })}
      </div>

      {tab === "how" ? (
        <div className="space-y-5 px-4 pt-5 text-[15px] leading-relaxed text-ink-body">
          <h3 className="text-[18px] font-bold text-ink">1. Process preview</h3>
          <div className="rounded-xl border border-paper-line p-4">
            <div className="grid grid-cols-4 text-center text-[13px] font-semibold text-ink">
              {["Select Match", "Create Your Team", "Join Contests", "Follow Match"].map((s, i) => (
                <div key={s} className="flex flex-col items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-brand-green bg-brand-green/5 font-bold">{i + 1}</span>{s}
                </div>
              ))}
            </div>
          </div>
          <h3 className="border-t border-paper-line pt-5 text-[18px] font-bold text-ink">2. Select A Match</h3>
          <ul className="list-disc pl-5"><li>The app brings games across many different sports. Cricket contests may be categorized as domestic, international, men's, women's, T20, ODI, Test or franchise on the main headline.</li></ul>
          <h3 className="border-t border-paper-line pt-5 text-[18px] font-bold text-ink">3. Create Your Team</h3>
          <ul className="list-disc space-y-3 pl-5">
            <li>Use your knowledge of sports to pick a team within a budget of 100 credits who you think will score the most points for the selected match.</li>
            <li>You can create up to 40 teams and join contests with up to 20 teams. Make every team count!</li>
          </ul>
          <h3 className="border-t border-paper-line pt-5 text-[18px] font-bold text-ink">What are credits?</h3>
          <ul className="list-disc pl-5"><li>Every player has a credit value based on their form and skill. Your 11 players must fit within 100 credits, so you need to balance star players with smart picks.</li></ul>
          <h3 className="border-t border-paper-line pt-5 text-[18px] font-bold text-ink">Captain and Vice-Captain</h3>
          <ul className="list-disc pl-5"><li>Your Captain earns 2x points and your Vice-Captain earns 1.5x points. Choose them wisely, they can decide your rank.</li></ul>
          <h3 className="border-t border-paper-line pt-5 text-[18px] font-bold text-ink">4. Join Contests</h3>
          <ul className="list-disc pl-5"><li>Choose a contest by entry fee, spots and prize pool. Your team is locked when the match starts.</li></ul>
          <h3 className="border-t border-paper-line pt-5 text-[18px] font-bold text-ink">5. Follow Match</h3>
          <ul className="list-disc pl-5"><li>Track live points as the real match goes on. When the match ends, prizes are distributed by final rank.</li></ul>
        </div>
      ) : tab === "football" || tab === "kabaddi" ? (
        <div className="px-4 pt-4 pb-6">
          {OTHER[tab].map((g) => (
            <div key={g.title} className="mt-4">
              <span className="inline-block rounded-t-lg bg-brand-green px-3 py-1 text-[13px] font-semibold text-night-text">{g.title}</span>
              <div className="rounded-b-xl rounded-tr-xl border border-paper-line px-3 text-[15px]"><Pts rows={g.rows} /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-4 pt-4">
          <div className="flex gap-2.5">
            {FORMATS.map((f) => (
              <button key={f} onClick={() => setFmt(f)} className={`h-9 rounded-full border px-4 text-[15px] ${fmt === f ? "border-ink bg-paper-box font-semibold text-ink" : "border-paper-line text-ink"}`}>{f}</button>
            ))}
          </div>
          <h3 className="mt-5 flex items-center gap-2 text-[19px] font-bold text-ink"><span className="rounded-full border-2 border-ink px-1 text-[9px]">PTS</span> Fantasy Points</h3>
          <span className="mt-3 inline-block rounded-t-lg bg-brand-green px-3 py-1 text-[13px] font-semibold text-night-text">IMPORTANT FANTASY POINTS</span>
          <div className="rounded-b-xl rounded-tr-xl border border-brand-green/30 px-4"><Pts rows={d.important} /></div>
          <div className="mt-4 rounded-xl border border-paper-line px-4">
            <Accordion title="Batting"><Pts rows={d.batting} /></Accordion>
            <Accordion title="Bowling"><Pts rows={d.bowling} /></Accordion>
            <Accordion title="Fielding"><Pts rows={d.fielding} /></Accordion>
            <div className="[&_details]:border-b-0"><Accordion title="Additional Points"><Pts rows={d.extra} /></Accordion></div>
          </div>
          <div className="mt-5 border-t-8 border-paper-seg pt-2">
            <Accordion title="Other Important Points">
              <ul className="list-disc space-y-2 pl-5">
                <li>Points are calculated from official match data.</li>
                <li>Players who are not in the playing XI get 0 points.</li>
                <li>Substitutes get points only for the actions they perform on the field.</li>
                <li>If a match is abandoned, contests are cancelled and entry fees are refunded.</li>
              </ul>
            </Accordion>
          </div>
        </div>
      )}
    </div>
  );
}
