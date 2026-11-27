import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only (UAB vs EME, 10 Nov); stored settlement results remain zero. */
export const UAB_REFERENCE = { id: '3d6f9a12-7b4e-4c58-9e21-a5c8f0b7d364', user: 'User775686bx', code: '30XZF', winning: 55000, ownerExtra: 60, spots: 53597, prize: '₹21.07 Lakhs' };
export const UAB_OWNER_PAYOUTS = { 'owner-uab-rank-1': 55000, 'owner-uab-t1': 60 };
export const UAB_OWNER_WINNING = 55060;
// Ranks 10–15 prizes are not in the owner's screenshots, so they stay empty; #8 is a two-way tie.
export const UAB_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 373318.4, wasAmount: 140000 },
  ...([[2,2,55000],[3,3,35000],[4,4,16000],[5,5,8000],[6,6,6000],[7,7,4000],[8,9,2500],
    [16,19,500],[20,24,400],[25,30,300],[31,38,200],[39,48,150],[49,99,100],[100,4320,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 4321, to: 31514, amount: 49, wasTo: 12480 },
];
const rows: [string,string,string,number,number,number|null,boolean][] = [
  ['User770895','V2MKA','T1',1085.5,1,373318.4,false],
  [UAB_REFERENCE.user,UAB_REFERENCE.code,'T2',1078.5,2,55000,true],
  ['User277047eo','RM3WX','T2',1075,3,35000,false],
  ['User345872IA','','T1',1060,4,16000,false],
  ['User872932','OP0AJ','T1',1059.5,5,8000,false],
  ['User551341sY','','T17',1057.5,6,6000,false],
  ['User264608zB','791ZM','T2',1054,7,4000,false],
  ['User441090','FVSVR','T1',1053,8,2500,false],
  ['User696414','C075N','T1',1053,8,2500,false],
  ['User611545Gf','0B5DE','T1',1049,10,null,false],
];
export function uabEntries(ownerId: string): ContestEntry[] {
  return [...rows.map(([user,code,team,,,,own],i)=>({id:`owner-uab-rank-${i}`,user,code,team,...(own?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''})),
    {id:'owner-uab-t1',user:UAB_REFERENCE.user,code:UAB_REFERENCE.code,team:'T1',userId:ownerId,players:[],captain:'',viceCaptain:''}];
}
export function uabResults(): ContestResult[] {
  return [...rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-uab-rank-${i}`,points,rank,payout})),
    {entryId:'owner-uab-t1',points:ownerTeamOneRoster.reduce((total,[,,,effective])=>total+effective,0),rank:122,payout:60}];
}
// Effective screenshot points include C (×2) / VC (×1.5). Side 0 = UAB (white chips), 1 = EME (dark chips).
const roster: [string,PlayerRole,0|1,number][] = [
  ['A Fletcher','WK',0,52],
  ['S Hetmyer','BAT',1,348],['K Pollard','BAT',0,85],['R Powell','BAT',1,103],
  ['C Green','AR',1,43.5],['S Narine','AR',0,42],['T Zaman','AR',0,120],
  ['M Amir','BOWL',0,100],['T Boult','BOWL',1,54],['M Wasim','BOWL',0,-3],['H Razzaq','BOWL',0,141],
];
const C = 1, VC = 4;
const NOT_DT = new Set([4, 5, 9]);
const secondRoster: [string,PlayerRole,0|1,number][] = [
  ['A Fletcher','WK',0,52],['A Donald','WK',0,59],
  ['S Hetmyer','BAT',1,348],['K Pollard','BAT',0,127.5],['R Powell','BAT',1,103],
  ['K Mayers','AR',1,-3],['S Narine','AR',0,42],['S Khan','AR',0,55],
  ['M Amir','BOWL',0,100],['T Boult','BOWL',1,54],['H Razzaq','BOWL',1,141],
];
// Uploaded T1: contributions already include Hetmyer C and Powell VC; owner supplied rank 122.
const ownerTeamOneRoster: [string,PlayerRole,0|1,number][] = [
  ['A Fletcher','WK',0,52],
  ['S Hetmyer','BAT',1,348],['A Hales','BAT',1,10],['K Pollard','BAT',0,85],
  ['R Powell','BAT',1,154.5],['K Nafay','BAT',0,29],
  ['C Green','AR',1,29],['K Mayers','AR',1,-3],['S Narine','AR',0,42],
  ['M Amir','BOWL',0,100],['H Razzaq','BOWL',1,141],
];
/** sides = [match.a.name, match.b.name] with a = UAB, b = EME. */
export function uabFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==UAB_REFERENCE.id || !['owner-uab-rank-0','owner-uab-rank-1','owner-uab-t1'].includes(entry.id)) return null;
  const ownerOne=entry.id==='owner-uab-t1';
  const second=entry.id==='owner-uab-rank-1';
  const shown=ownerOne?ownerTeamOneRoster:second?secondRoster:roster;
  const captain=ownerOne?1:second?2:C, vice=ownerOne?4:second?3:VC;
  const notDt=ownerOne?new Set([2,5,6,7,8]):second?new Set([5,6]):NOT_DT;
  const players=shown.map(([name,role,side],i)=>({id:`uab-${ownerOne?'owner-t1':second?'t2':'t1'}-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[captain]?.id??'',viceCaptain:players[vice]?.id??''},
    scores:shown.map(([name,,,effective],i)=>({name,pts:effective/(i===captain?2:i===vice?1.5:1)})),
    dreamIds:players.filter((_,i)=>!notDt.has(i)).map(p=>p.id), codes:['UAB','EME'] as [string,string] };
}
