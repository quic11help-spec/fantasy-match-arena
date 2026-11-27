import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("./Flag", () => ({ Flag: () => null }));
import { WalletBetAmount } from "./WalletBetAmount";

function Amount({ balance, disabled = false }: { balance: number; disabled?: boolean }) {
  const [amount, setAmount] = useState(200);
  return <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} disabled={disabled} />;
}
describe("Double bet control", () => {
  afterEach(cleanup);
  it.each([100, 120])("allows stake editing independent of the remaining ₹%s", balance => {
    render(<Amount balance={balance} />);
    fireEvent.click(screen.getByRole("button", { name: "Double bet" }));
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Bet amount" });
    expect(Number(input.value)).toBe(400);
  });
  it("preserves a placed ₹200 wager when only ₹100 remains", () => {
    render(<Amount balance={100} disabled />);
    fireEvent.click(screen.getByRole("button", { name: "Double bet" }));
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Bet amount" });
    expect(Number(input.value)).toBe(200);
  });
  it("preserves a typed fractional stake on focus and blur", () => {
    render(<Amount balance={100} />);
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Bet amount" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "2.50" } });
    fireEvent.blur(input);
    expect(Number(input.value)).toBe(2.5);
  });
  it("keeps a typed ₹1 lakh stake instead of replacing it with the wallet balance", () => {
    render(<Amount balance={100} />);
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Bet amount" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "100000" } });
    fireEvent.blur(input);
    expect(Number(input.value)).toBe(100000);
  });
});