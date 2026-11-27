import { describe,it,expect } from "vitest";
import { SSASW17_OWNER,SSASW17_OWNER_B,SSASW17_OWNER_TIERS,ssasw17OwnerEntries,ssasw17OwnerResults,ssasw17OwnerTeam } from "./ssawasw17-owner-reference";
describe("SS-W AS-W 17 Nov owner first rank",()=>{
  const entries=ssasw17OwnerEntries("owner");
  it("owner T8 is rank 1 with 1031 points and ₹13,26,320",()=>{
    const w=entries.find(e=>e.userId==="owner");
    expect(w?.team).toBe("T8");
    expect(ssasw17OwnerResults().find(r=>r.entryId===w?.id)).toMatchObject({rank:1,points:1031,payout:1326320});
    expect(SSASW17_OWNER_TIERS[0]?.amount).toBe(1326320);
  });
  it("team totals 1031 points",()=>{
    const t=ssasw17OwnerTeam(SSASW17_OWNER.id,entries[0]!,["SS-W","AS-W"])!;
    const shown=t.scores.reduce((s,x,i)=>s+x.pts*(i===2?2:i===4?1.5:1),0);
    expect(shown).toBe(1031);
  });
  it("second owner copy (7006011521) shows User420423 at rank 1 with the same team",()=>{
    const b=ssasw17OwnerEntries("owner-b",SSASW17_OWNER_B);
    expect(b[0]).toMatchObject({user:"User420423",code:"UQX2F",userId:"owner-b"});
    const t=ssasw17OwnerTeam(SSASW17_OWNER_B.id,b[0]!,["SS-W","AS-W"])!;
    const shown=t.scores.reduce((s,x,i)=>s+x.pts*(i===2?2:i===4?1.5:1),0);
    expect(shown).toBe(1031);
  });
});
