import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';
import { ownerRefundTeams } from './owner-refund-teams';

/** Owner-only screenshot presentation (ENG–AUS 2 Dec); frozen settlement payouts stay zero, no wallet credit. */
export const ENGAUS02_OWNER = { id:'ea021202-7006-4502-8822-000000000202',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:1720928,spots:255850,prize:'₹1.01 Crores',winningLabel:'₹17.20 Lakhs' };
export const ENGAUS02_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:1720928,wasAmount:1100000},
 ...([[2,2,450000],[3,3,250000],[4,4,120000],[5,5,60000],[6,6,30000],[16,25,1000],[26,40,800],[41,60,500],[61,85,400],[86,115,300],[116,165,200],[166,316,100],[317,32401,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:32402,to:144289,amount:49,wasTo:93601},
];
// Prize ranks 7–15 are not visible in the supplied screenshots. Ranks 3 and 4 tie and share ₹1.85 Lakhs each, as in the source.
const podium=[['User341686Er','79WE6','T12',1389,1,1720928],['User405216','CIOD9','T6',1373,2,450000],['User530250','Q9ZV9','T3',1365,3,185000],['User520223xo','P3A50','T2',1365,3,185000],['User809297KM','Y9JES','T2',1360,5,60000]] as const;
/** The owner's other eleven teams each show ₹49, in mixed order. */
const ownerExtra=ownerRefundTeams('engaus02',12,12);
const field=()=>winningReferenceField({prefix:'engaus02-owner',startRank:6,count:300,topPoints:1359.5,tiers:ENGAUS02_TIERS});
export function engaus02OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`engaus02-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:ENGAUS02_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...ownerExtra.map(({id,team})=>({id,user:'User341686Er',code:'79WE6',team,userId:ENGAUS02_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function engaus02OwnerResults():ContestResult[] {
 return [...podium.map(([,,,points,rank,payout],i)=>({entryId:`engaus02-owner-rank-${i+1}`,points,rank,payout})),...ownerExtra.map(({id,payout})=>({entryId:id,points:null,rank:null,payout})),...field().results];
}
/** [name, role, side (0 = ENG, 1 = AUS), screenshot points incl. C/VC, in Dream Team] */
export const ENGAUS02_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['S Harper','WK',1,51,true],
 ['M Marsh','BAT',1,442,true],
 ['S Curran','AR',0,246,true],['J Overton','AR',0,69,true],['L Dawson','AR',0,119,true],['J Davies','AR',1,119,true],
 ['A Zampa','BOWL',1,83,true],['A Rashid','BOWL',0,54,true],['R Meredith','BOWL',1,47,true],['S Johnson','BOWL',1,85,true],['H Crocombe','BOWL',0,74,true],
];
export function engaus02OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(contestId!==ENGAUS02_OWNER.id || entry.id!=='engaus02-owner-rank-1') return null;
 const captainIndex=1,viceIndex=2;
 const players=ENGAUS02_ROSTER.map(([name,role,side],i)=>({id:`engaus02-p${i}`,name,role,side:sides[side]}));
 const captain=players[captainIndex],vice=players[viceIndex]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:ENGAUS02_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),dreamIds:players.filter((_,i)=>ENGAUS02_ROSTER[i]?.[4]).map(p=>p.id),groundFirst:true,codes:['ENG','AUS'] as [string,string]};
}
