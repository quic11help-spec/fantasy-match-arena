import type { ContestEntry, ContestResult } from './contest-model';
import type { GrowthTier } from './abd-reference';
import { PSW_REFERENCE, PSW_TIERS, PSW_SCREENSHOT_ROWS, pswFirstTeam } from './psw-reference';

/** Account-scoped PS-W vs ST-W (11 Nov) presentation for RCB Fans (9006799803); stored settlement results remain zero. */
export const PSW_VIEWER_REFERENCE = {
  id: 'c4e8a1f2-6b3d-4a97-8e15-3f2b9d7c0a64',
  viewerId: '0cb9e1ad-7903-4399-8e7f-9240f9838f4c',
  user: 'RCB Fans', code: '8EDAP', winning: 1381904, extra: 49, spots: PSW_REFERENCE.spots, prize: PSW_REFERENCE.prize,
};
// The ₹49 team has no shown roster; points/rank estimated from the field (owner rule).
const PSW_VIEWER_T1 = { rank: 91264, points: 736.5 };
export const PSW_VIEWER_WINNING = PSW_VIEWER_REFERENCE.winning + PSW_VIEWER_REFERENCE.extra;
// Ranks 9–15 were not in the screenshots; filled so every listed row shows a winning.
export const PSW_VIEWER_TIERS: GrowthTier[] = [...PSW_TIERS.slice(0, 8), { from: 9, to: 15, amount: 3000 }, ...PSW_TIERS.slice(8)];
const tierOf = (rank: number) => PSW_VIEWER_TIERS.find(t => rank >= t.from && rank <= t.to)?.amount ?? 0;
const names = ['Rahul','Vikas','Sonu','Ankit','Deepak','Raju','Aman','Rohit','Sandeep','Manoj','Ajay','Pankaj','Arjun','Imran','Salman','Gopal','Kamal','Ravi','Sunny','Bablu'];
const ALPHA = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function rng(seed: number) { return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648); }
type Row = [string,string,string,number,number,number];
function buildRows(): Row[] {
  const r = rng(6799803);
  const shot = PSW_SCREENSHOT_ROWS().slice(1).map(([u,c,t,p,rank]) => [u,c,t,p,rank,tierOf(rank)] as Row);
  const rows: Row[] = [[PSW_VIEWER_REFERENCE.user, PSW_VIEWER_REFERENCE.code, 'T2', 976.5, 1, PSW_VIEWER_REFERENCE.winning], ...shot];
  const code = () => Array.from({ length: 5 }, () => ALPHA[Math.floor(r() * ALPHA.length)]).join('');
  const user = (i: number) => r() < 0.2 ? `${names[i % names.length]}${Math.floor(r() * 900 + 100)}` : `User${Math.floor(r() * 900000 + 100000)}${r() < 0.3 ? ALPHA[10 + Math.floor(r() * 24)]!.toUpperCase() + ALPHA[10 + Math.floor(r() * 24)]!.toLowerCase() : ''}`;
  let pts = 956.5;
  for (let rank = 9; rank <= 200; rank++) {
    pts = Math.round((pts - 0.5 - Math.floor(r() * 2) * 0.5) * 2) / 2;
    rows.push([user(rank), code(), `T${1 + Math.floor(r() * 6)}`, pts, rank, tierOf(rank)]);
  }
  return rows;
}
const rows = buildRows();
export function pswViewerEntries(): ContestEntry[] {
  const v = PSW_VIEWER_REFERENCE.viewerId;
  return [...rows.map(([user,code,team],i)=>({id:`viewer-psw-rank-${i}`,user,code,team,...(i===0?{userId:v}:{}),players:[],captain:'',viceCaptain:''})),
    {id:'viewer-psw-t1',user:PSW_VIEWER_REFERENCE.user,code:PSW_VIEWER_REFERENCE.code,team:'T1',userId:v,players:[],captain:'',viceCaptain:''}];
}
export function pswViewerResults(): ContestResult[] {
  return [...rows.map(([, , ,points,rank,payout],i)=>({entryId:`viewer-psw-rank-${i}`,points,rank,payout})),
    {entryId:'viewer-psw-t1',points:PSW_VIEWER_T1.points,rank:PSW_VIEWER_T1.rank,payout:49}];
}
export function pswViewerFirstTeam(contestId: string, entry: ContestEntry, sides: [string,string]) {
  return pswFirstTeam(contestId, entry, sides, PSW_VIEWER_REFERENCE.id, 'viewer-psw-rank-0');
}
