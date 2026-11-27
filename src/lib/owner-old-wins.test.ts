import { describe, it, expect } from "vitest";
import { capOwnerOldWins } from "./owner-old-wins";
describe("owner old wins",()=>{
 const list=[{id:"new",won:"₹9,50,521"},{id:"old",won:"₹1,23,758"},{id:"small",won:"₹60"}];
 it("keeps latest winnings",()=>expect(capOwnerOldWins(list)[0]?.won).toBe("₹9,50,521"));
 it("shows every old match winning as 49",()=>expect(capOwnerOldWins(list).slice(1).map(m=>m.won)).toEqual(["₹49","₹49"]));
});
