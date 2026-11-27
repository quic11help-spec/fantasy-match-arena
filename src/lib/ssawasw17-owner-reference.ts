import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";

/** Owner screenshot (17 Nov SS-W vs AS-W); display only, never provider scoring or wallet settlement. */
export const SSASW17_OWNER = {
  id: "a17c5e2b-4d3f-4b8e-9a61-17d0c5ab5a17",
  user: "User858082", code: "36176565", winning: 1326320,
  spots: 205988, prize: "₹81.53 Lakhs",
};
/** Same 17 Nov SS-W vs AS-W screenshot as a separate display-only copy for the 7006011521 account. */
export const SSASW17_OWNER_B = {
  ...SSASW17_OWNER,
  id: "a17c5e2b-4d3f-4b8e-9a61-17d0c5ab5b18",
  user: "User420423", code: "UQX2F",
};
export const SSASW17_OWNER_IDS = new Set([SSASW17_OWNER.id, SSASW17_OWNER_B.id]);
export const SSASW17_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 1326320, wasAmount: 950000 },
  ...([[2,2,360000],[3,3,160000],[4,4,80000],[5,5,40000],[6,6,20000],[7,7,10000],
    [16,20,1000],[21,40,800],[41,90,600],[91,150,400],[151,300,200],
    [301,3800,100],[3801,28800,60]] as const).map(([from,to,amount]) => ({from,to,amount})),
  { from: 28801, to: 114020, amount: 49, wasTo: 83300 },
];
// Bands 8–15 are not visible in the screenshots; do not invent them.
const rows: [string,string,string,number,number,number][] = [
  [SSASW17_OWNER.user,SSASW17_OWNER.code,"T8",1031,1,1326320],
  ["User314849","IMI2C","T4",1024,2,360000],
  ["Karan Malhotra","","T7",1023,3,160000],
  ["User355422lu","G4KW4","T19",1010,4,37500],
  ["User336965gp","Z3266","T2",1010,4,37500],
  ["User524061","","T5",1010,4,37500],
  ["User744534pD","UVZ2Y","T4",1010,4,37500],
  ["User263210Yr","QCBPL","T3",1009,8,3571.42],
  ["User313109","9NRF7","T1",1009,8,3571.42],
  ["User253743bl","37DDA","T9",1009,8,3571.42],
];
export function ssasw17OwnerEntries(ownerId: string, owner = SSASW17_OWNER): ContestEntry[] {
  return rows.map(([user,code,team],i) => ({id:`owner-ssasw17-rank-${i}`,
    user:i===0?owner.user:user, code:i===0?owner.code:code, team,
    ...(i===0?{userId:ownerId}:{}),players:[],captain:"",viceCaptain:""}));
}
export function ssasw17OwnerResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i) => ({entryId:`owner-ssasw17-rank-${i}`,points,rank,payout}));
}
// Side 0 = SS-W (dark chips), 1 = AS-W (white chips); shown points include C (Dunkley) / VC (Kerr).
const roster: [string,PlayerRole,0|1,number][] = [
  ["A Capsey","WK",0,12],
  ["L Wolvaardt","BAT",1,69],["S Dunkley","BAT",0,264],["M Bouchier","BAT",1,48],
  ["A Kerr","AR",0,195],["A Gardner","AR",0,83],["E Perry","AR",0,90],["T McGrath","AR",1,61],
  ["M Schutt","BOWL",1,46],["L Cheatle","BOWL",0,82],["S Coyte","BOWL",0,81],
];
export function ssasw17OwnerTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (!SSASW17_OWNER_IDS.has(contestId) || entry.id!=="owner-ssasw17-rank-0") return null;
  const players=roster.map(([name,role,side],i) => ({id:`ssasw17-t8-p${i}`,name,role,side:sides[side]}));
  const captain=players[2],vice=players[4];
  if (!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===2?2:i===4?1.5:1)})),
    dreamIds:players.map(p=>p.id),codes:["SS-W","AS-W"] as [string,string]};
}
