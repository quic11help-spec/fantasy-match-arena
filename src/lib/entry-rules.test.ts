import { expect,it } from "vitest";
import { entryDebit,PAID_ENTRY_FEE } from "./entry-rules";
it("charges the confirmed ₹49 entry exactly once from available money",()=>{ expect(PAID_ENTRY_FEE).toBe(49);expect(entryDebit(100,20)).toEqual({balance:51,withdrawable:20}); });
it("rejects a wallet below ₹49",()=>{ expect(()=>entryDebit(48,0)).toThrow(); });
it("uses winnings only after deposited money",()=>{ expect(entryDebit(100,90)).toEqual({balance:51,withdrawable:51}); });