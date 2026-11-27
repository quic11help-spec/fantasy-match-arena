import { describe, expect, it } from "vitest";
import { normalizeScannedContests, scanResponseText } from "./contest-scan";

describe("normalizeScannedContests", () => {
  it("keeps valid rows, drops zero-fee rows and duplicates, zeroes unknown spots", () => {
    const rows = normalizeScannedContests({
      contests: [
        { name: "Mega", entryFee: 49, prize: 6046000, spots: 154250 },
        { name: "Mega", entryFee: 49, prize: 6046000, spots: 154250 },
        { name: "Bad", entryFee: 0, prize: 1000, spots: 10 },
        { name: "Grand", entryFee: 99, prize: 1500000, spots: null },
      ],
    });
    expect(rows).toEqual([
      { name: "Mega", entryFee: 49, prize: 6046000, spots: 154250 },
      { name: "Grand", entryFee: 99, prize: 1500000, spots: 0 },
    ]);
  });

  it("returns empty for non-array or junk payloads", () => {
    expect(normalizeScannedContests(null)).toEqual([]);
    expect(normalizeScannedContests({ contests: "nope" })).toEqual([]);
    expect(normalizeScannedContests({ contests: [null, 7, {}] })).toEqual([]);
  });

  it("caps the list at 30 contests and fills missing names", () => {
    const rows = normalizeScannedContests({
      contests: Array.from({ length: 40 }, (_, i) => ({ name: "", entryFee: 49, prize: 1000 + i, spots: 0 })),
    });
    expect(rows.length).toBe(30);
    expect(rows[0]?.name).toBe("Contest 1");
  });
});

describe("scanResponseText", () => {
  it("joins output_text parts from message items", () => {
    const text = scanResponseText({
      output: [
        { type: "reasoning" },
        { type: "message", content: [{ type: "output_text", text: '{"contests":[]}' }] },
      ],
    });
    expect(text).toBe('{"contests":[]}');
  });

  it("returns empty string when there is no output", () => {
    expect(scanResponseText({})).toBe("");
    expect(scanResponseText(null)).toBe("");
  });
});
