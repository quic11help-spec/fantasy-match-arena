import { expect, it } from 'vitest';
import { canOpenRankedTeam, canOpenTeam } from './team-access';

it('opens ranks 1 through 20, including the last allowed rank', () => {
  for (let rank = 1; rank <= 20; rank++) expect(canOpenRankedTeam(rank)).toBe(true);
});

it('locks rank 21 and all lower-ranked or unranked teams', () => {
  for (const rank of [21, 31, 200, 600000, 0, null, undefined]) expect(canOpenRankedTeam(rank)).toBe(false);
});
it('opens only the joined owner unranked team before live points arrive', () => {
  expect(canOpenTeam(null, 'owner', 'owner')).toBe(true);
  expect(canOpenTeam(null, 'owner', 'other')).toBe(false);
  expect(canOpenTeam(null, undefined, 'owner')).toBe(false);
  expect(canOpenTeam(21, 'owner', 'owner')).toBe(false);
});