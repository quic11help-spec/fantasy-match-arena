import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Account-scoped screenshot display, never a provider scoring or settlement input. */
export const STWMSW16 = {
  id: 'bd16a040-ace6-46d8-84ba-0da533d42216',
  viewerId: '322d9bf0-a1f0-4892-ad8c-19f5e91dc706',
  winning: 1107328, ownerContestId: 'bd16a040-ace6-46d8-84ba-0da533d42217', spots: 177168, prize: '₹70.24 Lakhs',
};
export const STWMSW16_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 1107328, wasAmount: 800000 },
  ...([[2,2,300000],[3,3,150000],[4,4,60000],[5,5,35000],[6,6,20000],
    [7,7,12000],[8,8,6000],[9,9,4000],[11,14,2500],[22,31,1500],
    [32,51,1000],[52,91,600],[92,171,400],[172,371,200],[372,3371,100],
    [3372,25206,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  {from:25207,to:97894,amount:49,wasTo:72806},
];
const rows: [string,string,string,number,number,number][] = [
  ['Rajnikanth','APX4J','T1',1273,1,1107328],
  ['Hare Krishna 111','XGIR6','T1',1257,2,300000],
  ['User225098PW','T5E6A','T2',1244.5,3,150000],
  ['User584569','7URPW','T1',1243.5,4,60000],
  ['Jay momay ma','','T1',1240.5,5,35000],
  ['User456322yc','JA0KK','T6',1212,6,20000],
  ['User929494gl','7RV51','T2',1211,7,12000],
  ['User290922','GDSKW','T14',1209.5,8,6000],
  ['I khodaL ma','VEH9W','T11',1209,9,4000],
  ['User790864VM','V7M3M','T1',1207,10,0],
  ['Bhomiya ji 45','A30TS','T11',1206,11,2500],
  ['Prasad2309','','T3',1200.5,12,2500],
  ['User185734NA','C3NCF','T2',1195,13,2500],
  ['User544968Jp','','T1',1188,14,2500],
];
export function stwmsw16Entries(): ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`stwmsw16-rank-${i}`,user,code,team,
    ...(i===0?{userId:STWMSW16.viewerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function stwmsw16Results(): ContestResult[] {
  return rows.map(([,,,points,rank,payout],i)=>({entryId:`stwmsw16-rank-${i}`,points,rank,payout:i===9?null:payout}));
}
const roster: [string,PlayerRole,0|1,number][] = [
  ['A Jones','WK',1,49],['M Lanning','BAT',1,75],['A Learoyd','BAT',0,57],['G Voll','BAT',0,55],
  ['De Klerk','AR',0,108],['N Hancock','AR',0,151],['C Dean','AR',1,83],['D Gibson','AR',1,93],
  ['K Garth','BOWL',1,118],['S Bates','BOWL',0,80],['G Prestwidge','BOWL',0,404],
];
export function stwmsw16Team(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(!isStwmsw16(contestId) || entry.id!=='stwmsw16-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`stwmsw16-p${i}`,name,role,side:sides[side]}));
  return {entry:{...entry,players,captain:players[10]?.id??'',viceCaptain:players[1]?.id??''},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===10?2:i===1?1.5:1)})),
    dreamIds:players.map(p=>p.id),codes:['ST-W','MS-W'] as [string,string]};
}
function isStwmsw16(id:string){return id===STWMSW16.id||id===STWMSW16.ownerContestId;}
