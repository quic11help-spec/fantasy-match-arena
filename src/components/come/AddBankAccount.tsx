import { useState } from "react";
import { ChevronLeft, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completeBankSchema } from "@/lib/bank-form";
import type { SavedBank } from "@/lib/saved-bank";
import au from "@/assets/bank-original/au.png.asset.json";
import jio from "@/assets/bank-original/jio.png.asset.json";
import airtel from "@/assets/bank-original/airtel.png.asset.json";
import kotak from "@/assets/bank-original/kotak.png.asset.json";

export function AddBankAccount({ initial, onClose, onSave }: { initial: SavedBank; onClose: () => void; onSave: (bank: SavedBank) => Promise<void> }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const valid = completeBankSchema.safeParse(form).success;
  return <div className="bank-add-screen min-h-screen bg-night font-mont text-night-text">
    <header className="relative flex h-16 items-center justify-center">
      <Button variant="ghost" size="icon" aria-label="Back to Withdraw" onClick={onClose} className="absolute left-4 text-night-sub"><ChevronLeft className="!size-7" /></Button>
      <h1 className="text-xl font-semibold">Add Bank Account</h1>
      <Button variant="ghost" size="icon" aria-label="Close bank form" onClick={onClose} className="absolute right-4 text-night-sub"><X className="!size-6" /></Button>
    </header>
    <form className="bank-add-form" onSubmit={async e => {
      e.preventDefault(); if (!valid || busy) return; setBusy(true); setError("");
      try { await onSave(completeBankSchema.parse(form)); } catch (err) { setError(err instanceof Error ? err.message : "Could not save bank account"); } finally { setBusy(false); }
    }}>
      <label>Account Holder Name<input aria-label="Account Holder Name" placeholder="Please enter your Account Holder Name." value={form.name} maxLength={60} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
      <label>Bank Account Number<input aria-label="Bank Account Number" placeholder="Please enter your Bank Account Number." inputMode="numeric" value={form.account} onChange={e => setForm({ ...form, account: e.target.value.replace(/\D/g, "").slice(0,30) })} /></label>
      <label>IFSC Code<input aria-label="IFSC Code" placeholder="Please enter your IFSC Code." value={form.ifsc} onChange={e => setForm({ ...form, ifsc: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0,11) })} /></label>
      <div className="bank-tip"><Info className="size-4 shrink-0" /><p>Tip: For faster processing, we recommend using the following banks, as funds are usually credited more quickly.</p></div>
      <div className="bank-recommendations">{[{art:au,name:"AU small Finance Bank"},{art:jio,name:"Jio Payments Bank"},{art:airtel,name:"Airtel Payments Bank"},{art:kotak,name:"Kotak Mahindra Bank"}].map(({art,name}) => <div key={name}><img src={art.url} alt={name} /><span>{name}</span></div>)}</div>
      {error && <p role="alert" className="text-sm text-brand-red-soft">{error}</p>}
      <Button type="submit" disabled={!valid || busy} className="bank-add-submit bg-brand-teal text-night-text disabled:bg-brand-teal-off disabled:text-brand-teal-off-text">{busy ? "Saving…" : "Add to"}</Button>
    </form>
  </div>;
}