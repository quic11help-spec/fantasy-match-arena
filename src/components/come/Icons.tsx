import walletArt from "@/assets/topbar-wallet.png.asset.json";

// Shared brand icons; wallet artwork comes directly from the original app.
export function WalletGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <img src={walletArt.url} alt="" aria-hidden="true" className={`${className} object-contain`} />
  );
}

export function SupportGlyph({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <rect x="2.5" y="12" width="4" height="6" rx="2" fill="currentColor" />
      <rect x="17.5" y="12" width="4" height="6" rx="2" fill="currentColor" />
      <rect x="7" y="9" width="10" height="8" rx="4" />
      <circle cx="9.8" cy="13" r=".6" fill="currentColor" />
      <circle cx="12" cy="13" r=".6" fill="currentColor" />
      <circle cx="14.2" cy="13" r=".6" fill="currentColor" />
      <path d="M17 18c-1 2-3 2.5-5 2.5" />
    </svg>
  );
}

export function HistoryGlyph({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect x="3" y="2.5" width="13" height="18" rx="2.5" fill="currentColor" />
      <rect x="6" y="6.5" width="7" height="1.8" rx=".9" className="fill-night" />
      <rect x="6" y="10.5" width="5" height="1.8" rx=".9" className="fill-night" />
      <circle cx="17" cy="17" r="5" className="fill-night" />
      <circle cx="17" cy="17" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M17 15v2.2l1.4 1" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function PaytmIcon() {
  return (
    <svg viewBox="0 0 24 18" className="h-[18px] w-6" aria-hidden>
      <rect width="24" height="18" rx="2" className="fill-brand-teal" />
      <rect x="13" y="6" width="7" height="6" rx="1.5" className="fill-night" />
      <circle cx="16" cy="9" r="1" className="fill-night-text" />
    </svg>
  );
}
export function QrIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-brand-teal" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path d="M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4M3 12h18" />
    </svg>
  );
}
export function GpayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      <rect x="2" y="7" width="9" height="13" rx="4.5" transform="rotate(-35 6 13)" fill="#4285F4" />
      <rect x="7" y="5" width="9" height="13" rx="4.5" transform="rotate(-35 11 11)" fill="#34A853" />
      <rect x="11" y="3" width="9" height="13" rx="4.5" transform="rotate(-35 15 9)" fill="#FBBC04" />
      <rect x="9" y="8" width="9" height="13" rx="4.5" transform="rotate(-35 13 14)" fill="#EA4335" opacity=".9" />
    </svg>
  );
}
export function UpiIcon() {
  return (
    <svg viewBox="0 0 24 18" className="h-[18px] w-6" aria-hidden>
      <rect width="24" height="18" rx="2" className="fill-brand-teal" />
      <rect x="0" y="5" width="24" height="2.4" className="fill-night-text" />
      <rect x="3" y="11" width="9" height="2" rx="1" className="fill-night-text" />
    </svg>
  );
}
export function PhonepeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      <circle cx="12" cy="12" r="11" fill="#5F259F" />
      <text x="12" y="17" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">पे</text>
    </svg>
  );
}
export function UsdtIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
      <circle cx="12" cy="12" r="11" fill="#26A17B" />
      <path d="M6.5 7h11v2.5h-4.2v8.5h-2.6V9.5H6.5z" fill="#fff" />
      <ellipse cx="12" cy="11.3" rx="5" ry="1.4" fill="none" stroke="#fff" strokeWidth="1.2" />
    </svg>
  );
}
export function BoltBadge() {
  return (
    <span className="absolute -left-0.5 -top-2 flex h-6 w-7 items-center justify-center rounded-md bg-brand-yellow text-night text-xs font-bold">
      ⚡
    </span>
  );
}
