import type { ContestEntry, PlayerRole } from './contest-model';

/** Account-scoped ABA vs UTT (16 Nov) presentation for User235891 (9624971446); stored settlement results remain zero. */
export const ABAUTT16_VIEWER = {
  id: 'b16a7e21-4c3d-4f8a-9a1e-16a0aa7716b3',
  viewerId: 'bf50ce6b-cedd-4af5-8f4f-35b416928285',
  user: 'User235891', code: 'BWRJD', winning: 510880, extra: 49, spots: 81515, prize: '₹32.14 Lakhs',
};
// Two ₹125 / 5-spot contests from the account screenshots (T2 #1 497.5, T1 #1 474), each ₹560 to #1.
// Leaderboard rows (rank 1–200 + T1/T2) are stored in the contest's final_snapshot.referenceResults.
// Screenshot roster for the 765-point team; side 0 = ABA, 1 = UTT. C = M Ali (2x), VC = I Ahmed (1.5x).
const roster: [string, PlayerRole, 0|1, number, boolean][] = [
  ['J Clarke','WK',1,9,false],['S Billings','WK',0,91,true],['Q Sampson','BAT',1,4,false],
  ['I Ahmed','AR',1,162,true],['M Ali','AR',0,152,true],['A Russell','AR',0,91,true],['L Livingstone','AR',0,12,false],
  ['R Gleeson','BOWL',1,73,true],['A Afridi','BOWL',0,50,true],['M Arfan','BOWL',1,44,true],['Z Naseer','BOWL',1,77,true],
];
export function abautt16FirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  if (contestId !== ABAUTT16_VIEWER.id || entry.id !== 'viewer-abautt16-rank-0') return null;
  const players = roster.map(([name,role,side],i)=>({id:`abautt16-t3-p${i}`,name,role,side:sides[side]}));
  const captain = players[4], vice = players[3];
  if (!captain || !vice) return null;
  return { entry: { ...entry, players, captain: captain.id, viceCaptain: vice.id },
    scores: roster.map(([name,,,pts],i)=>({ name, pts: pts / (i===4 ? 2 : i===3 ? 1.5 : 1) })),
    dreamIds: players.filter((_,i)=>roster[i]![4]).map(p=>p.id), codes: ['ABA','UTT'] as [string,string] };
}
