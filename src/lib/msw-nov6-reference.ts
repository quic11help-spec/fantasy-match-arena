import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Account-scoped screenshot presentation; no provider scoring or settlement. */
export const MSW_NOV6_REFERENCE = {
  id: '76d1a040-ace6-46d8-84ba-0da533d42216',
  viewerId: '8a4cf892-b04b-47bc-90bb-73210b8e7700',
  user: 'User770620YF', code: 'D7NA8', winning: 1039040, extra: 49,
  spots: 155463, prize: '₹61.15 Lakhs',
};
// Ranks 6–21 were not supplied; do not invent their prizes.
export const MSW_NOV6_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 1039040, wasAmount: 600000 },
  ...([[2,2,270000],[3,3,120000],[4,4,60000],[5,5,30000],
    [22,28,800],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,206,100],[207,18001,60]] as const)
    .map(([from,to,amount])=>({from,to,amount})),
  { from: 18002, to: 87841, amount: 49, wasTo: 52001 },
];
const rows: [string,string,string,number,number,number,boolean][] = [
  [MSW_NOV6_REFERENCE.user,MSW_NOV6_REFERENCE.code,'T1',1094.5,1,1039040,true],
  [MSW_NOV6_REFERENCE.user,MSW_NOV6_REFERENCE.code,'T2',645,144959,49,true],
  ['User739480ho','CKF95','T1',1082.5,2,270000,false],
  ['User632598','','T2',1078.5,3,120000,false],
  ['MSP Bhavesh27','','T2',1074,4,60000,false],
  ['RUHUL ALEYA','XBJR6','T3',1071.5,5,30000,false],
  ['Arvind9889','RHBGC','T3',1070,6,0,false],
];
export function mswNov6Entries(): ContestEntry[] {
  return rows.map(([user,code,team,,,,own],i)=>({id:`msw-nov6-rank-${i}`,user,code,team,
    ...(own?{userId:MSW_NOV6_REFERENCE.viewerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function mswNov6Results(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`msw-nov6-rank-${i}`,points,rank,payout:i===6?null:payout}));
}
// Effective screenshot values; first side MS-W (white), second SS-W (dark).
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['A Jones','WK',0,70,true],['M Lanning','BAT',0,6,false],
  ['A Kerr','AR',1,65,true],['A Gardner','AR',1,154.5,true],['A Sutherland','AR',0,86,true],
  ['E Perry','AR',1,386,true],['E Burns','AR',1,57,true],['C Dean','AR',0,85,true],['D Gibson','AR',0,61,true],
  ['L Cheatle','BOWL',1,64,true],['S Day','BOWL',0,60,true],
];
export function mswNov6FirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId!==MSW_NOV6_REFERENCE.id || entry.id!=='msw-nov6-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`msw-nov6-p${i}`,name,role,side:sides[side]}));
  return { entry:{...entry,players,captain:players[5]?.id??'',viceCaptain:players[3]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===5?2:i===3?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id), codes:['MS-W','SS-W'] as [string,string] };
}