import type { Contest, ContestEntry, ContestResult, PlayerRole, PlayerScore } from "./contest-model";

/** Owner's private AJM–DUB screenshot fixture; display-only, never API settlement. */
export const AJM_REFERENCE = {
  id: "3d9a6f20-7b41-4c8e-9e15-a2c4b7d8f061",
  ownerName: "User144573",
  ownerCode: "62CF5",
  spots: 30033,
  prize: "₹12.04 Lakhs",
  winning: 192684.8,
};

export const AJM_TIERS = ([
  [1, 1, 192684.8], [2, 2, 55000], [3, 3, 35000], [4, 4, 16000], [5, 5, 8000], [6, 6, 6000], [7, 7, 4000],
  [8, 8, 3000], [9, 9, 2000], [10, 10, 1000], [11, 12, 850], [13, 15, 600], [16, 19, 500], [20, 24, 400], [25, 30, 300],
  [31, 38, 200], [39, 48, 150], [49, 99, 100], [100, 4320, 60], [4321, 16778, 49],
] as const).map(([from, to, amount]) => ({ from, to, amount }));

// [user, code, team, points, rank, payout, owner] — exactly the rows readable in the screenshots.
const rows: [string, string, string, number, number, number, boolean][] = [
  [AJM_REFERENCE.ownerName, AJM_REFERENCE.ownerCode, "T3", 1118.5, 1, 192684.8, true],
  ["CyberFreeze", "Y587Z", "T2", 1094.5, 2, 55000, false],
  ["Jay siya ram Jai h...", "", "T4", 1077.5, 3, 35000, false],
  ["User966279", "N7WZA", "T4", 1074.5, 4, 16000, false],
  ["User984589dx", "D2UQL", "T1", 1064, 5, 8000, false],
  ["User990219", "ISD1Z", "T3", 1056, 6, 6000, false],
  ["Sparshtripathi", "RLRLI", "T4", 1051, 7, 4000, false],
  ["User966279", "N7WZA", "T2", 1043.5, 8, 3000, false],
  ["Nirmal 3319", "5I6BJ", "T1", 1036.5, 9, 2000, false],
  ["User465928", "", "T3", 1031.5, 11, 850, false],
  ["User931323", "", "T3", 1020, 12, 850, false],
  ["vcahir11", "", "T18", 1019.5, 13, 600, false],
  ["PETER PASI SP", "RQ5OC", "T18", 1019.5, 13, 600, false],
  ["User807043yj", "ES12G", "T1", 1015.5, 15, 600, false],
  ["U Can See Me Guru", "ZC791", "T4", 1006.5, 18, 500, false],
  ["nydu", "08V9X", "T1", 1006, 19, 500, false],
  ["User594032rv", "57XGT", "T1", 1004.5, 20, 400, false],
  ["User798933qK", "A7IQM", "T1", 1003, 21, 400, false],
  ["User342798hc", "JVSOO", "T1", 996.5, 22, 400, false],
  ["U Can See Me Guru", "ZC791", "T3", 991, 26, 300, false],
  ["U Can See Me Guru", "ZC791", "T6", 989, 27, 300, false],
  ["MLE 11", "UABE4", "T3", 988, 28, 300, false],
  ["User670926us", "CJC8G", "T3", 987.5, 29, 300, false],
  ["User930792", "WLA30", "T7", 987.5, 29, 300, false],
];

export function ajmEntries(ownerId: string): ContestEntry[] {
  return [...rows.map(([user, code, team, , , , owner], i) => ({
    id: `owner-ajm-rank-${i}`, user, code, team, ...(owner ? { userId: ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  })), ...["T1", "T2"].map(team => ({ id: `owner-ajm-${team.toLowerCase()}`, userId: ownerId, user: AJM_REFERENCE.ownerName, code: AJM_REFERENCE.ownerCode, team, players: [], captain: "", viceCaptain: "" }))];
}
export function ajmResults(): ContestResult[] {
  return [...rows.map(([, , , points, rank, payout], i) => ({ entryId: `owner-ajm-rank-${i}`, points, rank, payout })),
    { entryId: "owner-ajm-t1", points: 742.5, rank: 8500, payout: 49 },
    { entryId: "owner-ajm-t2", points: 816, rank: 3200, payout: 60 }];
}

/** Illustrative values only: a prize band determines a rank range, never actual points. */
const sampleResults: ContestResult[] = [
  { entryId: "owner-ajm-t1", points: 742.5, rank: 8500, payout: 49 },
  { entryId: "owner-ajm-t2", points: 816, rank: 3200, payout: 60 },
];
function isAjmSample(contest: Contest, entryId: string, userId?: string) {
  return contest.id === AJM_REFERENCE.id && contest.private_testing && !!contest.finalized_at
    && !!userId && contest.entries.some(e => e.id === entryId && e.userId === userId)
    && sampleResults.some(r => r.entryId === entryId);
}
export function ajmViewerSamples(contest: Contest, results: ContestResult[], userId?: string): ContestResult[] {
  return results.map(row => isAjmSample(contest, row.entryId, userId)
    ? sampleResults.find(sample => sample.entryId === row.entryId) ?? row : row);
}

// Screenshot values are effective points (C 2×, VC 1.5× already applied). Light labels/legend show DUB first as in the screenshot, so "a" maps to the light side with code DUB.
const firstTeam: [string, PlayerRole, "a" | "b", number, boolean][] = [
  ["Y Sabnani", "WK", "a", 93, true],
  ["A Sahar", "BAT", "b", 91, true], ["LS Bajwa", "BAT", "b", 374, true], ["S Khan", "BAT", "b", 68, true],
  ["RS Panoly", "AR", "a", 36, false], ["S Ullah", "AR", "a", 44, true], ["N Keswani", "AR", "a", 123, true],
  ["S Choudhary", "AR", "a", 114, true], ["L Sandaruwan", "AR", "b", 67, true],
  ["M Javed", "BOWL", "b", 76.5, true], ["M Aniq", "BOWL", "b", 32, false],
];
const CAPTAIN = "LS Bajwa";
const VICE = "M Javed";
/** Private screenshot team only; never supplies API scoring or settlement inputs. */
export function ajmFirstTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== AJM_REFERENCE.id || entry.id !== "owner-ajm-rank-0" || entry.team !== "T3") return null;
  const players = firstTeam.map(([name, role, side], i) => ({ id: `ajm-t3-player-${i}`, name, role, side: sides[side === "a" ? 0 : 1] }));
  const scores: PlayerScore[] = firstTeam.map(([name, , , effective]) => ({ name, pts: effective / (name === CAPTAIN ? 2 : name === VICE ? 1.5 : 1) }));
  return {
    entry: { ...entry, players, captain: "ajm-t3-player-2", viceCaptain: "ajm-t3-player-9" }, scores,
    dreamIds: players.filter((_, i) => firstTeam[i]?.[4]).map(player => player.id),
    codes: ["DUB", "AJM"] as [string, string],
  };
}
