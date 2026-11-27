import { expect, it } from "vitest";
import { preserveFinalResult, saveDistributionBatch } from "./contest-persistence";

it("does not report completion for zero-row concurrent finalization or edit", async () => {
  await expect(preserveFinalResult(async () => ({ data: null, error: null }))).rejects.toThrow(
    "Contest changed",
  );
});
it("acknowledges a preserved final contest", async () => {
  expect(await preserveFinalResult(async () => ({ data: { id: "saved" }, error: null }))).toBe(
    "saved",
  );
});
it("sends two distributions to one transaction and rejects its second-contest conflict", async () => {
  const calls: string[][] = [];
  await expect(
    saveDistributionBatch(["new-a", "new-b"], async (updates) => {
      calls.push(updates);
      return { error: new Error("second contest changed") };
    }),
  ).rejects.toThrow("calculate again");
  expect(calls).toEqual([["new-a", "new-b"]]);
});
