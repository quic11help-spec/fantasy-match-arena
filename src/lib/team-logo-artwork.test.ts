import { describe, expect, it } from 'vitest';
import { teamLogoArtwork } from './team-logo-artwork';
import sydneyThunder from '../assets/original-team-logos/STW.png.asset.json';
import brisbaneHeat from '../assets/original-team-logos/BHW.png.asset.json';
import emiratesEagles from '../assets/original-team-logos/EAG.png.asset.json';
import sriLankaA from '../assets/original-team-logos/SLA.png.asset.json';
import hongKong from '../assets/original-team-logos/HK.png.asset.json';
import afghanistanA from '../assets/original-team-logos/AFA.png.asset.json';
import actMeteors from '../assets/original-team-logos/AMW.png.asset.json';
import indiaA from '../assets/original-team-logos/INA.png.asset.json';
import dubaiCapitals from '../assets/original-team-logos/DUC.png.asset.json';
import sharjahWarriorz from '../assets/original-team-logos/SW.png.asset.json';
import gulfGiants from '../assets/original-team-logos/GG.png.asset.json';
import abuDhabiKnightRiders from '../assets/original-team-logos/ADKR.png.asset.json';
import desertVipers from '../assets/original-team-logos/DV.png.asset.json';
import miEmirates from '../assets/original-team-logos/MIE.png.asset.json';
import originalTeamPlaceholder from '../assets/original-team-placeholder.png.asset.json';

describe('permanent original logo identity', () => {
  it('always selects the original instead of a redrawn copy', () => {
    expect(teamLogoArtwork('HBW', { HBW: '/original' }, { HBW: '/saved' }, { HBW: '/redrawn' })).toBe('/original');
  });
  it('preserves the saved artwork when the original is unavailable', () => {
    expect(teamLogoArtwork('HK', {}, { HK: '/saved-original' }, { HK: '/redrawn' })).toBe('/saved-original');
  });
  it('leaves unknown teams without invented artwork', () => {
    expect(teamLogoArtwork('UNKNOWN', {}, {}, {})).toBeUndefined();
  });
  it.each(['EMB', 'EMR', 'AJM', 'ABD', 'DUB', 'BNA'])('uses original TEAM instead of unverified old artwork for %s', code => {
    expect(teamLogoArtwork(code, {}, {[code]:'/unverified-old'}, {[code]:'/redrawn'}, originalTeamPlaceholder.url)).toBe(originalTeamPlaceholder.url);
    expect(teamLogoArtwork(code, {[code]:'/recovered-original'}, {[code]:'/unverified-old'}, {}, originalTeamPlaceholder.url)).toBe('/recovered-original');
  });
  it('uses the original TEAM shield for missing team artwork', () => {
    expect(teamLogoArtwork('UNKNOWN', {}, {}, {}, originalTeamPlaceholder.url)).toBe(originalTeamPlaceholder.url);
  });
  it('does not let a transparent source import hide a saved crest', () => {
    expect(teamLogoArtwork('HK', {HK:'/assets/missing-placeholder.png'}, {HK:hongKong.url}, {}, originalTeamPlaceholder.url)).toBe(hongKong.url);
  });
  it('uses the source shield when every candidate is blank or transparent', () => {
    expect(teamLogoArtwork('BNA', {BNA:'/assets/missing-placeholder.png'}, {BNA:''}, {BNA:' '}, originalTeamPlaceholder.url)).toBe(originalTeamPlaceholder.url);
  });
  it('a later original crest wins over the missing-team shield', () => {
    expect(teamLogoArtwork('BNA', {BNA:'/original/bna.png'}, {BNA:originalTeamPlaceholder.url}, {}, originalTeamPlaceholder.url)).toBe('/original/bna.png');
  });
  it.each([
    ['STW', sydneyThunder], ['BHW', brisbaneHeat], ['EAG', emiratesEagles],
    ['SLA', sriLankaA], ['HK', hongKong],
    ['AFA', afghanistanA], ['AMW', actMeteors], ['INA', indiaA], ['DUC', dubaiCapitals],
    ['SW', sharjahWarriorz], ['GG', gulfGiants], ['ADKR', abuDhabiKnightRiders],
    ['DV', desertVipers], ['MIE', miEmirates],
  ])('keeps restored %s source identity ahead of legacy artwork', (code, asset) => {
    if (typeof code !== 'string' || typeof asset === 'string') throw new Error('Invalid logo case');
    expect(asset.original_filename).toBe(`${code}.png`);
    expect(teamLogoArtwork(code, { [code]: asset.url }, { [code]: '/legacy' }, {})).toBe(asset.url);
  });
});