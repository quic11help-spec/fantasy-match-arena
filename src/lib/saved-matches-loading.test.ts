import { expect, it } from 'vitest';
import { savedMatchesPending } from './home-match-cards';
import type { Match } from '@/components/come/MatchCard';

const saved: Match = { id: 'mrw-bhw', a: { code: 'MR-W', name: 'Melbourne Renegades Women', flag: 'au' }, b: { code: 'BH-W', name: 'Brisbane Heat Women', flag: 'au' }, day: '25 Nov', time: 'Completed', format: 'T20', league: 'WBBL', won: '₹13,01,232' };
it('shows the saved completed match even while another saved source is pending', () => {
  expect(savedMatchesPending(false, [true, false], [saved])).toBe(false);
});
it('waits for identity before exposing account history', () => {
  expect(savedMatchesPending(true, [false, false], [saved])).toBe(true);
});
it('waits only for saved data on an initial empty list', () => {
  expect(savedMatchesPending(false, [true, false], [])).toBe(true);
  expect(savedMatchesPending(false, [false, false], [])).toBe(false);
});
