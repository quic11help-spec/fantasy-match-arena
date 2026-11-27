import { describe, expect, it } from 'vitest';
import { marketsForCategory, type Market } from './predictions';

describe('available prediction categories', () => {
  it('shows supplied football matches in Football instead of an unconditional empty screen', () => {
    const cricket: Market = { id: 'cricket', question: 'AUS vs ENG', category: 'cricket', lock_at: '2026-11-21T14:15:00Z', yes_pct: 50, yes_odds: 2, no_odds: 2, status: 'open', result: null };
    const football: Market = { ...cricket, id: 'football', question: 'FCB vs KOE', category: 'football' };
    expect(marketsForCategory([cricket, football], 'football').map(m => m.id)).toEqual(['football']);
    expect(marketsForCategory([cricket, football], 'all').map(m => m.id)).toEqual(['cricket', 'football']);
  });
});