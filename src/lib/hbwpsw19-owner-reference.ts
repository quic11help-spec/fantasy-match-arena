import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Screenshot presentation only; frozen settlement remains zero. */
export const HBWPSW19_OWNER = {
  id: 'b19c5e2b-4d3f-4b8e-9a61-19d0c5ab5a19',
  ownerId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0',
  winning: 861408, refund: 49, spots: 130540, prize: '₹51.43 Lakhs',
  refundTeams: 14,
};
export const HBWPSW19_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 861408, wasAmount: 460000 },
  ...([[2,2,180000],[3,3,90000],[4,4,45000],[16,20,1500],[21,30,1000],
    [31,50,600],[51,90,400],[91,170,200],[171,1170,100],[1171,14400,60]] as const)
    .map(([from,to,amount]) => ({from,to,amount})),
  { from: 14401, to: 74368, amount: 49, wasTo: 41600 },
];
// Ranks 5–15 were not supplied; owner ₹49 teams get display-only points and ranks inside the ₹49 band.
const podium = [
  ['Aa gaya hu Ab ma...', '9SNE0', 'T15', 1245.5, 1, 861408],
  ['User768317VD', 'YXSTN', 'T2', 1240, 2, 180000],
  ['Prince 3rd', '85GV6', 'T12', 1236, 3, 90000],
  ['Spider2940', 'QCCCO', 'T6', 1235, 4, 45000],
] as const;
export function hbwpsw19Entries(refundTeams: number): ContestEntry[] {
  return [
    ...podium.map(([user,code,team],i) => ({id:`hbwpsw19-rank-${i+1}`,user,code,team,
      ...(i===0?{userId:HBWPSW19_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),
    ...Array.from({length:refundTeams},(_,i) => ({id:`hbwpsw19-refund-${i+1}`,
      user:podium[0][0],code:podium[0][1],team:`T${i+1}`,userId:HBWPSW19_OWNER.ownerId,
      players:[],captain:'',viceCaptain:''})),
  ];
}
export function hbwpsw19Results(refundTeams: number): ContestResult[] {
  return [
    ...podium.map(([, , ,points,rank,payout])=>({entryId:`hbwpsw19-rank-${rank}`,points,rank,payout})),
    ...Array.from({length:refundTeams},(_,i)=>({entryId:`hbwpsw19-refund-${i+1}`,points:1010-i*2.5,rank:20000+i*2600,payout:49})),
  ];
}
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['L Lee','WK',0,36,true],['M Green','BAT',0,99,true],
  ['H Graham','AR',0,52,false],['S Devine','AR',1,65,true],['C Henry','AR',0,28,false],
  ['N Carey','AR',0,346,true],['L Mills','BOWL',1,87,true],['M Strano','BOWL',0,83,true],
  ['A King','BOWL',1,98,true],['C Ainsworth','BOWL',1,262.5,true],['L Smith','BOWL',0,89,true],
];
export function hbwpsw19OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==HBWPSW19_OWNER.id || entry.id!=='hbwpsw19-rank-1') return null;
  const players=roster.map(([name,role,side],i)=>({id:`hbwpsw19-p${i}`,name,role,side:sides[side]}));
  const captain=players[5],vice=players[9];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===5?2:i===9?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:['HB-W','PS-W'] as [string,string]};
}