import { Button } from "@/components/ui/button";

export type PlayMode = "manual" | "auto" | "strategy";

const MODES: { id: PlayMode; label: string }[] = [
  { id: "manual", label: "Manual" },
  { id: "auto", label: "Auto" },
  { id: "strategy", label: "Strategy" },
];

/** Manual / Auto / Strategy switch inside the game panel, as in the original games. */
export function PlayModeTabs({ mode, onChange, locked = false, modes = ["manual", "auto", "strategy"], className = "" }: { mode: PlayMode; onChange: (m: PlayMode) => void; locked?: boolean; modes?: PlayMode[]; className?: string }) {
  return (
    <div className={`om-tabs ${className}`} role="tablist" aria-label="Bet mode">
      {MODES.filter((m) => modes.includes(m.id)).map((m) => (
        <Button key={m.id} type="button" variant="ghost" role="tab" aria-selected={mode === m.id}
          className={mode === m.id ? "on" : ""} disabled={locked && mode !== m.id} onClick={() => onChange(m.id)}>
          {m.label}
        </Button>
      ))}
    </div>
  );
}
