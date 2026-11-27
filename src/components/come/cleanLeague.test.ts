import { describe, expect, it } from "vitest";
import { shortLeague } from "./MatchCard";
describe("league label", () => {
  it("hides the Private test tag", () => {
    expect(shortLeague("Ajman vs Dubai · Private test")).toBe("Ajman vs Dubai");
    expect(shortLeague("1st ODI · Private test")).toBe("1st ODI");
  });
});

import { cleanLeague as cl2 } from "./MatchCard";
import { it as it2, expect as ex2 } from "vitest";
it2("keeps real API Test match format", () => {
  ex2(cl2("Test · 1st Test")).toBe("Test · 1st Test");
  ex2(cl2("Test · 2nd Test · Private test")).toBe("Test · 2nd Test");
});
