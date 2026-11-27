import { describe, expect, it } from 'vitest';
import { resolveTeamLogo } from './team-logos';

describe('original uploaded team logo assignment', () => {
  it('keeps Bangladesh A and Hong Kong on their source-specific artwork', () => {
    expect(resolveTeamLogo('BN-A')).toBe('BNA');
    expect(resolveTeamLogo('BAN', 'Bangladesh A')).toBe('BNA');
    expect(resolveTeamLogo('TEAM', 'Hong Kong, China')).toBe('HK');
    expect(resolveTeamLogo('SL-A', 'Sri Lanka A')).toBe('SLA');
    expect(resolveTeamLogo('AF-A', 'Afghanistan A')).toBe('AFA');
  });
  it('chooses league artwork instead of a generic country fallback', () => {
    expect(resolveTeamLogo('TEAM', 'BH-W')).toBe('BHW');
    expect(resolveTeamLogo('TEAM', 'AS-W')).toBe('ASW');
    expect(resolveTeamLogo('TEAM', 'AM-W')).toBe('AMW');
  });
  it('reuses the correct original national logos for women', () => {
    expect(resolveTeamLogo('IND-W')).toBe('IN');
    expect(resolveTeamLogo('AUS-W')).toBe('AUS');
    expect(resolveTeamLogo('WI-W')).toBe('WI');
    expect(resolveTeamLogo('ZIM-W')).toBe('ZIM');
  });
  it('matches full provider names for future matches', () => {
    expect(resolveTeamLogo('TEAM', 'Sydney Sixers Women')).toBe('SSW');
    expect(resolveTeamLogo('TEAM', 'Emirates Blues')).toBe('EMB');
    expect(resolveTeamLogo('TEAM', 'Chitwan Rhinos')).toBe('CWR');
  });
  it('keeps uploaded league logos for every future fixture by team name', () => {
    expect(resolveTeamLogo('TEAM', 'Uae Bulls')).toBe('UAEB');
    expect(resolveTeamLogo('TEAM', 'Royal Desert Champions')).toBe('RDC');
    expect(resolveTeamLogo('TEAM', 'Arabian Aces')).toBe('ARA');
    expect(resolveTeamLogo('TEAM', 'Yas Lions')).toBe('YAS');
    expect(resolveTeamLogo('TEAM', 'United Tigers')).toBe('UT');
    expect(resolveTeamLogo('TEAM', 'Emirates Eagles')).toBe('EAG');
    expect(resolveTeamLogo('TEAM', 'Karnali Yaks')).toBe('KYK');
    expect(resolveTeamLogo('TEAM', 'Malaysia U19')).toBe('MAS');
  });
  it('keeps Under-19 sides on their country logo, by code and by full name', () => {
    expect(resolveTeamLogo('PAK-U19')).toBe('PAK');
    expect(resolveTeamLogo('IND-U19')).toBe('IN');
    expect(resolveTeamLogo('UAE-U19')).toBe('UAE');
    expect(resolveTeamLogo('TEAM', 'Pakistan Under-19')).toBe('PAK');
    expect(resolveTeamLogo('TEAM', 'India Under-19')).toBe('IN');
    expect(resolveTeamLogo('TEAM', 'Sri Lanka Under-19')).toBe('SL');
    // A junior suffix never invents artwork for a side that has none.
    expect(resolveTeamLogo('FIJ-U19')).toBe('FIJ-U19');
  });
  it('maps the short country/league codes some cards carry to the original artwork', () => {
    expect(resolveTeamLogo('PK')).toBe('PAK');
    expect(resolveTeamLogo('LK')).toBe('SL');
    expect(resolveTeamLogo('ABA')).toBe('ARA');
    // Cards that pass only the short code (no team name) still get the league crest.
    expect(resolveTeamLogo('EME')).toBe('EAG');
    expect(resolveTeamLogo('EME', 'EME')).toBe('EAG');
    expect(resolveTeamLogo('UTT')).toBe('UT');
    expect(resolveTeamLogo('YLS')).toBe('YAS');
  });
  it.each([
    ['Sharjah Warriorz', 'SW'], ['Sharjah Warriors', 'SW'], ['Gulf Giants', 'GG'],
    ['Dubai Capitals', 'DUC'], ['Abu Dhabi Knight Riders', 'ADKR'],
    ['Desert Vipers', 'DV'], ['MI Emirates', 'MIE'],
  ])('keeps %s on its own original league crest', (name, code) => {
    expect(resolveTeamLogo('TEAM', name)).toBe(code);
  });
  it('does not assign Dubai artwork to the ambiguous DC abbreviation', () => {
    expect(resolveTeamLogo('DC')).toBe('DC');
    expect(resolveTeamLogo('DC', 'Dubai Capitals')).toBe('DUC');
  });
  it('keeps source-specific A sides separate from national flags', () => {
    expect(resolveTeamLogo('IND-A')).toBe('INA');
    expect(resolveTeamLogo('IN', 'India A')).toBe('INA');
    expect(resolveTeamLogo('AF-A')).toBe('AFA');
    expect(resolveTeamLogo('AM-W', 'Australian Capital Territory Women')).toBe('AMW');
  });
  it.each([['KNY', 'KYK'], ['LUM', 'LBL'], ['POK', 'PKA']])('keeps Home code %s on its saved original crest', (code, original) => {
    expect(resolveTeamLogo(code)).toBe(original);
    expect(resolveTeamLogo(code, code)).toBe(original);
  });
});