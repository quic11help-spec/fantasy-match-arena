import { expect,it } from "vitest";
import { screenshotSquad } from "./reference-squad";
it("keeps screenshot credits and historical points restricted to the pictured AFG–ZIM fixture",()=>{
 const m={a:{code:"AFG"},b:{code:"ZIM"},start:1793543400000} as Parameters<typeof screenshotSquad>[0];
 expect(screenshotSquad(m).find(p=>p.name==="Rahmanullah Gurbaz")?.credits).toBe(8.5);
 expect(screenshotSquad(m).find(p=>p.name==="Azmatullah Omarzai")?.pastPoints).toBe(378);
 expect(screenshotSquad({...m,start:1793543400001})).toEqual([]);
});