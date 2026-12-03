import { describe, it, expect } from "vitest";
import { capOwnerOldWins } from "./owner-old-wins";
describe("owner old wins",()=>{
 const list=[{id:"new",won:"₹9,50,521"},{id:"old",won:"₹1,23,758"},{id:"small",won:"₹60"}];
 it("keeps latest winnings",()=>expect(capOwnerOldWins(list)[0]?.won).toBe("₹9,50,521"));
 it("shows every old match winning as 49",()=>expect(capOwnerOldWins(list).slice(1).map(m=>m.won)).toEqual(["₹49","₹49"]));
});
describe("rank switch decides the real win",()=>{
 const list=[{id:"adkr",won:"₹1,93,153",rankAppliedAt:100},{id:"eng",won:"₹17,21,467",rankAppliedAt:200},{id:"old",won:"₹1,23,758"},{id:"chosen60",won:"₹60",oldWinSet:true}];
 it("the match set last keeps its real winning even when another match is newer",()=>expect(capOwnerOldWins(list).find(m=>m.id==="eng")?.won).toBe("₹17,21,467"));
 it("the other matches show 49",()=>expect(["adkr","old"].map(id=>capOwnerOldWins(list).find(m=>m.id===id)?.won)).toEqual(["₹49","₹49"]));
 it("an old winning chosen by admin (60) stays",()=>expect(capOwnerOldWins(list).find(m=>m.id==="chosen60")?.won).toBe("₹60"));
});
