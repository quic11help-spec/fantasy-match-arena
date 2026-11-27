import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import telegram from "@/assets/footer/telegram.png.asset.json";
import discord from "@/assets/footer/discord.png.asset.json";
import x from "@/assets/footer/tuite.png.asset.json";
import whatsapp from "@/assets/footer/whatsapp.png.asset.json";
import facebook from "@/assets/footer/facebook.png.asset.json";
import instagram from "@/assets/footer/instagram.png.asset.json";

/** Support inbox shown in Contact Us (placeholder until the owner supplies the real one). */
const SUPPORT_EMAIL = "comesports.help@gmail.com";

const sections: { t: string; body: React.ReactNode }[] = [
  {
    t: "Features",
    body: (
      <ul className="list-disc space-y-1.5 pl-4">
        <li>Fantasy cricket with live points, every ball</li>
        <li>Mega contests with big prize pools and fast results</li>
        <li>Instant UPI deposits and quick withdrawals to your bank</li>
        <li>Casino, Games and Sports in one app</li>
        <li>Safe account login with mobile OTP</li>
      </ul>
    ),
  },
  {
    t: "Contact Us",
    body: (
      <div className="space-y-1.5">
        <p>Email: <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-brand-yellow">{SUPPORT_EMAIL}</a></p>
        <p>Support hours: 24 × 7, all days</p>
        <p>We reply within 24 hours.</p>
      </div>
    ),
  },
  {
    t: "Help",
    body: (
      <ul className="list-disc space-y-1.5 pl-4">
        <li><b>Deposit:</b> Wallet → Add Cash → choose amount → pay with any UPI app</li>
        <li><b>Withdraw:</b> Wallet → Withdraw → add bank details → enter amount</li>
        <li><b>Join a contest:</b> pick a match → create team of 11 → choose C & VC → Join</li>
        <li>Still stuck? Mail us at {SUPPORT_EMAIL}</li>
      </ul>
    ),
  },
  {
    t: "FAQ",
    body: (
      <div className="space-y-3">
        {[
          ["How long does a withdrawal take?", "Usually within a few minutes, at most 24 hours."],
          ["When are winnings credited?", "Automatically to your wallet once the match is completed."],
          ["Can I edit my team?", "Yes, any time before the match starts."],
          ["My deposit is not showing?", "It is added after verification. If it takes long, contact support with your UTR number."],
          ["Is my account safe?", "Yes. Login works only with an OTP sent to your own mobile number."],
        ].map(([q, a]) => (
          <div key={q}><p className="font-semibold text-night-text">{q}</p><p>{a}</p></div>
        ))}
      </div>
    ),
  },
];

// Original footer icons (40x40 artwork shown at 20px on 32px tiles).
const social = [
  { n: "Telegram", src: telegram.url }, { n: "Discord", src: discord.url }, { n: "X", src: x.url },
  { n: "WhatsApp", src: whatsapp.url }, { n: "Facebook", src: facebook.url }, { n: "Instagram", src: instagram.url },
];

/** Original 384px footer measurements divided by the 0.88 frame zoom. */
export function SiteFooter() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <footer className="mt-[22.7px] rounded-t-[11.4px] bg-night-surface pb-[27.3px] font-mont">
      {sections.map((s) => (
        <div key={s.t} className="border-b border-night-line/60 px-[13.6px]">
          <button type="button" onClick={() => setOpen(open === s.t ? null : s.t)} aria-expanded={open === s.t} className="flex h-[51.1px] w-full items-center justify-between pt-[4px] text-left text-[14.77px] font-medium text-night-secondary">
            {s.t}
            <ChevronDown className={`h-[18.2px] w-[18.2px] text-night-secondary transition-transform ${open === s.t ? "rotate-180" : ""}`} />
          </button>
          {open === s.t && <div className="pb-4 text-[13.64px] leading-relaxed text-night-tertiary">{s.body}</div>}
        </div>
      ))}
      <div className="mt-[27.3px] flex justify-center gap-[18.2px]">
        {social.map((s) => (
          <button key={s.n} type="button" aria-label={s.n} onClick={() => toast("Coming soon")} className="grid h-[36.4px] w-[36.4px] place-items-center rounded-[9.1px] bg-night-deep">
            <img src={s.src} alt="" width={40} height={40} className="h-[22.7px] w-[22.7px]" />
          </button>
        ))}
      </div>
    </footer>
  );
}
