import { expect, it } from "vitest";
import { accountHistoryReference } from "./account-history-reference";
import { INDNZ_PREVIEW_USER } from "./indnz-live-reference";
it("keeps screenshot team counts and winnings on the requested account only", () => {
  const rows = accountHistoryReference(INDNZ_PREVIEW_USER);
  expect(rows[0]?.footer).toBe("6 Teams · 2 Contests");
  expect(rows[0]?.won).toBe("₹15");
  expect(rows[1]?.won).toBe("₹5");
  expect(rows[4]?.status).toBe("Abandoned");
  expect(accountHistoryReference("other")).toEqual([]);
});