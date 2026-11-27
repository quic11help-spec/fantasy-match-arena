import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";
import cox from "@/assets/auseng15-players/j-cox.png.asset.json";
import root from "@/assets/auseng15-players/j-root.png.asset.json";
import renshaw from "@/assets/auseng15-players/m-renshaw.png.asset.json";
import banton from "@/assets/auseng15-players/t-banton.png.asset.json";
import curran from "@/assets/auseng15-players/s-curran.png.asset.json";
import connolly from "@/assets/auseng15-players/c-connolly.png.asset.json";
import green from "@/assets/auseng15-players/c-green.png.asset.json";
import archer from "@/assets/auseng15-players/j-archer.png.asset.json";
import atkinson from "@/assets/auseng15-players/g-atkinson.png.asset.json";
import johnson from "@/assets/auseng15-players/s-johnson.png.asset.json";
import bartlett from "@/assets/auseng15-players/x-bartlett.png.asset.json";

/** Private screenshot presentation; no provider identity or automatic settlement. */
export const AUSENG15_OWNER = {
  id: "d15a6d3c-7b21-4f86-9e0b-15d0a5f2c717",
  user: "CHENNAIARMY", code: "4FWK5", winning: 433248,
  total: 433395, spots: 66362, prize: "₹26.34 Lakhs",
};
export const AUSENG15_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 433248, wasAmount: 220000 },
  ...([[2,2,100000],[3,3,55000],[4,4,22000],[5,5,15000],[6,6,10000],[7,7,8000],
    [8,8,4000],[9,9,3000],[10,10,2000],[16,21,700],[22,28,600],[29,36,500],
    [37,45,400],[46,55,300],[56,105,200],[106,200,100],[201,7200,60]] as const)
    .map(([from,to,amount]) => ({from,to,amount})),
  { from: 7201, to: 38210, amount: 49, wasTo: 20802 },
];
// Ranks 11–15 are not visible in the screenshots; do not invent them.
const rows: [string,string,string,number,number,number][] = [
  [AUSENG15_OWNER.user,AUSENG15_OWNER.code,"T4",1597,1,433248],
  ["User844558","ELA5J","T4",1548,2,100000],
  ["User523043","U6ZAX","T7",1534,3,55000],
  ["User376624ca","GXOAF","T2",1533.5,4,22000],
  ["User589503NJ","7TBXV","T3",1532.5,5,15000],
  ["User441057iK","0UOYN","T1",1521,6,10000],
  ["User159302","1XFX7","T1",1511,7,8000],
  ["User748939pU","KJTIT","T2",1495,8,4000],
  ["User976539","TPPAZ","T3",1488,9,3000],
  ["User649552EP","SXZT2","T2",1486.5,10,2000],
];
/** Estimated lower points/ranks inside the ₹49 band; no rosters. */
export const AUSENG15_EXTRAS = Array.from({length:3}, (_,i) => ({
  team: `T${i+1}`, rank: 9800+i*6200, points: 1180-i*24.5, payout: 49,
}));
const extraId = (team:string) => `owner-auseng15-${team.toLowerCase()}`;
export function auseng15OwnerEntries(ownerId:string): ContestEntry[] {
  return rows.map(([user,code,team],i) => ({id:`owner-auseng15-rank-${i}`,user,code,team,
    ...(i===0 ? {userId:ownerId}:{}),players:[],captain:"",viceCaptain:""}))
    .concat(AUSENG15_EXTRAS.map(({team}) => ({id:extraId(team),user:AUSENG15_OWNER.user,
      code:AUSENG15_OWNER.code,team,userId:ownerId,players:[],captain:"",viceCaptain:""})));
}
export function auseng15OwnerResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i) => ({entryId:`owner-auseng15-rank-${i}`,points,rank,payout}))
    .concat(AUSENG15_EXTRAS.map(({team,points,rank,payout}) => ({entryId:extraId(team),points,rank,payout})));
}
// Side 0 = AUS (white chips), side 1 = ENG (dark chips); effective C/VC screenshot points.
const roster: [string,PlayerRole,0|1,number,boolean,string][] = [
  ["J Cox","WK",1,133,true,cox.url],
  ["J Root","BAT",1,168,true,root.url], ["M Renshaw","BAT",0,110,true,renshaw.url],
  ["T Banton","BAT",1,460,true,banton.url],
  ["S Curran","AR",1,109,true,curran.url], ["C Connolly","AR",0,56,false,connolly.url],
  ["C Green","AR",0,96,true,green.url],
  ["J Archer","BOWL",1,82,false,archer.url], ["G Atkinson","BOWL",1,198,true,atkinson.url],
  ["S Johnson","BOWL",0,70,false,johnson.url], ["X Bartlett","BOWL",0,115,true,bartlett.url],
];
export function auseng15OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if (contestId!==AUSENG15_OWNER.id || entry.id!=="owner-auseng15-rank-0") return null;
  const players=roster.map(([name,role,side,,,image],i) => ({id:`auseng15-t4-p${i}`,name,role,side:sides[side],image}));
  const captain=players[3],vice=players[1];
  if (!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===3?2:i===1?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:["AUS","ENG"] as [string,string]};
}
