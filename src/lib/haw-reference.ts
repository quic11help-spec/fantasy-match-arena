import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only (AS-W vs HB-W, 10 Nov); stored settlement results remain zero. */
export const HAW_REFERENCE = { id: '5c1e8f2a-9d47-4b3e-a6f1-2e8d7c4b9a10', user: 'User493856YD', code: 'IL448', winning: 1112000, ownerExtra: 60 + 49 * 2, spots: 164235, prize: '₹64.91 Lakhs' };
// Ranks 10, 11 and 16–21 prizes are not visible in the screenshots, so they stay empty.
export const HAW_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 1112000, wasAmount: 520000 },
  ...([[2,2,230000],[3,3,120000],[4,4,60000],[5,5,30000],[6,6,20000],[7,7,15000],[8,8,10000],[9,9,7000],[12,15,1700],
    [22,28,800],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,205,100],[206,16220,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 16221, to: 95204, amount: 49, wasTo: 46820 },
];
const rows: [string,string,string,number,number,number|null,boolean][] = [
  [HAW_REFERENCE.user,HAW_REFERENCE.code,'T4',942.5,1,1112000,true],
  ['User25752700','0L7X0','T33',911,6,20000,false],
  ['User237463','KGTV2','T6',910,7,15000,false],
  ['User721702','UY976','T1',908.5,8,10000,false],
  ['I khodaL ma','VEH9W','T5',907,9,7000,false],
  ['User705264','4JGSB','T1',905.5,10,null,false],
  ['User320437YB','FJTGC','T1',904,12,1700,false],
  ['User724736sC','UKP8U','T1',903,13,1700,false],
  ['User268488','G6P9Y','T1',903,13,1700,false],
  ['User110687','VYDYX','T2',903,13,1700,false],
  ['Chetan lohan','','T1',902,16,null,false],
  [HAW_REFERENCE.user,HAW_REFERENCE.code,'T1',781,8840,60,true],
  [HAW_REFERENCE.user,HAW_REFERENCE.code,'T2',702.5,31460,49,true],
  [HAW_REFERENCE.user,HAW_REFERENCE.code,'T3',688,40275,49,true],
];
export function hawEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user,code,team,,,,own],i)=>({id:`owner-haw-rank-${i}`,user,code,team,...(own?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function hawResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-haw-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points include C (×2) / VC (×1.5). Side 0 = AS-W, 1 = HB-W.
const roster: [string,PlayerRole,0|1,number][] = [
  ['L Lee','WK',1,39],
  ['L Wolvaardt','BAT',0,43],['de Brough','BAT',0,65],['M Bouchier','BAT',0,56],
  ['H Graham','AR',1,52],['T McGrath','AR',0,32],['N Carey','AR',1,322],['M Penna','AR',0,80],
  ['S Ecclestone','BOWL',0,67],['M Strano','BOWL',1,109.5],['L Smith','BOWL',1,77],
];
const C = 6, VC = 9;
/** sides = [match.a.name, match.b.name] with a = AS-W, b = HB-W. */
export function hawFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string], id = HAW_REFERENCE.id, entryId = 'owner-haw-rank-0') {
  if (contestId!==id || entry.id!==entryId) return null;
  const players=roster.map(([name,role,side],i)=>({id:`haw-t4-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[C]?.id??'',viceCaptain:players[VC]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===C?2:i===VC?1.5:1)})),
    dreamIds:players.map(p=>p.id), codes:['AS-W','HB-W'] as [string,string] };
}
