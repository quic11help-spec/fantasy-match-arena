import { describe, expect, it } from 'vitest';
import { teamDisplayTotal } from './team-display-total';

describe('saved team display points', () => {
  it('does not invent zero points for the missing ₹49 team rosters', () => {
    expect(teamDisplayTotal([])).toBeNull();
  });
  it('requires all eleven player contributions', () => {
    expect(teamDisplayTotal(Array.from({ length: 10 }, () => ({ effective: 49 })))).toBeNull();
  });
  it('preserves the screenshot T4 total of 925.5', () => {
    expect(teamDisplayTotal([46,23,53,70.5,306,124,58,86,80,31,48].map(effective => ({ effective })))).toBe(925.5);
  });
  it('retains unavailable selected-player contributions', () => {
    expect(teamDisplayTotal([null, ...Array.from({ length: 10 }, () => ({ effective: 1 }))])).toBeNull();
  });
});