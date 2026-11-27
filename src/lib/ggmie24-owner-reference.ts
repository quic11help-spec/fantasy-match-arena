import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';
import { withEstimatedPoints } from './prize-points-estimate';

/** GG–MIE 24 Nov owner screenshot presentation; frozen settlement payouts stay zero. */
export const GGMIE24_OWNER = { id:'66241936-7006-4521-8822-000000000024',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:591072,spots:94639,prize:'₹37.29 Lakhs',winningLabel:'₹5.91 Lakhs' };
/** Old balance cleared; prior-match residual confirmed ₹0. */
export const GGMIE24_RESET_BALANCE = GGMIE24_OWNER.winning + 3*49;
export const GGMIE24_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:591072,wasAmount:300000},
 ...([[2,2,150000],[3,3,80000],[4,4,50000],[5,5,25000],[6,6,15000],[16,21,800],[22,28,700],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,185,100],[186,10450,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:10451,to:53930,amount:49,wasTo:30170},
];
// Prize ranks 7–15 and the T1–T3 rosters are not visible in the supplied screenshots.
const podium=[['Imran khan','D0BX2','T4',936.5,591072],['User582456','3JKED','T5',934,150000],['User837438vR','','T2',925,80000],['Aman','08ABP','T2',921,50000],['User191886','UEUQ4','T6',919,25000]] as const;
const field=()=>winningReferenceField({prefix:'ggmie24-owner',startRank:6,count:300,topPoints:918.5,tiers:GGMIE24_TIERS});
export function ggmie24OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`ggmie24-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:GGMIE24_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),
  ...Array.from({length:3},(_,i)=>({id:`ggmie24-owner-refund-t${i+1}`,user:'Imran khan',code:'D0BX2',team:`T${i+1}`,userId:GGMIE24_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function ggmie24OwnerResults():ContestResult[] {
 const scored=podium.map(([,,,points,payout],i)=>({entryId:`ggmie24-owner-rank-${i+1}`,points,rank:i+1,payout}));
 const unscored:ContestResult[]=Array.from({length:3},(_,i)=>({entryId:`ggmie24-owner-refund-t${i+1}`,points:null,rank:null,payout:49}));
 return [...scored,...withEstimatedPoints(unscored,scored,49,GGMIE24_TIERS),...field().results];
}
/** name, role, side (0 = MIE, 1 = GG; groundFirst renders the chip colours as the source), displayed points, in Dream Team. */
export const GGMIE24_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['H Klaasen','WK',1,30,false],['N Pooran','WK',0,35,true],
 ['M Waseem','BAT',0,20,false],['I Zadran','BAT',1,196,true],
 ['A Omarzai','AR',1,71,true],['K Pollard','AR',0,31,true],['D Wiese','AR',1,138,true],
 ['R Khan','BOWL',0,62,true],['F Farooqi','BOWL',0,75,true],['S Joseph','BOWL',1,220.5,true],['A Joseph','BOWL',0,58,true],
];
export function ggmie24OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(contestId!==GGMIE24_OWNER.id || entry.id!=='ggmie24-owner-rank-1') return null;
 const captainIndex=3,viceIndex=9;
 const players=GGMIE24_ROSTER.map(([name,role,side],i)=>({id:`ggmie24-p${i}`,name,role,side:sides[side]}));
 const captain=players[captainIndex],vice=players[viceIndex]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:GGMIE24_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),dreamIds:players.filter((_,i)=>GGMIE24_ROSTER[i]?.[4]).map(p=>p.id),groundFirst:true,codes:["GG","MIE"] as [string,string]};
}
