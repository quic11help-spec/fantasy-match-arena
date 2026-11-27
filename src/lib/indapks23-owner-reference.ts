import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';

/** Uploaded screenshot presentation only; never provider results or wallet settlement. */
export const INDAPKS23_OWNER = { id: '1da31756-7006-4521-8822-000000000023', ownerId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0', winning: 719920, spots: 106165, prize: '₹41.79 Lakhs', winningLabel: '₹7.19 Lakhs' };
export const INDAPKS23_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 719920, wasAmount: 370000 },
  ...([[2,2,130000],[3,3,65000],[4,4,30000],[5,5,15000],[16,19,600],[20,25,500],[26,45,400],[46,95,300],[96,295,200],[296,1275,100],[1276,11188,60]] as const).map(([from,to,amount]) => ({ from,to,amount })),
  { from: 11189, to: 60816, amount: 49, wasTo: 32268 },
];
// Ranks 6–15 and the three preceding team rosters were not supplied.
const podium = [
  ['User739277RC','M5AL4','T4',1756.5,719920],
  ['User311194','WAKFP','T2',1737,130000],
  ['Jay Bajrangbali','C4WDD','T1',1734,65000],
  ['User787598fr','N9629','T3',1724.5,30000],
  ['God1008','YW0EV','T4',1721.5,15000],
] as const;
const field = () => winningReferenceField({ prefix:'indapks23-owner',startRank:6,count:300,topPoints:1721,tiers:INDAPKS23_TIERS });
export function indapks23OwnerEntries(): ContestEntry[] {
  return [
    ...podium.map(([user,code,team],i) => ({id:`indapks23-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:INDAPKS23_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),
    ...Array.from({length:3},(_,i) => ({id:`indapks23-owner-refund-t${i+1}`,user:podium[0][0],code:podium[0][1],team:`T${i+1}`,userId:INDAPKS23_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),
    ...field().entries,
  ];
}
export function indapks23OwnerResults(): ContestResult[] {
  return [
    ...podium.map(([,,,points,payout],i) => ({entryId:`indapks23-owner-rank-${i+1}`,points,rank:i+1,payout})),
    // Display estimates, persisted once; actual T1–T3 screenshots are unavailable.
    ...Array.from({length:3},(_,i) => ({entryId:`indapks23-owner-refund-t${i+1}`,points:1100-i*25,rank:30001+i*10000,payout:49})),
    ...field().results,
  ];
}
export const INDAPKS23_ROSTER: [string,PlayerRole,0|1,number,boolean][] = [
  ['R Nazir','WK',1,9,false],
  ['F Yousaf','BAT',1,106,true],['H Nawaz','BAT',1,570,true],['T Varma','BAT',0,154,true],
  ['A Sharma','AR',0,161,true],['S Ahamad','AR',0,117,true],['M Imran','AR',1,134,true],
  ['S Shedge','AR',0,92,false],['V Nigam','AR',0,85,false],
  ['H Rana','BOWL',0,105,true],['A Raza','BOWL',1,223.5,true],
];
export function indapks23OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==INDAPKS23_OWNER.id || entry.id!=='indapks23-owner-rank-1') return null;
  const players=INDAPKS23_ROSTER.map(([name,role,side],i)=>({id:`indapks23-p${i}`,name,role,side:sides[side]}));
  const captain=players[2],vice=players[10];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:INDAPKS23_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===2?2:i===10?1.5:1)})),dreamIds:players.filter((_,i)=>INDAPKS23_ROSTER[i]?.[4]).map(p=>p.id),codes:['IND-A','PKS'] as [string,string]};
}