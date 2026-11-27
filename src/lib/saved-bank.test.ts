import { expect, it } from "vitest";
import { bankStorageKey, maskBankAccount, maskBankIfsc, readSavedBank, savedBank } from "./saved-bank";
it("reveals only the last four IFSC characters while preserving the code for editing and submission", () => {
  const bank = { name: "Test Holder", account: "1234567890", ifsc: "SBIN0001234" };
  expect(maskBankIfsc(bank.ifsc)).toBe("••••••• 1234");
  expect(savedBank(bank)?.ifsc).toBe("SBIN0001234");
  expect(maskBankIfsc("SBIN")).toBe("••••");
  expect(maskBankIfsc("")).toBe("");
});
it("reveals only the last four digits of saved account numbers without changing the original", () => {
  const account = "1234567890";
  expect(maskBankAccount(account)).toBe("•••••• 7890");
  expect(account).toBe("1234567890");
});
it("does not expose entire short or empty account numbers", () => {
  expect(maskBankAccount("1234")).toBe("••••");
  expect(maskBankAccount("")).toBe("");
});
it("restores a saved bank only for its own signed-in user", () => {
  const bank = { name: "Test Holder", account: "1234567890", ifsc: "TEST0001234" };
  const storage = new Map([[bankStorageKey("one"), JSON.stringify(bank)]]);
  const reader = { getItem: (key: string) => storage.get(key) ?? null };
  expect(readSavedBank(reader, "one")).toEqual(bank);
  expect(readSavedBank(reader, "two")).toBeNull();
});
it("does not display incomplete or corrupted bank details", () => {
  expect(savedBank({ name: "Test", account: "", ifsc: "TEST0001234" })).toBeNull();
  expect(readSavedBank({ getItem: () => "broken" }, "one")).toBeNull();
});