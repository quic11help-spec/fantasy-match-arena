import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';

/** AS-W–ST-W 26 Nov owner screenshot presentation; frozen settlement payouts stay zero. */
export const ASWSTW26_OWNER = { id:'a5260134-7006-4526-8822-000000000026',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:925792,spots:148767,prize:'₹58.32 Lakhs',winningLabel:'₹9.25 Lakhs' };
export const ASWSTW26_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:925792,wasAmount:700000},
 ...([[2,2,320000],[3,3,150000],[4,4,80000],[5,5,40000],[6,6,30000],[16,21,1000],[22,28,800],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,209,100],[210,21604,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:21605,to:80836,amount:49,wasTo:62404},
];
// Prize ranks 7–15 are not visible in the supplied screenshots.
const podium=[['User946734','KYC1S','T3',1394,925792],['User207224','OVZBS','T2',1392.5,320000],['User946129hK','785CQ','T1',1383.5,150000],['User526608Iz','LBM1P','T1',1380.5,80000],['User807655','M51AF','T2',1379.5,40000]] as const;
const field=()=>winningReferenceField({prefix:'aswstw26-owner',startRank:6,count:300,topPoints:1379,tiers:ASWSTW26_TIERS});
export function aswstw26OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`aswstw26-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:ASWSTW26_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...Array.from({length:2},(_,i)=>({id:`aswstw26-owner-refund-t${i+1}`,user:podium[0][0],code:podium[0][1],team:`T${i+1}`,userId:ASWSTW26_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function aswstw26OwnerResults():ContestResult[] {
 return [...podium.map(([,,,points,payout],i)=>({entryId:`aswstw26-owner-rank-${i+1}`,points,rank:i+1,payout})),...Array.from({length:2},(_,i)=>({entryId:`aswstw26-owner-refund-t${i+1}`,points:1180-i*25,rank:30001+i*10000,payout:49})),...field().results];
}
/** name, role, side flag (1 = ST-W white chip, 0 = AS-W dark chip; ST-W listed first as in the source), displayed points, in Dream Team. */
export const ASWSTW26_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[
 ['T Wilson','WK',1,84,true],
 ['L Wolvaardt','BAT',0,180,true],['P Litchfield','BAT',1,490,true],['L Harris','BAT',1,40,false],['de Broughe','BAT',0,54,true],['H Knight','BAT',1,99,true],
 ['T McGrath','AR',0,140,true],['M Penna','AR',0,169,true],['H Gill','AR',1,48,true],
 ['A Mushangwe','BOWL',0,39,false],['S Bates','BOWL',1,51,true],
];
export function aswstw26OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(contestId!==ASWSTW26_OWNER.id || entry.id!=='aswstw26-owner-rank-1') return null;
 const captainIndex=2,viceIndex=1;
 const players=ASWSTW26_ROSTER.map(([name,role,side],i)=>({id:`aswstw26-p${i}`,name,role,side:sides[side===1?0:1]}));
 const captain=players[captainIndex],vice=players[viceIndex]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:ASWSTW26_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),dreamIds:players.filter((_,i)=>ASWSTW26_ROSTER[i]?.[4]).map(p=>p.id),codes:["ST-W","AS-W"] as [string,string]};
}
