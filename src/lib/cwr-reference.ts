import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only (CWR vs KMG, 9 Nov); stored settlement results remain zero. */
export const CWR_REFERENCE = { id: 'e5b8f3c2-7d4a-4f9b-8c26-3a8d9f2b0e47', user: 'User767497', code: 'BYRIV', winning: 216448, spots: 36915, prize: '₹14.58 Lakhs' };
// Ranks 9–21 are not in the owner's screenshots, so they stay empty.
export const CWR_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 216448, wasAmount: 160000 },
  ...([[2,2,80000],[3,3,40000],[4,4,20000],[5,5,15000],[6,6,8000],[7,7,4000],[8,8,2500],
    [22,28,500],[29,36,400],[37,45,300],[46,55,200],[56,75,150],[76,117,100],[118,5400,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 5401, to: 20208, amount: 49, wasTo: 15600 },
];
const rows: [string,string,string,number,number,number][] = [
  [CWR_REFERENCE.user,CWR_REFERENCE.code,'T1',1203,1,216448],
  ['User852265','','T7',1178,2,60000],
  ['S h s','TG4DQ','T14',1178,2,60000],
  ['User536146uQ','AR78W','T2',1167,4,20000],
  ['S h s','TG4DQ','T13',1158,5,15000],
  ['User495166pV','FX8XM','T1',1146.5,6,8000],
  ['Jaga','91Q71','T4',1142,7,4000],
  ['User272518','G6RFY','T4',1128,8,2500],
  ['User899697wn','AC9Y4','T1',1127,9,0],
];
export function cwrEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`owner-cwr-rank-${i}`,user,code,team,...(i===0?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function cwrResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-cwr-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points include C (×2) / VC (×1.5). Side 0 = CWR (white chips), 1 = KMG.
const roster: [string,PlayerRole,0|1,number][] = [
  ['A Saud','WK',0,43],['K Mishara','BAT',0,72],
  ['S Raza','AR',0,85],['D Mousley','AR',0,92],['R Bopara','AR',0,99],['K KC','AR',1,76],['S Yadav','AR',1,75],['S Arachchige','AR',1,270],
  ['K Aire','BOWL',0,90],['R Khan','BOWL',1,106],['R Dhakal','BOWL',0,195],
];
const C = 7, VC = 10;
/** sides = [match.a.name, match.b.name] with a = CWR, b = KMG. */
export function cwrFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==CWR_REFERENCE.id || entry.id!=='owner-cwr-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`cwr-t1-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[C]?.id??'',viceCaptain:players[VC]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===C?2:i===VC?1.5:1)})),
    dreamIds:players.map(p=>p.id), codes:['CWR','KMG'] as [string,string] };
}
