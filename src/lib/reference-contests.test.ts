import { describe, expect, it } from "vitest";
import { matchMega, matchSections, matchTemplate, referenceMegaPreview } from "./reference-contests";
import { CONTEST_SECTIONS } from "./contest-catalog";
const t = (code: string) => ({ code, name: code, flag: "" });
const emeYls = { a: t("EME"), b: t("YLS"), day: "2026-11-18" };
describe("per-match contests copied from the original app", () => {
  it("EME vs YLS Mega is ₹22.74 Lakhs with 58,000 spots and ₹3 L first prize", () => {
    expect(matchMega(emeYls)).toMatchObject({ pool: 2274000, spots: 58000, first: 300000, entry: 49 });
  });
  it("EME vs YLS ₹5 contest is ₹2 Lakhs with 50,000 spots", () => {
    expect(matchTemplate(emeYls, "gpp-5")).toMatchObject({ pool: 200000, spots: 50000, first: 35000 });
  });
  it("a match without a copied list keeps the default contests", () => {
    expect(matchSections({ a: t("XXX"), b: t("YYY"), day: "2030-01-01" })).toBe(CONTEST_SECTIONS);
  });
  it('BN-A HK preview preserves copied guaranteed pool and is not a paid contest id', () => {
    const preview=referenceMegaPreview({a:t('BN-A'),b:t('HK'),day:'2026-11-19',id:'fixture',time:'11:30 AM',format:'ODI',league:'Rising Stars'});
    expect(preview?.entry_fee).toBe(49);
    expect(preview?.total_spots).toBe(7000);
    expect(preview?.payout_config.fixedPool).toBe(274400);
    expect(preview?.id).toBe('reference-mega-preview');
  });
});
