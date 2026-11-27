import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import { SSWPSW21_TIERS } from './sswpsw21-live-reference';
import { winningReferenceField } from './winning-reference-field';

/** Owner-scoped screenshot presentation; no provider identity or wallet settlement. */
export const SSWPSW21_OWNER = {
  id: 'c21e5821-7006-4521-8822-000000000021',
  ownerId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0',
  winning: 882240, refund: 49, refundTeams: 6, spots: 132532, prize: '₹53.31 Lakhs',
};
export const SSWPSW21_OWNER_TIERS = SSWPSW21_TIERS;
const podium = [
  ['User578512','1KGRT','T7',1059.5,882240],
  ['Raju 315','V6RFK','T1',1045,270000],
  ['84 my lucki no','','T1',1038.5,120000],
  ['User282936','UE4D8','T1',1037,60000],
  ['Rajking222','IQEM2','T2',1036.5,30000],
] as const;
function field() {
  return winningReferenceField({prefix:'sswpsw21-owner',startRank:6,count:300,topPoints:1036,tiers:SSWPSW21_OWNER_TIERS});
}
export function sswpsw21OwnerEntries(): ContestEntry[] {
  return [
    ...podium.map(([user,code,team],i) => ({id:`sswpsw21-owner-rank-${i+1}`,user,code,team,
      ...(i===0 ? {userId:SSWPSW21_OWNER.ownerId} : {}),players:[],captain:'',viceCaptain:''})),
    ...Array.from({length:SSWPSW21_OWNER.refundTeams},(_,i)=>({id:`sswpsw21-owner-refund-t${i+1}`,user:podium[0][0],code:podium[0][1],team:`T${i+1}`,userId:SSWPSW21_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),
    ...field().entries,
  ];
}
export function sswpsw21OwnerResults(): ContestResult[] {
  return [
    ...podium.map(([, , ,points,payout],i) => ({entryId:`sswpsw21-owner-rank-${i+1}`,points,rank:i+1,payout})),
    ...Array.from({length:SSWPSW21_OWNER.refundTeams},(_,i)=>({entryId:`sswpsw21-owner-refund-t${i+1}`,points:687.5-i*0.5,rank:47996+i,payout:SSWPSW21_OWNER.refund})),
    ...field().results,
  ];
}
// Displayed screenshot contributions, including C/VC multipliers.
const roster: [string,PlayerRole,0|1,number][] = [
  ['B Mooney','WK',1,37],['S Dunkley','BAT',0,112],
  ['A Kerr','AR',0,133.5],['A Gardner','AR',0,302],['S Devine','AR',1,98],
  ['F Kemp','AR',1,73],['R Strange','AR',1,80],['C Bray','AR',0,90],
  ['L Mills','BOWL',1,47],['S Coyte','BOWL',0,37],['A Edgar','BOWL',1,50],
];
export function sswpsw21OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==SSWPSW21_OWNER.id || entry.id!=='sswpsw21-owner-rank-1') return null;
  const players=roster.map(([name,role,side],i)=>({id:`sswpsw21-p${i}`,name,role,side:sides[side]}));
  const captain=players[3],vice=players[2];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},
    scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===3?2:i===2?1.5:1)})),
    dreamIds:players.map(p=>p.id),codes:['SS-W','PS-W'] as [string,string]};
}