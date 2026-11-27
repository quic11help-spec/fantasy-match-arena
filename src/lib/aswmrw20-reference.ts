import type { ContestEntry, ContestResult, PlayerRole } from './contest-model';
import type { GrowthTier } from './abd-reference';
import type { Match } from '@/components/come/MatchCard';
import { winningReferenceField } from './winning-reference-field';

/** Account-scoped screenshot display; frozen settlement is always zero. */
export const ASWMRW20 = { id:'a5201120-6397-4362-9130-931712000001', viewerId:'48a8f486-e87b-43d6-b0b0-ba1ab17827aa', ownerId:'1a6dc5f3-4f39-49d4-9062-40753f2014b0', ownerContestId:'a5201120-7006-4152-9130-931712000001', winning:931712, spots:156796, prize:'₹61.46 Lakhs' };
export function isAswmrw20Contest(id: string) { return id === ASWMRW20.id || id === ASWMRW20.ownerContestId; }
export const ASWMRW20_TIERS: GrowthTier[] = [
  {from:1,to:1,amount:931712,wasAmount:800000},
  ...([[2,2,300000],[3,3,150000],[4,4,60000],[5,5,35000],[6,6,20000],[7,8,9000],[9,9,4000],
    [10,13,3000],[14,17,2500],[18,21,2000],
    [22,31,1500],[32,51,1000],[52,91,600],[92,171,400],[172,371,200],[372,3371,100],[3372,25206,60]] as const).map(([from,to,amount])=>({from,to,amount})),
  {from:25207,to:83558,amount:49,wasTo:72806},
];
// Ranks 10–21 are owner-requested reference prize bands, not original-source claims.
const rows = [
  ['User674011','RINKU','T2',1111.5,1,931712],['Murugaa','YW50U','T9',1103.5,2,300000],
  ['Hari230517','C17HU','T2',1095.5,3,150000],['User637995','','T16',1093.5,4,60000],
  ['User127926','I90G4','T1',1091.5,5,35000],['User744573','','T2',1089.5,6,20000],
  ['User541899Xg','3TRNL','T1',1087.5,7,9000],['Rahul','OH6M0','T5',1087.5,7,9000],
  ['User536000Qs','63ER3','T2',1085.5,9,4000],['User708555nC','VBFWF','T1',874.5,69555,49],
] as const;
function lowerReferenceField() {
  return winningReferenceField({ prefix: 'aswmrw20', startRank: 10, count: 291, topPoints: 1083.5, tiers: ASWMRW20_TIERS,
    names: ['User2348873', 'user726263', 'user83736362'] });
}
export function aswmrw20Entries(owner = false): ContestEntry[] {
  return [...rows.map(([user,code,team],i)=>({id:`aswmrw20-rank-${i}`,user,code,team,...(i===0?{userId:owner ? ASWMRW20.ownerId : ASWMRW20.viewerId}:{}),players:[],captain:'',viceCaptain:''})),
    ...lowerReferenceField().entries,
    ...(owner ? [{id:'aswmrw20-owner-t1',user:'User674011',code:'RINKU',team:'T1',userId:ASWMRW20.ownerId,players:[],captain:'',viceCaptain:''}] : [])];
}
export function aswmrw20Results(owner = false): ContestResult[] {
  return [...rows.map(([, , ,points,rank,payout],i)=>({entryId:`aswmrw20-rank-${i}`,points,rank,payout})),
    ...lowerReferenceField().results,
    ...(owner ? [{entryId:'aswmrw20-owner-t1',points:905.5,rank:40182,payout:49}] : [])];
}
const roster: [string,PlayerRole,0|1,number][] = [
  ['B Patterson','WK',0,25],['L Wolvaardt','BAT',0,241.5],['C Webb','BAT',1,50],['M Bouchier','BAT',0,27],
  ['G Wareham','AR',1,145],['H Matthews','AR',1,33],['T McGrath','AR',0,121],['D Dottin','AR',1,42],['S Molineux','AR',1,342],
  ['A Mushangwe','BOWL',0,33],['T Vlaeminck','BOWL',1,52],
];
export function aswmrw20FirstTeam(contestId:string,entry:ContestEntry,sides:[string,string]) {
  if(!isAswmrw20Contest(contestId) || entry.id!=='aswmrw20-rank-0') return null;
  const players=roster.map(([name,role,side],i)=>({id:`aswmrw20-p${i}`,name,role,side:sides[side]}));
  return {entry:{...entry,players,captain:players[8]?.id??'',viceCaptain:players[1]?.id??''},
    scores:roster.map(([name,,,effective],i)=>({name,pts:effective/(i===8?2:i===1?1.5:1)})),dreamIds:players.map(p=>p.id),codes:['AS-W','MR-W'] as [string,string]};
}
/** Only complete card details visible in the additional screenshots. No wallet effect. */
export function aswmrw20History(): Match[] {
  const data = [
    ['PS-W','Perth Scorchers Women','PSW','ST-W','Sydney Thunder Women','STW','11 Nov','16:42','T20','WBBL, 2026',2,2,54],
    ['AFG','Afghanistan','AFG','ZIM','Zimbabwe','ZIM','29 Oct','23:33','T20','AFG and ZIM in UAE, 3 T20Is, 2026',1,1,0],
    ['AFG','Afghanistan','AFG','ZIM','Zimbabwe','ZIM','27 Oct','23:32','T20','AFG and ZIM in UAE, 3 T20Is, 2026',1,1,5],
    ['PAK','Pakistan','PAK','ENG','England','ENG','25 Oct','21:30','ODI','ODI Tri-Series in PAK, 2026',2,1,0],
  ] as const;
  const complete = data.map(([ac,an,af,bc,bn,bf,day,time,format,league,teams,contests,won],i)=>({id:`aswmrw20-history-${i}`,matchKey:`${[ac,bc].sort().join('-')}@${day}`,a:{code:ac,name:an,flag:af},b:{code:bc,name:bn,flag:bf},day,time:'Completed',start:Date.parse(`${day} 2026 ${time}:00 GMT+0530`),format,league,prize:'',lineup:false,footer:`${teams} Team${teams===1?'':'s'} · ${contests} Contest${contests===1?'':'s'}`,...(won?{won:`₹${won}`}:{})}));
  const cropped = [['28 Oct','18:09'],['25 Oct','21:15']].map(([day,time],i)=>({id:`aswmrw20-history-cropped-${i}`,a:{code:'IND-W',name:'India Women',flag:'IN'},b:{code:'ZIM-W',name:'Zimbabwe Women',flag:'ZIM'},day:day??'',time:'Completed',footer:' ',start:Date.parse(`${day} 2026 ${time}:00 GMT+0530`),format:'ODI',league:'ZIM-W in IND, 3 ODIs, 2026'}));
  return [...complete,...cropped];
}