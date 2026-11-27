import type { Match } from '@/components/come/MatchCard';
import { OWNER_RANK_REFERENCE } from './owner-rank-reference';
import { INDIA_MEGA, megaPrize } from './come-data';
import utt from '@/assets/upcoming-logos/UTT.webp.asset.json';
import aba from '@/assets/upcoming-logos/ABA.webp.asset.json';
import ssw from '@/assets/upcoming-logos/SSW.webp.asset.json';
import stw from '@/assets/upcoming-logos/STW.webp.asset.json';
import uae from '@/assets/upcoming-logos/UAE.webp.asset.json';
import nep from '@/assets/upcoming-logos/NEP.webp.asset.json';
import ind from '@/assets/upcoming-logos/IN.webp.asset.json';
import pak from '@/assets/upcoming-logos/PAK.webp.asset.json';

const team = (code: string, name: string, img: string) => ({code,name,flag:code,img});
export const UPCOMING_REFERENCE: Match[] = [
  {id:'reference-utt-aba-nov7',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('UTT','United Tigers',utt.url),b:team('ABA','Arabian Aces',aba.url),start:Date.parse('2026-11-07T21:30:00+05:30'),day:'Today',time:'9:30 PM',prize:'₹5.89 Lakhs',referenceCard:true},
  {id:'reference-ssw-stw-nov8',format:'T20',league:'WBBL, 2026',a:team('SS-W','Sydney Sixers Women',ssw.url),b:team('ST-W','Sydney Thunder Women',stw.url),start:Date.parse('2026-11-08T08:10:00+05:30'),day:'Tomorrow',time:'8:10 AM',prize:'₹20.70 Lakhs',referenceCard:true},
  {id:'reference-uae-nep-u19-nov8',format:'ODI',league:'U-19 Asia Cup, 2026',a:team('UAE-U19','United Arab Emirates Under-19',uae.url),b:team('NEP-U19','Nepal Under-19',nep.url),start:Date.parse('2026-11-08T10:30:00+05:30'),day:'Tomorrow',time:'10:30 AM',referenceCard:true},
  {id:'reference-ind-pak-u19-nov8',format:'ODI',league:'U-19 Asia Cup, 2026',a:team('IND-U19','India Under-19',ind.url),b:team('PAK-U19','Pakistan Under-19',pak.url),start:Date.parse('2026-11-08T10:30:00+05:30'),day:'Tomorrow',time:'10:30 AM',referenceCard:true},
  // 9 Nov screenshot list (same order, same Mega; '' = no Mega shown)
  {id:'reference-sl-afg-u19-nov9',format:'ODI',league:'U-19 Asia Cup, 2026',a:team('SL-U19','Sri Lanka Under-19',''),b:team('AFG-U19','Afghanistan Under-19',''),start:Date.parse('2026-11-09T10:30:00+05:30'),day:'Today',time:'10:30 AM',prize:'₹6.13 Lakhs',referenceCard:true},
  {id:'reference-pak-sl-test-nov9',format:'Test',league:'SL in PAK, 2 Tests, 2026',a:team('PAK','Pakistan',''),b:team('SL','Sri Lanka',''),start:Date.parse('2026-11-09T10:00:00+05:30'),day:'Today',time:'10:00 AM',prize:'',referenceCard:true},
  {id:'reference-ban-mas-u19-nov9',format:'ODI',league:'U-19 Asia Cup, 2026',a:team('BAN-U19','Bangladesh Under-19',''),b:team('MAS-U19','Malaysia Under-19',''),start:Date.parse('2026-11-09T10:30:00+05:30'),day:'Today',time:'10:30 AM',prize:'',referenceCard:true},
  {id:'reference-pka-kny-nov9',format:'T20',league:'Nepal Premier League, 2026',a:team('PKA','Pokhara Avengers',''),b:team('KNY','Karnali Yaks',''),start:Date.parse('2026-11-09T12:15:00+05:30'),day:'Today',time:'12:15 PM',prize:'₹20.66 Lakhs',referenceCard:true},
  {id:'reference-cwr-kmg-nov9',format:'T20',league:'Nepal Premier League, 2026',a:team('CWR','Chitwan Rhinos',''),b:team('KMG','Kathmandu Gorkhas',''),start:Date.parse('2026-11-09T16:45:00+05:30'),day:'Today',time:'4:45 PM',prize:'₹15.45 Lakhs',referenceCard:true},
  {id:'reference-eme-aba-nov9',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('EME','Emirates Eagles',''),b:team('ABA','Arabian Aces',aba.url),start:Date.parse('2026-11-09T19:15:00+05:30'),day:'Today',time:'7:15 PM',prize:'₹10.23 Lakhs',referenceCard:true,providerId:'5800456f-470d-46f8-a6dd-f1fd75da4de2'},
  // 9 Nov 18:46 screenshot list (same order, same Mega)
  {id:'reference-utt-rdc-nov9',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('UTT','United Tigers',utt.url),b:team('RDC','Royal Desert Champions',''),start:Date.parse('2026-11-09T21:30:00+05:30'),day:'Today',time:'9:30 PM',prize:'₹9.76 Lakhs',referenceCard:true},
  {id:'reference-nz-ind-odi-nov10',format:'ODI',league:'IND in NZ, 5 ODIs, 2026',a:team('NZ','New Zealand',''),b:team('IND','India',ind.url),start:Date.parse('2026-11-10T07:30:00+05:30'),day:'Tomorrow',time:'7:30 AM',prize:'₹1.39 Crores',referenceCard:true},
  {id:'reference-ind-uae-u19-nov10',format:'ODI',league:'U-19 Asia Cup, 2026',a:team('IND-U19','India Under-19',ind.url),b:team('UAE-U19','United Arab Emirates Under-19',uae.url),start:Date.parse('2026-11-10T10:30:00+05:30'),day:'Tomorrow',time:'10:30 AM',prize:'₹10.23 Lakhs',referenceCard:true},
  {id:'reference-pak-nep-u19-nov10',format:'ODI',league:'U-19 Asia Cup, 2026',a:team('PAK-U19','Pakistan Under-19',pak.url),b:team('NEP-U19','Nepal Under-19',nep.url),start:Date.parse('2026-11-10T10:30:00+05:30'),day:'Tomorrow',time:'10:30 AM',referenceCard:true},
  // 9 Nov 18:53 All Matches screenshots (same order, same Mega; dim = faded far-off fixture)
  {id:'reference-hbw-asw-nov10',format:'T20',league:'WBBL, 2026',a:team('HB-W','Hobart Hurricanes Women',''),b:team('AS-W','Adelaide Strikers Women',''),start:Date.parse('2026-11-10T13:40:00+05:30'),day:'Tomorrow',time:'1:40 PM',prize:'₹46.45 Lakhs',referenceCard:true},
  {id:'reference-spr-jkb-nov10',format:'T20',league:'Nepal Premier League, 2026',a:team('SPR','Sudurpaschim Royals',''),b:team('JKB','Janakpur Bolts',''),start:Date.parse('2026-11-10T16:45:00+05:30'),day:'Tomorrow',time:'4:45 PM',prize:'₹10.76 Lakhs',referenceCard:true},
  {id:'reference-yls-utt-nov10',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('YLS','Yas Lions',''),b:team('UTT','United Tigers',utt.url),start:Date.parse('2026-11-10T19:15:00+05:30'),day:'Tomorrow',time:'7:15 PM',prize:'₹13.83 Lakhs',referenceCard:true},
  {id:'reference-uab-eme-nov10',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('UAB','UAE Bulls',''),b:team('EME','Emirates Eagles',''),start:Date.parse('2026-11-10T21:30:00+05:30'),day:'Tomorrow',time:'9:30 PM',prize:'₹12.31 Lakhs',referenceCard:true},
  {id:'reference-psw-stw-nov11',format:'T20',league:'WBBL, 2026',a:team('PS-W','Perth Scorchers Women',''),b:team('ST-W','Sydney Thunder Women',stw.url),start:Date.parse('2026-11-11T13:40:00+05:30'),day:'11 Nov',time:'1:40 PM',prize:'₹67.42 Lakhs',referenceCard:true},
  {id:'reference-rdc-uab-nov11',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('RDC','Royal Desert Champions',''),b:team('UAB','UAE Bulls',''),start:Date.parse('2026-11-11T19:15:00+05:30'),day:'11 Nov',time:'7:15 PM',prize:'₹16.36 Lakhs',referenceCard:true},
  {id:'reference-aba-yls-nov11',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('ABA','Arabian Aces',aba.url),b:team('YLS','Yas Lions',''),start:Date.parse('2026-11-11T21:30:00+05:30'),day:'11 Nov',time:'9:30 PM',prize:'₹16.36 Lakhs',referenceCard:true},
  {id:'reference-msw-bhw-nov12',format:'T20',league:'WBBL, 2026',a:team('MS-W','Melbourne Stars Women',''),b:team('BH-W','Brisbane Heat Women',''),start:Date.parse('2026-11-12T10:10:00+05:30'),day:'12 Nov',time:'10:10 AM',prize:'',referenceCard:true},
  {id:'reference-slw-irew-nov12',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('SL-W','Sri Lanka Women',''),b:team('IRE-W','Ireland Women',''),start:Date.parse('2026-11-12T10:30:00+05:30'),day:'12 Nov',time:'10:30 AM',prize:'',referenceCard:true},
  // 10 Nov 21:35 All Matches screenshots (same order; no Mega shown on 12-13 Nov cards; 13 Nov faded)
  {id:'reference-bk-pka-nov12',format:'T20',league:'Nepal Premier League, 2026',a:team('BK','Biratnagar Kings',''),b:team('PKA','Pokhara Avengers',''),start:Date.parse('2026-11-12T12:15:00+05:30'),day:'12 Nov',time:'12:15 PM',prize:'',referenceCard:true},
  {id:'reference-mrw-ssw-nov12',format:'T20',league:'WBBL, 2026',a:team('MR-W','Melbourne Renegades Women',''),b:team('SS-W','Sydney Sixers Women',ssw.url),start:Date.parse('2026-11-12T13:40:00+05:30'),day:'12 Nov',time:'1:40 PM',prize:'',referenceCard:true},
  {id:'reference-pakw-banw-nov12',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('PAK-W','Pakistan Women',pak.url),b:team('BAN-W','Bangladesh Women',''),start:Date.parse('2026-11-12T14:45:00+05:30'),day:'12 Nov',time:'2:45 PM',prize:'',referenceCard:true},
  {id:'reference-kny-lbl-nov12',format:'T20',league:'Nepal Premier League, 2026',a:team('KNY','Karnali Yaks',''),b:team('LBL','Lumbini Lions',''),start:Date.parse('2026-11-12T16:45:00+05:30'),day:'12 Nov',time:'4:45 PM',prize:'',referenceCard:true},
  {id:'reference-nz-ind-odi-nov13',format:'ODI',league:'IND in NZ, 5 ODIs, 2026',a:team('NZ','New Zealand',''),b:team('IND','India',ind.url),start:Date.parse('2026-11-13T07:30:00+05:30'),day:'13 Nov',time:'7:30 AM',prize:'',referenceCard:true,dim:false},
  {id:'reference-aus-eng-odi-nov13',format:'ODI',league:'ENG in AUS, 3 ODIs, 2026',a:team('AUS','Australia',''),b:team('ENG','England',''),start:Date.parse('2026-11-13T09:00:00+05:30'),day:'13 Nov',time:'9:00 AM',prize:'',referenceCard:true,dim:true},
  // 13 Nov 16:33 All Matches screenshots — shown only from that screenshot onward (NOV13_LIST_FROM) (same order, same Mega; 15 Nov faded)
  {id:'reference-jkb-cwr-nov13',format:'T20',league:'Nepal Premier League, 2026',a:team('JKB','Janakpur Bolts',''),b:team('CWR','Chitwan Rhinos',''),start:Date.parse('2026-11-13T16:45:00+05:30'),day:'Today',time:'4:45 PM',prize:'₹11.63 Lakhs',referenceCard:true,lineup:true},
  {id:'reference-utt-eme-nov13',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('UTT','United Tigers',utt.url),b:team('EME','Emirates Eagles',''),start:Date.parse('2026-11-13T17:00:00+05:30'),day:'Today',time:'5:00 PM',prize:'₹15.45 Lakhs',referenceCard:true},
  {id:'reference-rdc-yls-nov13',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('RDC','Royal Desert Champions',''),b:team('YLS','Yas Lions',''),start:Date.parse('2026-11-13T19:15:00+05:30'),day:'Today',time:'7:15 PM',prize:'₹26.49 Lakhs',referenceCard:true},
  {id:'reference-aba-uab-nov13',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('ABA','Arabian Aces',aba.url),b:team('UAB','UAE Bulls',''),start:Date.parse('2026-11-13T21:30:00+05:30'),day:'Today',time:'9:30 PM',prize:'₹20.66 Lakhs',referenceCard:true},
  {id:'reference-hbw-bhw-nov14',format:'T20',league:'WBBL, 2026',a:team('HB-W','Hobart Hurricanes Women',''),b:team('BH-W','Brisbane Heat Women',''),start:Date.parse('2026-11-14T10:10:00+05:30'),day:'Tomorrow',time:'10:10 AM',prize:'₹61.10 Lakhs',referenceCard:true},
  {id:'reference-pak-ind-u19-nov14',format:'ODI',league:'U-19 Asia Cup, 2026',a:team('PAK-U19','Pakistan Under-19',pak.url),b:team('IND-U19','India Under-19',ind.url),start:Date.parse('2026-11-14T10:30:00+05:30'),day:'Tomorrow',time:'10:30 AM',prize:'₹20.66 Lakhs',referenceCard:true},
  {id:'reference-psw-asw-nov14',format:'T20',league:'WBBL, 2026',a:team('PS-W','Perth Scorchers Women',''),b:team('AS-W','Adelaide Strikers Women',''),start:Date.parse('2026-11-14T13:40:00+05:30'),day:'Tomorrow',time:'1:40 PM',prize:'₹51.74 Lakhs',referenceCard:true},
  {id:'reference-bk-lbl-nov14',format:'T20',league:'Nepal Premier League, 2026',a:team('BK','Biratnagar Kings',''),b:team('LBL','Lumbini Lions',''),start:Date.parse('2026-11-14T16:45:00+05:30'),day:'Tomorrow',time:'4:45 PM',prize:'₹5.25 Lakhs',referenceCard:true},
  {id:'reference-rdc-utt-nov14',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('RDC','Royal Desert Champions',''),b:team('UTT','United Tigers',utt.url),start:Date.parse('2026-11-14T17:00:00+05:30'),day:'Tomorrow',time:'5:00 PM',prize:'₹15.45 Lakhs',referenceCard:true},
  {id:'reference-aba-eme-nov14',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('ABA','Arabian Aces',aba.url),b:team('EME','Emirates Eagles',''),start:Date.parse('2026-11-14T19:15:00+05:30'),day:'Tomorrow',time:'7:15 PM',prize:'₹24.04 Lakhs',referenceCard:true},
  {id:'reference-yls-uab-nov14',format:'T10',league:'Abu Dhabi T10 League, 2026',a:team('YLS','Yas Lions',''),b:team('UAB','UAE Bulls',''),start:Date.parse('2026-11-14T21:30:00+05:30'),day:'Tomorrow',time:'9:30 PM',prize:'₹20.66 Lakhs',referenceCard:true},
  // 14 Nov 11:04 All Matches screenshots (same order; no Mega shown on these cards)
  {id:'reference-aus-eng-odi-nov15',format:'ODI',league:'ENG in AUS, 3 ODIs, 2026',a:team('AUS','Australia',''),b:team('ENG','England',''),start:Date.parse('2026-11-15T09:00:00+05:30'),day:'Tomorrow',time:'9:00 AM',prize:'',referenceCard:true},
  {id:'reference-thaw-zimw-nov15',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('THA-W','Thailand Women',''),b:team('ZIM-W','Zimbabwe Women',''),start:Date.parse('2026-11-15T10:30:00+05:30'),day:'Tomorrow',time:'10:30 AM',prize:'',referenceCard:true},
  {id:'reference-pakw-nedw-nov15',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('PAK-W','Pakistan Women',pak.url),b:team('NED-W','Netherlands Women',''),start:Date.parse('2026-11-15T10:30:00+05:30'),day:'Tomorrow',time:'10:30 AM',prize:'₹3.48 Lakhs',referenceCard:true},
  {id:'reference-cwr-kny-nov15',format:'T20',league:'Nepal Premier League, 2026',a:team('CWR','Chitwan Rhinos',''),b:team('KNY','Karnali Yaks',''),start:Date.parse('2026-11-15T12:15:00+05:30'),day:'Tomorrow',time:'12:15 PM',prize:'₹3.48 Lakhs',referenceCard:true},
  // 14 Nov 22:04 All Matches screenshots (same order, same Mega)
  {id:'reference-sa-ban-test-nov15',format:'Test',league:"BAN in SA, 2 Tests, 2026",a:team('SA','South Africa',''),b:team('BAN','Bangladesh',''),start:Date.parse('2026-11-15T13:30:00+05:30'),day:'',time:'1:30 PM',prize:'',referenceCard:true},
  {id:'reference-scow-uaew-nov15',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('SCO-W','Scotland Women',''),b:team('UAE-W','United Arab Emirates Women',uae.url),start:Date.parse('2026-11-15T14:45:00+05:30'),day:'',time:'2:45 PM',prize:'',referenceCard:true},
  {id:'reference-slw-pngw-nov15',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('SL-W','Sri Lanka Women',''),b:team('PNG-W','Papua New Guinea Women',''),start:Date.parse('2026-11-15T14:45:00+05:30'),day:'',time:'2:45 PM',prize:'₹3.48 Lakhs',referenceCard:true},
  {id:'reference-pka-kmg-nov15',format:'T20',league:"Nepal Premier League, 2026",a:team('PKA','Pokhara Avengers',''),b:team('KMG','Kathmandu Gorkhas',''),start:Date.parse('2026-11-15T16:45:00+05:30'),day:'',time:'4:45 PM',prize:'₹10.23 Lakhs',referenceCard:true},
  {id:'reference-rdc-aba-nov15',format:'T10',league:"Abu Dhabi T10 League, 2026",a:team('RDC','Royal Desert Champions',''),b:team('ABA','Arabian Aces',aba.url),start:Date.parse('2026-11-15T17:00:00+05:30'),day:'',time:'5:00 PM',prize:'₹10.23 Lakhs',referenceCard:true},
  {id:'reference-eme-uab-nov15',format:'T10',league:"Abu Dhabi T10 League, 2026",a:team('EME','Emirates Eagles',''),b:team('UAB','UAE Bulls',''),start:Date.parse('2026-11-15T19:15:00+05:30'),day:'',time:'7:15 PM',prize:'₹20.66 Lakhs',referenceCard:true},
  {id:'reference-utt-yls-nov15',format:'T10',league:"Abu Dhabi T10 League, 2026",a:team('UTT','United Tigers',utt.url),b:team('YLS','Yas Lions',''),start:Date.parse('2026-11-15T21:30:00+05:30'),day:'',time:'9:30 PM',prize:'₹20.66 Lakhs',referenceCard:true},
  {id:'reference-banw-nedw-nov16',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('BAN-W','Bangladesh Women',''),b:team('NED-W','Netherlands Women',''),start:Date.parse('2026-11-16T10:30:00+05:30'),day:'',time:'10:30 AM',prize:'',referenceCard:true},
  {id:'reference-zimw-pakw-nov16',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('ZIM-W','Zimbabwe Women',''),b:team('PAK-W','Pakistan Women',pak.url),start:Date.parse('2026-11-16T10:30:00+05:30'),day:'',time:'10:30 AM',prize:'',referenceCard:true},
  {id:'reference-stw-msw-nov16',format:'T20',league:"WBBL, 2026",a:team('ST-W','Sydney Thunder Women',stw.url),b:team('MS-W','Melbourne Stars Women',''),start:Date.parse('2026-11-16T13:40:00+05:30'),day:'',time:'1:40 PM',prize:'',referenceCard:true},
  {id:'reference-uaew-slw-nov16',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('UAE-W','United Arab Emirates Women',uae.url),b:team('SL-W','Sri Lanka Women',''),start:Date.parse('2026-11-16T14:45:00+05:30'),day:'',time:'2:45 PM',prize:'',referenceCard:true},
  {id:'reference-irew-pngw-nov16',format:'T20',league:"ICC Women's Emerging Nations Trophy, 2026",a:team('IRE-W','Ireland Women',''),b:team('PNG-W','Papua New Guinea Women',''),start:Date.parse('2026-11-16T14:45:00+05:30'),day:'',time:'2:45 PM',prize:'',referenceCard:true},
  {id:'reference-aba-utt-nov16',format:'T10',league:"Abu Dhabi T10 League, 2026",a:team('ABA','Arabian Aces',aba.url),b:team('UTT','United Tigers',utt.url),start:Date.parse('2026-11-16T19:15:00+05:30'),day:'',time:'7:15 PM',prize:'',referenceCard:true},
  {id:'reference-ssw-mrw-nov15',format:'T20',league:'WBBL, 2026',a:team('SS-W','Sydney Sixers Women',ssw.url),b:team('MR-W','Melbourne Renegades Women',''),start:Date.parse('2026-11-15T05:30:00+05:30'),day:'15 Nov',time:'5:30 AM',prize:'',referenceCard:true,dim:true},
  {id:'reference-nz-ind-odi-nov15',format:'ODI',league:'IND in NZ, 5 ODIs, 2026',a:team('NZ','New Zealand',''),b:team('IND','India',ind.url),start:Date.parse('2026-11-15T07:30:00+05:30'),day:'15 Nov',time:'7:30 AM',prize:'',referenceCard:true,dim:false},
];
/** The 13 Nov list replaces earlier lists only from the moment its screenshot was taken. */
const NOV13_LIST_FROM = Date.parse('2026-11-13T16:00:00+05:30');
const listFrom = (m: Match) => /-nov1[456]$/.test(m.id) || ['reference-jkb-cwr-nov13','reference-utt-eme-nov13','reference-rdc-yls-nov13','reference-aba-uab-nov13'].includes(m.id) ? NOV13_LIST_FROM : 0;
const pair = (m: Match) => [m.a.code,m.b.code].map(c=>c.replace(/-/g,'')).sort().join(':');
const names = (m: Match) => [m.a.name,m.b.name].map(n=>n.toLowerCase().replace(/[^a-z0-9]/g,'')).sort().join(':');
/** Provider codes are often generated ("EMI" for Emirates Eagles), so full team names also identify the fixture. */
const same = (x: Match, m: Match) => (pair(x)===pair(m)||names(x)===names(m))&&date(x.start??0)===date(m.start??0);
const date = (time: number) => new Date(time).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
const isIndia = (m: Match) => /^IND/i.test(m.a.code) || /^IND/i.test(m.b.code);
/** India's fixture carries the headline Mega; every other fixture a small tidy one. */
const fillPrize = (m: Match) => ({ ...m, prize: m.prize ?? (isIndia(m) ? INDIA_MEGA : megaPrize(m.id, false)) });
const NOV14_LATEST_FROM = Date.parse('2026-11-14T22:04:00+05:30');
const latestMegas: Record<string, string> = {
  'reference-ssw-mrw-nov15': '₹15.45 Lakhs',
  'reference-nz-ind-odi-nov15': '₹1.23 Crores',
  'reference-aus-eng-odi-nov15': '₹20.66 Lakhs',
};
// 14 Nov 23:58 screenshot: NZ–IND pinned first, SS-W–MR-W Mega ₹16.85 Lakhs.
const NOV14_NIGHT_FROM = Date.parse('2026-11-14T23:58:00+05:30');
const nightMegas: Record<string, string> = { 'reference-ssw-mrw-nov15': '₹16.85 Lakhs' };
const NIGHT_FIRST = 'reference-nz-ind-odi-nov15';
// 15 Nov 06:40 screenshot updates only the visible headline Mega amounts.
const NOV15_MORNING_FROM = Date.parse('2026-11-15T06:40:00+05:30');
const morningMegas: Record<string, string> = {
  'reference-nz-ind-odi-nov15': '₹1.31 Crores',
  'reference-aus-eng-odi-nov15': '₹20.66 Lakhs',
};
/** Owner-only card artwork/text; existing provider identities are retained, never fabricated. */
export function ownerUpcomingMatches(input: Match[], userId: string, now=Date.now()): Match[] {
  if(userId!==OWNER_RANK_REFERENCE.ownerId) return input;
  const fixtures=UPCOMING_REFERENCE.filter(m=>(m.start??0)>now&&now>=listFrom(m));
  if (now >= NOV14_LATEST_FROM) fixtures.sort((a,b)=>(a.start??0)-(b.start??0));
  if (now >= NOV14_NIGHT_FROM) fixtures.sort((a,b)=>Number(b.id===NIGHT_FIRST)-Number(a.id===NIGHT_FIRST));
  const references=fixtures.map(original=>{
    const override = (now >= NOV15_MORNING_FROM ? morningMegas[original.id] : undefined) ?? (now >= NOV14_NIGHT_FROM ? nightMegas[original.id] : undefined) ?? (now >= NOV14_LATEST_FROM ? latestMegas[original.id] : undefined);
    const m = override ? {...original,prize:override,dim:false} : original;
    const existing=input.find(x=>same(x,m));
    const day=date(m.start??0)===date(now)?'Today':date(m.start??0)===date(now+86400000)?'Tomorrow':new Date(m.start??0).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Kolkata'});
    return {...existing,...fillPrize(m),...(existing?{id:existing.id,providerId:existing.providerId??existing.id}:{}),day};
  });
  return [...references,...input.filter(m=>!references.some(r=>same(r,m)))];
}