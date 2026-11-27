import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Uploaded NZ–IND 13 Nov screenshot presentation; never provider scoring or automatic settlement. */
export const NZIND13_REFERENCE = { id: '7d13a0c4-2b6e-4f1a-9c58-13e0b2a6d913', user: 'User882533', code: '', winning: 620000, spots: 312555, prize: '₹1.22 Crores' };
export const NZIND13_OLD_WINNING = 60;
// Owner extra teams: ₹60 band 4,991–48,600 and ₹49 band 48,601–168,048; points/ranks estimated, rosters never shown.
const NZIND13_OWNER_EXTRAS: { team: string; rank: number; points: number; payout: number }[] = [
  { team: 'T2', rank: 21846, points: 1402, payout: 60 },
  { team: 'T3', rank: 37215, points: 1356.5, payout: 60 },
  { team: 'T4', rank: 63907, points: 1301, payout: 49 },
  { team: 'T1', rank: 102384, points: 1248.5, payout: 49 },
  { team: 'T5', rank: 129552, points: 1214.5, payout: 49 },
  { team: 'T6', rank: 151230, points: 1190, payout: 49 },
];
export const NZIND13_OWNER_TOTAL = 620000 + NZIND13_OWNER_EXTRAS.reduce((s, x) => s + x.payout, 0);
export const NZIND13_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 1888688, wasAmount: 1550000 },
  ...([[2,2,620000],[3,3,300000],[4,4,150000],[5,5,80000],
    [23,33,1700],[34,55,1000],[56,100,700],[101,190,400],[191,490,200],[491,4990,100],[4991,48600,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 48601, to: 168048, amount: 49, wasTo: 140400 },
];
// Ranks 6–22 were not supplied; do not invent prizes.
const rows: [string,string,string,number,number,number][] = [
  ['User453179CF','5A073','T2',1794.5,1,1888688],
  [NZIND13_REFERENCE.user,'','T7',1787,2,620000],
  ['Premravi','R9W5S','T1',1744.5,3,300000],
  ['draj','RB3S3','T9',1736.5,4,150000],
  ['User572172bC','Y038D','T3',1721.5,5,80000],
];
const extraId = (team: string) => `owner-nzind13-${team.toLowerCase()}`;
export function nzind13Entries(ownerId:string): ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`owner-nzind13-rank-${i}`,user,code,team,...(i===1?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}))
    .concat(NZIND13_OWNER_EXTRAS.map(x=>({id:extraId(x.team),user:NZIND13_REFERENCE.user,code:'',team:x.team,userId:ownerId,players:[],captain:'',viceCaptain:''})));
}
export function nzind13Results(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-nzind13-rank-${i}`,points,rank,payout}))
    .concat(NZIND13_OWNER_EXTRAS.map(x=>({entryId:extraId(x.team),points:x.points,rank:x.rank,payout:x.payout})));
}
// Owner T7 screenshot (effective points): M Henry C, M Fisher VC; NZ white chips (side 0), IND dark (side 1).
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['T Seifert','WK',0,124,true],['W Young','BAT',0,231,true],
  ['N Dhir','AR',1,87,true],['A Patel','AR',1,132,true],
  ['A Singh','BOWL',1,62,false],['K Jamieson','BOWL',0,101,true],['K Clarke','BOWL',0,44,false],['M Henry','BOWL',0,590,true],
  ['A Nabi','BOWL',1,112,true],['G Brar','BOWL',1,106,true],['M Fisher','BOWL',0,198,true],
];
const C=7, VC=10;
export function nzind13FirstTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==NZIND13_REFERENCE.id || entry.id!=='owner-nzind13-rank-1') return null;
  const players=roster.map(([name,role,side],i)=>({id:`nzind13-t7-p${i}`,name,role,side:sides[side]}));
  const captain=players[C], viceCaptain=players[VC];
  if(!captain || !viceCaptain) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:viceCaptain.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===C?2:i===VC?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:['NZ','IND'] as [string,string]};
}
