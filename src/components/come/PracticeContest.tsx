import { useState } from "react";
import { ChevronLeft, PlusCircle, Eye, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ContestEntry } from "@/lib/contest-model";
import type { SelectionPlayer } from "@/lib/reference-squad";
import { practicePlayers, joinPractice } from "@/lib/practice-contest";
import { TeamBuilder } from "./TeamBuilder";
import { TeamPitch } from "./TeamPitch";
import type { Match } from "./MatchCard";
import { toast } from "sonner";

const fixture: Match = {
  id: "practice-only", a: { code: "TEST-A", name: "Practice A", flag: "" },
  b: { code: "TEST-B", name: "Practice B", flag: "" },
  league: "Sample fixture", format: "TEST", day: "", time: "Practice",
};
export function PracticeContest({ onClose }: { onClose: () => void }) {
  const [view, setView] = useState<"list" | "players" | "captains" | "confirm">("list");
  const [selected, setSelected] = useState<SelectionPlayer[]>([]);
  const [captain, setCaptain] = useState("");
  const [vice, setVice] = useState("");
  const [entries, setEntries] = useState<ContestEntry[]>([]);
  const [preview, setPreview] = useState(false);
  const draft: ContestEntry = { id: `practice-t${entries.length + 1}`, user: "Practice User", code: "TEST", team: `T${entries.length + 1}`, players: selected, captain, viceCaptain: vice };
  const [shown, setShown] = useState<ContestEntry | null>(null);
  if (preview) return <TeamPitch entry={shown ?? draft} scores={[]} upcoming matchSides={[fixture.a, fixture.b]} onClose={() => setPreview(false)} />;
  return <>
    <p role="status" className="bg-result-info px-4 py-3 text-sm text-ink-grey">TEST ONLY · Sample players · ₹0 entry · No wallet changes</p>
    {view === "players" || view === "captains" ? <TeamBuilder
      match={fixture} teamNo={entries.length + 1} pool={practicePlayers()} view={view}
      selected={selected} setSelected={setSelected} captain={captain} vice={vice}
      setCaptain={setCaptain} setVice={setVice} busy={false}
      onBack={() => setView(view === "captains" ? "players" : "list")}
      onNext={() => { setView("captains"); window.scrollTo(0, 0); }}
      onPreview={() => { setShown(null); setPreview(true); }} onSave={() => setView("confirm")}
    /> : <section className="space-y-4 p-4">
      <Button variant="ghost" onClick={onClose}><ChevronLeft />Back to match</Button>
      <h2 className="rf-h2">Practice Contest</h2>
      {view === "confirm" ? <>
        <h3>Confirmation · {draft.team}</h3><p>Entry ₹0 · To Pay ₹0</p>
        <Button onClick={() => {
          try { setEntries(joinPractice(draft, entries)); setView("list"); toast.success("Practice contest joined"); }
          catch (e) { toast.error(e instanceof Error ? e.message : "Could not join"); }
        }}>JOIN PRACTICE CONTEST</Button>
        <Button variant="outline" onClick={() => setView("captains")}>Back</Button>
      </> : <>
        <p>My Practice Contests ({entries.length ? 1 : 0}) · Teams ({entries.length})</p>
        {entries.map(entry => <div key={entry.id} className="flex items-center justify-between border-b border-paper-line py-3">
          <span>{entry.team} · 11 players · Joined · ₹0</span>
          <Button variant="ghost" size="icon" aria-label={`Preview ${entry.team}`} onClick={() => { setShown(entry); setPreview(true); }}><Eye /></Button>
        </div>)}
        <Button onClick={() => { setSelected([]); setCaptain(""); setVice(""); setShown(null); setView("players"); }}><PlusCircle />CREATE PRACTICE TEAM</Button>
        <Button variant="outline" onClick={() => { setEntries([]); setSelected([]); setCaptain(""); setVice(""); }}><RotateCcw />RESET TEST</Button>
      </>}
    </section>}
  </>;
}