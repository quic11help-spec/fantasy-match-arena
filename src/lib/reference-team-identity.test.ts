import { expect, it } from 'vitest';
import { sameReferenceOwner, referenceTeamIdentity, renameReferenceTeams } from './reference-team-identity';
import type { Contest, ContestEntry } from './contest-model';
it('keeps nine other teams on the selected rank name without changing their winnings or rosters', () => {
  const winner: ContestEntry = { id: 'rank', userId: 'owner', user: 'Selected winner', code: '9SNE0', team: 'T10', players: [], captain: '', viceCaptain: '' };
  const entries = [winner, ...Array.from({ length: 9 }, (_, i) => ({ ...winner, id: `refund-${i}`, user: 'Wrong name', code: 'wrong', team: `T${i+1}` }))];
  const result = sameReferenceOwner(entries, winner);
  expect(result).toHaveLength(10);
  expect(result.every(entry => entry.user === 'Selected winner' && entry.code === '9SNE0')).toBe(true);
  expect(result.map(entry => entry.id)).toEqual(entries.map(entry => entry.id));
  expect(result[1]?.players).toBe(entries[1]?.players);
});
it('never renames another account', () => {
  const selected = { id: 'rank', userId: 'owner', user: 'Winner', code: 'CODE' } as ContestEntry;
  const other = { ...selected, id: 'other', userId: 'someone', user: 'Other' };
  expect(sameReferenceOwner([selected, other], selected)[1]).toBe(other);
});
it('never applies reference identity to a provider-linked contest', () => {
  const contest = { private_testing: true, provider_id: 'real-provider', entries: [] } as unknown as Contest;
  expect(referenceTeamIdentity(contest)).toBe(contest);
});
it('uses each account own supplied rank even when it is not first', () => {
  const entry = (id: string, userId: string, user: string): ContestEntry => ({ id, userId, user, code: userId, team: id, players: [], captain: '', viceCaptain: '' });
  const entries = [entry('a','alice','Alice winner'),entry('ar','alice','wrong'),entry('b','bob','Bob tenth'),entry('br','bob','wrong')];
  const results = [{entryId:'a',rank:1,points:1200,payout:861408},{entryId:'ar',rank:15000,points:800,payout:49},{entryId:'b',rank:10,points:1100,payout:1000},{entryId:'br',rank:12000,points:900,payout:60}];
  const contest = { private_testing: true, provider_id: null, entries, final_snapshot: { referenceResults: results } } as unknown as Contest;
  const shown = referenceTeamIdentity(contest);
  expect(shown.entries.map(e=>e.user)).toEqual(['Alice winner','Alice winner','Bob tenth','Bob tenth']);
  expect(shown.final_snapshot).toBe(contest.final_snapshot);
  expect(contest.entries[1]?.user).toBe('wrong');
});
it('explicit reference name edits keep all same-account teams in sync without changing codes', () => {
  const a: ContestEntry = {id:'a',userId:'owner',user:'Old',code:'CODE',team:'T1',players:[],captain:'',viceCaptain:''};
  const b = {...a,id:'b',team:'T2'};
  const contest = {private_testing:true,provider_id:null,entries:[a,b],final_snapshot:{referenceResults:[{entryId:'a',rank:10}]}} as unknown as Contest;
  const renamed = renameReferenceTeams(contest,[{entryId:'b',username:' New winner '}]);
  expect(renamed.map(e=>e.user)).toEqual(['New winner','New winner']);
  expect(renamed.map(e=>e.code)).toEqual(['CODE','CODE']);
  expect(contest.entries[0]?.user).toBe('Old');
});