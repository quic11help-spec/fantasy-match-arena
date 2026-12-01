import { useState } from "react";
import { ChevronDown, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { MAX_GAME_BET, nativeGameRules, type NativeGame } from "@/lib/native-game-rules";

export function NativeGameInfo({ game }: { game: NativeGame }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"Rules" | "Limits">("Rules");
  const info = nativeGameRules[game];
  return <>
    <div className="od-info"><div><b>{info.title}<Button variant="ghost" size="icon" aria-label="Game info" title="Game info" onClick={() => setOpen(true)}><CircleHelp /></Button></b><span>Originals</span></div><p>RTP <em>{Number.isFinite(Number.parseFloat(info.rtp)) ? `${Number.parseFloat(info.rtp).toFixed(2)}%` : info.rtp}</em></p><Button variant="ghost" size="icon" aria-label="Game details" onClick={() => setOpen(true)}><ChevronDown /></Button></div>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="native-game-dialog">
      <DialogTitle>Game Info</DialogTitle><DialogDescription>{info.title}</DialogDescription>
      <div className="om-tabs">{(["Rules", "Limits"] as const).map(t => <Button variant="ghost" key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</Button>)}</div>
      {tab === "Rules" ? <div className="native-game-rule-copy">{info.rules.map(rule => <p key={rule}>{rule}</p>)}</div> : <dl className="native-game-limits"><div><dt>Currency</dt><dd>INR</dd></div><div><dt>Minimum Bet</dt><dd>₹1</dd></div><div><dt>Max Bet</dt><dd>₹{MAX_GAME_BET.toLocaleString("en-IN")}</dd></div></dl>}
    </DialogContent></Dialog>
  </>;
}