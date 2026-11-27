import { expect, it } from "vitest";
import { liveContestResults, liveDisplayTiers, currentWinningSummary } from "./live-results";
import { INDNZ_LIVE_REFERENCE, INDNZ_PREVIEW_USER, viewerEntryIds } from "./indnz-live-reference";
import { viewerFirstRows } from "./leaderboard-order";
import type { Contest, ContestEntry } from "./contest-model";

const players = Array.from({length:11}, (_,i)=>({id:`p${i}`,name:`P${i}`}));
const entry = (id:string, captain="p0"): ContestEntry => ({id,user:"User86537",code:id,team:"T1",players,captain,viceCaptain:"p1"});
const contest = { entries:[entry("a"),entry("b"),entry("c","p2")],final_snapshot:null } as Contest;
const scores = players.map((p,i)=>({name:p.name,pts:i===0?30:10}));
const tiers = [{from:1,to:1,amount:591000},{from:2,to:2,amount:150000},{from:3,to:3,amount:80000}];
it("shows current winnings and shares #1/#2 prizes for tied live points",()=>{
  const rows=liveContestResults(contest,scores,tiers);
  expect(rows.map(r=>r.rank)).toEqual([1,1,3]);
  expect(rows.map(r=>r.payout)).toEqual([370500,370500,80000]);
});
it("updates winnings when API points change the live ranking",()=>{
  const rows=liveContestResults(contest,scores.map(s=>s.name==="P2"?{...s,pts:80}:s),tiers);
  expect(rows[0]?.entryId).toBe("c");
  expect(rows[0]?.payout).toBe(591000);
  expect(rows.slice(1).map(r=>r.payout)).toEqual([115000,115000]);
});
it("keeps missing-player payouts unavailable",()=>{
  expect(liveContestResults(contest,scores.slice(1),tiers).map(r=>r.payout)).toEqual([null,null,null]);
});
it("preserves final winnings instead of replacing them with estimates",()=>{
  const results=[{entryId:"a",points:1391,rank:1,payout:3458560}];
  expect(liveContestResults({...contest,final_snapshot:{points:[],results,dreamPlayerIds:[],capturedAt:"final"}},scores,tiers)).toEqual(results);
});
it("automatically changes the viewer's prize from rank 2 ₹620000 to rank 1 ₹1800000", () => {
  const c = { ...contest, entries: [entry("a"), { ...entry("b", "p2"), userId: "viewer" }] };
  const prizes = [{ from: 1, to: 1, amount: 1800000 }, { from: 2, to: 2, amount: 620000 }];
  expect(currentWinningSummary([{ contest: c, results: liveContestResults(c, scores, prizes) }], "viewer").amount).toBe(620000);
  const updated = scores.map(s => s.name === "P2" ? { ...s, pts: 80 } : s);
  expect(currentWinningSummary([{ contest: c, results: liveContestResults(c, updated, prizes) }], "viewer").amount).toBe(1800000);
});
it("counts winning contests rather than teams and excludes another account's prizes", () => {
  const c = { ...contest, entries: contest.entries.map((e, i) => ({ ...e, userId: i < 2 ? "viewer" : "other" })) };
  expect(currentWinningSummary([{ contest: c, results: liveContestResults(c, scores, tiers) }], "viewer")).toEqual({ amount: 741000, contests: 1, unavailable: false });
});
it("does not show an unavailable API score as a zero winning", () => {
  const c = { ...contest, entries: [{ ...entry("a"), userId: "viewer" }] };
  expect(currentWinningSummary([{ contest: c, results: liveContestResults(c, [], tiers) }], "viewer").unavailable).toBe(true);
});
it("uses the reference ₹1888688 and ₹620000 prizes consistently and shares tied prizes", () => {
  const c = { ...contest, id: INDNZ_LIVE_REFERENCE.contestId, private_testing: true, entries: [{ ...entry("mega-a"), userId: INDNZ_PREVIEW_USER }, entry("b")] };
  const display = liveDisplayTiers(c, tiers, INDNZ_PREVIEW_USER);
  expect(display.find(t => t.from === 1)?.amount).toBe(1888688);
  expect(display.find(t => t.from === 2)?.amount).toBe(620000);
  expect(liveContestResults(c, scores, display).map(r => r.payout)).toEqual([1254344, 1254344]);
  expect(liveDisplayTiers({ ...c, final_snapshot: { points: [], results: [], capturedAt: "final", dreamPlayerIds: [] } }, tiers, INDNZ_PREVIEW_USER)).toBe(tiers);
});it("owner's board treats the yellow main team as their own: ₹300000 at #3 is Currently Winning", () => {
  const owner = "owner-1";
  const c = { ...contest, id: INDNZ_LIVE_REFERENCE.contestId, private_testing: true, payout_config: { board: { ownerPreview: owner } }, entries: [entry("x", "p0"), entry("y", "p0"), { ...entry("mega-a", "p2"), userId: INDNZ_PREVIEW_USER }] } as unknown as Contest;
  const prizes = [{ from: 1, to: 1, amount: 1888688 }, { from: 2, to: 2, amount: 620000 }, { from: 3, to: 3, amount: 300000 }];
  const rows = liveContestResults(c, scores.map(s => s.name === "P0" ? { ...s, pts: 40 } : s), prizes);
  expect(viewerEntryIds(c, owner)).toEqual(new Set(["mega-a"]));
  expect(currentWinningSummary([{ contest: c, results: rows }], owner)).toEqual({ amount: 300000, contests: 1, unavailable: false });
  expect(viewerFirstRows(rows, viewerEntryIds(c, owner))[0]?.entryId).toBe("mega-a");
  expect(viewerEntryIds(c, "someone-else").size).toBe(0);
});
