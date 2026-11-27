import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

export const RDCABA15_OWNER = { id: 'a15a6d3c-7b21-4f86-9e0b-15d0a5f2c718', user: 'User390516', code: '', winning: 123268, total: 123758, oldWinning: 0, spots: 30113, prize: '₹11.91 Lakhs' };
export const RDCABA15_OWNER_TIERS: GrowthTier[] = [
  {from:1,to:1,amount:201536,wasAmount:120000},
  ...([[2,2,45000],[3,3,20000],[4,4,10000],[5,5,6000],[6,6,4000],[7,7,3000],[8,8,2500],[9,9,2000],[10,10,1500],[13,15,800],[16,20,600],[21,28,400],[29,38,300],[39,53,200],[54,83,150],[84,155,100],[156,3630,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  {from:3631,to:17086,amount:49,wasTo:10430},
];
// Extra team ranks/points are stable presentation estimates inside the supplied ₹49 band.
export const RDCABA15_EXTRAS = Array.from({length:10},(_,i)=>({team:`T${i+1}`,rank:4100+i*1300,points:720-i*16.5,payout:49}));
const rows: [string,string,string,number,number,number][] = [
  ['User425462','T9XM3','T2',915.5,1,123268],
  [RDCABA15_OWNER.user,'','T11',915.5,1,123268],
  ['User226831wR','GN4FK','T1',912.5,3,15000],
  ['User703066','HKJV6','T1',912.5,3,15000],
  ['User464550WI','E8II5','T1',911.5,5,6000],
  ['Jai mataa di','GAOP4','T1',908.5,6,4000],
  ['User669069ag','2MQ2P','T1',901.5,7,3000],
  ['User648372','0X2AH','T1',898.5,8,2500],
  ['User433796GZ','','T2',896.5,9,2000],
  ['Pradipmahato','IBUQK','T2',895.5,10,1500],
];
export function rdcaba15OwnerEntries(ownerId:string):ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`owner-rdcaba15-rank-${i}`,user,code,team,...(i===1?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}))
    .concat(RDCABA15_EXTRAS.map(({team})=>({id:`owner-rdcaba15-${team.toLowerCase()}`,user:RDCABA15_OWNER.user,code:'',team,userId:ownerId,players:[],captain:'',viceCaptain:''})));
}
export function rdcaba15OwnerResults():ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-rdcaba15-rank-${i}`,points,rank,payout}))
    .concat(RDCABA15_EXTRAS.map(({team,points,rank,payout})=>({entryId:`owner-rdcaba15-${team.toLowerCase()}`,points,rank,payout})));
}
const roster:[string,PlayerRole,0|1,number][] = [
  ['N Pooran','WK',0,246],['S Rutherford','BAT',0,51],['P Walter','BAT',1,172.5],
  ['G Naib','AR',0,88],['A Russell','AR',1,52],['L Livingstone','AR',1,81],['K Paul','AR',0,16],
  ['C Jordan','BOWL',0,37],['R Gleeson','BOWL',1,91],['M Arfan','BOWL',1,41],['A Joseph','BOWL',1,40],
];
export function rdcaba15OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==RDCABA15_OWNER.id || entry.id!=='owner-rdcaba15-rank-1') return null;
  const players=roster.map(([name,role,side],i)=>({id:`rdcaba15-t11-p${i}`,name,role,side:sides[side]}));
  const captain=players[0],vice=players[2];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===0?2:i===2?1.5:1)})),dreamIds:players.filter((_,i)=>i!==6).map(p=>p.id),codes:['RDC','ABA'] as [string,string]};
}