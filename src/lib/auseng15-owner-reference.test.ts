import { fillTierGaps } from './fill-tier-gaps';
import { describe,it,expect } from "vitest";
import { AUSENG15_OWNER,AUSENG15_EXTRAS,AUSENG15_OWNER_TIERS,auseng15OwnerEntries,auseng15OwnerResults,auseng15OwnerTeam } from "./auseng15-owner-reference";
import { contribution } from "./contest-model";
import { ownerReferenceTiers } from "./owner-rank-reference";
describe("AUS ENG 15 Nov owner correction",()=>{
  const entries=auseng15OwnerEntries("owner");
  const winner=entries.find(e=>e.team==="T4" && e.userId==="owner");
  it("T4 is first with 1597 points and 433248 winning",()=>
    expect(auseng15OwnerResults().find(r=>r.entryId===winner?.id)).toMatchObject({rank:1,points:1597,payout:433248}));
  it("other three teams win 49 each without rosters",()=>{
    const extras=entries.filter(e=>e.userId==="owner" && e.team!=="T4");
    expect(extras).toHaveLength(3);
    for (const e of extras) {
      expect(auseng15OwnerResults().find(r=>r.entryId===e.id)?.payout).toBe(49);
      expect(auseng15OwnerTeam(AUSENG15_OWNER.id,e,["AUS","ENG"])).toBeNull();
    }
    expect(AUSENG15_EXTRAS.every(e=>e.rank>=7201 && e.rank<=38210)).toBe(true);
  });
  it("cleared wallet holds only new total 433395",()=>expect(AUSENG15_OWNER.total).toBe(433248+3*49));
  it("eleven players in screenshot order total 1597, Banton C and Root VC",()=>{
    if (!winner) throw new Error("Missing T4");
    const team=auseng15OwnerTeam(AUSENG15_OWNER.id,winner,["AUS","ENG"]);
    if (!team) throw new Error("Missing roster");
    expect(team.entry.players.map(p=>p.name)).toEqual(["J Cox","J Root","M Renshaw","T Banton","S Curran","C Connolly","C Green","J Archer","G Atkinson","S Johnson","X Bartlett"]);
    expect(team.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe("T Banton");
    expect(team.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe("J Root");
    expect(team.dreamIds).toHaveLength(8);
    expect(team.entry.players.reduce((s,p)=>s+(contribution(team.entry,p,team.scores)?.effective??0),0)).toBe(1597);
  });
  it("registers prize tiers",()=>expect(ownerReferenceTiers({id:AUSENG15_OWNER.id,private_testing:true})).toEqual(fillTierGaps(AUSENG15_OWNER_TIERS)));
});
