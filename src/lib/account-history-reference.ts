import type { Match } from "@/components/come/MatchCard";
import { ASWMRW20, aswmrw20History } from './aswmrw20-reference';
import { INDNZ_PREVIEW_USER } from "./indnz-live-reference";
/** Screenshot history cards only; no provider score, roster or wallet credit is invented. */
const RDCYLS_VIEWER = "005c60e4-0457-456a-8e3d-0cebb4b06565";
/** Account 9284762590 completed list, copied from the owner's screenshots; footer counts and wins are display-only. */
function rdcylsViewerHistory(): Match[] {
  const s: Record<string, Match["a"]> = {
    AUS: { code: "AUS", name: "Australia", flag: "AUS" }, ENG: { code: "ENG", name: "England", flag: "ENG" },
    NZ: { code: "NZ", name: "New Zealand", flag: "NZ" }, IND: { code: "IND", name: "India", flag: "IN" },
    "IND-W": { code: "IND-W", name: "India Women", flag: "IN" }, "ZIM-W": { code: "ZIM-W", name: "Zimbabwe Women", flag: "ZIM" },
    WI: { code: "WI", name: "West Indies", flag: "WI" }, "IND-A": { code: "IND-A", name: "India A", flag: "IN" },
    "AUS-A": { code: "AUS-A", name: "Australia A", flag: "AUS" }, SA: { code: "SA", name: "South Africa", flag: "SA" },
  };
  const rows: [string, string, string, string, string, string, string, number][] = [
    ["AUS", "ENG", "Today", "2026-11-13T14:08:00+05:30", "ODI", "ENG in AUS, 3 ODIs, 2026", "1 Team · 1 Contest", 0],
    ["NZ", "IND", "4 Nov", "2026-11-04T15:10:00+05:30", "ODI", "IND in NZ, 5 ODIs, 2026", "1 Team · 1 Contest", 0],
    ["NZ", "IND", "30 Oct", "2026-10-30T16:25:00+05:30", "T20", "IND in NZ, 5 T20Is, 2026", "1 Team · 1 Contest", 0],
    ["NZ", "IND", "27 Oct", "2026-10-27T15:38:00+05:30", "T20", "IND in NZ, 5 T20Is, 2026", "1 Team · 1 Contest", 0],
    ["NZ", "IND", "24 Oct", "2026-10-24T16:12:00+05:30", "T20", "IND in NZ, 5 T20Is, 2026", "1 Team · 1 Contest", 0],
    ["IND-W", "ZIM-W", "23 Oct", "2026-10-23T19:35:00+05:30", "ODI", "ZIM-W in IND, 3 ODIs, 2026", "1 Team · 1 Contest", 5],
    ["IND", "WI", "14 Oct", "2026-10-14T23:06:00+05:30", "T20", "WI in IND, 5 T20Is, 2026", "5 Teams · 1 Contest", 0],
    ["IND", "WI", "9 Oct", "2026-10-09T22:42:00+05:30", "T20", "WI in IND, 5 T20Is, 2026", "1 Team · 2 Contests", 0],
    ["IND-A", "AUS-A", "6 Oct", "2026-10-06T20:57:00+05:30", "Other ODI", "IND-A vs AUS-A", "2 Teams · 1 Contest", 20],
    ["SA", "AUS", "1 Oct", "2026-10-01T01:05:00+05:30", "ODI", "AUS in SA, 3 ODIs, 2026", "2 Teams · 2 Contests", 0],
  ];
  return rows.flatMap(([a, b, day, date, format, league, footer, won], i) => {
    const first = s[a], second = s[b]; if (!first || !second) return [];
    return [{ id: `account-history-rdcyls-${i}`, a: first, b: second, day, start: Date.parse(date), format, league, time: "Completed", footer, ...(won ? { won: `₹${won}` } : {}) }];
  });
}
const UTTYLS_VIEWER = "a5d1213e-82ed-4008-b621-88a23283ac3e";
/** Account 7489054877 completed list from the owner's screenshots (15 Nov). Display-only: wins shown on cards are never credited. */
function uttylsViewerHistory(now = Date.now()): Match[] {
  const t = (code: string, name: string, flag = code): Match["a"] => ({ code, name, flag });
  const T: Record<string, Match["a"]> = {
    EME: t("EME", "Emirates Eagles", "EAG"), UAB: t("UAB", "UAE Bulls", "UAEB"), AUS: t("AUS", "Australia"), ENG: t("ENG", "England"),
    NZ: t("NZ", "New Zealand"), IND: t("IND", "India", "IN"), "SS-W": t("SS-W", "Sydney Sixers Women"), "MR-W": t("MR-W", "Melbourne Renegades Women"),
    ABA: t("ABA", "Arabian Aces"), BK: t("BK", "Biratnagar Kings"), LBL: t("LBL", "Lumbini Lions"),
    "PAK-U19": t("PAK-U19", "Pakistan Under-19", "PK"), "IND-U19": t("IND-U19", "India Under-19", "IN"),
    "PS-W": t("PS-W", "Perth Scorchers Women"), "AS-W": t("AS-W", "Adelaide Strikers Women"), PAK: t("PAK", "Pakistan", "PK"), SL: t("SL", "Sri Lanka", "LK"),
    "MS-W": t("MS-W", "Melbourne Stars Women"), "BH-W": t("BH-W", "Brisbane Heat Women"), YLS: t("YLS", "Yas Lions", "YAS"),
  };
  const rows: [string, string, string, string, string, string, number][] = [
    ["EME", "UAB", "2026-11-15T21:12:00+05:30", "T10", "Abu Dhabi T10 League, 2026", "2 Teams · 1 Contest", 0],
    ["AUS", "ENG", "2026-11-15T16:52:00+05:30", "ODI", "ENG in AUS, 3 ODIs, 2026", "1 Team · 0 Contest", 0],
    ["NZ", "IND", "2026-11-15T15:20:00+05:30", "ODI", "IND in NZ, 5 ODIs, 2026", "11 Teams · 1 Contest", 267],
    ["SS-W", "MR-W", "2026-11-15T08:38:00+05:30", "T20", "WBBL, 2026", "1 Team · 1 Contest", 0],
    ["ABA", "EME", "2026-11-14T21:09:00+05:30", "T10", "Abu Dhabi T10 League, 2026", "1 Team · 1 Contest", 0],
    ["BK", "LBL", "2026-11-14T20:26:00+05:30", "T20", "Nepal Premier League, 2026", "2 Teams · 1 Contest", 0],
    ["PAK-U19", "IND-U19", "2026-11-14T18:41:00+05:30", "ODI", "U-19 Asia Cup, 2026", "2 Teams · 1 Contest", 49],
    ["PS-W", "AS-W", "2026-11-14T16:49:00+05:30", "T20", "WBBL, 2026", "2 Teams · 1 Contest", 49],
    ["PAK", "SL", "2026-11-13T16:50:00+05:30", "Test", "SL in PAK, 2 Tests, 2026", "1 Team · 1 Contest", 30],
    ["NZ", "IND", "2026-11-13T13:56:00+05:30", "ODI", "IND in NZ, 5 ODIs, 2026", "12 Teams · 5 Contests", 517],
    ["MS-W", "BH-W", "2026-11-12T13:09:00+05:30", "T20", "WBBL, 2026", "1 Team · 0 Contest", 0],
    ["ABA", "YLS", "2026-11-11T23:28:00+05:30", "T10", "Abu Dhabi T10 League, 2026", "1 Team · 1 Contest", 0],
  ];
  const ist = (ms: number) => new Date(ms + 5.5 * 3600_000).toISOString().slice(0, 10);
  return rows.flatMap(([a, b, date, format, league, footer, won], i) => {
    const first = T[a], second = T[b]; if (!first || !second) return [];
    const start = Date.parse(date);
    const day = ist(start) === ist(now) ? "Today" : new Date(start + 5.5 * 3600_000).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
    return [{ id: `account-history-uttyls-${i}`, a: first, b: second, day, start, format, league, time: "Completed", footer, ...(won ? { won: `₹${won}` } : {}) }];
  });
}
export function accountHistoryReference(userId?: string): Match[] {
  if (userId === ASWMRW20.viewerId) return aswmrw20History();
  if (userId === UTTYLS_VIEWER) return uttylsViewerHistory();
  if (userId === RDCYLS_VIEWER) return rdcylsViewerHistory();
  if (userId !== INDNZ_PREVIEW_USER) return [];
  const sides: Record<string, Match["a"]> = {
    NZ: { code: "NZ", name: "New Zealand", flag: "NZ" }, IND: { code: "IND", name: "India", flag: "IN" },
    DUB: { code: "DUB", name: "Dubai", flag: "DUB" }, EMB: { code: "EMB", name: "Emirates Blues", flag: "EMB" },
    ABD: { code: "ABD", name: "Abu Dhabi", flag: "ABD" }, AJM: { code: "AJM", name: "Ajman", flag: "AJM" },
    WI: { code: "WI", name: "West Indies", flag: "WI" }, PAK: { code: "PAK", name: "Pakistan", flag: "PK" }, SL: { code: "SL", name: "Sri Lanka", flag: "LK" },
  };
  const rows = [
    ["NZ", "IND", "1 Nov", "2026-11-01T16:05:00+05:30", "T20", "IND in NZ, 5 T20Is, 2026", "6 Teams · 2 Contests", 15],
    ["DUB", "EMB", "31 Oct", "2026-10-31T01:28:00+05:30", "Other T20", "Emirates D20", "2 Teams · 2 Contests", 5],
    ["ABD", "AJM", "30 Oct", "2026-10-30T21:51:00+05:30", "Other T20", "Emirates D20", "2 Teams · 1 Contest", 10],
    ["NZ", "IND", "30 Oct", "2026-10-30T16:25:00+05:30", "T20", "IND in NZ, 5 T20Is, 2026", "1 Team · 1 Contest", 5],
    ["IND", "WI", "17 Oct", "2026-10-17T22:20:00+05:30", "T20", "WI in IND, 5 T20Is, 2026", "2 Teams · 0 Contest", 0],
    ["IND", "WI", "14 Oct", "2026-10-14T23:06:00+05:30", "T20", "WI in IND, 5 T20Is, 2026", "9 Teams · 1 Contest", 15],
    ["PAK", "SL", "13 Oct", "2026-10-13T22:08:00+05:30", "T20", "SL in PAK, 3 T20Is, 2026", "8 Teams · 1 Contest", 10],
    ["IND", "WI", "11 Oct", "2026-10-11T22:42:00+05:30", "T20", "WI in IND, 5 T20Is, 2026", "7 Teams · 1 Contest", 25],
  ] as const;
  return rows.flatMap(([a, b, day, date, format, league, footer, won], i) => {
    const first = sides[a], second = sides[b]; if (!first || !second) return [];
    return [{ id: `account-history-${i}`, a: first, b: second, day, start: Date.parse(date), format, league, time: "Completed", footer, ...(won ? { won: `₹${won}` } : { status: "Abandoned" }) }];
  });
}