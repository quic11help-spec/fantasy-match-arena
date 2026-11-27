import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LudoPlayer } from "./BoardGamePlayer";
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });
describe("Ludo reset isolation", () => {
  for (const twoDice of [false, true]) {
    it(`cancels the previous no-move callback (${twoDice ? "two" : "one"} dice)`, () => {
      vi.useFakeTimers(); vi.spyOn(Math, "random").mockReturnValue(0);
      render(<LudoPlayer title="Ludo" twoDice={twoDice} />);
      fireEvent.click(screen.getByRole("button", { name: "Roll" }));
      fireEvent.click(screen.getByRole("button", { name: "New game" }));
      act(() => { vi.advanceTimersByTime(2000); });
      expect(screen.getByRole("button", { name: "Roll" })).toBeEnabled();
      expect(screen.getByRole("status")).toHaveTextContent("Your turn");
    });
  }
});