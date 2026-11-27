import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only (UTT vs RDC, 9 Nov); stored settlement results remain zero. */
export const UTT_REFERENCE = { id: 'b3d7e1a5-6c2f-4e8a-9b14-7f5c2d9e0a61', user: 'Anjee143', code: '1C3PD', winning: 310520, ownerExtra: 49 * 3, spots: 46500, prize: '₹18.47 Lakhs' };
// Ranks 6–7 and 13–21 are not in the owner's screenshots, so they stay empty; #9/#10 and #11/#12 show tied splits.
export const UTT_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 310520, wasAmount: 90000 },
  ...([[2,2,45000],[3,3,20000],[4,4,14000],[5,5,10000],[8,8,3000],[9,10,2150],[11,12,700],
    [22,28,500],[29,36,450],[37,45,400],[46,56,350],[57,70,300],[71,100,200],[101,3420,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 3421, to: 27864, amount: 49, wasTo: 9882 },
];
// Owner rows: T5 rank 1 (screenshot), T1/T2/T3 placed in the ₹49 band as the owner asked.
const rows: [string,string,string,number,number,number,boolean][] = [
  [UTT_REFERENCE.user,UTT_REFERENCE.code,'T5',811.5,1,310520,true],
  ['User717690jn','1N453','T5',787.5,2,45000,false],
  ['User119680Eu','VXY5K','T2',785.5,3,20000,false],
  ['User402222','','T5',783,4,14000,false],
  ['Killer no 1','2ZHNN','T1',781.5,5,10000,false],
  ['User180119sR','PHM12','T3',772.5,8,3000,false],
  ['Kismat 0786','FTSKQ','T2',768.5,9,2150,false],
  ['User760095','','T1',768.5,9,2150,false],
  ['User762449','','T1',767.5,11,700,false],
  ['Uday','9AUDN','T1',767.5,11,700,false],
  [UTT_REFERENCE.user,UTT_REFERENCE.code,'T1',713,4215,49,true],
  [UTT_REFERENCE.user,UTT_REFERENCE.code,'T2',702.5,6880,49,true],
  [UTT_REFERENCE.user,UTT_REFERENCE.code,'T3',694,9410,49,true],
];
export function uttEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user,code,team,,,,own],i)=>({id:`owner-utt-rank-${i}`,user,code,team,...(own?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function uttResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-utt-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points include C (×2) / VC (×1.5). Side 0 = UTT (white chips), 1 = RDC (dark chips).
const roster: [string,PlayerRole,0|1,number][] = [
  ['P Salt','WK',1,6],['J Clarke','WK',0,69],
  ['F Zaman','BAT',0,105],['S Farhan','BAT',0,40],['S Rutherford','BAT',1,21],['M Waseem','BAT',1,44],['Ali Shah','BAT',0,91],
  ['F Ashraf','AR',0,80],['A Omarzai','AR',0,47],
  ['N Shah','BOWL',1,64.5],['A Afridi','BOWL',0,244],
];
const C = 10, VC = 9;
/** sides = [match.a.name, match.b.name] with a = UTT, b = RDC. */
export function uttFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==UTT_REFERENCE.id || entry.id!=='owner-utt-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`utt-t5-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[C]?.id??'',viceCaptain:players[VC]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===C?2:i===VC?1.5:1)})),
    dreamIds:players.map(p=>p.id), codes:['UTT','RDC'] as [string,string] };
}
