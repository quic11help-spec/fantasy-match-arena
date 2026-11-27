import type { CbBall, CbCommentary, CbScorecard } from "./cricbuzz";

/** Ball-by-ball view of the current innings for the live score card. */
export type LiveSnapshot = {
  batters: { name: string; runs: number; balls: number; striker: boolean }[];
  bowler: { name: string; wickets: number; runs: number; overs: number } | null;
  /** Most recent last. Tokens: "0" dot, digits, "W", "WD", "NB", "LB1", "B1". */
  recent: string[];
};

const surname = (s: string) => s.trim().split(/\s+/).pop()?.toLowerCase() ?? "";

/** Token for one delivery from its commentary text. */
export function ballToken(b: CbBall): string {
  const head = `${b.commText ?? ""}`.slice(0, 160).toLowerCase();
  const runs = b.totalRuns ?? b.legalRuns ?? 0;
  if ((b.event ?? "").toUpperCase().includes("WICKET") || /,\s*out\b/.test(head)) return "W";
  if (/,\s*(\d\s*)?wides?\b/.test(head)) return "WD";
  if (/no.?ball/.test(head)) return "NB";
  if (/,\s*leg byes?/.test(head)) return `LB${runs || ""}`;
  if (/,\s*byes?/.test(head)) return `B${runs || ""}`;
  return String(b.legalRuns ?? runs);
}

export function liveSnapshot(card: CbScorecard | null | undefined, comms: CbCommentary[]): LiveSnapshot | null {
  const inns = card?.scoreCard ?? [];
  const cur = inns[inns.length - 1];
  if (!cur) return null;
  const list = comms
    .flatMap((c) => c.commentary ?? [])
    .filter((c) => c.inningsId === cur.inningsId)
    .flatMap((c) => c.commentaryList ?? [])
    .filter((b) => !!b.ballNbr && !b.overSeparator && !!b.commText)
    .sort((x, y) => (x.ballNbr ?? 0) - (y.ballNbr ?? 0));
  const last = list[list.length - 1];
  // Commentary opens with "Bowler to Batter, ..."
  const striker = surname(/^[^,]*?\bto\s+([^,]+),/i.exec(last?.commText ?? "")?.[1] ?? "");
  const batters = Object.values(cur.batTeamDetails?.batsmenData ?? {})
    .filter((b) => b.batName && (!b.outDesc || /^batting$/i.test(b.outDesc)) && (b.balls > 0 || !!b.outDesc))
    .slice(0, 2)
    .map((b) => ({ name: b.batName, runs: b.runs ?? 0, balls: b.balls ?? 0, striker: !!striker && surname(b.batName) === striker }));
  const bowlers = Object.values(cur.bowlTeamDetails?.bowlersData ?? {});
  const bId = last?.bowlerStriker?.bowlId;
  const bw = bowlers.find((b) => b.bowlerId === bId);
  return {
    batters,
    bowler: bw ? { name: bw.bowlShortName || bw.bowlName, wickets: bw.wickets ?? 0, runs: bw.runs ?? 0, overs: bw.overs ?? 0 } : null,
    recent: list.slice(-6).map(ballToken),
  };
}

/** "133/5 (13.5)" → projection at the current run rate over `maxOvers`. */
export function projectedScore(score: string | undefined, maxOvers = 20): { runs: number; rpo: number } | null {
  const m = /(\d+)[/-]\d+\s*\(([\d.]+)\)/.exec(score ?? "");
  if (!m) return null;
  const [whole, part = "0"] = m[2]!.split(".");
  const balls = Number(whole) * 6 + Number(part);
  if (!balls) return null;
  const rpo = (Number(m[1]) / balls) * 6;
  return { runs: Math.round(rpo * maxOvers), rpo: Math.round(rpo * 10) / 10 };
}
