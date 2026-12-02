import { referenceBaseId } from './reference-base-id';
import { SLINDA27_OWNER, SLINDA27_TIERS } from './slinda27-owner-reference';
import { ENGAUS27_OWNER, ENGAUS27_TIERS, ENGAUS27_IDS } from './engaus27-owner-reference';
import { fillTierGaps } from './fill-tier-gaps';
import { SSWMSW26_IDS, SSWMSW26_TIERS } from './sswmsw26-reference';
import { ASWSTW26_OWNER, ASWSTW26_TIERS } from './aswstw26-owner-reference';
import { MRWBHW25_OWNER, MRWBHW25_TIERS } from './mrwbhw25-owner-reference';
import { ENGAUS02_OWNER, ENGAUS02_TIERS } from './engaus02-owner-reference';
import { ADKRDV02_OWNER, ADKRDV02_TIERS } from './adkrdv02-owner-reference';
import { MRWBHW01_OWNER, MRWBHW01_TIERS } from './mrwbhw01-owner-reference';
import { GGMIE24_OWNER, GGMIE24_TIERS } from './ggmie24-owner-reference';
import { ENGAUS24_OWNER, ENGAUS24_RANK2, ENGAUS24_TIERS } from './engaus24-owner-reference';
import { DVSW24_OWNER, DVSW24_RANK2, DVSW24_TIERS } from './dvsw24-owner-reference';
import { PAKWSLW23_OWNER, PAKWSLW23_TIERS } from './pakwslw23-owner-reference';
import { INDAPKS23_OWNER, INDAPKS23_TIERS } from './indapks23-owner-reference';
import { BHWASW22_OWNER, BHWASW22_RANK2, BHWASW22_TIERS } from './bhwasw22-owner-reference';
import { DVMIE22_OWNER, DVMIE22_TIERS } from './dvmie22-owner-reference';
import type { ContestEntry, ContestResult } from "./contest-model";
import { INDIA_REFERENCE } from "./india-reference";
import { breakup } from "./prize-breakup";
import { LUM_REFERENCE, LUM_TIERS } from "./lum-reference";
import { EMB_REFERENCE, EMB_TIERS } from "./emb-reference";
import { AJM_REFERENCE, AJM_TIERS } from "./ajm-reference";
import { IND_ODI_REFERENCE, IND_ODI_TIERS } from "./ind-odi-reference";
import { STW_REFERENCE, stwTiers } from "./stw-reference";
import { ABD_REFERENCE, ABD_TIERS } from "./abd-reference";
import { MRW_REFERENCE, MRW_TIERS } from "./mrw-reference";
import { OWNER_INDNZ_REFERENCE, OWNER_INDNZ_TIERS } from "./owner-indnz-reference";
import { BHW_REFERENCE, BHW_TIERS } from "./bhw-reference";
import { SSW_REFERENCE, SSW_TIERS } from "./ssw-reference";
import { YLS_REFERENCE, YLS_TIERS } from "./yls-reference";
import { PKA_REFERENCE, PKA_TIERS } from "./pka-reference";
import { CWR_REFERENCE, CWR_TIERS } from "./cwr-reference";
import { ABA_REFERENCE, ABA_TIERS } from "./aba-reference";
import { UTT_REFERENCE, UTT_TIERS } from "./utt-reference";
import { HAW_REFERENCE, HAW_TIERS } from "./haw-reference";
import { UTY_REFERENCE, UTY_TIERS } from "./uty-reference";
import { UAB_REFERENCE, UAB_TIERS } from "./uab-reference";
import { PSW_REFERENCE, PSW_TIERS } from "./psw-reference";
import { ABAYLS_REFERENCE, ABAYLS_TIERS } from "./abayls-reference";
import { NZIND13_REFERENCE, NZIND13_TIERS } from "./nzind13-reference";
import { RDCYLS13_OWNER, RDCYLS13_OWNER_TIERS } from "./rdcyls13-owner-reference";
import { PSWASW14_OWNER, PSWASW14_OWNER_TIERS } from "./pswasw14-owner-reference";
import { PAKIND19_OWNER, PAKIND19_OWNER_TIERS } from "./pakind19-owner-reference";
import { ABAEME14_OWNER, ABAEME14_OWNER_TIERS } from "./abaeme14-owner-reference";
import { MRWSSW15_OWNER, MRWSSW15_OWNER_TIERS } from "./mrwssw15-owner-reference";
import { EMERDC16_OWNER, EMERDC16_OWNER_TIERS } from "./emerdc16-owner-reference";
import { UABRDC17_OWNER, UABRDC17_OWNER_TIERS } from "./uabrdc17-owner-reference";
import { UABUTT18_OWNER, UABUTT18_OWNER_TIERS } from "./uabutt18-owner-reference";
import { SSASW17_OWNER_IDS, SSASW17_OWNER_TIERS } from "./ssawasw17-owner-reference";
import { ABAUTT16_OWNER, ABAUTT16_OWNER_TIERS } from "./abautt16-owner-reference";
import { NZIND15_OWNER, NZIND15_OWNER_TIERS } from './nzind15-owner-reference';
import { RDCABA15_OWNER, RDCABA15_OWNER_TIERS } from './rdcaba15-owner-reference';
import { AUSENG15_OWNER, AUSENG15_OWNER_TIERS } from './auseng15-owner-reference';
import { RDC_REFERENCE, RDC_TIERS } from "./rdc-reference";
import { HAW_VIEWER_REFERENCE, HAW_VIEWER_TIERS } from "./haw-viewer-reference";
import { PSW_VIEWER_REFERENCE, PSW_VIEWER_TIERS } from "./psw-viewer-reference";
import { MSW_NOV6_REFERENCE, MSW_NOV6_TIERS } from "./msw-nov6-reference";
import { STWMSW16, STWMSW16_TIERS } from './stwmsw16-reference';
import { ASWMRW20, ASWMRW20_TIERS, isAswmrw20Contest } from './aswmrw20-reference';
import { UTTEME19_OWNER, UTTEME19_TIERS } from './utteme19-owner-reference';
import { HBWPSW19_OWNER, HBWPSW19_OWNER_TIERS } from './hbwpsw19-owner-reference';
import { HBWSTW21_OWNER, HBWSTW21_OWNER_TIERS } from './hbwstw21-owner-reference';
import { isSswpsw21, SSWPSW21_TIERS } from './sswpsw21-live-reference';
import { AUSENG21_OWNER, AUSENG21_TIERS } from './auseng21-owner-reference';
import { SSWPSW21_OWNER, SSWPSW21_OWNER_TIERS } from './sswpsw21-owner-reference';

/** Private display fixture; never a provider result or automatic wallet settlement. */
export const OWNER_RANK_REFERENCE = {
  id: "67d8d828-ff23-4ea0-9d3a-c9b07c550ea1",
  ownerId: INDIA_REFERENCE.ownerId,
  winning: 49,
  indiaWinning: 60,
  pswContestId: "a4cadb7c-b8bb-40d4-9196-63d4243ce452",
  pswWinning: 49,
  spots: 180110,
  prize: "₹72.12 Lakhs",
};
/** Owner-only display selection; underlying contests, participants and receipts remain intact. */
export function ownerContestVisible(contest: { id: string; match?: { a: { code: string }; b: { code: string }; day: string; start?: number } }, userId: string) {
  if (userId === ASWMRW20.ownerId && contest.match && [contest.match.a.code,contest.match.b.code].sort().join('-') === 'AS-W-MR-W' && contest.match.day === '20 Nov') return contest.id === ASWMRW20.ownerContestId;
  if (userId === ASWMRW20.viewerId && contest.match && [contest.match.a.code,contest.match.b.code].sort().join('-') === 'AS-W-MR-W' && contest.match.day === '20 Nov') return contest.id === ASWMRW20.id;
  if (userId === HAW_VIEWER_REFERENCE.viewerId && contest.match) {
    const sides = [contest.match.a.code, contest.match.b.code].sort().join("-");
    if (sides === "AS-W-HB-W" && contest.match.day === "10 Nov") return contest.id === HAW_VIEWER_REFERENCE.id;
  }
  if (userId === MSW_NOV6_REFERENCE.viewerId && contest.match) {
    const match = contest.match;
    const sides = [match.a.code, match.b.code].sort().join('-');
    const date = match.start ? new Date(match.start).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) : match.day;
    if (sides === 'MS-W-SS-W' && ['2026-11-06','6 Nov','06 Nov'].includes(date)) return contest.id === MSW_NOV6_REFERENCE.id;
  }
  if (userId !== OWNER_RANK_REFERENCE.ownerId || !contest.match) return true;
  const match = contest.match;
  const sides = [match.a.code, match.b.code].sort().join("-");
  if (sides === 'AUS-ENG' && match.day === '2 Dec') return contest.id === ENGAUS02_OWNER.id;
  if (sides === 'ADKR-DV' && match.day === '2 Dec') return contest.id === ADKRDV02_OWNER.id;
  if (sides === 'BH-W-MR-W' && match.day === '1 Dec') return contest.id === MRWBHW01_OWNER.id;
  if (sides === 'AUS-ENG' && match.day === '27 Nov') return contest.id === ENGAUS27_OWNER.id;
  if (sides === 'IND-A-SL-A' && match.day === '27 Nov') return contest.id === SLINDA27_OWNER.id;
  if (sides === 'AS-W-ST-W' && match.day === '26 Nov') return contest.id === ASWSTW26_OWNER.id;
  if (sides === 'BH-W-MR-W' && match.day === '25 Nov') return contest.id === MRWBHW25_OWNER.id;
  if (sides === 'GG-MIE' && match.day === '24 Nov') return contest.id === GGMIE24_OWNER.id;
  if (sides === 'AUS-ENG' && match.day === '24 Nov') return contest.id === ENGAUS24_RANK2.id;
  if (sides === 'DV-SW' && match.day === '24 Nov') return contest.id === DVSW24_RANK2.id;
  if (sides === 'PAK-W-SL-W' && match.day === '23 Nov') return contest.id === PAKWSLW23_OWNER.id;
  if (sides === 'IND-A-PKS' && match.day === '23 Nov') return contest.id === INDAPKS23_OWNER.id;
  if (sides === 'AS-W-BH-W' && match.day === '22 Nov') return contest.id === BHWASW22_RANK2.id;
  if (sides === 'DV-MIE' && match.day === '22 Nov') return contest.id === DVMIE22_OWNER.id;
  if (sides === 'AUS-ENG' && match.day === '21 Nov') return contest.id === AUSENG21_OWNER.id;
  if (sides === 'EME-UTT' && match.day === '19 Nov') return contest.id === UTTEME19_OWNER.id;
  if (sides === 'HB-W-PS-W' && match.day === '19 Nov') return contest.id === HBWPSW19_OWNER.id;
  if (sides === 'HB-W-ST-W' && match.day === '21 Nov') return contest.id === HBWSTW21_OWNER.id;
  if (sides === 'PS-W-SS-W' && match.day === '21 Nov') return contest.id === SSWPSW21_OWNER.id;
  if (sides === "UAB-UTT" && match.day === "18 Nov") return contest.id === UABUTT18_OWNER.id;
  if (sides === 'ABA-RDC' && match.day === '15 Nov') return contest.id === RDCABA15_OWNER.id;
  if (sides === 'IND-NZ' && match.day === '15 Nov') return contest.id === NZIND15_OWNER.id;
  if (sides === 'AUS-ENG' && match.day === '15 Nov') return contest.id === AUSENG15_OWNER.id;
  if (sides === "MR-W-SS-W" && match.day === "15 Nov") return contest.id === MRWSSW15_OWNER.id;
  if (sides === "AS-W-SS-W" && match.day === "17 Nov") return SSASW17_OWNER_IDS.has(contest.id);
  if (sides === "EME-YLS") return contest.id === YLS_REFERENCE.id;
  if (sides === "KNY-PKA") return contest.id === PKA_REFERENCE.id;
  if (sides === "CWR-KMG") return contest.id === CWR_REFERENCE.id;
  if (sides === "RDC-UTT") return contest.id === UTT_REFERENCE.id;
  if (sides === "UTT-YLS" && match.day === "10 Nov") return contest.id === UTY_REFERENCE.id;
  if (sides === "EME-UAB" && match.day === "10 Nov") return contest.id === UAB_REFERENCE.id;
  if (sides === "PS-W-ST-W" && match.day === "11 Nov") return contest.id === PSW_REFERENCE.id;
  if (sides === "ABA-YLS" && match.day === "11 Nov") return contest.id === ABAYLS_REFERENCE.id;
  if (sides === "IND-NZ" && match.day === "13 Nov") return contest.id === NZIND13_REFERENCE.id;
  if (sides === "RDC-YLS" && match.day === "13 Nov") return contest.id === RDCYLS13_OWNER.id;
  if (sides === "AS-W-PS-W" && match.day === "14 Nov") return contest.id === PSWASW14_OWNER.id;
  if (sides === "IND-U19-PAK-U19" && match.day === "14 Nov") return contest.id === PAKIND19_OWNER.id;
  if (sides === "ABA-EME" && match.day === "14 Nov") return contest.id === ABAEME14_OWNER.id;
  if (sides === "RDC-UAB" && match.day === "11 Nov") return contest.id === RDC_REFERENCE.id;
  if (sides === "AS-W-HB-W" && match.day === "10 Nov") return contest.id === HAW_REFERENCE.id;
  const date = match.start ? new Date(match.start).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) : match.day;
  if (sides === "ABA-EME" && ["2026-11-09", "9 Nov", "09 Nov"].includes(date)) return contest.id === ABA_REFERENCE.id;
  if (sides === "SS-W-ST-W" && ["2026-11-08", "8 Nov", "08 Nov"].includes(date)) return contest.id === SSW_REFERENCE.id;
  if (sides === "BH-W-HB-W" && ["2026-11-07", "7 Nov", "07 Nov"].includes(date)) return contest.id === BHW_REFERENCE.id;
  if (sides === "PS-W-ST-W" && ["2026-11-05", "5 Nov", "05 Nov"].includes(date)) return contest.id === STW_REFERENCE.id;
  if (sides === "LUM-POK") return contest.id === LUM_REFERENCE.id;
  if (sides === "ABD-EMB") return contest.id === ABD_REFERENCE.id;
  if (sides === "AS-W-MR-W" && ["2026-11-07", "7 Nov", "07 Nov"].includes(date)) return contest.id === MRW_REFERENCE.id;
  if (sides === "EMB-EMR") return contest.id === EMB_REFERENCE.id;
  if (sides === "AJM-DUB") return contest.id === AJM_REFERENCE.id;
  if (sides === "IND-NZ" && ["2026-11-04", "4 Nov", "04 Nov"].includes(date)) return contest.id === IND_ODI_REFERENCE.id;
  if (sides === "IND-NZ" && ["2026-11-07", "7 Nov", "07 Nov"].includes(date)) return contest.id === OWNER_INDNZ_REFERENCE.id;
  return sides !== "AFG-ZIM" || !["2026-11-01", "1 Nov"].includes(date) || contest.id === OWNER_RANK_REFERENCE.id;
}
// Sampled once from the ₹49 band; persist these ranks rather than reshuffling on each read.
/** Home-only selection; match history and wallet data remain untouched. */
export function ownerHomeMatches<T extends { a: { code: string }; b: { code: string }; day: string; start?: number; time?: string; stage?: string }>(input: T[], userId: string): T[] {
  if (userId !== OWNER_RANK_REFERENCE.ownerId) return input;
  // A frozen contest may keep its start-time label; its Completed stage still makes it a completed card.
  const matches = input.map(match => (match.stage === "Completed" && match.time !== "Completed" ? { ...match, time: "Completed" } : match));
  const sides = (match: T) => [match.a.code, match.b.code].map(code => code.replace(/-/g, "")).sort().join("-");
  const stw = matches.filter(match => sides(match) === "PSW-STW" && match.time === "Completed" && match.day === "5 Nov");
  const indOdi = matches.filter(match => sides(match) === "IND-NZ" && match.time === "Completed" && match.day === "4 Nov");
  const indNz = matches.filter(match => sides(match) === "IND-NZ" && match.time === "Completed" && match.day === "7 Nov");
  const ajm = matches.filter(match => sides(match) === "AJM-DUB" && match.time === "Completed");
  const abd = matches.filter(match => sides(match) === "ABD-EMB" && match.time === "Completed");
  const mrw = matches.filter(match => sides(match) === "ASW-MRW" && match.time === "Completed" && match.day === "7 Nov");
  const bhw = matches.filter(match => sides(match) === "BHW-HBW" && match.time === "Completed" && match.day === "7 Nov");
  const ssw = matches.filter(match => sides(match) === "SSW-STW" && match.time === "Completed" && match.day === "8 Nov");
  const yls = matches.filter(match => sides(match) === "EME-YLS" && match.time === "Completed");
  const emb = matches.filter(match => sides(match) === "EMB-EMR" && match.time === "Completed");
  const lum = matches.filter(match => sides(match) === "LUM-POK" && match.time === "Completed");
  const afg = matches.filter(match => sides(match) === "AFG-ZIM" && !ownerContestVisible({ id: "home-selection", match }, userId));
  const psw = matches.filter(match => [match.a.code, match.b.code].map(code => code.replace(/-/g, "")).sort().join("-") === "MRW-PSW");
  // Completed cards always list date-wise, newest match first; the selection above only decides which cards show.
  const timeOf = (match: { day: string; start?: number; time?: string; finishedAt?: number | undefined }) => {
    const parsed = Date.parse(`${match.day} 2026 ${match.time}`);
    const start = match.start ?? (Number.isNaN(parsed) ? 0 : parsed);
    // Newest finish first; a late freeze is bounded so an old match never jumps ahead.
    return match.finishedAt ? (start ? Math.min(match.finishedAt, start + 12 * 60 * 60_000) : match.finishedAt) : start;
  };
  const pka = matches.filter(match => sides(match) === "KNY-PKA" && match.time === "Completed");
  const cwr = matches.filter(match => sides(match) === "CWR-KMG" && match.time === "Completed");
  const aba = matches.filter(match => sides(match) === "ABA-EME" && match.time === "Completed" && match.day === "9 Nov");
  const utt = matches.filter(match => sides(match) === "RDC-UTT" && match.time === "Completed" && match.day === "9 Nov");
  const uty = matches.filter(match => sides(match) === "UTT-YLS" && match.time === "Completed" && match.day === "10 Nov");
  const haw = matches.filter(match => sides(match) === "ASW-HBW" && match.time === "Completed" && match.day === "10 Nov");
  const uab = matches.filter(match => sides(match) === "EME-UAB" && match.time === "Completed" && match.day === "10 Nov");
  const psw11 = matches.filter(match => sides(match) === "PSW-STW" && match.time === "Completed" && match.day === "11 Nov");
  const rdc11 = matches.filter(match => sides(match) === "RDC-UAB" && match.time === "Completed" && match.day === "11 Nov");
  const abayls11 = matches.filter(match => sides(match) === "ABA-YLS" && match.time === "Completed" && match.day === "11 Nov");
  const nzind13 = matches.filter(match => sides(match) === "IND-NZ" && match.time === "Completed" && match.day === "13 Nov");
  const rdcyls13 = matches.filter(match => sides(match) === "RDC-YLS" && match.time === "Completed" && match.day === "13 Nov");
  const pswasw14 = matches.filter(match => sides(match) === "ASW-PSW" && match.time === "Completed" && match.day === "14 Nov");
  const pakind19 = matches.filter(match => sides(match) === "INDU19-PAKU19" && match.time === "Completed" && match.day === "14 Nov");
  const abaeme14 = matches.filter(match => sides(match) === "ABA-EME" && match.time === "Completed" && match.day === "14 Nov");
  const mrwssw15 = matches.filter(match => sides(match) === "MRW-SSW" && match.time === "Completed" && match.day === "15 Nov");
  const dvmie22 = matches.filter(match => sides(match) === 'DV-MIE' && match.time === 'Completed' && match.day === '22 Nov');
  const bhwasw22 = matches.filter(match => sides(match) === 'ASW-BHW' && match.time === 'Completed' && match.day === '22 Nov');
  const engaus27 = matches.filter(match => sides(match) === 'AUS-ENG' && match.time === 'Completed' && match.day === '27 Nov');
  const slinda27 = matches.filter(match => sides(match) === 'INDA-SLA' && match.time === 'Completed' && match.day === '27 Nov');
  const aswstw26 = matches.filter(match => sides(match) === 'ASW-STW' && match.time === 'Completed' && match.day === '26 Nov');
  const adkrdv02 = matches.filter(match => sides(match) === 'ADKR-DV' && match.time === 'Completed' && match.day === '2 Dec');
  const engaus02 = matches.filter(match => sides(match) === 'AUS-ENG' && match.time === 'Completed' && match.day === '2 Dec');
  const mrwbhw01 = matches.filter(match => sides(match) === 'BHW-MRW' && match.time === 'Completed' && match.day === '1 Dec');
  const mrwbhw25 = matches.filter(match => sides(match) === 'BHW-MRW' && match.time === 'Completed' && match.day === '25 Nov');
  const ggmie24 = matches.filter(match => sides(match) === 'GG-MIE' && match.time === 'Completed' && match.day === '24 Nov');
  const engaus24 = matches.filter(match => sides(match) === 'AUS-ENG' && match.time === 'Completed' && match.day === '24 Nov');
  const dvsw24 = matches.filter(match => sides(match) === 'DV-SW' && match.time === 'Completed' && match.day === '24 Nov');
  const pakwslw23 = matches.filter(match => sides(match) === 'PAKW-SLW' && match.time === 'Completed' && match.day === '23 Nov');
  const indapks23 = matches.filter(match => sides(match) === 'INDA-PKS' && match.time === 'Completed' && match.day === '23 Nov');
  const auseng21 = matches.filter(match => sides(match) === 'AUS-ENG' && match.time === 'Completed' && match.day === '21 Nov');
  const auseng15 = matches.filter(match => sides(match) === 'AUS-ENG' && match.time === 'Completed' && match.day === '15 Nov');
  const nzind15 = matches.filter(match => sides(match) === 'IND-NZ' && match.time === 'Completed' && match.day === '15 Nov');
  const rdcaba15 = matches.filter(match => sides(match) === 'ABA-RDC' && match.time === 'Completed' && match.day === '15 Nov');
  const ssasw17 = matches.filter(match => sides(match) === 'ASW-SSW' && match.time === 'Completed' && match.day === '17 Nov');
  const uabutt18 = matches.filter(match => sides(match) === "UAB-UTT" && match.time === "Completed" && match.day === "18 Nov");
  const utteme19 = matches.filter(match => sides(match) === 'EME-UTT' && match.time === 'Completed' && match.day === '19 Nov');
  const sswpsw21 = matches.filter(match => sides(match) === 'PSW-SSW' && match.time === 'Completed' && match.day === '21 Nov');
  const hbwstw21 = matches.filter(match => sides(match) === 'HBW-STW' && match.time === 'Completed' && match.day === '21 Nov');
  const hbwpsw19 = matches.filter(match => sides(match) === 'HBW-PSW' && match.time === 'Completed' && match.day === '19 Nov');
  const uabrdc17 = matches.filter(match => sides(match) === 'RDC-UAB' && match.time === 'Completed' && match.day === '17 Nov');
  const emerdc16 = matches.filter(match => sides(match) === 'EME-RDC' && match.time === 'Completed' && match.day === '16 Nov');
  const mswstw16 = matches.filter(match => sides(match) === 'MSW-STW' && match.time === 'Completed' && match.day === '16 Nov');
  const aswmrw20 = matches.filter(match => sides(match) === 'ASW-MRW' && match.time === 'Completed' && match.day === '20 Nov');
  const completed = [...aswmrw20.slice(0, 1), ...mswstw16.slice(0, 1), ...abaeme14.slice(0, 1), ...pakind19.slice(0, 1), ...pswasw14.slice(0, 1), ...rdcyls13.slice(0, 1), ...nzind13.slice(0, 1), ...abayls11.slice(0, 1), ...rdc11.slice(0, 1), ...psw11.slice(0, 1), ...uab.slice(0, 1), ...uty.slice(0, 1), ...haw.slice(0, 1), ...utt.slice(0, 1), ...aba.slice(0, 1), ...cwr.slice(0, 1), ...pka.slice(0, 1), ...yls.slice(0, 1), ...ssw.slice(0, 1), ...bhw.slice(0, 1), ...indNz.slice(0, 1), ...mrw.slice(0, 1), ...abd.slice(0, 1), ...stw.slice(0, 1), ...indOdi.slice(0, 1), ...ajm.slice(0, 1), ...emb.slice(0, 1), ...lum.slice(0, 1), ...afg.filter(match => match.time === "Completed"), ...psw.filter(match => match.time === "Completed")].sort((x, y) => timeOf(y) - timeOf(x));
  return [...matches.filter(match => match.time !== "Completed"), ...[...adkrdv02.slice(0,1), ...engaus02.slice(0,1), ...mrwbhw01.slice(0,1), ...engaus27.slice(0,1), ...slinda27.slice(0,1), ...aswstw26.slice(0,1), ...mrwbhw25.slice(0,1), ...ggmie24.slice(0,1), ...engaus24.slice(0,1), ...dvsw24.slice(0,1), ...pakwslw23.slice(0,1), ...indapks23.slice(0,1), ...bhwasw22.slice(0,1), ...dvmie22.slice(0,1), ...auseng21.slice(0,1), ...sswpsw21.slice(0,1), ...hbwstw21.slice(0,1), ...utteme19.slice(0,1), ...hbwpsw19.slice(0,1), ...uabutt18.slice(0,1), ...uabrdc17.slice(0,1), ...ssasw17.slice(0,1), ...emerdc16.slice(0,1), ...rdcaba15.slice(0,1), ...auseng15.slice(0,1), ...nzind15.slice(0,1), ...mrwssw15.slice(0,1), ...completed].sort((x,y)=>timeOf(y)-timeOf(x))];
}
// Owner keeps one ₹49 team here; the other rows are screenshot competitors.
const ownerTeams: Record<number, string> = { 3: "T1" };
const refundRanks: Record<number, number> = { 3: 65698 };
// ₹49-band ranks also carry leaderboard points, descending with rank order.
const refundPoints: Record<number, number> = { 3: 585.5 };
const rows: [string, string, string, number, number, number][] = [
  ["User523586", "3LQWU", "T1", 980.5, 1, 1258560],
  ["User715134pO", "Q9JP4", "T5", 977.5, 2, 270000],
  ["User223693", "Z3J9K", "T5", 963, 3, 120000],
  ["User210252", "VBCB4", "T1", 959.5, 4, 60000],
  ["Champions11", "", "T2", 955, 5, 30000],
  ["User762452", "FDU6Q", "T1", 950.5, 6, 17500],
  ["User715134pO", "Q9JP4", "T2", 950.5, 6, 17500],
  ["Shjad 7", "", "T1", 949.5, 8, 10000],
  ["User318726", "YGEIY", "T1", 947, 9, 6500],
  ["Muruga help me pl...", "5EDYN", "T1", 944.5, 10, 2666.66],
];
export function ownerRankEntries(): ContestEntry[] {
  return rows.map(([user, code, team], i) => ({
    id: `owner-afg-rank-${i}`, user: ownerTeams[i] ? "User715134pO" : user, code: ownerTeams[i] ? "Q9JP4" : code, team: ownerTeams[i] ?? team,
    ...(ownerTeams[i] ? { userId: OWNER_RANK_REFERENCE.ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  }));
}
export function ownerRankResults(): ContestResult[] {
  return rows.map(([, , , points, rank, payout], i) => ({ entryId: `owner-afg-rank-${i}`, points: refundRanks[i] ? refundPoints[i] ?? null : points, rank: refundRanks[i] ?? rank, payout: refundRanks[i] ? 49 : payout }));
}
export function ownerReferenceTiers(contest: { id: string; private_testing: boolean; final_snapshot?: unknown }) {
  const tiers = rawOwnerReferenceTiers(contest);
  return tiers ? fillTierGaps(tiers) as typeof tiers : tiers;
}
function rawOwnerReferenceTiers(contest: { id: string; private_testing: boolean; final_snapshot?: unknown }) {
  if (contest.private_testing && ENGAUS27_IDS.has(contest.id)) return ENGAUS27_TIERS;
  if (contest.private_testing && contest.id === SLINDA27_OWNER.id) return SLINDA27_TIERS;
  if (contest.private_testing && contest.id === ASWSTW26_OWNER.id) return ASWSTW26_TIERS;
  if (contest.private_testing && referenceBaseId(contest) === ENGAUS02_OWNER.id) return ENGAUS02_TIERS;
  if (contest.private_testing && referenceBaseId(contest) === ADKRDV02_OWNER.id) return ADKRDV02_TIERS;
  if (contest.private_testing && contest.id === MRWBHW01_OWNER.id) return MRWBHW01_TIERS;
  if (contest.private_testing && contest.id === MRWBHW25_OWNER.id) return MRWBHW25_TIERS;
  if (contest.private_testing && contest.id === GGMIE24_OWNER.id) return GGMIE24_TIERS;
  if (contest.private_testing && [ENGAUS24_OWNER.id,ENGAUS24_RANK2.id].includes(contest.id)) return ENGAUS24_TIERS;
  if (contest.private_testing && [DVSW24_OWNER.id,DVSW24_RANK2.id].includes(contest.id)) return DVSW24_TIERS;
  if (contest.private_testing && contest.id === PAKWSLW23_OWNER.id) return PAKWSLW23_TIERS;
  if (contest.private_testing && contest.id === INDAPKS23_OWNER.id) return INDAPKS23_TIERS;
  if (contest.private_testing && [BHWASW22_OWNER.id, BHWASW22_RANK2.id].includes(contest.id)) return BHWASW22_TIERS;
  if (contest.private_testing && contest.id === DVMIE22_OWNER.id) return DVMIE22_TIERS;
  if (contest.private_testing && contest.id === AUSENG21_OWNER.id) return AUSENG21_TIERS;
  if (contest.private_testing && contest.id === SSWPSW21_OWNER.id) return SSWPSW21_OWNER_TIERS;
  if (isSswpsw21(contest)) return SSWPSW21_TIERS;
  if (contest.private_testing && isAswmrw20Contest(contest.id)) return ASWMRW20_TIERS;
  if (contest.private_testing && contest.id === UTTEME19_OWNER.id) return UTTEME19_TIERS;
  if (contest.private_testing && contest.id === HBWPSW19_OWNER.id) return HBWPSW19_OWNER_TIERS;
  if (contest.private_testing && contest.id === HBWSTW21_OWNER.id) return HBWSTW21_OWNER_TIERS;
  if (contest.private_testing && contest.id === UABUTT18_OWNER.id) return UABUTT18_OWNER_TIERS;
  if (contest.private_testing && (contest.id === STWMSW16.id || contest.id === STWMSW16.ownerContestId)) return STWMSW16_TIERS;
  if (contest.private_testing && contest.id === RDCABA15_OWNER.id) return RDCABA15_OWNER_TIERS;
  if (contest.private_testing && contest.id === AUSENG15_OWNER.id) return AUSENG15_OWNER_TIERS;
  if (contest.private_testing && contest.id === NZIND15_OWNER.id) return NZIND15_OWNER_TIERS;
  if (contest.private_testing && contest.id === MRWSSW15_OWNER.id) return MRWSSW15_OWNER_TIERS;
  if (contest.private_testing && contest.id === UABRDC17_OWNER.id) return UABRDC17_OWNER_TIERS;
  if (contest.private_testing && contest.id === EMERDC16_OWNER.id) return EMERDC16_OWNER_TIERS;
  if (contest.private_testing && SSWMSW26_IDS.has(contest.id)) return SSWMSW26_TIERS;
  if (contest.private_testing && SSASW17_OWNER_IDS.has(contest.id)) return SSASW17_OWNER_TIERS;
  if (contest.private_testing && contest.id === ABAUTT16_OWNER.id) return ABAUTT16_OWNER_TIERS;
  if (contest.private_testing && contest.id === PSWASW14_OWNER.id) return PSWASW14_OWNER_TIERS;
  if (contest.private_testing && contest.id === PAKIND19_OWNER.id) return PAKIND19_OWNER_TIERS;
  if (contest.private_testing && contest.id === ABAEME14_OWNER.id) return ABAEME14_OWNER_TIERS;
  if (contest.private_testing && contest.id === RDCYLS13_OWNER.id) return RDCYLS13_OWNER_TIERS;
  if (contest.private_testing && contest.id === MSW_NOV6_REFERENCE.id) return MSW_NOV6_TIERS;
  if (contest.private_testing && contest.id === YLS_REFERENCE.id) return YLS_TIERS;
  if (contest.private_testing && contest.id === PKA_REFERENCE.id) return PKA_TIERS;
  if (contest.private_testing && contest.id === CWR_REFERENCE.id) return CWR_TIERS;
  if (contest.private_testing && contest.id === ABA_REFERENCE.id) return ABA_TIERS;
  if (contest.private_testing && contest.id === UTT_REFERENCE.id) return UTT_TIERS;
  if (contest.private_testing && contest.id === HAW_REFERENCE.id) return HAW_TIERS;
  if (contest.private_testing && contest.id === UTY_REFERENCE.id) return UTY_TIERS;
  if (contest.private_testing && contest.id === UAB_REFERENCE.id) return UAB_TIERS;
  if (contest.private_testing && contest.id === PSW_REFERENCE.id) return PSW_TIERS;
  if (contest.private_testing && contest.id === RDC_REFERENCE.id) return RDC_TIERS;
  if (contest.private_testing && contest.id === ABAYLS_REFERENCE.id) return ABAYLS_TIERS;
  if (contest.private_testing && contest.id === NZIND13_REFERENCE.id) return NZIND13_TIERS;
  if (contest.private_testing && contest.id === HAW_VIEWER_REFERENCE.id) return HAW_VIEWER_TIERS;
  if (contest.private_testing && contest.id === PSW_VIEWER_REFERENCE.id) return PSW_VIEWER_TIERS;
  if (contest.private_testing && contest.id === SSW_REFERENCE.id) return SSW_TIERS;
  if (contest.private_testing && contest.id === BHW_REFERENCE.id) return BHW_TIERS;
  if (contest.private_testing && contest.id === OWNER_INDNZ_REFERENCE.id) return OWNER_INDNZ_TIERS;
  if (contest.private_testing && contest.id === LUM_REFERENCE.id) return LUM_TIERS;
  if (contest.private_testing && contest.id === EMB_REFERENCE.id) return EMB_TIERS;
  if (contest.private_testing && contest.id === AJM_REFERENCE.id) return AJM_TIERS;
  if (contest.private_testing && contest.id === IND_ODI_REFERENCE.id) return IND_ODI_TIERS;
  if (contest.private_testing && contest.id === STW_REFERENCE.id) return stwTiers();
  if (contest.private_testing && contest.id === ABD_REFERENCE.id) return ABD_TIERS;
  if (contest.private_testing && contest.id === MRW_REFERENCE.id) return MRW_TIERS;
  if (!contest.private_testing || contest.id !== OWNER_RANK_REFERENCE.id) return null;
  const top = [1258560, 270000, 120000, 60000, 30000, 20000, 15000, 10000, 6500]
    .map((amount, i) => ({ from: i + 1, to: i + 1, amount }));
  const tail = breakup(OWNER_RANK_REFERENCE.prize, OWNER_RANK_REFERENCE.spots, top[0]?.amount)
    .filter(t => t.to >= 10).map(t => ({ ...t, from: Math.max(10, t.from) }));
  return [...top, ...tail];
}