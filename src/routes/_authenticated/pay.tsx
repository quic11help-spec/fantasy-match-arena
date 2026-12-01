import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import QRCode from "qrcode";
import { requestDeposit } from "@/lib/come.functions";
import { ProcessingScreen } from "@/components/come/ProcessingScreen";
import { PAY_WINDOW_SEC } from "@/lib/come-data";
import { currentPaymentUpis } from "@/lib/payment-upi";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/pay")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { amount: number; method: string; ref?: string | undefined; verify?: boolean | undefined } => {
    const ref = s["ref"] ? String(s["ref"]).slice(0, 40) : undefined;
    return {
      amount: Math.max(ref || s["verify"] ? 1 : 100, Number(s["amount"]) || 100),
      verify: s["verify"] ? true : undefined,
      method: String(s["method"] ?? "upi").slice(0, 20),
      ref,
    };
  },
  head: () => ({
    meta: [
      { title: "Amount Payable – Come Sports" },
      {
        name: "description",
        content: "Complete your Come Sports deposit by UPI and submit the UTR reference number.",
      },
      { property: "og:title", content: "Amount Payable – Come Sports" },
      { property: "og:description", content: "Pay by UPI and submit your 12-digit UTR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pay,
});

function Pay() {
  const { amount, method, ref, verify } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const send = useServerFn(requestDeposit);
  const [selectedUpi, setUpi] = useState("");
  const [qr, setQr] = useState<{ link: string; image: string } | null>(null);
  const [left, setLeft] = useState(PAY_WINDOW_SEC);
  const [utr, setUtr] = useState("");
  const [busy, setBusy] = useState(false);
  const [aadhaar, setAadhaar] = useState<File | null>(null);
  const [done, setDone] = useState(false);
  const refTx = useQuery({
    queryKey: ["pay-ref", ref],
    enabled: !!ref,
    queryFn: async () => (await supabase.from("transactions").select("details").eq("id", ref!).maybeSingle()).data,
  });
  const isLimit = (refTx.data?.details as { reason?: string } | null)?.reason === "limit";
  const docName = isLimit ? "payment screenshot" : "Aadhaar card photo";

  const settings = useQuery({
    queryKey: ["upi-ids"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_settings")
        .select("upi_ids, pay_phone")
        .eq("id", 1)
        .single();
      if (error) throw error;
      return data;
    },
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchInterval: 10_000,
  });
  const ids = currentPaymentUpis(settings.isError ? undefined : settings.data?.upi_ids);
  const upi = ids.includes(selectedUpi) ? selectedUpi : (ids[0] ?? "");
  const phone = settings.isError ? null : (settings.data?.pay_phone || null);
  const link = (scheme: string) =>
    `${scheme}?pa=${encodeURIComponent(upi)}&pn=Come&am=${amount}&cu=INR`;
  const qrLink = upi ? link("upi://pay") : "";
  useEffect(() => {
    if (!qrLink) return;
    let alive = true;
    QRCode.toDataURL(qrLink, { margin: 1, width: 400 })
      .then((image) => { if (alive) setQr({ link: qrLink, image }); })
      .catch(() => { if (alive) setQr(null); });
    return () => { alive = false; };
  }, [qrLink]);
  useEffect(() => {
    const t = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  if (done)
    return (
      <ProcessingScreen
        text={
          ref
            ? `Bank verification fee ₹${amount} — payment in progress...`
            : `₹${amount} deposit in progress...`
        }
        note="Your payment has been received and the UTR number is being matched with the bank. Please wait 10–15 minutes — the amount will be credited automatically once verified. If the UTR does not match the bank record, the payment will not be credited. Please do not pay again for the same request."
      />
    );
  const expired = left === 0;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  const submit = async () => {
    if (!upi) {
      toast.error("Payment UPI is unavailable. Please try again later.");
      return;
    }
    if (!/^\d{12}$/.test(utr)) {
      toast.error("Please enter the 12-digit UTR number");
      return;
    }
    if (ref && !aadhaar) {
      toast.error(`Please upload your ${docName}`);
      return;
    }
    setBusy(true);
    try {
      let path: string | undefined;
      if (ref && aadhaar) {
        const { data: u } = await supabase.auth.getUser();
        const ext = (aadhaar.name.split(".").pop() || "jpg")
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        path = `${u.user?.id}/${ref}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("kyc")
          .upload(path, aadhaar, { contentType: aadhaar.type || "image/jpeg" });
        if (upErr) throw new Error("Upload failed. Please try again.");
      }
      await send({ data: verify ? { amount, method, utr, upi, verify: true } : { amount, method, utr, upi, ref, aadhaar: path } });
      qc.invalidateQueries({ queryKey: ["my-tx"] });
      setDone(true);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper px-3 pb-8 font-serif text-ink">
      <p className="pt-3 text-center text-[17px] text-ink-body">Amount Payable</p>
      <p className="text-center text-[26px] font-bold text-pay">₹{amount}</p>
      <p className="text-center text-[20px] font-bold text-pay-red">
        {expired ? "00:00" : `${mm}:${ss}`}
      </p>
      <p className="text-center text-[16px] text-ink-body">
        Scan this code from another phone, or pay manually below
      </p>
      <div className="mx-auto mt-2 h-[200px] w-[200px]">
        {qr && qr.link === qrLink && (
          <img
            src={qr.image}
            alt="UPI QR code"
            className={`h-full w-full ${expired ? "opacity-20" : ""}`}
          />
        )}
      </div>
      {!upi && (
        <p role="status" className="mt-2 text-center text-[14px] text-pay-red">
          {settings.isPending ? "Loading payment details…" : "Payment UPI is unavailable. Please try again later."}
        </p>
      )}
      <p className="mt-3 text-[15px] text-pay-red">
        pay on time. Late payments may not be credited
      </p>

      <p className="mt-4 text-[17px]">Manual transfer</p>
      <div className="mt-2 rounded-lg border border-paper-line p-3 text-[15px]">
        <p>1. Copy any one of the UPI IDs below.</p>
        {ids.map((id) => (
          <div
            key={id}
            onClick={() => setUpi(id)}
            className={`mt-2 flex items-center rounded bg-paper-box pl-3 ${id === upi ? "ring-1 ring-pay" : ""}`}
          >
            <span className="flex-1 break-all text-pay">{id}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setUpi(id);
                navigator.clipboard?.writeText(id);
                toast.success("UPI ID copied");
              }}
              className="h-9 rounded-md bg-pay px-5 font-sans font-semibold text-paper"
            >
              Copy
            </button>
          </div>
        ))}
        <p className="mt-3">
          2. Open any UPI app (PayTm, PhonePe, Google Pay), paste the UPI ID and pay exactly ₹
          {amount}.
        </p>
        {phone && (
          <div className="mt-3 rounded-md border border-dashed border-paper-line p-2.5">
            <p className="text-[14px]">
              Or pay to this mobile number on Google Pay, PhonePe or Paytm:
            </p>
            <div className="mt-2 flex items-center rounded bg-paper-box pl-3">
              <span className="flex-1 break-all text-pay">{phone}</span>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(phone);
                  toast.success("Number copied");
                }}
                className="h-9 rounded-md bg-pay px-5 font-sans font-semibold text-paper"
              >
                Copy
              </button>
            </div>
          </div>
        )}
        <p className="mt-3">3. Enter your 12-digit Ref No (UTR).</p>
        <input
          inputMode="numeric"
          value={utr}
          onChange={(e) => setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))}
          placeholder="Please input 12-digit UTR."
          className="mt-2 h-11 w-full rounded-md border border-pay/60 px-3 font-sans text-[16px] outline-none focus:border-pay"
        />
        <p className="mt-1.5 text-[13px] leading-snug">
          Tip: Open your UPI wallet and complete the transfer. Record your reference No.(Ref No.)
          after payment.
        </p>
        <p className="mt-1.5 text-[13px] font-semibold leading-snug text-destructive">
          Important: Your payment will be credited only after the UTR number matches the bank
          record. If the UTR does not match, the amount will not be credited to your balance and no
          withdrawal or winning amount will be released to your bank account.
        </p>
        {ref && (
          <div className="mt-3 rounded-md border border-pay/60 p-3">
            <p className="text-[15px] font-bold">{isLimit ? "Limit increase fee" : "Bank verification fee"}: ₹{amount}</p>
            <p className="mt-1 text-[13px] leading-snug">
              {isLimit
                ? "After paying, please upload a clear screenshot of your payment showing the amount and UTR number."
                : "For bank KYC re-verification, please upload a clear photo of your Aadhaar card (front side). The name must match your bank account holder name."}
            </p>
            <label className="mt-2 flex h-11 cursor-pointer items-center justify-center rounded-md border border-dashed border-pay font-sans text-[14px] font-semibold text-pay">
              {aadhaar ? `✓ ${aadhaar.name.slice(0, 28)}` : isLimit ? "Upload payment screenshot" : "Upload Aadhaar card photo"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f && f.size > 8 * 1024 * 1024) {
                    toast.error("Photo must be under 8 MB");
                    return;
                  }
                  setAadhaar(f ?? null);
                }}
              />
            </label>
          </div>
        )}
        <button
          disabled={busy || expired || !upi}
          onClick={submit}
          className="mt-3 h-11 w-full rounded-md bg-pay font-sans text-[15px] font-bold text-paper disabled:opacity-50"
        >
          {expired ? "Time expired" : busy ? "Submitting…" : "Submit UTR / Ref No"}
        </button>
      </div>

      <p className="mt-3 rounded-lg bg-pay-warn-bg py-3 text-center text-[15px] font-semibold text-pay-warn">
        Please pay before the countdown ends.
      </p>
      <div className="mt-3 rounded-lg border border-paper-line py-3 text-center">
        <p className="text-[16px] font-bold">Don't worry. Your money is safe!</p>
        <p className="mt-1 text-[14px]">100% secured payments</p>
      </div>
      {expired && (
        <button
          onClick={() => navigate({ to: "/deposit" })}
          className="mt-3 h-11 w-full rounded-md border border-pay font-sans text-[15px] font-semibold text-pay"
        >
          Start a new deposit
        </button>
      )}
    </div>
  );
}
