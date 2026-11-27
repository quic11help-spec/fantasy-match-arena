import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only (ABA vs EME, 9 Nov); stored settlement results remain zero. */
export const ABA_REFERENCE = { id: 'f7c2a9d4-3b6e-4a1f-9d58-6e2b7c4a1f93', user: 'KHODIYAR MAA', code: '9RXEV', winning: 320704, spots: 45167, prize: '₹17.87 Lakhs' };
// Ranks 9–15 are not in the owner's screenshots, so they stay empty; #7/#8 split ₹5,500 (₹2,750 each, as shown).
export const ABA_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 320704, wasAmount: 120000 },
  ...([[2,2,45000],[3,3,20000],[4,4,10000],[5,5,6000],[6,6,4000],[7,7,3000],[8,8,2500],
    [16,20,600],[21,28,400],[29,38,300],[39,53,200],[54,83,150],[84,155,100],[156,3630,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 3631, to: 26814, amount: 49, wasTo: 10430 },
];
const rows: [string,string,string,number,number,number][] = [
  [ABA_REFERENCE.user,ABA_REFERENCE.code,'T1',938,1,320704],
  ['User195957gK','36LKO','T1',935,2,45000],
  ['Munna bhai','A3IQ4','T4',933,3,15000],
  ['User582668','Z9YCK','T2',933,3,15000],
  ['User107285pr','JGROX','T3',930,5,6000],
  ['Imran khan','D0BX2','T1',927,6,4000],
  ['User611555','7H6KT','T1',925,7,2750],
  ['User445208','','T1',925,7,2750],
  ['User272953','YWXD2','T1',914,9,0],
];
export function abaEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`owner-aba-rank-${i}`,user,code,team,...(i===0?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function abaResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-aba-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points include C (×2) / VC (×1.5). Side 0 = ABA (dark chips), 1 = EME (white chips).
const roster: [string,PlayerRole,0|1,number][] = [
  ['K Perera','WK',1,44],
  ['S Hetmyer','BAT',1,4],['A Hales','BAT',1,36],['R Powell','BAT',1,17],['P Walter','BAT',0,364],['T Kohler-Cadmore','BAT',0,60],
  ['K Mayers','AR',1,177],['A Russell','AR',0,65],
  ['R Gleeson','BOWL',1,82],['S Irshad','BOWL',0,9],['A Joseph','BOWL',0,80],
];
const C = 4, VC = 6;
/** sides = [match.a.name, match.b.name] with a = ABA, b = EME. */
export function abaFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==ABA_REFERENCE.id || entry.id!=='owner-aba-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`aba-t1-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[C]?.id??'',viceCaptain:players[VC]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===C?2:i===VC?1.5:1)})),
    dreamIds:players.map(p=>p.id), codes:['ABA','EME'] as [string,string], groundFirst: 1 as const };
}
