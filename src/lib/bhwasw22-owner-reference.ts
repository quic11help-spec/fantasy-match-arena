import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';

/** Screenshot presentation only; stored settlement payouts are always zero. */
export const BHWASW22_OWNER = { id: 'ba221885-7006-4521-8822-000000000022', ownerId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0', winning: 790768, spots: 133039, prize: '₹52.99 Lakhs', winningLabel: '₹7.90 Lakhs' };
export const BHWASW22_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 790768, wasAmount: 750000 },
  ...([[2,2,300000],[3,3,180000],[4,4,90000],[5,5,45000],[16,20,1500],[21,30,1000],[31,50,600],[51,90,400],[91,170,200],[171,1400,100],[1401,23400,60]] as const).map(([from,to,amount]) => ({ from,to,amount })),
  { from: 23401, to: 70928, amount: 49, wasTo: 67600 },
];
// #6–15 prizes and the fourteen preceding rosters were not supplied.
const podium = [
  ['JYOTHIY J SOLANKI','0GVXY','T15',1188.5,790768],
  ['User455253RJ','WBX0Q','T15',1175,300000],
  ['User417553Ut','4ZTE0','T3',1172.5,180000],
  ['One side','Z8NBS','T14',1172,90000],
  ['Sathi 11','2KCTQ','T4',1171,45000],
] as const;
const field = () => winningReferenceField({ prefix: 'bhwasw22-owner', startRank: 6, count: 300, topPoints: 1170.5, tiers: BHWASW22_TIERS });
export function bhwasw22OwnerEntries(): ContestEntry[] {
  return [
    ...podium.map(([user,code,team], i) => ({ id: `bhwasw22-owner-rank-${i+1}`,user,code,team,...(i===0 ? { userId: BHWASW22_OWNER.ownerId } : {}),players:[],captain:'',viceCaptain:'' })),
    ...Array.from({ length:14 },(_,i) => ({ id:`bhwasw22-owner-refund-t${i+1}`,user:podium[0][0],code:podium[0][1],team:`T${i+1}`,userId:BHWASW22_OWNER.ownerId,players:[],captain:'',viceCaptain:'' })),
    ...field().entries,
  ];
}
export function bhwasw22OwnerResults(): ContestResult[] {
  return [
    ...podium.map(([, , ,points,payout],i) => ({ entryId:`bhwasw22-owner-rank-${i+1}`,points,rank:i+1,payout })),
    ...Array.from({length:14},(_,i) => ({entryId:`bhwasw22-owner-refund-t${i+1}`,points:780-i*3.5,rank:30001+i*2500,payout:49})),
    ...field().results,
  ];
}
export const BHWASW22_ROSTER: [string,PlayerRole,0|1,number][] = [
  ['G Redmayne','WK',0,50],['Y Bhatia','WK',0,65],['L Wolvaardt','BAT',1,94],
  ['T McGrath','AR',1,352],['M Penna','AR',1,115.5],['S Ginger','AR',0,47],
  ['A Mushangwe','BOWL',1,139],['A Wellington','BOWL',1,105],['L Hamilton','BOWL',0,50],
  ['M Schutt','BOWL',1,74],['L Basingthwaighte','BOWL',0,97],
];
export function bhwasw22OwnerTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(contestId!==BHWASW22_OWNER.id || entry.id!=='bhwasw22-owner-rank-1') return null;
  const players=BHWASW22_ROSTER.map(([name,role,side],i)=>({id:`bhwasw22-p${i}`,name,role,side:sides[side]}));
  const captain=players[3],vice=players[4];
  if(!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:BHWASW22_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===3?2:i===4?1.5:1)})),dreamIds:players.map(p=>p.id),codes:['BH-W','AS-W'] as [string,string]};
}

/** Separate owner presentation so rank-one saved identities and results remain intact. */
export const BHWASW22_RANK2 = { ...BHWASW22_OWNER, id: 'ba221175-7006-4521-8822-000000000022', winning: 300000, winningLabel: '₹3 Lakhs' };
export function bhwasw22Rank2Entries(): ContestEntry[] {
  return bhwasw22OwnerEntries().map(entry => {
    const { userId: _originalOwner, ...rest } = entry;
    const own = entry.id === 'bhwasw22-owner-rank-2' || entry.id.startsWith('bhwasw22-owner-refund-');
    return { ...rest, ...(own ? { user: 'User455253RJ', code: 'WBX0Q', userId: BHWASW22_RANK2.ownerId } : {}) };
  });
}
export const BHWASW22_RANK2_ROSTER: [string,PlayerRole,0|1,number][] = [
  ['G Redmayne','WK',0,50],['L Wolvaardt','BAT',1,94],
  ['O Prendergast','AR',0,47],['T McGrath','AR',1,264],['C Knott','AR',0,39],['M Penna','AR',1,77],
  ['A Mushangwe','BOWL',1,278],['A Wellington','BOWL',1,105],['L Hamilton','BOWL',0,50],
  ['M Schutt','BOWL',1,74],['L Basingthwaighte','BOWL',0,97],
];
export function bhwasw22Rank2Team(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if (contestId !== BHWASW22_RANK2.id) return null;
  if (entry.id === 'bhwasw22-owner-rank-1') return bhwasw22OwnerTeam(BHWASW22_OWNER.id,entry,sides);
  if (entry.id !== 'bhwasw22-owner-rank-2') return null;
  const players = BHWASW22_RANK2_ROSTER.map(([name,role,side],i)=>({id:`bhwasw22-r2-p${i}`,name,role,side:sides[side]}));
  const captain=players[6],vice=players[3];
  if (!captain || !vice) return null;
  return {entry:{...entry,players,captain:captain.id,viceCaptain:vice.id},scores:BHWASW22_RANK2_ROSTER.map(([name,,,pts],i)=>({name,pts:pts/(i===6?2:i===3?1.5:1)})),dreamIds:players.filter(p=>p.name!=='C Knott').map(p=>p.id),codes:['BH-W','AS-W'] as [string,string]};
}