import { focusBoxInput } from "./focus-box-input";
import { Button } from "@/components/ui/button";
import { Flag } from "./Flag";
import { nativeStake } from "@/lib/native-game-rules";
import { useState } from "react";

export function WalletBetAmount({ amount, onChange, disabled = false }: {
  amount: number; balance: number; onChange: (value: number) => void; disabled?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  return <div className="om-amount" onClick={focusBoxInput}>
    <span><Flag code="IN" size={18} /></span>
    <input aria-label="Bet amount" inputMode="decimal" disabled={disabled} value={editing ? draft : amount.toFixed(2)} onFocus={() => { setDraft(amount.toFixed(2)); setEditing(true); }} onChange={e => { setDraft(e.target.value); onChange(nativeStake(Number(e.target.value))); }} onBlur={() => { setEditing(false); onChange(nativeStake(amount)); }} />
    <Button variant="ghost" disabled={disabled} aria-label="Half bet" onClick={() => onChange(nativeStake(Math.max(1, amount / 2)))}>½</Button>
    <Button variant="ghost" disabled={disabled} aria-label="Double bet" onClick={() => onChange(nativeStake(amount * 2))}>x2</Button>
  </div>;
}