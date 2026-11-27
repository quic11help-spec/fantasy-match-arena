import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';
/** Supplied screenshot presentation; frozen financial payouts always remain zero. */
export const DVMIE22_OWNER = { id:'d2219343-7006-4521-8822-000000000022', ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0', winning:522416, spots:74311, prize:'₹29.20 Lakhs' };
export const DVMIE22_TIERS:GrowthTier[] = [{from:1,to:1,amount:522416,wasAmount:150000}, ...([[2,2,70000],[3,3,35000],[4,4,15000],[22,28,500],[29,36,400],[37,45,300],[46,55,200],[56,75,150],[76,255,100],[256,4845,60]] as const).map(([from,to,amount])=>({from,to,amount})),{from:4846,to:44425,amount:49,wasTo:14065}];
// Screenshot does not supply #5–21 payouts, or T1/T2 rosters; T1/T2 always carry points and a rank inside the ₹49 band.
const podium = [['User934320oD','XP9ID','T3',1057,522416],['User875766AF','URJDJ','T6',1040,70000],['User582456','3JKED','T3',1032,35000],['StephenHacking11','3O7FE','T1',1029,15000],['User834243','9KKSX','T1',1024,null]] as const;
const field=()=>winningReferenceField({prefix:'dvmie22-owner',startRank:6,count:300,topPoints:1023.5,tiers:DVMIE22_TIERS});
export function dvmie22OwnerEntries():ContestEntry[]{return [...podium.map(([user,code,team],i)=>({id:`dvmie22-owner-rank-${i+1}`,user,code,team,...(i===0?{userId:DVMIE22_OWNER.ownerId}:{}),players:[],captain:'',viceCaptain:''})),...['T1','T2'].map(team=>({id:`dvmie22-owner-refund-${team.toLowerCase()}`,user:'User934320oD',code:'XP9ID',team,userId:DVMIE22_OWNER.ownerId,players:[],captain:'',viceCaptain:''})),...field().entries];}
export function dvmie22OwnerResults():ContestResult[]{return [...podium.map(([, , ,points,payout],i)=>({entryId:`dvmie22-owner-rank-${i+1}`,points,rank:i+1,payout})),...([['t1',702.5,38412],['t2',731,29870]] as const).map(([team,points,rank])=>({entryId:`dvmie22-owner-refund-${team}`,points,rank,payout:49})),...field().results];}
export const DVMIE22_ROSTER:[string,PlayerRole,0|1,number,boolean][]=[['N Pooran','WK',1,196,true],['J Clarke','WK',0,63,false],['K Perera','WK',0,162,true],['M Waseem','BAT',1,83,true],['S Khan','AR',0,53,true],['R Khan','BOWL',1,59,true],['C Jordan','BOWL',1,144,true],['Ur Rahman','BOWL',0,46,false],['N Shah','BOWL',0,92,true],['D Payne','BOWL',0,49,false],['Z Khan','BOWL',1,110,true]];
export const DVMIE22_RANK_TWO_ROSTER: [string, PlayerRole, 0 | 1, number, boolean][] = [
  ['N Pooran', 'WK', 1, 98, true], ['J Clarke', 'WK', 0, 63, true],
  ['K Perera', 'WK', 0, 162, true], ['M Waseem', 'BAT', 1, 166, true],
  ['S Khan', 'AR', 0, 53, true], ['T Curran', 'AR', 0, 17, false],
  ['K Taneer', 'AR', 0, 76, true], ['R Khan', 'BOWL', 1, 59, true],
  ['C Jordan', 'BOWL', 1, 144, true], ['N Shah', 'BOWL', 0, 92, true],
  ['Z Khan', 'BOWL', 1, 110, true],
];
export function dvmie22OwnerTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== DVMIE22_OWNER.id) return null;
  const rankTwo = entry.id === 'dvmie22-owner-rank-2';
  if (!rankTwo && entry.id !== 'dvmie22-owner-rank-1') return null;
  const roster = rankTwo ? DVMIE22_RANK_TWO_ROSTER : DVMIE22_ROSTER;
  const prefix = rankTwo ? 'dvmie22-r2-p' : 'dvmie22-p';
  const captainIndex = rankTwo ? 3 : 0;
  const players = roster.map(([name, role, side], i) => ({ id: `${prefix}${i}`, name, role, side: sides[side] }));
  const captain = players[captainIndex], vice = players[2];
  if (!captain || !vice) return null;
  return {
    entry: { ...entry, players, captain: captain.id, viceCaptain: vice.id },
    scores: roster.map(([name, , , pts], i) => ({ name, pts: pts / (i === captainIndex ? 2 : i === 2 ? 1.5 : 1) })),
    dreamIds: players.filter((_, i) => roster[i]?.[4]).map(p => p.id),
    codes: ['DV', 'MIE'] as [string, string],
  };
}
