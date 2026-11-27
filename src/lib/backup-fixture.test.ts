import { describe, expect, it } from "vitest";
import { verifyBackupFixture, sourceMegaFor } from "./backup-fixture";
import type { Match } from "@/components/come/MatchCard";

const now = Date.parse("2026-11-16T10:00:00Z");
const start = Date.parse("2026-11-16T13:45:00Z");
const match = { id: "cb-176250", providerId: "cb-176250", format: "T10", league: "", day: "Today", time: "7:15 PM", start,
  a: { code: "ABA", name: "Arabian Aces", flag: "TEAM" }, b: { code: "UTT", name: "United Tigers", flag: "TEAM" } } as Match;
const row = { id: "cb-176250", teams: ["Arabian Aces", "United Tigers"], dateTimeGMT: new Date(start).toISOString(), matchStarted: false, matchEnded: false };

describe("backup-source Mega contest", () => {
  it("opens for the same upcoming cb fixture", () => expect(verifyBackupFixture([row], match, now)).toBe(start));
  it("stays closed once the fixture has started", () => expect(verifyBackupFixture([{ ...row, matchStarted: true }], match, now)).toBeNull());
  it("rejects a different pair of teams", () => expect(verifyBackupFixture([{ ...row, teams: ["Yas Lions", "United Tigers"] }], match, now)).toBeNull());
  it("rejects the same teams on another day", () =>
    expect(verifyBackupFixture([{ ...row, dateTimeGMT: new Date(start + 86400000).toISOString() }], match, now)).toBeNull());
  it("uses the source Mega ₹25.78 Lakhs for that fixture", () =>
    expect(sourceMegaFor([{ ...match, id: "public-come-1", prize: "₹25.78 Lakhs" }], match)).toBe("₹25.78 Lakhs"));
});
