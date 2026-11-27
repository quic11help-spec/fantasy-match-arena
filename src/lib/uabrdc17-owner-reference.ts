import type { ContestEntry, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

// Owner 17 Nov UAB–RDC screenshot: owner T2 rank 1 (914.5 pts, ₹4,32,480), owner T1 in the ₹49 band. Old RDC–ABA total becomes ₹60.
export const UABRDC17_OWNER = { id: 'b17a6d3c-7b21-4f86-9e0b-17d0a5f2c720', user: 'User011521', code: 'NBKDP', winning: 432480, t1Winning: 49, total: 432529, oldWinning: 60, spots: 71678, prize: '₹28.22 Lakhs' };
export const UABRDC17_OWNER_TIERS: GrowthTier[] = [
  {from:1,to:1,amount:432480,wasAmount:260000},
  ...([[2,2,130000],[3,3,75000],[4,4,40000],[5,5,20000],[6,6,10000],[7,7,8000],[8,8,4500],[9,10,3500],[11,15,1500],[16,21,800],[22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,207,100],[208,9002,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  {from:9003,to:40082,amount:49,wasTo:26002},
];
// Screenshot order; side 0 = UAB (white chips), 1 = RDC. C = B King (2x), VC = S Khan (1.5x). Shown points already include multipliers.
const roster:[string,PlayerRole,0|1,number,boolean][] = [
  ['N Pooran','WK',1,48,true],['A Fletcher','WK',0,28,true],['A Khan','WK',0,51,true],
  ['B King','BAT',1,276,true],['S Rutherford','BAT',1,82,true],
  ['G Naib','AR',1,0,false],['S Narine','AR',0,37,true],['S Khan','AR',0,259.5,true],
  ['C Jordan','BOWL',1,44,true],['D Chameera','BOWL',1,45,true],['Afzal Khan','BOWL',0,44,true],
];
export function uabrdc17OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==UABRDC17_OWNER.id || entry.id!=='owner-uabrdc17-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`uabrdc17-t2-p${i}`,name,role,side:sides[side]}));
  const captain=players[3],vice=players[7];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===3?2:i===7?1.5:1)})),dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:['UAB','RDC'] as [string,string]};
}
