import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only (UTT vs YLS, 10 Nov); stored settlement results remain zero. */
export const UTY_REFERENCE = { id: '9e4a2c71-5b3d-4f86-a0e2-c18d7b6f3a59', user: 'User550203TK', code: 'CUXX1', winning: 454704, ownerExtra: 49 * 2, spots: 65777, prize: '₹25.81 Lakhs' };
// Ranks 11–21 are not in the owner's screenshots, so they stay empty; #8 is a three-way tie.
export const UTY_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 454704, wasAmount: 150000 },
  ...([[2,2,70000],[3,3,35000],[4,4,15000],[5,5,10000],[6,6,5000],[7,7,3000],[8,10,1100],
    [22,28,500],[29,36,400],[37,45,300],[46,55,200],[56,75,150],[76,255,100],[256,4845,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 4846, to: 38905, amount: 49, wasTo: 14065 },
];
// Owner rows: T3 rank 1 (screenshot), T1/T2 placed in the ₹49 band as the owner asked.
const rows: [string,string,string,number,number,number,boolean][] = [
  [UTY_REFERENCE.user,UTY_REFERENCE.code,'T3',807.5,1,454704,true],
  ['User807658eZ','2WP7S','T3',806,2,70000,false],
  ['Jai serr bala jii','EFL8M','T6',801,3,35000,false],
  ['User455253RJ','WBX0Q','T1',799,4,15000,false],
  ['User477886','CDG3Z','T2',795.5,5,10000,false],
  ['User761994','MQQWQ','T2',787,6,5000,false],
  ['Bhomiya ji 45','A30TS','T13',784.5,7,3000,false],
  ['User388238','','T1',780.5,8,1100,false],
  ['Jalindark','K6VH4','T1',780.5,8,1100,false],
  ['Jay sanvariya Seth','FE1WM','T3',780.5,8,1100,false],
  [UTY_REFERENCE.user,UTY_REFERENCE.code,'T1',688.5,12460,49,true],
  [UTY_REFERENCE.user,UTY_REFERENCE.code,'T2',652,27315,49,true],
];
export function utyEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user,code,team,,,,own],i)=>({id:`owner-uty-rank-${i}`,user,code,team,...(own?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function utyResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-uty-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points include C (×2) / VC (×1.5). Side 0 = UTT (dark chips), 1 = YLS (white chips).
const roster: [string,PlayerRole,0|1,number][] = [
  ['A Gous','WK',1,44],['J Clarke','WK',0,43],['T Moores','WK',1,83],
  ['F Zaman','BAT',0,196],['Ali Shah','BAT',0,73],
  ['A Omarzai','AR',0,100],['J Holder','AR',1,36],['D Shanaka','AR',1,12],['K Janat','AR',1,127.5],
  ['A Hosein','BOWL',1,51],['A Afridi','BOWL',0,42],
];
const C = 3, VC = 8;
const NOT_DT = new Set([6, 7]);
/** sides = [match.a.name, match.b.name] with a = UTT, b = YLS; YLS is drawn first like the screenshot. */
export function utyFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==UTY_REFERENCE.id || entry.id!=='owner-uty-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`uty-t3-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[C]?.id??'',viceCaptain:players[VC]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===C?2:i===VC?1.5:1)})),
    dreamIds:players.filter((_,i)=>!NOT_DT.has(i)).map(p=>p.id), codes:['UTT','YLS'] as [string,string], groundFirst:true as const };
}
