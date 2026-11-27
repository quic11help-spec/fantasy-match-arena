import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';

/** Uploaded screenshot presentation only; never used for wallet settlement. */
export const UTTEME19_OWNER = {
  id: 'c20a1119-4d3f-4b8e-9a61-19d0c5ab5a19',
  ownerId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0',
  winning: 354080, refund: 49, spots: 61747, prize: '₹24.30 Lakhs',
};
export const UTTEME19_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 354080, wasAmount: 260000 },
  ...([[2,2,130000],[3,3,75000],[4,4,40000],[5,5,20000],
    [22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],
    [106,207,100],[208,9002,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  { from: 9003, to: 33682, amount: 49, wasTo: 26002 },
];
// Ranks 6–21 were not supplied. Rank 4 shows a tied ₹30,000, not its nominal ₹40,000 tier.
const podium = [
  ['Tamil90','ZKYUY','T2',995,1,354080],
  ['User582701iK','FGQY0','T3',983,2,130000],
  ['User798714','IX2H3','T1',979.5,3,75000],
  ['User534381','FZA7D','T1',979,4,30000],
  ['User256146BF','NX08Y','T1',979,4,30000],
  ['User3989300a','','T5',978,6,9000],
  ['User477541','','T1',978,6,9000],
  ['Siv sambhu','','T1',976.5,8,4500],
] as const;
export function utteme19Entries(refundTeams: number, selectedRank: 1|2 = 1): ContestEntry[] {
  const selected=podium[selectedRank-1];
  if(!selected) return [];
  return [
    ...podium.map(([user,code,team],i)=>({id:`utteme19-rank-${i+1}`,user,code,team,
      ...(i===selectedRank-1?{userId:UTTEME19_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),
    ...Array.from({length:refundTeams},(_,i)=>({id:`utteme19-refund-${i+1}`,
      user:selected[0],code:selected[1],team:`T${selectedRank===2?i+1:i===0?1:i+2}`,
      userId:UTTEME19_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),
  ];
}
export function utteme19Results(refundTeams: number): ContestResult[] {
  return [
    ...podium.map(([, , ,points,rank,payout],i)=>({entryId:`utteme19-rank-${i+1}`,points,rank,payout})),
    ...Array.from({length:refundTeams},(_,i)=>({entryId:`utteme19-refund-${i+1}`,points:880-i*2.5,rank:12000+i*1300,payout:49})),
  ];
}
const roster: [string,PlayerRole,0|1,number,boolean][] = [
  ['J Clarke','WK',0,34,true],['S Hetmyer','BAT',1,432,true],
  ['A Hales','BAT',0,7,false],['F Zaman','BAT',0,91,true],
  ['F Ashraf','AR',0,57,true],['D Wiese','AR',0,210,true],
  ['T Mills','BOWL',1,45,true],['T Boult','BOWL',1,37,true],
  ['H Razzaq','BOWL',0,37,true],['A Majid','BOWL',0,37,true],['S Khan','BOWL',0,8,false],
];
const rankTwoRoster: [string,PlayerRole,0|1,number,boolean][] = [
  ['J Clarke','WK',0,34,true],['K Perera','WK',1,12,false],
  ['S Hetmyer','BAT',1,432,true],['F Zaman','BAT',0,91,true],
  ['F Ashraf','AR',0,57,true],['C Green','AR',1,14,false],['I Ahmed','AR',0,14,false],
  ['D Wiese','AR',0,210,true],['T Boult','BOWL',1,37,true],
  ['T Mills','BOWL',1,45,true],['A Majid','BOWL',0,37,true],
];
export function utteme19OwnerTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if(contestId!==UTTEME19_OWNER.id || !['utteme19-rank-1','utteme19-rank-2'].includes(entry.id)) return null;
  const second=entry.id==='utteme19-rank-2';
  const selectedRoster=second?rankTwoRoster:roster;
  const captainIndex=second?2:1, viceIndex=second?7:5;
  const players=selectedRoster.map(([name,role,side],i)=>({id:`utteme19-${second?'r2-':''}p${i}`,name,role,side:sides[side]}));
  const captain=players[captainIndex],vice=players[viceIndex];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},
    scores:selectedRoster.map(([name,,,pts],i)=>({name,pts:pts/(i===captainIndex?2:i===viceIndex?1.5:1)})),
    dreamIds:players.filter((_,i)=>selectedRoster[i]?.[4]).map(p=>p.id),
    codes:['UTT','EME'] as [string,string],groundFirst:1 as const};
}