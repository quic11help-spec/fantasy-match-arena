import { Chess } from "chess.js";
import { expect, it } from "vitest";
it("enforces legal chess moves and undo", () => {
  const game = new Chess();
  expect(() => game.move({ from: "e2", to: "e5" })).toThrow();
  game.move("e4");
  expect(game.get("e4")?.type).toBe("p");
  expect(game.turn()).toBe("b");
  game.undo();
  expect(game.get("e2")?.type).toBe("p");
});
it("recognizes checkmate", () => {
  const game = new Chess();
  ["f3", "e5", "g4", "Qh4#"].forEach(m => game.move(m));
  expect(game.isCheckmate()).toBe(true);
});