import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only (RDC vs UAB, 11 Nov); stored settlement results remain zero. */
export const RDC_REFERENCE = { id: 'c4e8b1d7-5a2f-4e93-8b06-1d7f3a9c2e58', user: 'User766449', code: 'QTEPB', winning: 591408, spots: 82221, prize: '₹32.61 Lakhs' };
export const RDC_OWNER_WINNING = 591408;
// Ranks 10–15 are not in the screenshots, so they stay empty; #8 is a two-way tie (₹1,750 each).
export const RDC_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 591408, wasAmount: 190000 },
  ...([[2,2,70000],[3,3,35000],[4,4,18000],[5,5,9000],[6,6,6000],[7,7,4000],[8,9,1750],
    [16,19,500],[20,24,400],[25,34,300],[35,64,200],[65,164,150],[165,564,100],[565,5787,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 5788, to: 49427, amount: 49, wasTo: 16667 },
];
const rows: [string,string,string,number,number,number,boolean][] = [
  [RDC_REFERENCE.user,RDC_REFERENCE.code,'T1',944,1,591408,true],
  ['happy239','','T9',931,2,70000,false],
  ['User107174','','T2',910,3,35000,false],
  ['User772806qo','54661','T1',908.5,4,18000,false],
  ['User623692Lj','XJHN2','T1',905,5,9000,false],
  ['User750968','Z8EAN','T1',901.5,6,6000,false],
  ['User576205lu','V06IE','T1',901,7,4000,false],
  ['User101370cP','Y1HVZ','T1',899.5,8,1750,false],
  ['User987255','57J77','T8',899.5,8,1750,false],
];
export function rdcEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user,code,team,,,,own],i)=>({id:`owner-rdc-rank-${i}`,user,code,team,...(own?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function rdcResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-rdc-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points (S Khan C ×2, S Rutherford VC ×1.5). Side 0 = RDC (white chips), 1 = UAB (dark chips).
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['P Salt','WK',0,62,true],['A Donald','WK',1,22,false],
  ['S Rutherford','BAT',0,165,true],['K Nafay','BAT',1,77,true],['M Waseem','BAT',0,107,true],
  ['G Naib','AR',0,64,true],['S Narine','AR',1,21,false],['S Khan','AR',1,316,true],['K Paul','AR',0,37,true],
  ['M Theekshana','BOWL',0,35,false],['N Thushara','BOWL',1,38,true],
];
const C = 7, VC = 2;
/** sides = [match.a.name, match.b.name] with a = RDC, b = UAB. */
export function rdcFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==RDC_REFERENCE.id || entry.id!=='owner-rdc-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`rdc-t1-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[C]!.id,viceCaptain:players[VC]!.id},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===C?2:i===VC?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]![4]).map(p=>p.id), codes:['RDC','UAB'] as [string,string] };
}
