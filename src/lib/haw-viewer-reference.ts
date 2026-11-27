import type { ContestEntry, ContestResult } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { HAW_TIERS, hawFirstTeam } from './haw-reference';

/** Account-scoped AS-W vs HB-W (10 Nov) presentation for one viewer; stored settlement results remain zero. */
export const HAW_VIEWER_REFERENCE = {
  id: '8f3b6d21-4c7a-4e59-b0d2-6a1f9e3c7b54',
  viewerId: 'aa1e9d2e-7f36-417c-8e2a-ec67e8185926',
  user: 'User368464', code: 'FUFEV', winning: 1112000, spots: 164235, prize: '₹64.91 Lakhs',
};
// Ranks 10–11 and 16–21 were not visible in the screenshots; filled so every listed row shows a winning.
export const HAW_VIEWER_TIERS: GrowthTier[] = [...HAW_TIERS.slice(0, 9), { from: 10, to: 11, amount: 2500 }, HAW_TIERS[9]!, { from: 16, to: 21, amount: 1000 }, ...HAW_TIERS.slice(10)]
  .sort((a, b) => a.from - b.from);
const tierOf = (rank: number) => HAW_VIEWER_TIERS.find(t => rank >= t.from && rank <= t.to)?.amount ?? 0;

// Screenshot competitors keep their real ranks/points; the rest are deterministic generated names.
const screenshot: Record<number, [string,string,string,number]> = {
  6: ['User25752700','0L7X0','T33',911], 7: ['User237463','KGTV2','T6',910], 8: ['User721702','UY976','T1',908.5],
  9: ['I khodaL ma','VEH9W','T5',907], 10: ['User705264','4JGSB','T1',905.5], 12: ['User320437YB','FJTGC','T1',904],
  13: ['User724736sC','UKP8U','T1',903], 16: ['Chetan lohan','','T1',902],
};
const extraTies: [string,string,string,number,number][] = [['User268488','G6P9Y','T1',903,13],['User110687','VYDYX','T2',903,13]];
const names = ['Rahul','Vikas','Sonu','Ankit','Deepak','Raju','Aman','Rohit','Sandeep','Manoj','Ajay','Pankaj','Arjun','Imran','Salman','Gopal','Kamal','Ravi','Sunny','Bablu'];
const ALPHA = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function rng(seed: number) { return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648); }
type Row = [string,string,string,number,number,number];
function buildRows(): Row[] {
  const r = rng(368464); const rows: Row[] = [[HAW_VIEWER_REFERENCE.user, HAW_VIEWER_REFERENCE.code, 'T1', 942.5, 1, 1112000]];
  const code = () => Array.from({ length: 5 }, () => ALPHA[Math.floor(r() * ALPHA.length)]).join('');
  const user = (i: number) => r() < 0.2 ? `${names[i % names.length]}${Math.floor(r() * 900 + 100)}` : `User${Math.floor(r() * 900000 + 100000)}${r() < 0.3 ? ALPHA[10 + Math.floor(r() * 24)]!.toUpperCase() + ALPHA[10 + Math.floor(r() * 24)]!.toLowerCase() : ''}`;
  let pts = 940;
  for (let rank = 2; rank <= 200; rank++) {
    const s = screenshot[rank];
    if (s) { rows.push([s[0], s[1], s[2], s[3], rank, tierOf(rank)]); pts = s[3]; continue; }
    if (rank === 11 || rank === 14 || rank === 15) { if (rank === 11) rows.push([user(rank), code(), 'T1', 904.5, 11, tierOf(11)]); continue; }
    pts = rank <= 5 ? 940 - (rank - 2) * 7 : Math.round((pts - 0.5 - Math.floor(r() * 2) * 0.5) * 2) / 2;
    rows.push([user(rank), code(), `T${1 + Math.floor(r() * 4)}`, pts, rank, tierOf(rank)]);
  }
  for (const [u, c, t, p, rank] of extraTies) rows.splice(rows.findIndex(x => x[4] > rank), 0, [u, c, t, p, rank, tierOf(rank)]);
  return rows;
}
const rows = buildRows();
export function hawViewerEntries(): ContestEntry[] {
  return rows.map(([user,code,team],i)=>({id:`viewer-haw-rank-${i}`,user,code,team,...(i===0?{userId:HAW_VIEWER_REFERENCE.viewerId}:{}),players:[],captain:'',viceCaptain:''}));
}
export function hawViewerResults(): ContestResult[] {
  return rows.map(([, , ,points,rank,payout],i)=>({entryId:`viewer-haw-rank-${i}`,points,rank,payout}));
}
export function hawViewerFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  return hawFirstTeam(contestId, entry, sides, HAW_VIEWER_REFERENCE.id, 'viewer-haw-rank-0');
}
