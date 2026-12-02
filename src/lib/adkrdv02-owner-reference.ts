import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';
import { ownerRefundTeams } from './owner-refund-teams';

/** Owner-only screenshot presentation (ADKR–DV 2 Dec); frozen settlement payouts stay zero, no wallet credit. */
export const ADKRDV02_OWNER = { id:'ad021202-7006-4502-8822-000000000302',ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0',winning:192320,spots:31897,prize:'₹12.69 Lakhs',winningLabel:'₹1.92 Lakhs' };
export const ADKRDV02_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:192320,wasAmount:150000},
 ...([[2,2,70000],[3,3,35000],[4,4,15000],[5,5,10000],[6,6,5000],[16,21,600],[22,28,500],[29,36,400],[37,45,300],[46,55,200],[56,75,150],[76,255,100],[256,4845,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:4846,to:17515,amount:49,wasTo:14065},
];
// Prize ranks 7–15 are not visible in the supplied screenshots.
const podium=[['BOSS 11','QSGU9','T18',1005.5,1,192320],['User916740gX','LB35X','T1',1005,2,70000],['User909951','IV6RR','T1',996,3,35000],['User138197','','T2',987,4,15000],['User680927pG','N1GED','T1',986,5,10000]] as const;
/** Base build shows rank 1 (T18): the owner's other seventeen teams each show ₹49, in mixed order. */
const ownerExtra=ownerRefundTeams('adkrdv02',18,18);
const field=()=>winningReferenceField({prefix:'adkrdv02-owner',startRank:6,count:300,topPoints:985.5,tiers:ADKRDV02_TIERS});
export function adkrdv02OwnerEntries():ContestEntry[] {
 return [...podium.map(([user,code,team],i)=>({id:`adkrdv02-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:ADKRDV02_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...ownerExtra.map(({id,team})=>({id,user:'BOSS 11',code:'QSGU9',team,userId:ADKRDV02_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];
}
export function adkrdv02OwnerResults():ContestResult[] {
 return [...podium.map(([,,,points,rank,payout],i)=>({entryId:`adkrdv02-owner-rank-${i+1}`,points,rank,payout})),...ownerExtra.map(({id,payout})=>({entryId:id,points:null,rank:null,payout})),...field().results];
}
type Row=[string,PlayerRole,0|1,number,boolean];
/** [name, role, side (0 = ADKR, 1 = DV), screenshot points incl. C/VC, in Dream Team]; one roster per screenshot rank. */
export const ADKRDV02_ROSTERS:Record<1|2|3,{roster:Row[];captain:number;vice:number}>={
 1:{captain:1,vice:5,roster:[
  ['A Fletcher','WK',0,100,true],
  ['F Allen','BAT',0,268,true],['B Azam','BAT',1,92,true],
  ['J Holder','AR',0,71,true],['M Ali','AR',0,44,true],['S Narine','AR',0,187.5,true],['S Khan','AR',1,53,true],['A Russell','AR',0,40,true],['T Curran','AR',1,50,true],
  ['N Khan','BOWL',1,78,true],['Q Ahmad','BOWL',0,22,false],
 ]},
 2:{captain:2,vice:3,roster:[
  ['A Fletcher','WK',0,100,true],
  ['S Hetmyer','BAT',1,38,false],['F Allen','BAT',0,268,true],['B Azam','BAT',1,138,true],
  ['J Holder','AR',0,71,true],['M Ali','AR',0,44,true],['S Khan','AR',1,53,true],['S Narine','AR',0,125,true],['A Russell','AR',0,40,true],['T Curran','AR',1,50,true],
  ['N Khan','BOWL',1,78,true],
 ]},
 3:{captain:7,vice:3,roster:[
  ['A Fletcher','WK',0,100,true],
  ['S Hetmyer','BAT',1,38,false],['F Allen','BAT',0,134,true],['B Azam','BAT',1,138,true],
  ['J Holder','AR',0,71,true],['M Ali','AR',0,44,true],['S Khan','AR',1,53,true],['S Narine','AR',0,250,true],['A Russell','AR',0,40,true],['T Curran','AR',1,50,true],
  ['N Khan','BOWL',1,78,true],
 ]},
};
export function adkrdv02OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(contestId!==ADKRDV02_OWNER.id) return null;
 const rank=Number(entry.id.match(/^adkrdv02-owner-rank-([123])$/)?.[1]) as 1|2|3;
 const cfg=ADKRDV02_ROSTERS[rank]; if(!cfg) return null;
 const players=cfg.roster.map(([name,role,side],i)=>({id:`adkrdv02-r${rank}-p${i}`,name,role,side:sides[side]}));
 const captain=players[cfg.captain],vice=players[cfg.vice]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:cfg.roster.map(([name,,,pts],i)=>({name,pts:pts/(i===cfg.captain?2:i===cfg.vice?1.5:1)})),dreamIds:players.filter((_,i)=>cfg.roster[i]?.[4]).map(p=>p.id),groundFirst:false,codes:['ADKR','DV'] as [string,string]};
}
