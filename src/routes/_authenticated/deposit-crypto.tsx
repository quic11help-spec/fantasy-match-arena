import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import QRCode from "qrcode";
import { ChevronDown, Info, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MoneyHeader } from "@/components/come/MoneyHeader";
import { UsdtIcon } from "@/components/come/Icons";

export const Route = createFileRoute("/_authenticated/deposit-crypto")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Deposit Crypto – Come Sports" },
      { name: "description", content: "Deposit USDT to your Come Sports wallet via ERC20, BEP20 or TRC20." },
      { property: "og:title", content: "Deposit Crypto – Come Sports" },
      { property: "og:description", content: "Deposit USDT via ERC20, BEP20 or TRC20." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DepositCrypto,
});

const NETWORKS = [
  { id: "ERC20", label: "Ethereum(ERC20)", eta: "2 minutes", dot: "bg-night-text", sym: "Ξ" },
  { id: "BEP20", label: "BSC(BEP20)", eta: "1 minute", dot: "bg-brand-gold", sym: "◆" },
  { id: "TRC20", label: "TRON(TRC20)", eta: "1 minute", dot: "bg-brand-red", sym: "▼" },
] as const;

const FAQ = [
  ["What is USDT?", "USDT (Tether) is a stablecoin pegged 1:1 to the US dollar."],
  ["Why use USDT?", "Fast, low-fee deposits that arrive in minutes, 24/7."],
  ["How to deposit USDT?", "Choose a network, copy the address or scan the QR code, and send USDT from your wallet or exchange."],
  ["Why must I select a network?", "USDT exists on several blockchains. Sending on the wrong network can lose your funds."],
  ["When will my deposit arrive?", "Usually within 1–2 minutes after network confirmation."],
];

function DepositCrypto() {
  const [net, setNet] = useState<(typeof NETWORKS)[number]["id"]>("BEP20");
  const [picker, setPicker] = useState(false);
  const [faq, setFaq] = useState<number | null>(null);
  const [qr, setQr] = useState("");
  const { data: addrs = {} } = useQuery({
    queryKey: ["usdt-addresses"],
    queryFn: async () =>
      ((await supabase.from("app_settings").select("usdt_addresses").eq("id", 1).single()).data?.usdt_addresses ?? {}) as Record<string, string>,
    staleTime: 60_000,
  });
  const n = NETWORKS.find((x) => x.id === net)!;
  const addr = addrs[net] ?? "";
  useEffect(() => {
    if (!addr) return setQr("");
    QRCode.toDataURL(addr, { margin: 1, width: 220 }).then(setQr).catch(() => setQr(""));
  }, [addr]);

  return (
    <div className="min-h-screen bg-night pb-10 font-mont">
      <MoneyHeader title="Deposit Crypto" />
      <div className="px-[14px]">
        <div className="mt-2 rounded-xl border border-brand-green/35 bg-grad-currency px-4 py-4">
          <p className="text-[14px] text-night-sub">You Send</p>
          <div className="mt-2 flex items-center gap-3">
            <UsdtIcon />
            <span className="text-[20px] font-semibold text-night-text">USDT</span>
            <span className="ml-auto text-[12px] text-night-sub">Balance: 0</span>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-night-tile p-4">
          <button onClick={() => setPicker(true)} className="flex w-full items-center justify-between text-[14px]">
            <span className="text-night-sub">Deposit Address</span>
            <span className="flex items-center gap-1 text-night-text">{n.label}<ChevronDown className="h-4 w-4" /></span>
          </button>
          <div className="mt-3 flex gap-3">
            <div className="flex h-[96px] w-[96px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-night-text">
              {qr ? <img src={qr} alt="Deposit address QR code" className="h-full w-full" /> : <span className="px-2 text-center text-[11px] text-night">Not set</span>}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="break-all rounded-lg bg-night-deep px-3 py-2 text-[13px] text-night-text">
                {addr || "Address not available yet. Contact support."}
              </p>
              <button
                disabled={!addr}
                onClick={() => navigator.clipboard.writeText(addr).then(() => toast.success("Address copied"))}
                className="h-10 rounded-lg bg-brand-sky text-[15px] font-bold text-night-text disabled:opacity-40"
              >
                Copy
              </button>
            </div>
          </div>
          <p className="mt-3 flex gap-1.5 text-[12px] leading-5 text-night-sub">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>Only <b className="text-night-text">USDT</b> sent via the <b className="text-night-text">{n.label}</b> network is supported. Minimum Deposit: <b className="text-night-text">2 USDT</b></span>
          </p>
        </div>

        <h2 className="mt-7 text-[18px] font-semibold text-night-text">FAQ</h2>
        <div className="mt-2 divide-y divide-night-line">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="py-3">
              <button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between text-left text-[14px] text-night-sub">
                {q}<ChevronDown className={`h-4 w-4 transition-transform ${faq === i ? "rotate-180" : ""}`} />
              </button>
              {faq === i && <p className="mt-2 text-[13px] leading-5 text-night-sub">{a}</p>}
            </div>
          ))}
        </div>
      </div>

      {picker && (
        <div className="fixed inset-0 z-50">
          <button aria-label="Close" onClick={() => setPicker(false)} className="absolute inset-0 bg-night-deep/70" />
          <div className="absolute bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 rounded-t-[14px] bg-sheet px-[14px] pb-8 pt-6">
            <div className="relative text-center">
              <h3 className="text-[18px] font-semibold text-night-text">Select Network</h3>
              <p className="mt-1 text-[12px] text-night-sub">Deposit Currency: USDT</p>
              <button onClick={() => setPicker(false)} aria-label="Close" className="absolute right-1 top-0 text-night-text"><X className="h-6 w-6" /></button>
            </div>
            <div className="mt-5 space-y-3">
              {NETWORKS.map((x) => (
                <button key={x.id} onClick={() => { setNet(x.id); setPicker(false); }}
                  className={`flex w-full items-center gap-4 rounded-xl border border-night-line px-4 py-3 text-left ${net === x.id ? "bg-night-tile" : ""}`}>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full text-[16px] font-bold text-night ${x.dot}`}>{x.sym}</span>
                  <span>
                    <span className="block text-[15px] font-semibold text-night-text">{x.label}</span>
                    <span className="block text-[12px] text-night-sub">Minimum Deposit: 2 USDT</span>
                    <span className="block text-[12px] text-night-sub">Estimated Arrival Time: {x.eta}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
