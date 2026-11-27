import { describe, expect, it } from "vitest";
import { isValidPhone, phoneToEmail } from "./phone";

describe("mobile number login", () => {
  it("accepts a 10 digit Indian mobile number", () => {
    expect(isValidPhone("9876543210")).toBe(true);
  });
  it("rejects numbers that are not 10 digits", () => {
    expect(isValidPhone("98765")).toBe(false);
    expect(isValidPhone("98765432101")).toBe(false);
  });
  it("maps the same number to the same login every time", () => {
    expect(phoneToEmail("9876543210")).toBe("9876543210@users.come.app");
  });
});
