import type { ContestEntry, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
/** Screenshot-only presentation, never provider scoring or settlement. */
export const UABUTT18_OWNER = { id:'b18a6d3c-7b21-4f86-9e0b-18d0a5f2c720', winning:484550.4, refund:49, total:484697.4, spots:77773, prize:'₹30.99 Lakhs' };
export const UABUTT18_OWNER_TIERS: GrowthTier[] = [
 {from:1,to:1,amount:484550.4,wasAmount:390000},
 ...([[2,2,150000],[3,3,75000],[4,4,35000],[6,6,15000],[7,7,8500],[8,8,6500],[9,9,4500],[16,19,800],[20,24,600],[25,34,500],[35,54,400],[55,114,300],[115,914,100],[915,12125,60]] as const).map(([from,to,amount])=>({from,to,amount})),
 {from:12126,to:42618,amount:49,wasTo:34905},
];
const roster:[string,PlayerRole,0|1,number,boolean][] = [
 ['A Fletcher','WK',0,46,true],['J Clarke','WK',1,23,false],['S Farhan','BAT',1,53,true],
 ['A Omarzai','AR',1,70.5,true],['S Khan','AR',0,306,true],['S Narine','AR',0,124,true],
 ['Khushdil Shah','AR',0,58,true],['T Zaman','AR',0,86,true],
 ['M Amir','BOWL',0,80,true],['Z Naseer','BOWL',1,31,false],['A Majid','BOWL',1,48,true],
];
export function uabutt18OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
 if(contestId!==UABUTT18_OWNER.id || entry.id!=='owner-uabutt18-t4') return null;
 const players=roster.map(([name,role,side],i)=>({id:`uabutt18-t4-p${i}`,name,role,side:sides[side===0?1:0]}));
 const captain=players[4],vice=players[3]; if(!captain||!vice) return null;
 return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:roster.map(([name,,,pts],i)=>({name,pts:pts/(i===4?2:i===3?1.5:1)})),dreamIds:players.filter((_,i)=>roster[i]?.[4]).map(p=>p.id),codes:['UTT','UAB'] as [string,string],groundFirst:true};
}
