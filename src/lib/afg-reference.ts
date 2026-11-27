import { INDIA_REFERENCE, indiaReferenceEntries, indiaReferenceResults } from './india-reference';

/** Explicit private test only; no AFG–ZIM API score or player roster is invented. */
export const AFG_REFERENCE = {
  id: 'd983fb78-f71b-4747-9851-7a2ef534bb06',
  userId: 'c26e8f43-41f7-4cd5-8ca4-b8759656a059',
  shortId: 36176535,
  winning: 3494018,
  prize: '₹57.65 Lakhs',
  match: {
    id: 'afg-zim-private-winning-test', day: '1 Nov', start: 1793538000000,
    format: 'T20', league: 'Afghanistan vs Zimbabwe',
    a: { code: 'AFG', name: 'Afghanistan', flag: 'AFG' as const },
    b: { code: 'ZIM', name: 'Zimbabwe', flag: 'ZIM' as const },
    time: 'Completed', footer: 'Private winning test', privateScreenshotTest: true,
  },
};
export function afgReferenceEntries() {
  return indiaReferenceEntries().map((entry, index) => ({
    ...entry, id: `afg-reference-${index}`,
    ...(entry.userId === INDIA_REFERENCE.ownerId ? { userId: AFG_REFERENCE.userId, user: 'jk dudve', code: '36176535' } : {}),
  }));
}
export function afgReferenceResults() {
  return indiaReferenceResults().map((result, index) => ({ ...result, entryId: `afg-reference-${index}` }));
}