import { useState } from "react";
import { Download, X } from "lucide-react";
import { toast } from "sonner";
import { useInstallApp } from "@/lib/use-install-app";


function stepsFor(platform: "ios" | "android" | "desktop") {
  if (platform === "ios")
    return [
      "Safari ke neeche Share button dabao (box + arrow).",
      "“Add to Home Screen” select karo.",
      "“Add” dabao — app home screen par aa jayega.",
    ];
  if (platform === "android")
    return [
      "Chrome ke upar-right ⋮ menu mein jao.",
      "“Install app” ya “Add to Home screen” dabao.",
      "“Install” confirm karo — app full screen khulega.",
    ];
  return [
    "Address bar ke right side wala install icon dabao.",
    "Ya ⋮ menu → Save and share → Install page as app.",
    "App alag window mein full screen khulega.",
  ];
}

/** Bottom-sheet instructions for when Chrome doesn't offer the dialog itself. */
function InstallSheet({ onClose, platform }: { onClose: () => void; platform: "ios" | "android" | "desktop" }) {
  return (
    <div className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col font-mont">
      <button aria-label="Close" onClick={onClose} className="flex-1 bg-night/70" />
      <div className="rounded-t-2xl bg-sheet px-4 pb-7 pt-5 text-night-text">
        <div className="relative text-center text-[19px] font-semibold">
          Install Come Sports
          <button onClick={onClose} aria-label="Close" className="absolute right-1 top-0 text-night-sub">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-2 text-center text-[13px] text-night-sub">
          Browser bars hat jayengi — app bilkul APK jaisa full screen chalega.
        </p>
        <ol className="mt-4 space-y-3">
          {stepsFor(platform).map((s, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl bg-night-tile px-3 py-3 text-[15px] leading-snug">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-yellow text-[13px] font-bold text-night-text">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <button onClick={onClose} className="btn-yellow mt-5 h-12 w-full rounded-xl text-[16px] font-bold text-night-text">
          Samajh gaya
        </button>
      </div>
    </div>
  );
}

/** Menu row for the profile drawer. */
export function InstallRow() {
  const { standalone, canInstall, platform, install } = useInstallApp();
  const [help, setHelp] = useState(false);
  if (standalone) return null;
  const onTap = async () => {
    const result = await install();
    if (result === "unavailable") setHelp(true);
    else if (result === "accepted") toast.success("App install ho rahi hai");
  };
  return (
    <>
      <button onClick={onTap} className="flex h-12 w-full items-center gap-4 text-[16px]">
        <Download className="h-6 w-6 text-brand-yellow" /> Install App
        <span className="ml-auto text-[13px] text-night-sub">{canInstall ? "Tap to install" : "Steps"}</span>
      </button>
      {help && <InstallSheet onClose={() => setHelp(false)} platform={platform} />}
    </>
  );
}
