import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";
import dunkley from "@/assets/mrwssw15-players/s-dunkley.png.asset.json";
import dottin from "@/assets/mrwssw15-players/d-dottin.png.asset.json";
import tryon from "@/assets/mrwssw15-players/c-tryon.png.asset.json";
import wareham from "@/assets/mrw-players/wareham.png.asset.json";
import molineux from "@/assets/mrw-players/molineux.png.asset.json";

/** Private screenshot presentation; no provider identity or automatic settlement. */
export const MRWSSW15_OWNER = {
  id: "e15a6d3c-7b21-4f86-9e0b-15d0a5f2c715",
  user: "User524430ns", code: "UCMPU", winning: 207040,
  total: 207481, spots: 35619, prize: "₹14.11 Lakhs",
};
export const MRWSSW15_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 207040, wasAmount: 160000 },
  ...([[2,2,80000],[3,3,40000],[4,4,20000],[5,5,15000],[6,6,8000],
    [7,7,4000],[8,8,2500],[9,9,2000],[16,21,600],[22,28,500],
    [29,36,400],[37,45,300],[46,55,200],[56,75,150],[76,117,100],
    [118,5400,60]] as const).map(([from,to,amount]) => ({from,to,amount})),
  { from: 5401, to: 19440, amount: 49, wasTo: 15600 },
];
// Bands 10–15 are not visible; do not invent the missing prize ladder.
const rows: [string,string,string,number,number,number][] = [
  [MRWSSW15_OWNER.user,MRWSSW15_OWNER.code,"T10",1334,1,207040],
  ["User436463ww","OHWUM","T19",1328.5,2,80000],
  ["User874276Lk","101F5","T2",1328,3,40000],
  ["User411390","","T1",1314,4,17500],
  ["Jai hanuman","","T2",1314,4,17500],
  ["User187241dF","RZYYN","T1",1308,6,8000],
  ["User820986sb","E3HLJ","T1",1303,7,4000],
  ["User525747","MF98M","T3",1298.5,8,2500],
  ["Shubh labh","M71X8","T1",1294,9,2000],
  ["User708891","PYF29","T3",1291,10,975],
];
/** Estimated lower points/ranks, within the screenshot's ₹49 band; no rosters. */
export const MRWSSW15_EXTRAS = Array.from({length:9}, (_,i) => ({
  team: `T${i+1}`, rank: 6400+i*1450, points: 1080-i*18.5, payout:49,
}));
const extraId = (team:string) => `owner-mrwssw15-${team.toLowerCase()}`;
export function mrwssw15OwnerEntries(ownerId:string): ContestEntry[] {
  return rows.map(([user,code,team],i) => ({id:`owner-mrwssw15-rank-${i}`,user,code,team,
    ...(i===0 ? {userId:ownerId}:{}),players:[],captain:"",viceCaptain:""}))
    .concat(MRWSSW15_EXTRAS.map(({team}) => ({id:extraId(team),user:MRWSSW15_OWNER.user,
      code:MRWSSW15_OWNER.code,team,userId:ownerId,players:[],captain:"",viceCaptain:""})));
}
export function mrwssw15OwnerResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i) => ({entryId:`owner-mrwssw15-rank-${i}`,points,rank,payout}))
    .concat(MRWSSW15_EXTRAS.map(({team,points,rank,payout}) => ({entryId:extraId(team),points,rank,payout})));
}
// Side 0 = SS-W (white chips), side 1 = MR-W (dark chips); effective C/VC screenshot points.
const roster: [string,PlayerRole,0|1,number,boolean,string?][] = [
  ["N Faltum","WK",1,33,true],
  ["S Dunkley","BAT",0,89,true,dunkley.url],
  ["A Kerr","AR",0,116,true], ["A Gardner","AR",0,528,true],
  ["E Perry","AR",0,12,false], ["G Wareham","AR",1,210,true,wareham.url],
  ["D Dottin","AR",1,59,true,dottin.url], ["S Molineux","AR",1,137,true,molineux.url],
  ["C Tryon","AR",1,87,true,tryon.url],
  ["L Cheatle","BOWL",0,13,false], ["S Coyte","BOWL",0,50,true],
];
export function mrwssw15OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if (contestId!==MRWSSW15_OWNER.id || entry.id!=="owner-mrwssw15-rank-0") return null;
  const players=roster.map(([name,role,side,,,image],i) => ({id:`mrwssw15-t10-p${i}`,name,role,side:sides[side],...(image?{image}:{})}));
  const captain=players[3],vice=players[5];
  if (!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===3?2:i===5?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:["SS-W","MR-W"] as [string,string]};
}