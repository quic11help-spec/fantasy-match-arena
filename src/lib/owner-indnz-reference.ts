import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";

/** Separate owner screenshot presentation. No provider, API scoring or wallet settlement. */
export const OWNER_INDNZ_REFERENCE = {
  id: "91a340b7-c2e6-49d8-a753-4e21b80d613f",
  user: "User482570", code: "8TZX4", prize: "₹1.22 Crores", spots: 312287,
  first: 1888688, winning: 1889276,
};
export const OWNER_INDNZ_TIERS = [
  { from: 1, to: 1, amount: 1888688, wasAmount: 1550000 },
  ...([[2,2,620000],[3,3,300000],[4,4,150000],[5,5,80000],[6,6,40000],[7,7,25000],[8,8,20000],
    [23,33,1700],[34,55,1000],[56,100,700],[101,190,400],[191,490,200],[491,4990,100],[4991,48600,60],[48601,168048,49]] as const)
    .map(([from,to,amount]) => ({from,to,amount})),
];
const roster: [string, PlayerRole, "IND" | "NZ", number, boolean][] = [
  ["KL Rahul","WK","IND",70,true], ["Daryl Mitchell","BAT","NZ",99,true],
  ["Naman Dhir","AR","IND",32,false], ["Mitchell Santner","AR","NZ",55,true], ["Axar Patel","AR","IND",126,true],
  ["Arshdeep Singh","BOWL","IND",44,false], ["Anshul Kamboj","BOWL","IND",146,true],
  ["Kyle Jamieson","BOWL","NZ",316,true], ["Jacob Duffy","BOWL","NZ",213,true],
  ["Auqib Nabi","BOWL","IND",98,true], ["Gurnoor Brar","BOWL","IND",187,true],
];
export function ownerIndnzTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId !== OWNER_INDNZ_REFERENCE.id || !/^owner-indnz-t(?:[1-9]|1[0-3])$/.test(entry.id)) return null;
  const number = Number(entry.team.slice(1));
  const winner = number === 13;
  const target = winner ? 1386 : 850 - number * 12;
  // Lower teams are explicitly requested screenshot samples, not provider scores.
  const effective = roster.map(row => winner ? row[3] : Math.round(row[3] * target / 1386));
  effective[0] = (effective[0] ?? 0) + target - effective.reduce((s,n) => s+n,0);
  const players = roster.map(([name,role,side],i) => ({ id: `${entry.id}-p${i}`,name,role,side: sides[side === "IND" ? 0 : 1] }));
  return {
    entry: { ...entry, players, captain: players[7]?.id ?? "", viceCaptain: players[8]?.id ?? "" },
    scores: roster.map(([name],i) => ({name,pts: (effective[i] ?? 0) / (i===7 ? 2 : i===8 ? 1.5 : 1)})),
    dreamIds: players.filter((_,i) => roster[i]?.[4]).map(p => p.id),
    codes: ["IND","NZ"] as [string,string], groundFirst: 1 as const,
  };
}
export function ownerIndnzLowerResult(team: number): ContestResult {
  return { entryId: `owner-indnz-t${team}`, points: 850-team*12, rank: 50000+team*7000, payout: 49 };
}