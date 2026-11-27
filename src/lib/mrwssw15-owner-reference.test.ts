import { describe,it,expect } from "vitest";
import { MRWSSW15_OWNER,MRWSSW15_EXTRAS,mrwssw15OwnerEntries,mrwssw15OwnerResults,mrwssw15OwnerTeam } from "./mrwssw15-owner-reference";
import { contribution } from "./contest-model";
describe("MR-W SS-W owner correction",()=>{
  const entries=mrwssw15OwnerEntries("owner");
  const winner=entries.find(e=>e.team==="T10" && e.userId==="owner");
  it("T10 wins first prize 207040 with 1334 points",()=>{
    expect(winner).toBeDefined();
    expect(mrwssw15OwnerResults().find(r=>r.entryId===winner?.id)).toMatchObject({rank:1,points:1334,payout:207040});
  });
  it("other nine teams win 49 without rosters",()=>{
    const extras=entries.filter(e=>e.userId==="owner" && e.team!=="T10");
    expect(extras).toHaveLength(9);
    for (const e of extras) {
      expect(mrwssw15OwnerResults().find(r=>r.entryId===e.id)?.payout).toBe(49);
      expect(e.players).toHaveLength(0);
      expect(mrwssw15OwnerTeam(MRWSSW15_OWNER.id,e,["SS-W","MR-W"])).toBeNull();
    }
    expect(MRWSSW15_EXTRAS.every(e=>e.rank>=5401 && e.rank<=19440)).toBe(true);
  });
  it("cleared wallet contains only new 207481 total",()=>expect(MRWSSW15_OWNER.total).toBe(207040+9*49));
  it("screenshot eleven contributions total 1334 with Gardner C and Wareham VC",()=>{
    if (!winner) throw new Error("Missing T10");
    const team=mrwssw15OwnerTeam(MRWSSW15_OWNER.id,winner,["SS-W","MR-W"]);
    if (!team) throw new Error("Missing roster");
    expect(team.entry.players).toHaveLength(11);
    expect(team.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe("A Gardner");
    expect(team.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe("G Wareham");
    expect(team.entry.players.reduce((sum,p)=>sum+(contribution(team.entry,p,team.scores)?.effective??0),0)).toBe(1334);
  });
  it("preserves the supplied role groups and left-to-right player order",()=>{
    if (!winner) throw new Error("Missing T10");
    const team=mrwssw15OwnerTeam(MRWSSW15_OWNER.id,winner,["SS-W","MR-W"]);
    if (!team) throw new Error("Missing roster");
    expect(team.entry.players.filter(p=>p.role==="WK").map(p=>p.name)).toEqual(["N Faltum"]);
    expect(team.entry.players.filter(p=>p.role==="BAT").map(p=>p.name)).toEqual(["S Dunkley"]);
    expect(team.entry.players.filter(p=>p.role==="AR").map(p=>p.name)).toEqual([
      "A Kerr","A Gardner","E Perry","G Wareham","D Dottin","S Molineux","C Tryon",
    ]);
    expect(team.entry.players.filter(p=>p.role==="BOWL").map(p=>p.name)).toEqual(["L Cheatle","S Coyte"]);
  });
});