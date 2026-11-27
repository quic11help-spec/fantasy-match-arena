import { useState } from "react";
import { Eye, RotateCcw, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/inr";
import { LIMIT_TIERS, parsePreviewFee } from "@/lib/admin-fee-preview";

const sample = { name: "Sample Account", account: "000000001234", ifsc: "TEST0000001", fee: "10", reason: "bank" as FeeReason, tier: "" };
type FeeReason = "bank" | "limit";
const reasons: { id: FeeReason; label: string }[] = [
  { id: "bank", label: "Option 1 · Bank issue" },
  { id: "limit", label: "Option 2 · Limit increase" },
];
const field = "h-11 w-full rounded-lg border border-night-line bg-night-tile px-3 text-sm text-night-text outline-none focus:border-brand-teal";

export function AdminFeePreview() {
  const [values, setValues] = useState(sample);
  const [preview, setPreview] = useState<typeof sample | null>(null);
  const fee = parsePreviewFee(values.fee);
  const ready = fee !== null && values.name.trim() && values.account.trim() && values.ifsc.trim();

  return (
    <section className="space-y-4 text-night-text" aria-label="Admin fee sample">
      <div className="flex items-center gap-2">
        <FlaskConical className="h-5 w-5 text-brand-yellow" />
        <h2 className="text-lg font-semibold">Fee sample · Admin only</h2>
      </div>
      <p className="text-sm text-night-sub">Simulated details only. No payment, bank verification, withdrawal request or wallet change.</p>
      <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); if (ready) setPreview({ ...values }); }}>
        {([
          ["name", "Sample account name"],
          ["account", "Sample account number"],
          ["ifsc", "Sample IFSC"],
          ["fee", "Sample fee (₹)"],
        ] as const).map(([key, label]) => (
          <label key={key} className="block space-y-1 text-sm">
            <span>{label}</span>
            <input
              className={field}
              value={values[key]}
              inputMode={key === "fee" ? "decimal" : key === "account" ? "numeric" : "text"}
              maxLength={key === "name" ? 60 : key === "account" ? 20 : key === "ifsc" ? 11 : 12}
              autoComplete="off"
              onChange={(event) => {
                const value = key === "ifsc" ? event.target.value.toUpperCase() : event.target.value;
                setValues((previous) => ({ ...previous, [key]: value }));
                setPreview(null);
              }}
            />
          </label>
        ))}
        <fieldset className="space-y-2 text-sm">
          <legend className="text-night-sub">Sample reason · choose one</legend>
          <div className="grid grid-cols-2 gap-2">
            {reasons.map((reason) => (
              <label
                key={reason.id}
                className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-center text-xs font-semibold ${values.reason === reason.id ? "border-brand-teal bg-night-tile text-night-text" : "border-night-line text-night-sub"}`}
              >
                <input
                  type="radio"
                  name="fee-sample-reason"
                  value={reason.id}
                  checked={values.reason === reason.id}
                  className="sr-only"
                  onChange={() => {
                    setValues((previous) => ({ ...previous, reason: reason.id }));
                    setPreview(null);
                  }}
                />
                {reason.label}
              </label>
            ))}
          </div>
        </fieldset>
        {values.reason === "limit" && (
          <label className="block space-y-1 text-sm">
            <span>Sample limit increase</span>
            <select
              className={field}
              value={values.tier}
              onChange={(event) => {
                const tierValue = event.target.value;
                const selected = LIMIT_TIERS.find((entry) => String(entry.limit) === tierValue);
                setValues((previous) => ({ ...previous, tier: tierValue, fee: selected ? String(selected.fee) : previous.fee }));
                setPreview(null);
              }}
            >
              <option value="">Choose a limit</option>
              {LIMIT_TIERS.map((entry) => (
                <option key={entry.limit} value={entry.limit}>
                  {entry.label} · fee {formatINR(entry.fee)}
                </option>
              ))}
            </select>
          </label>
        )}
        {fee === null && <p role="alert" className="text-sm text-brand-yellow">Enter a non-negative amount with up to two decimal places.</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={!ready} className="flex-1 bg-brand-teal text-night-text"><Eye />Preview sample</Button>
          <Button type="button" variant="ghost" size="icon" aria-label="Reset sample" title="Reset sample" className="text-night-sub" onClick={() => { setValues(sample); setPreview(null); }}><RotateCcw /></Button>
        </div>
      </form>
      {preview && (
        <div role="status" aria-label="Sample fee preview" className="space-y-3 border-t border-night-line pt-4">
          <p className="text-sm font-semibold text-brand-yellow">Sample preview · Not submitted</p>
          <dl className="space-y-2 text-sm">
            {[
              ["Name", preview.name],
              ["Account number", preview.account],
              ["IFSC", preview.ifsc],
              ["Sample fee", formatINR(parsePreviewFee(preview.fee) ?? 0)],
              ["Sample reason", reasons.find((reason) => reason.id === preview.reason)?.label ?? ""],
              ...(preview.reason === "limit" && preview.tier
                ? [["Sample limit", LIMIT_TIERS.find((entry) => String(entry.limit) === preview.tier)?.label ?? ""]]
                : []),
            ].map(([label, value]) => (
              <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2"><dt className="text-night-sub">{label}</dt><dd className="break-all text-right">{value}</dd></div>
            ))}
          </dl>
          <p className="text-xs text-night-sub">Sample only — not a bank rejection or a payment request.</p>
        </div>
      )}
    </section>
  );
}