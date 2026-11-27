import { expect, it } from "vitest";
import { authoritativeBank, bankForm, emptyBank } from "./bank-form";
const old = { name: "Test Holder", account: "1234567890", ifsc: "SBIN0001234" };
it("admin removal of all fields cannot restore the old card", () => {
  expect(authoritativeBank(null, true, old)).toEqual(emptyBank);
});
it.each(["name", "account", "ifsc"])("keeps deleted %s empty without reconstructing it", field => {
  const partial = { ...old, [field]: "" };
  expect(authoritativeBank(partial, true, old)).toEqual(partial);
});
it("preserves the remaining fields for editing", () => {
  expect(bankForm({ ...old, account: "" })).toEqual({ ...old, account: "" });
});