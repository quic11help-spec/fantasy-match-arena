import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';

/** Uploaded screenshot presentation only; never provider results or wallet settlement. */
export const PAKWSLW23_OWNER = { id: '9a321005-7006-4521-8822-000000000023', ownerId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0', winning: 583360, spots: 83457, prize: '₹32.92 Lakhs', winningLabel: '₹5.83 Lakhs' };
export const PAKWSLW23_TIERS: GrowthTier[] = [
  { from:1,to:1,amount:583360,wasAmount:160000 },
  ...([[2,2,80000],[3,3,40000],[4,4,20000],[22,28,500],[29,36,400],[37,45,300],[46,55,200],[56,75,150],[76,117,100],[118,5400,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  {from:5401,to:50160,amount:49,wasTo:15600},
];
// Ranks 5–21 and preceding T1–T31 rosters are not supplied.
const podium = [
 ['User869523','Z7HEE','T32',1005,583360],
 ['User273346','IQ69O','T18',992.5,80000],
 ['Game fiter','','T5',986.5,40000],
 ['User487786','','T1',984,20000],
] as const;
export const PAKWSLW23_SIXTY_TEAMS = 10;
export const PAKWSLW23_RESET_BALANCE = PAKWSLW23_OWNER.winning + 10*60 + 21*49 + 49;
const field = () => winningReferenceField({ prefix:'pakwslw23-owner',startRank:5,count:300,topPoints:983.5,tiers:PAKWSLW23_TIERS });
export function pakwslw23OwnerEntries(): ContestEntry[] {
  return [
    ...podium.map(([user,code,team],i) => ({id:`pakwslw23-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:PAKWSLW23_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),
    ...Array.from({length:31},(_,i) => ({id:`pakwslw23-owner-refund-t${i+1}`,user:podium[0][0],code:podium[0][1],team:`T${i+1}`,userId:PAKWSLW23_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),
    ...field().entries,
  ];
}
export function pakwslw23OwnerResults(): ContestResult[] {
  return [
    ...podium.map(([,,,points,payout],i) => ({entryId:`pakwslw23-owner-rank-${i+1}`,points,rank:i+1,payout})),
    // Display estimates, persisted once; actual T1–T31 screenshots are unavailable.
    ...Array.from({length:31},(_,i) => ({entryId:`pakwslw23-owner-refund-t${i+1}`,points:800-i*5,rank:i<PAKWSLW23_SIXTY_TEAMS?1000+i*100:6000+(i-PAKWSLW23_SIXTY_TEAMS)*1000,payout:i<PAKWSLW23_SIXTY_TEAMS?60:49})),
    ...field().results,
  ];
}
export const PAKWSLW23_ROSTER: [string,PlayerRole,0|1,number,boolean][] = [
 ['M Ali','WK',0,9,true],
 ['I Dulani','BAT',1,165,true],['V Gunaratne','BAT',1,54,true],
 ['K Dilhari','AR',1,28,false],['O Sohail','AR',0,84,true],['S Sandeepani','AR',1,119,true],
 ['M Madara','BOWL',1,53,true],['N Sandhu','BOWL',0,62,true],['S Kumari','BOWL',1,89,true],
 ['Umm-e-Hani','BOWL',0,254,true],['T Hassan','BOWL',0,88,true],
];
export function pakwslw23OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==PAKWSLW23_OWNER.id || entry.id!=='pakwslw23-owner-rank-1') return null;
  const players=PAKWSLW23_ROSTER.map(([name,role,side],i)=>({id:`pakwslw23-p${i}`,name,role,side:sides[side]}));
  const captain=players[9],vice=players[1];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:PAKWSLW23_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===9?2:i===1?1.5:1)})),dreamIds:players.filter((_,i)=>PAKWSLW23_ROSTER[i]?.[4]).map(p=>p.id),groundFirst:true,codes:['PAK-W','SL-W'] as [string,string]};
}