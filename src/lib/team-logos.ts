/** Shared aliases keep every match surface on the same original team artwork. */
const aliases: Record<string, string> = {
  'PKS': 'PKS', 'PAKISTAN SHAHEENS': 'PKS',
  'BN-A': 'BNA', 'BAN-A': 'BNA', 'BANGLADESH A': 'BNA',
  'HK': 'HK', 'HONG KONG': 'HK', 'HONG KONG, CHINA': 'HK',
  'SL-A': 'SLA', 'SRI LANKA A': 'SLA', 'AF-A': 'AFA', 'AFG-A': 'AFA', 'AFGHANISTAN A': 'AFA',
  'IND-A': 'INA', 'INDIA A': 'INA',
  IND: 'IN', 'IND-W': 'IN', 'INDIA': 'IN', 'INDIA WOMEN': 'IN',
  'AUS-W': 'AUS', 'AUSTRALIA': 'AUS', 'AUSTRALIA WOMEN': 'AUS',
  'BAN-W': 'BAN', 'BANGLADESH': 'BAN', 'BANGLADESH WOMEN': 'BAN',
  'ZIM-W': 'ZIM', 'ZIMBABWE': 'ZIM', 'ZIMBABWE WOMEN': 'ZIM',
  'WI-W': 'WI', 'WEST INDIES': 'WI', 'WEST INDIES WOMEN': 'WI',
  'NZ-W': 'NZ', 'NEW ZEALAND': 'NZ', 'NEW ZEALAND WOMEN': 'NZ',
  'PAK-W': 'PAK', 'PAKISTAN': 'PAK', 'PAKISTAN WOMEN': 'PAK',
  'SL-W': 'SL', 'SRI LANKA': 'SL', 'SRI LANKA WOMEN': 'SL',
  BH: 'BHW', 'BH-W': 'BHW', 'BRISBANE HEAT WOMEN': 'BHW',
  AS: 'ASW', 'AS-W': 'ASW', 'ADELAIDE STRIKERS WOMEN': 'ASW',
  'AM-W': 'AMW', 'ACT METEORS': 'AMW', 'ACT METEORS WOMEN': 'AMW', 'AUSTRALIAN CAPITAL TERRITORY WOMEN': 'AMW',
  'SS-W': 'SSW', 'SYDNEY SIXERS WOMEN': 'SSW',
  'HB-W': 'HBW', 'HOBART HURRICANES WOMEN': 'HBW',
  'ST-W': 'STW', 'SYDNEY THUNDER WOMEN': 'STW',
  'PS-W': 'PSW', 'PERTH SCORCHERS WOMEN': 'PSW',
  'MR-W': 'MRW', 'MELBOURNE RENEGADES WOMEN': 'MRW',
  'MS-W': 'MSW', 'MELBOURNE STARS WOMEN': 'MSW',
  'ABU DHABI': 'ABD', 'DUBAI': 'DUB', 'AJMAN': 'AJM',
  'SHARJAH': 'SHA', 'EMIRATES RED': 'EMR', 'EMIRATES BLUES': 'EMB',
  'JANAKPUR BOLTS': 'JKB', 'POKHARA AVENGERS': 'PKA',
  'SAURASHTRA ROYALS': 'SPR', 'BHYTHNAGAR KINGS': 'BK',
  'LUMBINI LIONS': 'LBL', 'CHITWAN RHINOS': 'CWR',
  'QATAR': 'QAT', 'BAHRAIN': 'BRN', 'AFGHANISTAN': 'AFG',
  'NAMIBIA': 'NAM', 'IRELAND': 'IRE', 'NETHERLANDS': 'NED',
  'UNITED ARAB EMIRATES': 'UAE', 'KENYA': 'KEN',
  // Abu Dhabi T10 and other league sides: keyed by team name so every future season/fixture keeps the same logo.
  'ROYAL DESERT CHAMPIONS': 'RDC', 'UAE BULLS': 'UAEB', 'ARABIAN ACES': 'ARA',
  'SHARJAH WARRIORZ': 'SW', 'SHARJAH WARRIORS': 'SW', 'GULF GIANTS': 'GG',
  'DUBAI CAPITALS': 'DUC', 'ABU DHABI KNIGHT RIDERS': 'ADKR',
  'DESERT VIPERS': 'DV', 'MI EMIRATES': 'MIE',
  'YAS LIONS': 'YAS', 'UNITED TIGERS': 'UT', 'EMIRATES EAGLES': 'EAG',
  // Short codes used on cards that pass only the code (no team name) must resolve to the same artwork.
  'EME': 'EAG', 'UTT': 'UT', 'YLS': 'YAS',
  'KARNALI YAKS': 'KYK', 'KNY': 'KYK', 'KATHMANDU GORKHAS': 'KTM', 'BIRATNAGAR KINGS': 'BK', 'LUMBINI': 'LBL', 'LUM': 'LBL', 'POK': 'PKA', 'KATHMANDU GURKHAS': 'KTM', 'KATHMANDU': 'KTM',
  'SUDURPASCHIM ROYALS': 'SPR', 'PERTH SCORCHERS': 'PSW', 'SYDNEY THUNDER': 'STW',
  'HOBART HURRICANES': 'HBW', 'ADELAIDE STRIKERS': 'ASW',
  'IRE-W': 'IRE', 'IRELAND WOMEN': 'IRE', 'UAB': 'UAEB',
  'NEPAL': 'NEP', 'NEP-U19': 'NEP', 'NEPAL U19': 'NEP', 'NEPAL UNDER-19': 'NEP', 'NEP-W': 'NEP', 'NEPAL WOMEN': 'NEP',
  // Country codes some fixtures carry (PK/LK) and league short codes (ABA) keep the original artwork.
  'PK': 'PAK', 'LK': 'SL', 'ABA': 'ARA',
  'THA-W': 'THA', 'THAILAND': 'THA', 'THAILAND WOMEN': 'THA',
  'SCO-W': 'SCO', 'SCOTLAND': 'SCO', 'SCOTLAND WOMEN': 'SCO', 'UAE-W': 'UAE', 'UNITED ARAB EMIRATES WOMEN': 'UAE', 'PNG-W': 'PNG', 'PAPUA NEW GUINEA': 'PNG', 'PAPUA NEW GUINEA WOMEN': 'PNG', 'NED-W': 'NED', 'NETHERLANDS WOMEN': 'NED', 'SOUTH AFRICA': 'SA', 'KMG': 'KTM',
  'MALAYSIA': 'MAS', 'MALAYSIA U19': 'MAS', 'MAL': 'MAS',
  // Under-19 sides keep their country's original artwork, keyed by code and by full name.
  'PAK-U19': 'PAK', 'PAK U19': 'PAK', 'PAKISTAN UNDER-19': 'PAK', 'PAKISTAN U19': 'PAK',
  'IND-U19': 'IN', 'IND U19': 'IN', 'INDIA UNDER-19': 'IN', 'INDIA U19': 'IN',
  'UAE-U19': 'UAE', 'UAE U19': 'UAE', 'UNITED ARAB EMIRATES UNDER-19': 'UAE',
  'SL-U19': 'SL', 'SL U19': 'SL', 'SRI LANKA UNDER-19': 'SL', 'SRI LANKA U19': 'SL',
  'AFG-U19': 'AFG', 'AFG U19': 'AFG', 'AFGHANISTAN UNDER-19': 'AFG',
  'BAN-U19': 'BAN', 'BAN U19': 'BAN', 'BANGLADESH UNDER-19': 'BAN',
  'MAS-U19': 'MAS', 'MAS U19': 'MAS', 'MALAYSIA UNDER-19': 'MAS',
  'NZ-U19': 'NZ', 'NEW ZEALAND UNDER-19': 'NZ', 'AUS-U19': 'AUS', 'AUSTRALIA UNDER-19': 'AUS',
  'ENG-U19': 'ENG', 'ENGLAND UNDER-19': 'ENG', 'SA-U19': 'SA', 'SOUTH AFRICA UNDER-19': 'SA',
};

const normalize = (value: string) => value.trim().toUpperCase().replace(/\s+/g, ' ');
/** A junior or women's suffix never invents artwork: it falls back to the side that already has it. */
const SIDE_SUFFIX = /[-\s]+(?:U19|U-19|UNDER-19|UNDER-19S|WOMEN|MEN|A)$/;

export function resolveTeamLogo(raw: string, team?: string): string {
  const key = normalize(raw);
  const name = team ? normalize(team) : '';
  const direct = aliases[name] ?? aliases[key];
  if (direct) return direct;
  for (const candidate of [name, key]) {
    const base = candidate.replace(SIDE_SUFFIX, '').trim();
    const mapped = base && aliases[base];
    if (mapped) return mapped;
  }
  return key;
}