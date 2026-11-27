import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';

/** Screenshot presentation only; frozen settlement payouts remain zero. */
export const HBWSTW21_OWNER = {
  id: 'b21c5e2b-4d3f-4b8e-9a61-21d0c5ab5a21',
  ownerId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0',
  winning: 332896, refund: 49, spots: 54057, prize: '₹21.32 Lakhs',
};
// Ranks 6–21 were not visible in the supplied screenshots.
export const HBWSTW21_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 332896, wasAmount: 220000 },
  ...([[2,2,100000],[3,3,55000],[4,4,22000],[5,5,15000],[22,28,600],[29,36,500],[37,45,400],
    [46,55,300],[56,105,200],[106,200,100],[201,7200,60]] as const).map(([from,to,amount]) => ({from,to,amount})),
  { from: 7201, to: 30018, amount: 49, wasTo: 20802 },
];
const podium = [
  ['User799103', 'OEP3G', 'T2', 858.5, 1, 332896],
  ['ABCDE', 'EE89Z', 'T1', 857.5, 2, 100000],
  ['User265878jf', '4KGWC', 'T2', 833.5, 3, 55000],
  ['User188403vK', 'IOIO9', 'T18', 832, 4, 22000],
  ['User393992Gg', 'XD1H4', 'T2', 831, 5, 15000],
] as const;
export const HBWSTW21_T1 = { points: 688.5, rank: 9420, payout: 49 };
function field() {
  return winningReferenceField({ prefix: 'hbwstw21', startRank: 22, count: 250, topPoints: 820, tiers: HBWSTW21_OWNER_TIERS });
}
export function hbwstw21Entries(): ContestEntry[] {
  return [
    ...podium.map(([user,code,team],i) => ({id:`hbwstw21-rank-${i+1}`,user,code,team,
      ...(i===0?{userId:HBWSTW21_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),
    {id:'hbwstw21-owner-t1',user:podium[0][0],code:podium[0][1],team:'T1',userId:HBWSTW21_OWNER.ownerId,players:[],captain:'',viceCaptain:''},
    ...field().entries,
  ];
}
export function hbwstw21Results(): ContestResult[] {
  return [
    ...podium.map(([, , ,points,rank,payout])=>({entryId:`hbwstw21-rank-${rank}`,points,rank,payout})),
    {entryId:'hbwstw21-owner-t1',...HBWSTW21_T1},
    ...field().results,
  ];
}
// [name, role, side index (0 HB-W, 1 ST-W), displayed points, in Dream Team]
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['L Lee','WK',0,92,true],['P Litchfield','BAT',1,58,true],['R Trenaman','BAT',0,230,true],
  ['A Learoyd','BAT',1,30,false],['L Harris','BAT',1,14,false],['H Knight','BAT',1,38,true],
  ['H Graham','AR',0,47,true],['De Klerk','AR',1,65,true],['N Carey','AR',0,68,true],
  ['S Bates','BOWL',1,35,false],['L Smith','BOWL',0,181.5,true],
];
export const HBWSTW21_PORTRAITS: Record<string,string> = {
  'L Lee':'l-lee','P Litchfield':'p-litchfield','H Knight':'h-knight','H Graham':'h-graham',
  'De Klerk':'n-de-klerk','N Carey':'n-carey','S Bates':'s-bates','L Smith':'l-smith',
};
export function hbwstw21OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==HBWSTW21_OWNER.id || entry.id!=='hbwstw21-rank-1') return null;
  const players=roster.map(([name,role,side],i)=>({id:`hbwstw21-p${i}`,name,role,side:sides[side]}));
  const captain=players[2],vice=players[10];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===2?2:i===10?1.5:1)})),
    dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:['HB-W','ST-W'] as [string,string]};
}
