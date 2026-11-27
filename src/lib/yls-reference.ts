import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only; stored settlement results remain zero. */
export const YLS_REFERENCE = { id: 'c9628fd1-a5c9-4f13-9c84-79db213b9e67', user: 'Sumit123', code: 'E0K7D', winning: 116900, spots: 30000, prize: '₹11.76 Lakhs' };
export const YLS_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 211800, wasAmount: 55000 },
  ...([[2,2,22000],[3,3,10000],[4,4,5000],[5,5,2500],[6,6,1500],[7,7,1200],
    [22,28,500],[29,36,400],[37,45,300],[46,55,200],[56,70,150],[71,90,100],[91,1800,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 1801, to: 18003, amount: 49, wasTo: 5203 },
];
const rows: [string,string,string,number,number,number][] = [
  [YLS_REFERENCE.user,YLS_REFERENCE.code,'T1',873.5,1,116900],
  ['User729771','5HYXL','T1',873.5,1,116900],
  ['User237274Rb','A6IBY','T2',857,3,10000],
  ['User404287','91D4G','T1',855.5,4,5000],
  ['Dunda maroti','WEGVT','T1',840,5,2000],
  ['User421318nm','3WII2','T2',840,5,2000],
  ['User344698','','T1',835,7,1200],
];
export function ylsEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`owner-yls-rank-${i}`,user,code,team,...(i===0?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function ylsResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-yls-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points include captain/vice-captain multipliers. Side 0 is YLS.
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['A Gous','WK',0,26,true],['S Hetmyer','BAT',1,202.5,true],['R Powell','BAT',1,30,true],['J Vince','BAT',0,29,false],
  ['J Holder','AR',0,66,true],['K Mayers','AR',1,46,true],['D Shanaka','AR',0,284,true],['K Janat','AR',0,21,false],
  ['T Boult','BOWL',1,45,true],['H Viljoen','BOWL',1,53,true],['H Razzaq','BOWL',1,71,true],
];
export function ylsFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==YLS_REFERENCE.id || entry.id!=='owner-yls-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`yls-t1-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[6]?.id??'',viceCaptain:players[1]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===6?2:i===1?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id), codes:['YLS','EME'] as [string,string] };
}