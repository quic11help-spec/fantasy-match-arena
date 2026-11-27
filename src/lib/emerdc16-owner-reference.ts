import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

// Owner 16 Nov EME–RDC screenshot: Amma (9W8NK) T1 rank 1, 802 pts, ₹4,16,800. Old RDC–ABA total becomes ₹60.
export const EMERDC16_OWNER = { id: 'e16a6d3c-7b21-4f86-9e0b-16d0a5f2c719', user: 'Amma', code: '9W8NK', winning: 416800, total: 416800, oldWinning: 60, spots: 69483, prize: '₹27.44 Lakhs' };
export const EMERDC16_OWNER_TIERS: GrowthTier[] = [
  {from:1,to:1,amount:416800,wasAmount:260000},
  ...([[2,2,130000],[3,3,75000],[4,4,40000],[5,5,20000],[6,6,10000],[7,7,8000],[8,8,4500],[9,10,3000],[11,15,1500],[16,21,800],[22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,207,100],[208,9002,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  {from:9003,to:38802,amount:49,wasTo:26002},
];
const rows: [string,string,string,number,number,number][] = [
  [EMERDC16_OWNER.user,EMERDC16_OWNER.code,'T1',802,1,416800],
  ['User371719tE','V9WYP','T1',801,2,130000],
  ['User188061','LBXKV','T1',800,3,57500],
  ['User714912yk','','T1',800,3,57500],
  ['User243570wA','WIHRL','T2',799.5,5,20000],
  ['User567198','Z7M7A','T1',798,6,10000],
  ['User953897','DO12R','T1',795.5,7,6250],
  ['User953969gs','3DFQ3','T3',795.5,7,6250],
  ['User275714','PPUMS','T1',794.5,9,3000],
  ['User125719','KN9EY','T2',794.5,9,3000],
];
export function emerdc16OwnerEntries(ownerId:string):ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`owner-emerdc16-rank-${i}`,user,code,team,...(i===0?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function emerdc16OwnerResults():ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-emerdc16-rank-${i}`,points,rank,payout}));
}
// Screenshot order; side 0 = EME (white chips), 1 = RDC. C = S Hetmyer (2x), VC = N Pooran (1.5x). Shown points already include multipliers.
const roster:[string,PlayerRole,0|1,number,boolean][] = [
  ['N Pooran','WK',1,171,true],
  ['S Hetmyer','BAT',0,258,true],['R Powell','BAT',0,25,true],['B King','BAT',1,71,true],['S Rutherford','BAT',1,61,true],['M Waseem','BAT',1,4,false],
  ['C Green','AR',0,13,false],['K Mayers','AR',1,70,true],
  ['N Shah','BOWL',1,37,true],['T Boult','BOWL',0,47,true],['H Razzaq','BOWL',1,45,true],
];
export function emerdc16OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==EMERDC16_OWNER.id || entry.id!=='owner-emerdc16-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`emerdc16-t1-p${i}`,name,role,side:sides[side]}));
  const captain=players[1],vice=players[0];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===1?2:i===0?1.5:1)})),dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:['EME','RDC'] as [string,string]};
}
