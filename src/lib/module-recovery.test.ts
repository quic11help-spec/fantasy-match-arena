import { afterEach, describe, expect, it, vi } from "vitest";
import { isModuleLoadError, recoverModuleLoad } from "./module-recovery";

afterEach(() => vi.unstubAllGlobals());

describe("module loading recovery", () => {
  it("recognizes the failed Home import without treating application errors as imports", () => {
    expect(isModuleLoadError(new TypeError("Failed to fetch dynamically imported module: /src/routes/_authenticated/home.tsx?tsr-split=component"))).toBe(true);
    expect(isModuleLoadError(new Error("Account not found"))).toBe(false);
  });

  it("reloads only once per minute and preserves the current location", () => {
    const values = new Map<string, string>();
    const reload = vi.fn();
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { sessionStorage: { getItem: (k: string) => values.get(k) ?? null, setItem: (k: string, v: string) => values.set(k, v) }, location: { reload } });
    const error = new Error("Failed to fetch dynamically imported module");
    expect(recoverModuleLoad(error)).toBe(true);
    expect(recoverModuleLoad(error)).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("does not reload offline or for unrelated failures", () => {
    const reload = vi.fn();
    vi.stubGlobal("navigator", { onLine: false });
    vi.stubGlobal("window", { location: { reload } });
    expect(recoverModuleLoad(new Error("Failed to fetch dynamically imported module"))).toBe(false);
    expect(recoverModuleLoad(new Error("Account not found"))).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});