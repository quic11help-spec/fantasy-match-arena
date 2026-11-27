import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { winningReferenceField } from './winning-reference-field';

/** SS-W–MS-W 26 Nov screenshot presentation, one separate copy per account; frozen settlement payouts stay zero. */
const BASE = { winning: 963424, spots: 152264, prize: '₹60.21 Lakhs', winningLabel: '₹9.63 Lakhs', user: 'User413805', code: 'WASL9', adminId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0' };
export const SSWMSW26_A = { ...BASE, id: 'b5260134-8817-4858-8601-000000000026', viewerId: 'c81fc0f7-deda-4aae-80ae-ff5269036a3b' };
export const SSWMSW26_B = { ...BASE, id: 'b5260134-8897-4773-8381-000000000026', viewerId: 'cf9dc71a-e6c0-44d8-b6fe-bfee4df44f41' };
export const SSWMSW26_COPIES = [SSWMSW26_A, SSWMSW26_B];
export const SSWMSW26_IDS = new Set(SSWMSW26_COPIES.map(c => c.id));
export const SSWMSW26_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 963424, wasAmount: 700000 },
  ...([[2,2,320000],[3,3,150000],[4,4,80000],[5,5,40000],[6,6,30000],[16,21,1000],[22,28,800],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,209,100],[210,21604,60]] as const).map(([from,to,amount]) => ({ from, to, amount })),
  { from: 21605, to: 83908, amount: 49, wasTo: 62404 },
];
// Prize ranks 7–15 are not visible in the supplied screenshots. Ranks 3 and 4 tie and share ₹1,15,000 each.
const podium = [['User413805','WASL9','T1',1083.5,1,963424],['User260440','DTDLQ','T2',1072.5,2,320000],['User777576To','HU49K','T1',1070.5,3,115000],['Jgvr Pratyush th...','3C818','T36',1070.5,3,115000],['User826202Xt','','T1',1069.5,5,40000]] as const;
const field = () => winningReferenceField({ prefix: 'sswmsw26', startRank: 6, count: 300, topPoints: 1069, tiers: SSWMSW26_TIERS });
export function sswmsw26Entries(viewerId: string): ContestEntry[] {
  return [...podium.map(([user,code,team],i) => ({ id: `sswmsw26-rank-${i+1}`, user, code, team, ...(i===0 ? { userId: viewerId } : {}), players: [], captain: '', viceCaptain: '' })), ...field().entries];
}
export function sswmsw26Results(): ContestResult[] {
  return [...podium.map(([,,,points,rank,payout],i) => ({ entryId: `sswmsw26-rank-${i+1}`, points, rank, payout })), ...field().results];
}
/** name, role, side (0 = SS-W white chip, 1 = MS-W dark chip), displayed points (C/VC included), in Dream Team. */
export const SSWMSW26_ROSTER: [string, PlayerRole, 0|1, number, boolean][] = [
  ['A Capsey','WK',0,57,true],['A Jones','WK',1,38,false],
  ['M Lanning','BAT',1,51,true],['N Stalenberg','BAT',1,85,true],['S Dunkley','BAT',0,20,false],
  ['A Gardner','AR',0,187.5,true],['A Kerr','AR',0,73,true],['E Perry','AR',0,348,true],['R McKenna','AR',1,87,true],
  ['S Day','BOWL',1,57,true],['G Prestwidge','BOWL',1,80,true],
];
export function sswmsw26Team(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (!SSWMSW26_IDS.has(contestId) || entry.id !== 'sswmsw26-rank-1') return null;
  const captainIndex = 7, viceIndex = 5;
  const players = SSWMSW26_ROSTER.map(([name,role,side],i) => ({ id: `sswmsw26-p${i}`, name, role, side: sides[side] }));
  const captain = players[captainIndex], vice = players[viceIndex]; if (!captain || !vice) return null;
  return { entry: { ...entry, players, captain: captain.id, viceCaptain: vice.id },
    scores: SSWMSW26_ROSTER.map(([name,,,pts],i) => ({ name, pts: pts / (i===captainIndex ? 2 : i===viceIndex ? 1.5 : 1) })),
    dreamIds: players.filter((_,i) => SSWMSW26_ROSTER[i]?.[4]).map(p => p.id), codes: ['SS-W','MS-W'] as [string, string] };
}
