import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';

/** MR-W–BH-W 1 Dec owner screenshot presentation (tied, BH-W won the Super Over); frozen settlement payouts stay zero. */
export const MRWBHW01_OWNER = { id:'b1201155-7006-4501-8822-000000000101',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:714720,spots:106831,prize:'₹42.33 Lakhs',winningLabel:'₹7.14 Lakhs' };
export const MRWBHW01_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:714720,wasAmount:260000},
 ...([[2,2,130000],[3,3,75000],[4,4,40000],[5,5,20000],[16,21,800],[22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,207,100],[208,9002,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:9003,to:63122,amount:49,wasTo:26002},
];
// Prize ranks 6–15 are not visible in the supplied screenshots.
const podium=[['190632','63PIJ','T1',1191.5,714720],['User371617GE','','T1',1181.5,130000],['User344918','','T4',1168.5,75000],['User164753Tk','7MUEC','T2',1166,40000],['User786','','T3',1165.5,20000]] as const;
const field=()=>winningReferenceField({prefix:'mrwbhw01-owner',startRank:6,count:300,topPoints:1165,tiers:MRWBHW01_TIERS});
export function mrwbhw01OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`mrwbhw01-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:MRWBHW01_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function mrwbhw01OwnerResults():ContestResult[] {
 return [...podium.map(([,,,points,payout],i)=>({entryId:`mrwbhw01-owner-rank-${i+1}`,points,rank:i+1,payout})),...field().results];
}
/** name, role, side flag (1 = MR-W white chip, 0 = BH-W dark chip; MR-W listed first as in the source), displayed points, in Dream Team. */
export const MRWBHW01_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['G Redmayne','WK',0,56,true],
 ['C Webb','BAT',1,18,true],
 ['G Wareham','AR',1,71,true],['H Matthews','AR',1,81,true],['C Knott','AR',0,82,true],['D Dottin','AR',1,53,true],['G Harris','AR',0,139,true],['Kato Stafford','AR',0,348,true],['C Tryon','AR',1,113,true],
 ['L Hamilton','BOWL',0,142.5,true],['S Molineux','BOWL',1,88,true],
];
export function mrwbhw01OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(contestId!==MRWBHW01_OWNER.id || entry.id!=='mrwbhw01-owner-rank-1') return null;
 const captainIndex=7,viceIndex=9;
 const players=MRWBHW01_ROSTER.map(([name,role,side],i)=>({id:`mrwbhw01-p${i}`,name,role,side:sides[side===1?0:1]}));
 const captain=players[captainIndex],vice=players[viceIndex]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:MRWBHW01_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),dreamIds:players.filter((_,i)=>MRWBHW01_ROSTER[i]?.[4]).map(p=>p.id),codes:["MR-W","BH-W"] as [string,string]};
}
