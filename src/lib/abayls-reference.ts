import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Uploaded ABA–YLS screenshot presentation; never provider scoring or automatic settlement. */
export const ABAYLS_REFERENCE = { id: 'efab1251-b3d4-4ca6-906e-67b21f619aa2', user: 'User899396', code: 'BDKM2', winning: 430844.8, spots: 61989, prize: '₹24.58 Lakhs' };
export const ABAYLS_OLD_WINNING = 60;
export const ABAYLS_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 430844.8, wasAmount: 190000 },
  ...([[2,2,70000],[3,3,35000],[4,4,18000],[5,5,9000],[6,6,6000],[7,7,4000],[8,8,2000],
    [16,19,500],[20,24,400],[25,34,300],[35,64,200],[65,164,150],[165,564,100],[565,5787,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 5788, to: 36323, amount: 49, wasTo: 16667 },
];
// Rank 9 payout and ranks 10–15 were not supplied; do not invent prizes.
const rows: [string,string,string,number,number,number|null][] = [
  [ABAYLS_REFERENCE.user,ABAYLS_REFERENCE.code,'T1',1002,1,430844.8],
  ['Jai bharu baba','JL4CS','T5',989,2,70000],
  ['User912348','KTC0T','T1',986,3,35000],
  ['User254436XT','KEYZL','T1',977.5,4,18000],
  ['User437460','JGGDH','T2',968,5,9000],
  ['User552110','HKJ6L','T3',963.5,6,6000],
  ['User311478','','T1',962,7,4000],
  ['User515825','9OEM0','T1',959.5,8,2000],
  ['User484606sg','UYX0G','T1',951,9,null],
];
export function abaylsEntries(ownerId:string): ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`owner-abayls-rank-${i}`,user,code,team,...(i===0?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function abaylsResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-abayls-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points; J Holder C ×2, A Russell VC ×1.5; ABA white, YLS dark.
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['T Moores','WK',1,89,true],['A Sharafu','BAT',0,50,true],
  ['J Holder','AR',1,346,true],['D Shanaka','AR',1,84,true],['M Ali','AR',0,45,true],
  ['A Russell','AR',0,153,true],['D Willey','AR',1,73,true],['L Livingstone','AR',0,8,false],
  ['A Hosein','BOWL',0,43,true],['F Farooqi','BOWL',1,36,false],['R Gleeson','BOWL',0,75,true],
];
export function abaylsFirstTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==ABAYLS_REFERENCE.id || entry.id!=='owner-abayls-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`abayls-t1-p${i}`,name,role,side:sides[side]}));
  const captain=players[2], viceCaptain=players[5];
  if(!captain || !viceCaptain) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:viceCaptain.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===2?2:i===5?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:['ABA','YLS'] as [string,string]};
}