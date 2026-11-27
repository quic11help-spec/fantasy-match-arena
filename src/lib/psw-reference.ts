import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import knight from '@/assets/stw-players/knight.png.asset.json';
import devine from '@/assets/stw-players/devine.png.asset.json';
import king from '@/assets/stw-players/king.png.asset.json';
import deKlerk from '@/assets/ssw-players/de-klerk.png.asset.json';
import bell from '@/assets/ssw-players/l-bell.png.asset.json';
import sana from '@/assets/psw-players/f-sana.png.asset.json';
import bates from '@/assets/psw-players/s-bates.png.asset.json';

/** Owner screenshot presentation only (PS-W vs ST-W, 11 Nov); stored settlement results remain zero. */
export const PSW_REFERENCE = { id: 'a7d2e94b-3c1f-4b68-8e57-2f9c0b6d4e13', user: 'User920849', code: '4N8OP', winning: 1381904, ownerExtra: 49, spots: 210197, prize: '₹82.55 Lakhs' };
export const PSW_OWNER_WINNING = 1381953;
// Owner chose "apne hisaab se" for the ₹49 team: rank and points are fixed here, never reshuffled.
const PSW_OWNER_T1 = { rank: 58736, points: 764.5 };
// Ranks 9–15 are not in the screenshots, so they stay empty; #4 is a two-way tie (₹90,000 + ₹45,000 shared).
export const PSW_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 1381904, wasAmount: 750000 },
  ...([[2,2,300000],[3,3,180000],[4,4,90000],[5,5,45000],[6,6,25000],[7,7,10000],[8,8,7000],
    [16,20,1500],[21,30,1000],[31,50,600],[51,90,400],[91,170,200],[171,1400,100],[1401,23400,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 23401, to: 119184, amount: 49, wasTo: 67600 },
];
export const PSW_SCREENSHOT_ROWS = (): [string,string,string,number,number,number][] => rows.map(r=>[r[0],r[1],r[2],r[3],r[4],r[5]]);
const rows: [string,string,string,number,number,number,boolean][] = [
  [PSW_REFERENCE.user,PSW_REFERENCE.code,'T2',976.5,1,1381904,true],
  ['User236418Hy','26B3Z','T10',971.5,2,300000,false],
  ['Sunil 370400','KUDDC','T7',965.5,3,180000,false],
  ['User196922','DFO55','T10',964.5,4,67500,false],
  ['User780626il','IRDZ2','T2',964.5,4,67500,false],
  ['User811559','USLUT','T3',963.5,6,25000,false],
  ['Shree siddh baba k...','','T3',962.5,7,10000,false],
  ['User829574','','T5',956.5,8,7000,false],
];
export function pswEntries(ownerId: string): ContestEntry[] {
  return [...rows.map(([user,code,team,,,,own],i)=>({id:`owner-psw-rank-${i}`,user,code,team,...(own?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''})),
    {id:'owner-psw-t1',user:PSW_REFERENCE.user,code:PSW_REFERENCE.code,team:'T1',userId:ownerId,players:[],captain:'',viceCaptain:''}];
}
export function pswResults(): ContestResult[] {
  return [...rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-psw-rank-${i}`,points,rank,payout})),
    {entryId:'owner-psw-t1',points:PSW_OWNER_T1.points,rank:PSW_OWNER_T1.rank,payout:49}];
}
// Effective screenshot points (H Knight C ×2, A Learoyd VC ×1.5). Side 0 = PS-W (white chips), 1 = ST-W (dark chips).
const roster: [string,PlayerRole,0|1,number,boolean,string?][] = [
  ['K Mack','BAT',0,59,true],['A Learoyd','BAT',1,136.5,true],['M Hinkley','BAT',0,56,true],['H Knight','BAT',1,270,true,knight.url],
  ['De Klerk','AR',1,83,true,deKlerk.url],['S Devine','AR',0,109,true,devine.url],['F Sana','AR',0,55,true,sana.url],
  ['S Bates','BOWL',1,50,true,bates.url],['A King','BOWL',0,48,false,king.url],['L Bell','BOWL',1,44,false,bell.url],['C Ainsworth','BOWL',0,66,true],
];
const C = 3, VC = 1;
/** sides = [match.a.name, match.b.name] with a = PS-W, b = ST-W. */
export function pswFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string], id: string = PSW_REFERENCE.id, firstEntry = 'owner-psw-rank-0') {
  if (contestId!==id || entry.id!==firstEntry) return null;
  const players=roster.map(([name,role,side,,,image],i)=>({id:`psw-t2-p${i}`,name,role,side:sides[side],...(image?{image}:{})}));
  return { entry:{...entry,players,captain:players[C]!.id,viceCaptain:players[VC]!.id},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===C?2:i===VC?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]![4]).map(p=>p.id), codes:['PS-W','ST-W'] as [string,string] };
}
