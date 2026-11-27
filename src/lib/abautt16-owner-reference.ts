import type { ContestEntry, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";

/** Owner screenshot (16 Nov ABA vs UTT) for the 9624971446 account; display only, never provider scoring or wallet settlement. */
export const ABAUTT16_OWNER = {
  id: "a16ab0e7-5c2d-4f1a-8b3e-16aba0177716",
  user: "User971446", code: "36176566", winning: 510880,
  spots: 81515, prize: "₹32.14 Lakhs",
};
export const ABAUTT16_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 510880, wasAmount: 260000 },
  ...([[2,2,130000],[3,3,75000],[4,4,40000],[5,5,20000],[6,6,10000],[7,7,8000],[8,9,4000],[10,10,2500],
    [22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,207,100],[208,9002,60]] as const)
    .map(([from,to,amount]) => ({from,to,amount})),
  { from: 9003, to: 46482, amount: 49, wasTo: 26002 },
];
// Bands 11–21 are not visible in the screenshots; do not invent them.
// Side 0 = ABA (dark chips), 1 = UTT (white chips); shown points include C (M Ali) / VC (I Ahmed).
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ["J Clarke","WK",0,9,false],["S Billings","WK",1,91,true],
  ["Q Sampson","BAT",1,4,false],
  ["I Ahmed","AR",0,162,true],["M Ali","AR",1,152,true],["A Russell","AR",1,91,true],["L Livingstone","AR",1,12,false],
  ["R Gleeson","BOWL",1,73,true],["A Afridi","BOWL",0,50,true],["M Arfan","BOWL",1,44,true],["Z Naseer","BOWL",0,77,true],
];
export function abautt16OwnerTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==ABAUTT16_OWNER.id || entry.id!=="owner-abautt16-rank-0") return null;
  const players=roster.map(([name,role,side],i) => ({id:`abautt16-t2-p${i}`,name,role,side:sides[side]}));
  const captain=players[4],vice=players[3];
  if (!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===4?2:i===3?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:["ABA","UTT"] as [string,string]};
}
