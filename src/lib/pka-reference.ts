import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Owner screenshot presentation only (KNY vs PKA, 9 Nov); stored settlement results remain zero. */
export const PKA_REFERENCE = { id: 'd4a7e2b1-6c3f-4e8a-9b15-2f7c8e1a9d36', user: 'User873059', code: 'DX3QF', winning: 282720, spots: 46636, prize: '₹18.81 Lakhs' };
// Ranks 6 and 8–9 are inferred from the tied screenshot payouts (₹40,400 ×5, ₹3,500 ×2).
export const PKA_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 282720, wasAmount: 220000 },
  ...([[2,2,100000],[3,3,55000],[4,4,22000],[5,5,15000],[6,6,10000],[7,7,8000],[8,8,4000],[9,9,3000],
    [22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,200,100],[201,7200,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 7201, to: 25922, amount: 49, wasTo: 20802 },
];
const rows: [string,string,string,number,number,number][] = [
  [PKA_REFERENCE.user,PKA_REFERENCE.code,'T1',1427,1,282720],
  ['User213262xa','AVNPV','T1',1416,2,40400],
  ['User271744','1ECB1','T1',1416,2,40400],
  ['User276022','LOX49','T2',1416,2,40400],
  ['User800420','8ULQ3','T3',1416,2,40400],
  ['User974947bd','','T11',1416,2,40400],
  ['User271744','1ECB1','T9',1415.5,7,8000],
  ['User455562','ZU6VF','T3',1414.5,8,3500],
  ['User213990','1UXPL','T1',1414.5,8,3500],
  ['User922001','3DMD6','T1',1413.5,10,0],
];
export function pkaEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`owner-pka-rank-${i}`,user,code,team,...(i===0?{userId:ownerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function pkaResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`owner-pka-rank-${i}`,points,rank,payout}));
}
// Effective screenshot points include C (×2) / VC (×1.5). Side 0 = PKA (white chips), 1 = KNY.
const roster: [string,PlayerRole,0|1,number][] = [
  ['D Dumre','WK',1,56],['K Bhurtel','BAT',0,410],['Y Samra','BAT',0,204],
  ['M Hasan','AR',0,189],['P Sarraf','AR',1,62],['A Islam','AR',1,70],['D Lakshan','AR',0,79],['C Karunaratne','AR',0,99],
  ['S Kami','BOWL',1,105],['B Khatri','BOWL',1,101],['M Watt','BOWL',1,52],
];
/** sides = [match.a.name, match.b.name] with a = KNY, b = PKA. */
export function pkaFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==PKA_REFERENCE.id || entry.id!=='owner-pka-rank-0') return null;
  const names: [string,string] = [sides[1], sides[0]];
  const players=roster.map(([name,role,side],i)=>({id:`pka-t1-p${i}`,name,role,side:names[side]}));
  return { entry:{...entry,players,captain:players[1]?.id??'',viceCaptain:players[3]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===1?2:i===3?1.5:1)})),
    dreamIds:players.map(p=>p.id), codes:['KNY','PKA'] as [string,string], groundFirst:true as const };
}
