import { useEffect, useRef, useState } from 'react';
import { Infinity as InfinityIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DEFAULT_AUTO, MARTINGALE, clampBets, nextAutoStake, runAutoSequence, type AutoMode, type AutoRound, type AutoSettings } from '@/lib/game-auto';
import { focusBoxInput } from './focus-box-input';
import './game-auto.css';
export type { AutoRound, AutoSettings } from '@/lib/game-auto';

const num = (v: string) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };

function MoneyField({ label, value, onChange, disabled }: { label: string; value: number; onChange: (n: number) => void; disabled: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  return <>
    <p className="oa-label">{label}</p>
    <div className="oa-box" onClick={focusBoxInput}>
      <input aria-label={label} inputMode="decimal" disabled={disabled} value={draft ?? value.toFixed(2)}
        onFocus={() => setDraft(value ? String(value) : '')} onBlur={() => setDraft(null)}
        onChange={e => { setDraft(e.target.value); onChange(num(e.target.value)); }} />
      <span className="oa-coin">₹</span>
    </div>
  </>;
}

function OnResult({ label, pct, onChange, disabled }: { label: string; pct: number | null; onChange: (p: number | null) => void; disabled: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  return <>
    <p className="oa-label">{label}</p>
    <div className="oa-split">
      <Button variant="ghost" className={`oa-reset${pct === null ? ' on' : ''}`} disabled={disabled} aria-pressed={pct === null} onClick={() => onChange(null)}>Reset</Button>
      <div className={`oa-box${pct !== null ? ' on' : ''}`} onClick={focusBoxInput}>
        <span className="oa-muted">Increase by:</span>
        <input aria-label={`${label} increase by`} inputMode="decimal" disabled={disabled} value={draft ?? (pct ?? 0).toFixed(1)}
          onFocus={() => setDraft(pct ? String(pct) : '')} onBlur={() => setDraft(null)}
          onChange={e => { setDraft(e.target.value); const n = num(e.target.value); onChange(n > 0 ? n : null); }} />
        <span className="oa-muted">%</span>
      </div>
    </div>
  </>;
}

export function AutoRunner({ baseStake, available, runRound, disabled = false, onRunningChange, mode: controlledMode }: {
  baseStake: number; available: number; disabled?: boolean;
  runRound: (stake: number, signal: AbortSignal) => Promise<AutoRound | null>;
  onRunningChange?: (running: boolean) => void;
  /** When the game panel owns the Manual/Auto/Strategy tabs, it passes the mode and the inner tabs hide. */
  mode?: AutoMode;
}) {
  const [ownMode, setMode] = useState<AutoMode>('auto');
  const mode = controlledMode ?? ownMode;
  const [auto, setAuto] = useState<AutoSettings>(DEFAULT_AUTO);
  const [bets, setBets] = useState(0);
  const [running, setRunning] = useState(false), [done, setDone] = useState(0), [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; controller.current?.abort(); }; }, []);
  const settings: AutoSettings = mode === 'strategy' ? { ...MARTINGALE, bets } : { ...auto, bets };
  const canStart = !disabled && nextAutoStake({ base: baseStake, prev: null, won: null, settings, available }) !== null;
  const start = async () => {
    if (controller.current) { controller.current.abort(); return; }
    if (!canStart) return;
    const c = new AbortController(); controller.current = c;
    setRunning(true); setDone(0); setError(''); onRunningChange?.(true);
    try {
      await runAutoSequence({ baseStake, available, settings, signal: c.signal, runRound,
        onRound: count => { if (mounted.current) setDone(count); } });
    } catch (e) { if (mounted.current) setError(e instanceof Error ? e.message : 'Round could not finish'); }
    finally { controller.current = null; if (mounted.current) { setRunning(false); onRunningChange?.(false); } }
  };
  const set = (p: Partial<AutoSettings>) => setAuto(s => ({ ...s, ...p }));
  return <section className="om-auto" aria-label="Auto and strategy betting">
    <Button className="oa-start" onClick={() => void start()} disabled={!running && !canStart}>{running ? 'Stop Autobet' : 'Start Autobet'}</Button>
    <p className="oa-label">Number of Bets</p>
    <div className="oa-box" onClick={focusBoxInput}>
      <input aria-label="Number of Bets" inputMode="numeric" disabled={running} value={bets} onChange={e => setBets(clampBets(Number(e.target.value)))} />
      <Button variant="ghost" className="oa-inf" aria-label="Infinite bets" disabled={running} onClick={() => setBets(0)}><InfinityIcon /></Button>
    </div>
    {mode === 'auto' ? <>
      <OnResult label="On Win" pct={auto.onWinPct} disabled={running} onChange={p => set({ onWinPct: p })} />
      <OnResult label="On Loss" pct={auto.onLossPct} disabled={running} onChange={p => set({ onLossPct: p })} />
      <MoneyField label="Stop on Profit" value={auto.stopProfit} disabled={running} onChange={n => set({ stopProfit: n })} />
      <MoneyField label="Stop on Loss" value={auto.stopLoss} disabled={running} onChange={n => set({ stopLoss: n })} />
      <MoneyField label="Max Bet" value={auto.maxBet} disabled={running} onChange={n => set({ maxBet: n })} />
    </> : <>
      <p className="oa-label">Select Strategy</p>
      <div className="oa-box"><select aria-label="Select Strategy" disabled={running} value="martingale"><option value="martingale">Martingale</option></select></div>
    </>}
    {(running || done > 0 || error) && <p className="om-auto-status" role="status">{error || (running ? `Bets placed: ${done}` : `${done} bets completed`)}</p>}
    {!controlledMode && <div className="oa-tabs">
      <Button variant="ghost" aria-pressed={mode === 'auto'} className={mode === 'auto' ? 'on' : ''} disabled={running} onClick={() => setMode('auto')}>Auto</Button>
      <Button variant="ghost" aria-pressed={mode === 'strategy'} className={mode === 'strategy' ? 'on' : ''} disabled={running} onClick={() => setMode('strategy')}>Strategy</Button>
    </div>}
  </section>;
}
