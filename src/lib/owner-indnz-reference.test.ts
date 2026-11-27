import { expect,it } from "vitest";
import { OWNER_INDNZ_REFERENCE,ownerIndnzTeam,ownerIndnzLowerResult } from "./owner-indnz-reference";
import { contribution, type ContestEntry } from "./contest-model";
import { ownerContestVisible,ownerHomeMatches,OWNER_RANK_REFERENCE } from "./owner-rank-reference";
const entry: ContestEntry = {id:"owner-indnz-t13",userId:OWNER_RANK_REFERENCE.ownerId,user:OWNER_INDNZ_REFERENCE.user,code:OWNER_INDNZ_REFERENCE.code,team:"T13",players:[],captain:"",viceCaptain:""};
it("owner User482570 T13 has eleven screenshot players, Jamieson C/Duffy VC and 1,386 points",()=>{
 const team=ownerIndnzTeam(OWNER_INDNZ_REFERENCE.id,entry,["India","New Zealand"]);
 expect(team?.entry.players).toHaveLength(11);
 expect(team?.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe("Kyle Jamieson");
 expect(team?.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe("Jacob Duffy");
 expect(team?.entry.players.reduce((sum,p)=>sum+(contribution(team.entry,p,team.scores)?.effective??0),0)).toBe(1386);
 expect(OWNER_INDNZ_REFERENCE.first).toBe(1888688);
});
it("other twelve owner teams each have ₹49 and lower display points",()=>{
 const rows=Array.from({length:12},(_,i)=>ownerIndnzLowerResult(i+1));
 expect(rows.map(r=>r.payout)).toEqual(Array(12).fill(49));
 expect(rows.every(r=>(r.points??0)<1386 && (r.rank??0)>48600 && (r.rank??0)<=168048)).toBe(true);
 expect(rows.reduce((s,r)=>s+(r.payout??0),OWNER_INDNZ_REFERENCE.first)).toBe(1889276);
});
it("keeps old user's contest readable and applies separate owner selection only",()=>{
 const match={a:{code:"IND",name:"India",flag:"IN"},b:{code:"NZ",name:"New Zealand",flag:"NZ"},day:"7 Nov",time:"Completed",start:Date.parse("2026-11-07T01:00:00Z")};
 const old={id:"1f589d08-2ebb-4c63-81e7-3841d9296594",match};
 expect(ownerContestVisible(old,"fd5e238b-4315-424f-bb9b-563fa4060303")).toBe(true);
 expect(ownerContestVisible(old,OWNER_RANK_REFERENCE.ownerId)).toBe(false);
 expect(ownerContestVisible({id:OWNER_INDNZ_REFERENCE.id,match},OWNER_RANK_REFERENCE.ownerId)).toBe(true);
 expect(ownerIndnzTeam(old.id,entry,["India","New Zealand"])).toBeNull();
 expect(ownerHomeMatches([match],OWNER_RANK_REFERENCE.ownerId)).toEqual([match]);
});