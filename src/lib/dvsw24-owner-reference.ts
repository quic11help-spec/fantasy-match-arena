import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';
import { withEstimatedPoints } from './prize-points-estimate';

/** Owner screenshot presentation; frozen settlement always remains zero. */
export const DVSW24_OWNER = { id:'6a241209-7006-4521-8822-000000000024',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:495200,spots:78172,prize:'₹31.36 Lakhs',winningLabel:'₹4.95 Lakhs' };
export const DVSW24_RESET_BALANCE = DVSW24_OWNER.winning + 5*49;
export const DVSW24_RANK2 = { ...DVSW24_OWNER, id:'6a241206-7006-4521-8822-000000000024',winning:130000,winningLabel:'₹1.30 Lakhs' };
export const DVSW24_RANK2_RESET_BALANCE = DVSW24_RANK2.winning + 7*49;
export const DVSW24_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:495200,wasAmount:260000},
 ...([[2,2,130000],[3,3,75000],[4,4,40000],[5,5,20000],[22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,207,100],[208,9002,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:9003,to:45202,amount:49,wasTo:26002},
];
// Ranks 6–21 and T1–T5 rosters are not supplied; never invent their prize bands or faces.
const podium=[['User510014','K0L5Y','T6',1209,495200],['Tamil90','ZKYUY','T8',1206,130000],['User587966','ZPZRN','T1',1205.5,75000],['Tamil90','ZKYUY','T7',1200,40000],['User540086zr','XKOWV','T1',1198,20000]] as const;
const field=()=>winningReferenceField({prefix:'dvsw24-owner',startRank:6,count:300,topPoints:1197.5,tiers:DVSW24_TIERS});
export function dvsw24OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`dvsw24-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:DVSW24_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...Array.from({length:5},(_,i)=>({id:`dvsw24-owner-refund-t${i+1}`,user:podium[0][0],code:podium[0][1],team:`T${i+1}`,userId:DVSW24_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function dvsw24OwnerResults():ContestResult[] {
 return [...podium.map(([,,,points,payout],i)=>({entryId:`dvsw24-owner-rank-${i+1}`,points,rank:i+1,payout})),...Array.from({length:5},(_,i)=>({entryId:`dvsw24-owner-refund-t${i+1}`,points:850-i*5,rank:10000+i*1000,payout:49})),...field().results];
}
export function dvsw24Rank2Entries():ContestEntry[] {
 const podiumEntries=dvsw24OwnerEntries().filter(e=>!e.id.includes('refund')&&!e.id.includes('reference')).map(entry=>{
  const {userId:_owner,...rest}=entry;
  return {...rest,...(entry.id==='dvsw24-owner-rank-2'?{userId:DVSW24_RANK2.ownerId}:{} )};
 });
 return [...podiumEntries,...Array.from({length:7},(_,i)=>({id:`dvsw24-r2-refund-t${i+1}`,user:'Tamil90',code:'ZKYUY',team:`T${i+1}`,userId:DVSW24_RANK2.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function dvsw24Rank2Results():ContestResult[] {
 const scored=dvsw24OwnerResults().filter(r=>!r.entryId.includes('refund')&&!r.entryId.includes('reference'));
 const unscored:ContestResult[]=Array.from({length:7},(_,i)=>({entryId:`dvsw24-r2-refund-t${i+1}`,points:null,rank:null,payout:49}));
 // Display estimates share the same winner-derived ratio and prize-band ranking as every completed surface.
 return [...scored,...withEstimatedPoints(unscored,scored,49,DVSW24_TIERS),...field().results];
}
export const DVSW24_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['A Gous','WK',0,51,true],['B Azam','BAT',0,178,true],['J Vince','BAT',1,41,false],
 ['S Khan','AR',0,219,true],['T Curran','AR',0,88,true],['K Tanveer','AR',0,110,true],['P Walter','AR',1,322,true],['C Overton','AR',1,33,false],
 ['A Milne','BOWL',1,70,true],['N Shah','BOWL',0,45,true],['W Salamkheil','BOWL',1,52,true],
];
export const DVSW24_RANK2_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['J Clarke','WK',1,57,true],['B Azam','BAT',0,267,true],['J Vince','BAT',1,41,false],
 ['S Khan','AR',0,292,true],['T Curran','AR',0,88,true],['K Tanveer','AR',0,110,true],['P Walter','AR',1,161,true],['C Overton','AR',1,33,false],
 ['A Milne','BOWL',1,70,true],['N Shah','BOWL',0,45,true],['J Siddique','BOWL',1,42,true],
];
export function dvsw24OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(![DVSW24_OWNER.id,DVSW24_RANK2.id].includes(contestId) || !['dvsw24-owner-rank-1','dvsw24-owner-rank-2'].includes(entry.id)) return null;
 const rank2=entry.id==='dvsw24-owner-rank-2';
 const roster=rank2?DVSW24_RANK2_ROSTER:DVSW24_ROSTER;
 const captainIndex=rank2?3:6,viceIndex=rank2?1:3;
 const players=roster.map(([name,role,side],i)=>({id:`dvsw24-${rank2?'r2-':''}p${i}`,name,role,side:sides[side]}));
 const captain=players[captainIndex],vice=players[viceIndex]; if(!captain || !vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),groundFirst:false,codes:['DV','SW'] as [string,string]};
}
