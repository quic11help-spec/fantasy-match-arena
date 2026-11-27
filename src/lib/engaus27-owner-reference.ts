import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';
import { ownerRefundTeams } from './owner-refund-teams';

/** Owner-only screenshot presentation (ENG–AUS 27 Nov); frozen settlement payouts stay zero, no wallet credit. */
export const ENGAUS27_OWNER = { id:'ea271102-7006-4527-8822-000000000027',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:1264480,spots:190723,prize:'₹75.26 Lakhs',winningLabel:'₹12.64 Lakhs' };
/** Same display-only fixture copied to other accounts (7018464090, 9834841643); each copy is a separate contest row. */
export const ENGAUS27_IDS = new Set([ENGAUS27_OWNER.id,'ea271102-7006-4527-8822-000000000028','ea271102-7006-4527-8822-000000000029']);
export const ENGAUS27_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:1264480,wasAmount:700000},
 ...([[2,2,320000],[3,3,150000],[4,4,80000],[5,5,40000],[6,6,30000],[16,21,1000],[22,28,800],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,209,100],[210,21604,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:21605,to:108484,amount:49,wasTo:62404},
];
// Prize ranks 7–15 are not visible in the supplied screenshots.
const podium=[['User169530','S2A6E','T7',1102,1264480],['User335661','IP3HN','T2',1077.5,320000],['User726728','GLVZG','T1',1073,150000],['User100705','OSH7W','T1',1067,80000],['User453179CF','5AO73','T8',1060,40000]] as const;
/** The owner's other six teams (T1–T6) each show ₹49, as in the original. */
const ownerExtra=ownerRefundTeams('engaus27',7,7);
const field=()=>winningReferenceField({prefix:'engaus27-owner',startRank:6,count:300,topPoints:1059.5,tiers:ENGAUS27_TIERS});
export function engaus27OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`engaus27-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:ENGAUS27_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...ownerExtra.map(({id,team})=>({id,user:'User169530',code:'S2A6E',team,userId:ENGAUS27_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function engaus27OwnerResults():ContestResult[] {
 return [...podium.map(([,,,points,payout],i)=>({entryId:`engaus27-owner-rank-${i+1}`,points,rank:i+1,payout})),...ownerExtra.map(({id,payout})=>({entryId:id,points:null,rank:null,payout})),...field().results];
}
/** [name, role, side (0 = ENG, 1 = AUS), screenshot points incl. C/VC, in Dream Team] */
export const ENGAUS27_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['J Cox','WK',0,95,true],['S Harper','WK',1,62,true],
 ['M Marsh','BAT',1,33,false],['A Donald','BAT',0,72,true],
 ['S Curran','AR',0,54,true],['J Overton','AR',0,434,true],['M Owen','AR',1,41,true],['L Dawson','AR',0,189,true],['J Coles','AR',0,7,false],['J Davies','AR',1,7,false],
 ['R Meredith','BOWL',1,108,true],
];
export function engaus27OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(!ENGAUS27_IDS.has(contestId) || entry.id!=='engaus27-owner-rank-1') return null;
 const captainIndex=5,viceIndex=7;
 const players=ENGAUS27_ROSTER.map(([name,role,side],i)=>({id:`engaus27-p${i}`,name,role,side:sides[side]}));
 const captain=players[captainIndex],vice=players[viceIndex]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:ENGAUS27_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),dreamIds:players.filter((_,i)=>ENGAUS27_ROSTER[i]?.[4]).map(p=>p.id),groundFirst:true,codes:['ENG','AUS'] as [string,string]};
}
