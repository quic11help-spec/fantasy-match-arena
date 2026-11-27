import { useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export function SubHeader({ title, sub }: { title: string; sub?: string }) {
  const router = useRouter();
  return (
    <div className="sticky top-[58px] z-30 flex items-center gap-3 bg-night px-3 py-3 font-mont text-night-text">
      <button aria-label="Back" onClick={() => router.history.back()}><ChevronLeft className="h-7 w-7" /></button>
      <div>
        <p className="text-[19px] font-bold">{title}</p>
        {sub && <p className="text-[14px] text-night-sub">{sub}</p>}
      </div>
    </div>
  );
}

export function Accordion({ title, children, open: init = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={init} className="group border-b border-paper-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[17px] text-ink">
        {title}
        <span className="border-x-[6px] border-t-[7px] border-x-transparent border-t-ink transition group-open:rotate-180" />
      </summary>
      <div className="pb-4 text-[15px] leading-relaxed text-ink-body">{children}</div>
    </details>
  );
}
