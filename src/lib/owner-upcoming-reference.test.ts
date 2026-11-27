import { expect,it } from 'vitest';
import { ownerUpcomingMatches,UPCOMING_REFERENCE } from './owner-upcoming-reference';
import { OWNER_RANK_REFERENCE } from './owner-rank-reference';
const now=Date.parse('2026-11-07T14:47:00Z');
it('matches all four screenshot fixtures, times and prize amounts',()=>{
 const cards=ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,now);
 expect(cards.slice(0,4).map(m=>[m.a.code,m.b.code,m.format,m.time,m.prize])).toEqual([
 ['UTT','ABA','T10','9:30 PM','₹5.89 Lakhs'],['SS-W','ST-W','T20','8:10 AM','₹20.70 Lakhs'],['UAE-U19','NEP-U19','ODI','10:30 AM','₹65 Lakhs'],['IND-U19','PAK-U19','ODI','10:30 AM','₹2.41 Crores']]);
 expect(cards.slice(0,4).map(m=>m.start)).toEqual([Date.parse('2026-11-07T16:00:00Z'),Date.parse('2026-11-08T02:40:00Z'),Date.parse('2026-11-08T05:00:00Z'),Date.parse('2026-11-08T05:00:00Z')]);
});
it('preserves real provider identity and does not duplicate an existing fixture',()=>{
 const fixture=UPCOMING_REFERENCE[1]; if(!fixture) throw new Error('Missing fixture');
 const cards=ownerUpcomingMatches([{...fixture,id:'actual-id',providerId:'provider-id',prize:'₹40 Lakhs'}],OWNER_RANK_REFERENCE.ownerId,now);
 expect(cards.filter(m=>m.a.code==='SS-W')).toHaveLength(1);
 expect(cards[1]?.id).toBe('actual-id'); expect(cards[1]?.providerId).toBe('provider-id');
 expect(cards[1]?.prize).toBe('₹20.70 Lakhs');
});
it('leaves other accounts untouched and drops reference cards when they start',()=>{
 const input=[...UPCOMING_REFERENCE]; expect(ownerUpcomingMatches(input,'other',now)).toBe(input);
 expect(ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,Date.parse('2026-11-17T06:00:00Z'))).toEqual([]);
});
it('9 Nov list keeps the screenshot Megas',()=>{
 const cards=ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,Date.parse('2026-11-08T20:00:00Z'));
 expect(cards.map(m=>[m.a.code,m.prize])).toEqual([['SL-U19','₹6.13 Lakhs'],['PAK',''],['BAN-U19',''],['PKA','₹20.66 Lakhs'],['CWR','₹15.45 Lakhs'],['EME','₹10.23 Lakhs'],['UTT','₹9.76 Lakhs'],['NZ','₹1.39 Crores'],['IND-U19','₹10.23 Lakhs'],['PAK-U19','₹55 Lakhs'],['HB-W','₹46.45 Lakhs'],['SPR','₹10.76 Lakhs'],['YLS','₹13.83 Lakhs'],['UAB','₹12.31 Lakhs'],['PS-W','₹67.42 Lakhs'],['RDC','₹16.36 Lakhs'],['ABA','₹16.36 Lakhs'],['MS-W',''],['SL-W',''],['BK',''],['MR-W',''],['PAK-W',''],['KNY',''],['NZ',''],['AUS','']]);
});it('links a screenshot card to the provider fixture even when provider codes differ',()=>{
 const later=Date.parse('2026-11-09T06:00:00Z');
 const provider={id:'5800456f-470d-46f8-a6dd-f1fd75da4de2',format:'T10',league:'Abu Dhabi T10',a:{code:'EMI',name:'Emirates Eagles',flag:'EMI'},b:{code:'ARA',name:'Arabian Aces',flag:'ARA'},start:Date.parse('2026-11-09T13:45:00Z'),day:'Today',time:'7:15 PM'};
 const cards=ownerUpcomingMatches([provider],OWNER_RANK_REFERENCE.ownerId,later);
 expect(cards.filter(m=>m.a.name==='Emirates Eagles')).toHaveLength(1);
 const eme=cards.find(m=>m.a.code==='EME'); expect(eme?.providerId).toBe('5800456f-470d-46f8-a6dd-f1fd75da4de2');
 expect(ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,later).find(m=>m.a.code==='EME')?.providerId).toBe('5800456f-470d-46f8-a6dd-f1fd75da4de2');
});
it('10 Nov list: tomorrow Megas and remaining far-off fixture',()=>{
 const cards=ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,Date.parse('2026-11-10T16:05:00Z'));
 expect(cards.slice(0,3).map(m=>[m.a.code,m.day,m.prize])).toEqual([['PS-W','Tomorrow','₹67.42 Lakhs'],['RDC','Tomorrow','₹16.36 Lakhs'],['ABA','Tomorrow','₹16.36 Lakhs']]);
 expect(cards.filter(m=>m.dim).map(m=>m.a.code)).toEqual(['AUS']);
});

it('14 Nov 22:04 list matches the screenshot order and Megas',()=>{
 const cards=ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,Date.parse('2026-11-14T16:34:00Z'));
 const want=[['THA-W','ZIM-W',''],['PAK-W','NED-W','₹3.48 Lakhs'],['CWR','KNY','₹3.48 Lakhs'],['SA','BAN',''],['SCO-W','UAE-W',''],['SL-W','PNG-W','₹3.48 Lakhs'],['PKA','KMG','₹10.23 Lakhs'],['RDC','ABA','₹10.23 Lakhs'],['EME','UAB','₹20.66 Lakhs'],['UTT','YLS','₹20.66 Lakhs'],['BAN-W','NED-W',''],['ZIM-W','PAK-W',''],['ST-W','MS-W',''],['UAE-W','SL-W',''],['IRE-W','PNG-W',''],['ABA','UTT','']];
 const got=cards.map(m=>[m.a.code,m.b.code,m.prize]);
 const start=got.findIndex(r=>r[0]==='THA-W'); expect(got.slice(start,start+want.length)).toEqual(want);
 expect(cards.find(m=>m.a.code==='ABA'&&m.b.code==='UTT')?.day).toBe('16 Nov');
});
it('latest screenshot begins with the three updated headline Megas in start order',()=>{
 const cards=ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,Date.parse('2026-11-14T16:55:00Z'));
 expect(cards.slice(0,3).map(m=>[m.a.code,m.b.code,m.prize,m.dim])).toEqual([
 ['SS-W','MR-W','₹15.45 Lakhs',false],['NZ','IND','₹1.23 Crores',false],['AUS','ENG','₹20.66 Lakhs',false]]);
 expect(cards.slice(0,3).map(m=>m.time)).toEqual(['5:30 AM','7:30 AM','9:00 AM']);
});
it('15 Nov 06:40 updates NZ–IND to 1.31 Crores only from capture time',()=>{
 const capture=Date.parse('2026-11-15T06:40:00+05:30');
 const before=ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,capture-1);
 const after=ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,capture);
 expect(before.find(m=>m.id==='reference-nz-ind-odi-nov15')?.prize).toBe('₹1.23 Crores');
 expect(after.find(m=>m.id==='reference-nz-ind-odi-nov15')?.prize).toBe('₹1.31 Crores');
});
it('15 Nov morning keeps AUS–ENG at 20.66 Lakhs',()=>{
 const cards=ownerUpcomingMatches([],OWNER_RANK_REFERENCE.ownerId,Date.parse('2026-11-15T06:40:00+05:30'));
 expect(cards.find(m=>m.id==='reference-aus-eng-odi-nov15')?.prize).toBe('₹20.66 Lakhs');
});
