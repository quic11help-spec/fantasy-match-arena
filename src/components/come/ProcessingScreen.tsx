import { useNavigate } from "@tanstack/react-router";
import { Headset, X } from "lucide-react";

/** Full-screen "Processing" result shown after a deposit or withdrawal request. */
export function ProcessingScreen({ text, note, onClose }: { text: string; note?: string; onClose?: () => void }) {
  const navigate = useNavigate();
  const close = () => (onClose ? onClose() : navigate({ to: "/home" }));
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-night-deep px-4 pb-6 font-mont text-night-text">
      <div className="mt-5 flex items-center justify-end gap-6">
        <button onClick={() => navigate({ to: "/support" })} aria-label="Customer support"><Headset className="h-6 w-6 text-night-sub" /></button>
        <button onClick={close} aria-label="Close"><X className="h-6 w-6 text-night-sub" /></button>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center">
        <svg viewBox="0 0 140 110" className="h-[100px] w-[130px]" fill="none" strokeLinecap="round" strokeWidth="5">
          <g className="stroke-night-chip">
            <path d="M28 18 L75 4 Q82 2 84 9 L98 52" />
            <path d="M28 18 Q20 21 22 28 L42 96 L80 84" />
            <path d="M40 30 L70 21 M43 41 L68 33 M46 52 L62 47 M49 62 L56 60" />
            <path d="M2 103 H16 M28 103 H100 M112 103 H138" />
          </g>
          <circle cx="102" cy="78" r="20" className="stroke-night-chip" />
          <path d="M101 66 V80 L108 85" className="stroke-brand-yellow" />
        </svg>
        <p className="mt-6 text-[19px] font-bold text-brand-yellow">Processing</p>
        <p className="mt-3 text-[15px] text-night-sub">{text}</p>
        <p className="mt-4 max-w-[330px] text-center text-[13px] leading-relaxed text-night-dim">{note ?? "Your request is being verified with the bank. This usually takes 15–25 minutes. You will receive a notification once it is completed — please do not submit the same request again."}</p>
      </div>
      <button onClick={() => navigate({ to: "/transactions" })} className="h-12 rounded-[10px] bg-brand-sky text-[17px] font-bold text-night-text text-stroke-dark">View Details</button>
      <button onClick={close} className="mt-4 h-12 rounded-[10px] bg-night-tile text-[16px] text-night-sub">Close</button>
    </div>
  );
}
