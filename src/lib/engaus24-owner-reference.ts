import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';
import { withEstimatedPoints } from './prize-points-estimate';

/** Owner-only screenshot presentation; no provider settlement or automatic wallet credits. */
export const ENGAUS24_OWNER = { id:'ea241070-7006-4521-8822-000000000024',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:1279984,spots:197470,prize:'₹77.45 Lakhs',winningLabel:'₹12.79 Lakhs' };
export const ENGAUS24_RESET_BALANCE = ENGAUS24_OWNER.winning + 49;
export const ENGAUS24_RANK2 = { ...ENGAUS24_OWNER, id:'ea241067-7006-4521-8822-000000000024',winning:300000,winningLabel:'₹3 Lakhs' };
export const ENGAUS24_RANK2_RESET_BALANCE = ENGAUS24_RANK2.winning + 5*49;
export const ENGAUS24_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:1279984,wasAmount:750000},
 ...([[2,2,300000],[3,3,180000],[4,4,90000],[5,5,45000],[6,6,25000],[13,15,2000],[16,20,1500],[21,30,1000],[31,50,600],[51,90,400],[91,170,200],[171,1400,100],[1401,23400,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:23401,to:110864,amount:49,wasTo:67600},
];
// Prize ranks 7–12 are not visible in the supplied screenshots.
const podium=[['User221034wP','D83OR','T1',1070.5,1279984],['User181260','3OOK9','T6',1067,300000],['User842549Yo','2739V','T1',1064.5,180000],['User543590','','T5',1057.5,90000],['User385934','K7OME','T9',1052,45000]] as const;
const field=()=>winningReferenceField({prefix:'engaus24-owner',startRank:6,count:300,topPoints:1051.5,tiers:ENGAUS24_TIERS});
export function engaus24OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`engaus24-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:ENGAUS24_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function engaus24OwnerResults():ContestResult[] {
 return [...podium.map(([,,,points,payout],i)=>({entryId:`engaus24-owner-rank-${i+1}`,points,rank:i+1,payout})),...field().results];
}
export const ENGAUS24_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['P Salt','WK',0,256,true],
 ['J Fraser-McGurk','BAT',1,63,true],['T Banton','BAT',0,56,true],['A Donald','BAT',0,265.5,true],
 ['M Marsh','AR',1,31,false],['S Curran','AR',0,79,true],['N Chaudhary','AR',0,76,true],
 ['A Rashid','BOWL',0,47,true],['B Dwarshuis','BOWL',1,80,true],['R Meredith','BOWL',1,45,true],['H Crocombe','BOWL',0,72,true],
];
export const ENGAUS24_RANK2_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['P Salt','WK',0,192,true],
 ['H Brook','BAT',0,34,false],['J Fraser-McGurk','BAT',1,63,true],['T Banton','BAT',0,56,true],['A Donald','BAT',0,354,true],
 ['M Marsh','AR',1,31,false],['S Curran','AR',0,79,true],['J Overton','AR',0,30,false],['N Chaudhary','AR',0,76,true],
 ['B Dwarshuis','BOWL',1,80,true],['H Crocombe','BOWL',0,72,true],
];
export function engaus24Rank2Entries():ContestEntry[] {
 const podiumEntries=podium.map(([user,code,team],i)=>({id:`engaus24-owner-rank-${i+1}`,user,code,team,...(i===1?{userId:ENGAUS24_RANK2.ownerId}:{}),players:[],captain:'',viceCaptain:''}));
 return [...podiumEntries,...Array.from({length:5},(_,i)=>({id:`engaus24-r2-refund-t${i+1}`,user:'User181260',code:'3OOK9',team:`T${i+1}`,userId:ENGAUS24_RANK2.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function engaus24Rank2Results():ContestResult[] {
 const scored=podium.map(([,,,points,payout],i)=>({entryId:`engaus24-owner-rank-${i+1}`,points,rank:i+1,payout}));
 const unscored:ContestResult[]=Array.from({length:5},(_,i)=>({entryId:`engaus24-r2-refund-t${i+1}`,points:null,rank:null,payout:49}));
 return [...scored,...withEstimatedPoints(unscored,scored,49,ENGAUS24_TIERS),...field().results];
}
export function engaus24OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 const rank2=contestId===ENGAUS24_RANK2.id&&entry.id==='engaus24-owner-rank-2';
 if(!rank2&&(contestId!==ENGAUS24_OWNER.id || entry.id!=='engaus24-owner-rank-1')) return null;
 const roster=rank2?ENGAUS24_RANK2_ROSTER:ENGAUS24_ROSTER;
 const captainIndex=rank2?4:0,viceIndex=rank2?0:3;
 const players=roster.map(([name,role,side],i)=>({id:`engaus24-${rank2?'r2-':''}p${i}`,name,role,side:sides[side]}));
 const captain=players[captainIndex],vice=players[viceIndex]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),groundFirst:true,codes:['ENG','AUS'] as [string,string]};
}
