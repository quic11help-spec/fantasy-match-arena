import SA from "@/assets/flags/SA.png";
import ENG from "@/assets/flags/ENG.png";
import oman from "@/assets/oman-round.webp.asset.json";
import { resolveTeamLogo } from "@/lib/team-logos";
import { teamLogoArtwork } from "@/lib/team-logo-artwork";
import originalTeamPlaceholder from '@/assets/original-team-placeholder.png.asset.json';
import hongKong from '@/assets/original-team-logos/hong-kong.png.asset.json';
import unitedTigers from '@/assets/original-team-logos/united-tigers.png.asset.json';

// Saved artwork is stable across sizes; source originals take priority below.
const logoFiles = import.meta.glob<{ url: string }>("../../assets/logos/*.webp.asset.json", { eager: true, import: "default" });
const logos = Object.fromEntries(Object.entries(logoFiles).map(([path, a]) => [(path.split("/").pop() ?? "").replace(".webp.asset.json", ""), a.url]));
const hdFiles = import.meta.glob<string>("../../assets/logos-hd/*.webp", { eager: true, query: "?url", import: "default" });
const hdLogos = Object.fromEntries(Object.entries(hdFiles).map(([path, url]) => [(path.split("/").pop() ?? "").replace(".webp", ""), url]));
const images: Record<string, string> = { SA, ENG, ...logos, OMA: oman.url, OMAN: oman.url };
// Source bytes take precedence over older redrawn/sharpened copies at every size.
// Original BN-A feed has no crest: show its source TEAM shield, not a transparent missing import.
// A future source-specific BNA crest still wins through sourceFiles below.
const originals: Record<string, string> = { BNA: originalTeamPlaceholder.url, HK: hongKong.url, UT: unitedTigers.url };
const sourceFiles = import.meta.glob<{ url: string }>('../../assets/original-team-logos/*.png.asset.json', { eager: true, import: 'default' });
for (const [path, asset] of Object.entries(sourceFiles)) {
  const key = (path.split('/').pop() ?? '').replace('.png.asset.json', '');
  if (/^[A-Z]+$/.test(key)) originals[key] = asset.url;
}

type Code = string;

/** Team name (as cricket service sends it) → our flag code. */
export const TEAM_FLAG: Record<string, Code> = {
  Australia: "AUS", India: "IN", Pakistan: "PAK", "Sri Lanka": "SL", England: "ENG", "New Zealand": "NZ",
  "South Africa": "SA", Afghanistan: "AFG", Zimbabwe: "ZIM", Ireland: "IRE", Namibia: "NAM",
  Netherlands: "NED", "United Arab Emirates": "UAE", UAE: "UAE", Denmark: "DEN", "Papua New Guinea": "PNG",
  Bangladesh: "BAN", Qatar: "QAT", Bahrain: "BRN", Kenya: "KEN", "West Indies": "WI", Scotland: "SCO", Nepal: "NEP", Oman: "OMA", "United States of America": "USA", USA: "USA",
};
/** Flag for a team name; women's / A / U19 sides use the country flag. */
export const flagFor = (name: string): Code => {
  const logo = resolveTeamLogo("TEAM", name);
  return logo !== "TEAM" ? logo : TEAM_FLAG[name] ?? TEAM_FLAG[name.replace(/\s+(Women|A|U19|Under-19)$/i, "").trim()] ?? "TEAM";
};

export function Flag({ code: raw, size = 28, img, team }: { code: Code; size?: number; img?: string | undefined; team?: string | undefined }) {
  const code = resolveTeamLogo(raw, team);
  // Only our own saved team logos are shown; cricket-service logos (img) are never displayed.
  void img;
  // Size changes dimensions only, never artwork identity.
  const src = teamLogoArtwork(code, originals, images, hdLogos, originalTeamPlaceholder.url);
  return <img src={src} alt="" width={size} height={size} className="inline-block shrink-0 object-contain" style={{ width: size, height: size }} onError={(event) => {
    const image = event.currentTarget;
    if (image.getAttribute('src') !== originalTeamPlaceholder.url) image.src = originalTeamPlaceholder.url;
  }} />;
}
export type FlagCode = Code;
