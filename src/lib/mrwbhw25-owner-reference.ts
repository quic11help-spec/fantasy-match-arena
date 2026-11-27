import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';

/** MR-W–BH-W 25 Nov owner screenshot presentation; frozen settlement payouts stay zero. */
export const MRWBHW25_OWNER = { id:'3b251155-7006-4521-8822-000000000025',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:1301232,spots:203516,prize:'₹80.28 Lakhs',winningLabel:'₹13.01 Lakhs' };
/** Single owner team (T1); old balance cleared, no ₹49 teams. */
export const MRWBHW25_RESET_BALANCE = MRWBHW25_OWNER.winning;
export const MRWBHW25_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:1301232,wasAmount:950000},
 ...([[2,2,360000],[3,3,160000],[4,4,80000],[5,5,40000],[6,6,20000],[13,15,1500],[16,20,1000],[21,40,800],[41,90,600],[91,150,400],[151,300,200],[301,3800,100],[3801,28800,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:28801,to:111972,amount:49,wasTo:83300},
];
// Prize ranks 7–12 are not visible in the supplied screenshots.
const podium=[['User942634BP','2MBYU','T1',1155.5,1301232],['User716678rX','0FW56','T1',1150.5,360000],['User615470','ML3AF','T1',1149.5,160000],['User322291yl','Z439V','T1',1148.5,80000],['User202799','SRY64','T18',1147,40000]] as const;
const field=()=>winningReferenceField({prefix:'mrwbhw25-owner',startRank:6,count:300,topPoints:1146.5,tiers:MRWBHW25_TIERS});
export function mrwbhw25OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`mrwbhw25-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:MRWBHW25_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function mrwbhw25OwnerResults():ContestResult[] {
 return [...podium.map(([,,,points,payout],i)=>({entryId:`mrwbhw25-owner-rank-${i+1}`,points,rank:i+1,payout})),...field().results];
}
/** name, role, side flag (1 = MR-W white chip, 0 = BH-W dark chip; MR-W listed first as in the source), displayed points, in Dream Team. */
export const MRWBHW25_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['Y Bhatia','WK',0,45,true],
 ['C Webb','BAT',1,8,false],
 ['G Wareham','AR',1,93,true],['H Matthews','AR',1,101,true],['O Prendergast','AR',0,54,true],['C Knott','AR',0,73,true],['G Harris','AR',0,43,false],['S Ginger','AR',0,157.5,true],
 ['L Hamilton','BOWL',0,88,true],['S Molineux','BOWL',1,388,true],['S Glenn','BOWL',0,105,true],
];
export function mrwbhw25OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(contestId!==MRWBHW25_OWNER.id || entry.id!=='mrwbhw25-owner-rank-1') return null;
 const captainIndex=9,viceIndex=7;
 const players=MRWBHW25_ROSTER.map(([name,role,side],i)=>({id:`mrwbhw25-p${i}`,name,role,side:sides[side===1?0:1]}));
 const captain=players[captainIndex],vice=players[viceIndex]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:MRWBHW25_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),dreamIds:players.filter((_,i)=>MRWBHW25_ROSTER[i]?.[4]).map(p=>p.id),codes:["MR-W","BH-W"] as [string,string]};
}
