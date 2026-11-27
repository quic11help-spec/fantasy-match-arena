import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import green from '@/assets/bhw-players/green.png.asset.json';
import graham from '@/assets/bhw-players/graham.png.asset.json';
import prendergast from '@/assets/bhw-players/prendergast.png.asset.json';
import knott from '@/assets/bhw-players/knott.png.asset.json';
import henry from '@/assets/bhw-players/henry.png.asset.json';
import harris from '@/assets/bhw-players/harris.png.asset.json';
import hamilton from '@/assets/bhw-players/hamilton.png.asset.json';
import glenn from '@/assets/bhw-players/glenn.png.asset.json';
/** Owner-only screenshot presentation; never API scoring or settlement. */
export const BHW_REFERENCE = { id: '452c763d-7e96-4c47-92ea-3429d083e8b7', user: 'User365732', code: 'STJ8S', spots: 98985, prize: '₹39.11 Lakhs', winning: 627456 };
export const BHW_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 627456, wasAmount: 300000 },
  ...([[2,2,150000],[3,3,80000],[4,4,50000],[5,5,25000],[22,28,700],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,185,100],[186,10450,60]] as const).map(([from,to,amount]) => ({from,to,amount})),
  { from: 10451, to: 56900, amount: 49, wasTo: 30170 },
];
const rows: [string,string,string,number,number][] = [
  [BHW_REFERENCE.user,BHW_REFERENCE.code,'T2',974,627456],['User480201iX','RCLFG','T1',958,150000],['User326900LZ','E7H1O','T8',955,80000],['User481027Vb','N0ILX','T1',948,50000],['User124880','I3Y0D','T15',945,25000],
];
export function bhwEntries(ownerId: string): ContestEntry[] {
  return [...rows.map(([user,code,team],i) => ({ id: `owner-bhw-rank-${i}`,user,code,team,...(i===0 ? {userId:ownerId} : {}),players:[],captain:'',viceCaptain:'' })),
    {id:'owner-bhw-t1',user:BHW_REFERENCE.user,code:BHW_REFERENCE.code,team:'T1',userId:ownerId,players:[],captain:'',viceCaptain:''}];
}
export function bhwResults(): ContestResult[] {
  return [...rows.map(([, , ,points,payout],i) => ({entryId:`owner-bhw-rank-${i}`,points,rank:i+1,payout})),
    {entryId:'owner-bhw-t1',points:684,rank:24876,payout:49}];
}
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['G Redmayne','WK',0,16,false],['M Green','BAT',1,48,true],['H Graham','AR',1,171,true],['O Prendergast','AR',0,96,true],['C Knott','AR',0,30,false],['C Henry','AR',1,37,false],['G Harris','AR',0,58,true],['L Hamilton','BOWL',0,134,true],['L Smith','BOWL',1,66,true],['S Glenn','BOWL',1,50,true],['L Bassingthwaighte','BOWL',0,268,true],
];
const photos: Record<string,string> = { 'M Green':green.url,'H Graham':graham.url,'O Prendergast':prendergast.url,'C Knott':knott.url,'C Henry':henry.url,'G Harris':harris.url,'L Hamilton':hamilton.url,'S Glenn':glenn.url };
export function bhwFirstTeam(contestId: string,entry: ContestEntry,sides: [string,string]) {
  if (contestId!==BHW_REFERENCE.id || entry.id!=='owner-bhw-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`bhw-t2-p${i}`,name,role,side:sides[side],...(photos[name]?{image:photos[name]}:{})}));
  return {entry:{...entry,players,captain:players[10]?.id??'',viceCaptain:players[2]?.id??''},scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===10?2:i===2?1.5:1)})),dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:['BH-W','HB-W'] as [string,string]};
}