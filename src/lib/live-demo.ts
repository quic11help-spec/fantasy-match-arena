import type { Match } from "@/components/come/MatchCard";
import type { TeamSelection } from "./team-scoring";

/** DEMO live match (sample data only) used to preview the live scoreboard layout. */
const demoLive = {
  match: {
    id: "demo-live-nzind",
    format: "T20",
    league: "IND in NZ, 5 T20Is, 2026",
    a: { code: "NZ", name: "New Zealand", flag: "NZ" },
    b: { code: "IND", name: "India", flag: "IN" },
    day: "Today",
    time: "Live",
    prize: "₹1.66 Crores",
    score: { a: "225/6 (20)", b: "56/0 (3.4)" },
    status: "IND need 170 runs in 98 balls",
  } as Match,
  entry: "₹49",
  batting: { code: "IND", flag: "IN" as const, score: "56-0", overs: "3.4" },
  bowler: { name: "A Milne", fig: "0/23 (1.4)" },
  balls: ["WD", "•", "•", "4", "WD"],
  batters: [
    { name: "S Samson", r: 28, b: 15, f: 3, s: 2, strike: false },
    { name: "A Sharma", r: 15, b: 7, f: 2, s: 1, strike: true },
  ],
  target: 226,
  odds: [{ code: "NZ", flag: "NZ" as const, x: "2.27x" }, { code: "IND", flag: "IN" as const, x: "1.61x" }],
  card1: {
    team: "New Zealand 225/6 (20)",
    bat: [["D Conway", 64, 38], ["F Allen", 41, 19], ["R Ravindra", 33, 22], ["G Phillips", 47, 25], ["D Mitchell", 22, 14], ["M Santner*", 9, 5]] as [string, number, number][],
    bowl: [["Arshdeep Singh", "4-0-41-2"], ["J Bumrah", "4-0-32-2"], ["Kuldeep Yadav", "4-0-46-1"], ["H Pandya", "4-0-52-1"], ["A Patel", "4-0-50-0"]] as [string, string][],
  },
  leaderboard: [
    { u: "User796516", t: "T2", code: "KOJA5", pts: 801.5, rank: "#2", win: "₹6,00,000", me: true },
    { u: "User796516", t: "T3", code: "KOJA5", pts: 470, rank: "#2,22,461", win: "₹49", me: true },
    { u: "User443982hw", t: "T5", code: "36KDS", pts: 817.5, rank: "#1", win: "₹29,87,840" },
    { u: "User535618", t: "T7", code: "CNYKR", pts: 801, rank: "#3", win: "₹2,50,000" },
    { u: "User118204", t: "T1", code: "PRX92", pts: 796, rank: "#4", win: "₹1,00,000" },
  ],
  commentary: [
    ["3.4", "Milne to Sharma, FOUR! Short and wide, cut away past point."],
    ["3.3", "Milne to Sharma, no run. Defended back to the bowler."],
    ["3.2", "Milne to Sharma, no run. Beaten outside off."],
    ["3.2", "Milne to Sharma, wide. Down the leg side."],
    ["3.1", "Milne to Samson, 1 run. Worked to mid-wicket."],
  ] as [string, string][],
};

export type LiveBoard = { prize?: string | undefined; entry?: string | undefined; totalTeams?: string | undefined; rows?: BoardRow[] | undefined; matches?: Record<string, LiveBoard> | undefined };
/** Board for one match: its own saved board, else the default one. */
export const boardFor = (b: LiveBoard | null | undefined, key: string): LiveBoard => b?.matches?.[key] ?? {};
export type BoardRow = TeamSelection & { u?: string; t?: string; code?: string; pts?: string; rank?: string; win?: string; me?: boolean };
/** Admin overrides (from settings) merged over the demo live data. */
export function applyBoard(b: LiveBoard | null | undefined) {
  const o = b ?? {};
  return {
    prize: o.prize || demoLive.match.prize,
    entry: o.entry || demoLive.entry,
    totalTeams: o.totalTeams || "",
    leaderboard: (o.rows ?? []).map((x) => ({
      ...x, u: x.u || "User", t: x.t || "T1", code: x.code || "", pts: String(x.pts ?? ""), rank: x.rank || "#1", win: x.win || "", me: !!x.me,
    })),
  };
}

