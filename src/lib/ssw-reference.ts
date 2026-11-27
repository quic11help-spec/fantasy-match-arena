import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner-only ST-W vs SS-W (8 Nov) screenshot presentation; never API scoring or settlement. */
export const SSW_REFERENCE = { id: '3b8f6c1e-5a2d-4e7b-9c40-8d1f2a6e7b58', user: 'User159687kL', code: 'B78G5', spots: 115729, prize: '₹45.78 Lakhs', first: 822112, t1: 49 };
/** Current owner-only presentation; historical settlement results stay untouched. */
export const SSW_OWNER_PAYOUTS = { 'owner-ssw-rank-0': 49, 'owner-ssw-rank-1': 100000, 'owner-ssw-t1': 60 };
export const SSW_OWNER_WINNING = Object.values(SSW_OWNER_PAYOUTS).reduce((sum, amount) => sum + amount, 0);
export const SSW_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 822112, wasAmount: 220000 },
  ...([[2,2,100000],[3,3,55000],[4,4,22000],[5,5,15000],[6,6,10000],[7,7,8000],[8,8,4000],[9,9,3000],[10,21,1000],[22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,200,100],[201,7200,60]] as const).map(([from,to,amount]) => ({from,to,amount})),
  { from: 7201, to: 69954, amount: 49, wasTo: 20802 },
];
// Stable screenshot identities: owner T3 is rank 2; T1/T2 receive ₹49.
const rows: [string,string,string,number,number][] = [
  [SSW_REFERENCE.user,SSW_REFERENCE.code,'T2',703,49],[SSW_REFERENCE.user,SSW_REFERENCE.code,'T3',1165,100000],['User772576','13QUX','T18',1154,55000],
  ['Rekha','5DQZU','T3',1150,22000],['User487007JN','','T5',1149.5,15000],['User915192','Q1JG9','T18',1147,10000],['User475206santosh','','T2',1142.5,8000],
];
export function sswEntries(ownerId: string): ContestEntry[] {
  return [...rows.map(([user,code,team],i) => ({ id:`owner-ssw-rank-${i}`,user,code,team,...(i<=1?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:'' })),
    { id:'owner-ssw-t1',user:SSW_REFERENCE.user,code:SSW_REFERENCE.code,team:'T1',userId:ownerId,players:[],captain:'',viceCaptain:'' },
    { id:'ssw-reference-first',user:'User484118xa',code:'ONPRE',team:'T2',players:[],captain:'',viceCaptain:'' }];
}
export function sswResults(): ContestResult[] {
  return [...rows.map(([, , ,points,payout],i) => ({entryId:`owner-ssw-rank-${i}`,points,rank:i===0?31419:i+1,payout})),
    { entryId:'owner-ssw-t1',points:702.5,rank:31420,payout:49 },
    { entryId:'ssw-reference-first',points:1166.5,rank:1,payout:SSW_REFERENCE.first }];
}
// Effective screenshot points; side 0 = ST-W, 1 = SS-W. Gardner C, Perry VC.
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['T Wilson','WK',0,32,true],['L Harris','BAT',0,81,true],['G Voll','BAT',0,25,false],
  ['A Kerr','AR',1,27,true],['A Gardner','AR',1,404,true],['E Perry','AR',1,193.5,true],['De Klerk','AR',0,57,true],['C Bray','AR',1,160,true],
  ['H Darlington','BOWL',0,34,true],['L Bell','BOWL',0,62,true],['S Coyte','BOWL',0,91,true],
];
export function sswFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  // The old first-prize T2 roster does not represent the corrected ₹49 sample; do not invent player scores.
  if (contestId!==SSW_REFERENCE.id || entry.id!=='owner-ssw-rank-1') return null;
  const t3=entry.id==='owner-ssw-rank-1';
  const shownRoster=roster.map((row,i):typeof roster[number]=>t3&&i===5?[row[0],row[1],row[2],129,row[4]]:t3&&i===7?[row[0],row[1],row[2],240,row[4]]:t3&&i===8?['L Cheatle','BOWL',1,17,true]:row);
  const vcIndex=t3?7:5;
  const players=shownRoster.map(([name,role,side],i)=>({id:`ssw-${t3?'t3':'t2'}-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[4]?.id??'',viceCaptain:players[vcIndex]?.id??''},
    scores:shownRoster.map(([name,,,pts],i)=>({name,pts:pts/(i===4?2:i===vcIndex?1.5:1)})),
    dreamIds:players.filter((_,i)=>shownRoster[i]?.[4]).map(p=>p.id), codes:['ST-W','SS-W'] as [string,string], groundFirst: 1 as const }; // SS-W first = white labels, ST-W dark (as reference)
}
