import type { Contest, ContestEntry, ContestPlayer, ContestResult, PlayerScore } from './contest-model';
import type { Tier } from './prize-breakup';
import { winningReferenceField } from './winning-reference-field';

/** Private screenshot test only. No provider identity, score mutation or wallet settlement. */
export const SSWPSW21 = {
  id: 'a5281021-9516-4459-8822-000000000021',
  viewerId: 'b27231c0-2d69-489a-8d5a-c07ef36b9782',
  prize: '₹53.31 Lakhs', spots: 132532, first: 882240,
};
export const SSWPSW21_TIERS: Tier[] = [
  [1,1,882240],[2,2,270000],[3,3,120000],[4,4,60000],[5,5,30000],
  [6,6,20000],[7,7,15000],[8,8,10000],[9,9,6500],[10,10,5000],
  [11,15,1500],[16,21,1000],[22,28,800],[29,36,500],[37,45,400],
  [46,55,300],[56,105,200],[106,206,100],[207,18001,60],[18002,75041,49],
].map(([from=0,to=0,amount=0]) => ({from,to,amount}));
const lineup: [string, ContestPlayer['role'], string, number | null][] = [
  // Owner's own T2 screenshot (13:43): Kerr C (178 = 89×2), Perry VC (43.5 = 29×1.5); total 631.5.
  ['B Mooney','WK','PS-W',37],['C Piparo','BAT','PS-W',61],['K Mack','BAT','PS-W',20],['S Dunkley','BAT','SS-W',112],
  ['A Kerr','AR','SS-W',89],['E Perry','AR','SS-W',29],['F Kemp','AR','PS-W',73],
  ['L Mills','BOWL','PS-W',47],['A King','BOWL','PS-W',2],['L Cheatle','BOWL','SS-W',21],['S Coyte','BOWL','SS-W',37],
];
export const SSWPSW21_DREAM = ['B Mooney','C Piparo','S Dunkley','A Kerr','F Kemp','L Mills'];
export const SSWPSW21_SCORES: PlayerScore[] = lineup.flatMap(([name,,,pts]) => pts === null ? [] : [{name,pts}]);
export function isSswpsw21(c: Pick<Contest,'id'|'private_testing'> | undefined) {
  return c?.private_testing === true && c.id === SSWPSW21.id;
}
export function sswpsw21Entries(): ContestEntry[] {
  const players: ContestPlayer[] = lineup.map(([name,role,side], i) => ({id:`sswpsw21-p${i}`,name,...(role ? {role} : {}),side}));
  const main: ContestEntry = { id:'sswpsw21-owner-t2',userId:SSWPSW21.viewerId,user:'User922741',code:'AlZ76',team:'T2',players,captain:'sswpsw21-p4',viceCaptain:'sswpsw21-p5' };
  const refund: ContestEntry = {...main,id:'sswpsw21-owner-t1',team:'T1',players:[],captain:'',viceCaptain:''};
  return [main,refund,...winningReferenceField({prefix:'sswpsw21',startRank:2,count:300,tiers:SSWPSW21_TIERS,topPoints:630}).entries];
}
export function sswpsw21Results(c: Pick<Contest,'id'|'private_testing'>, fallback: ContestResult[]): ContestResult[] {
  if (!isSswpsw21(c)) return fallback;
  return [
    {entryId:'sswpsw21-owner-t2',points:631.5,rank:1,payout:882240},
    {entryId:'sswpsw21-owner-t1',points:420.5,rank:47996,payout:49},
    ...winningReferenceField({prefix:'sswpsw21',startRank:2,count:300,tiers:SSWPSW21_TIERS,topPoints:630}).results,
  ];
}

export function sswpsw21FirstTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== SSWPSW21.id || entry.id !== 'sswpsw21-owner-t2') return null;
  const source = sswpsw21Entries()[0];
  if (!source) return null;
  return { entry: { ...entry, players: source.players.map(p => ({...p, side: p.side === 'SS-W' ? sides[0] : sides[1]})), captain: source.captain, viceCaptain: source.viceCaptain },
    scores: SSWPSW21_SCORES, dreamIds: source.players.filter(p => SSWPSW21_DREAM.includes(p.name)).map(p => p.id), codes: ['SS-W','PS-W'] as [string,string] };
}