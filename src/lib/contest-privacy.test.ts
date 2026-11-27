import { describe, expect, it } from "vitest";
import { canReadPrivateContest } from "./contest-privacy";
describe("requester-only contest trials", () => {
  const row = { private_testing: true, private_owner_id: "requester" };
  it("allows the requester to inspect their trial", () => expect(canReadPrivateContest(row, "requester")).toBe(true));
  it("blocks a different account including another admin", () => expect(canReadPrivateContest(row, "other-admin")).toBe(false));
  it("lets the placed user read their completed private match", () => {
    expect(canReadPrivateContest({ ...row, entries: [{ userId: "winner", user: "Name" }] }, "winner")).toBe(true);
  });
  it("does not grant participation from a matching display name", () => {
    expect(canReadPrivateContest({ ...row, entries: [{ userId: "winner", user: "other" }] }, "other")).toBe(false);
  });
});
