import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { clampRounds, nextStake, runAutoSequence, type AutoMode, type AutoRound, type AutoSettings } from '@/lib/game-auto';
import './game-auto.css';
export type { AutoRound, AutoSettings } from '@/lib/game-auto';
export function AutoRunner({ baseStake, available, runRound, disabled = false, onRunningChange }: {
  baseStake: number; available: number; disabled?: boolean;
  runRound: (stake: number, signal: AbortSignal) => Promise<AutoRound | null>;
  onRunningChange?: (running: boolean) => void;
}) {
  const id = useId();
  const [mode, setMode] = useState<AutoMode>('auto');
  const [settings, setSettings] = useState<AutoSettings>({ rounds: 10, stopOnWin: false, stopOnLoss: true });
  const [running, setRunning] = useState(false), [done, setDone] = useState(0), [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; controller.current?.abort(); }; }, []);
  const start = async () => {
    if (controller.current) { controller.current.abort(); return; }
    if (disabled || nextStake(mode, baseStake, 0, available) === null) return;
    const c = new AbortController(); controller.current = c;
    setRunning(true); setDone(0); setError(''); onRunningChange?.(true);
    try {
      await runAutoSequence({ mode, baseStake, available, settings, signal: c.signal, runRound,
        onRound: count => { if (mounted.current) setDone(count); } });
    } catch (e) { if (mounted.current) setError(e instanceof Error ? e.message : 'Round could not finish'); }
    finally { controller.current = null; if (mounted.current) { setRunning(false); onRunningChange?.(false); } }
  };
  return <section className="om-auto" aria-label="Auto and strategy betting">
    <div className="om-tabs">
      <Button variant="ghost" aria-pressed={mode === 'auto'} className={mode === 'auto' ? 'on' : ''} disabled={running} onClick={() => setMode('auto')}>Auto</Button>
      <Button variant="ghost" aria-pressed={mode === 'strategy'} className={mode === 'strategy' ? 'on' : ''} disabled={running} onClick={() => setMode('strategy')}>Strategy</Button>
    </div>
    <div className="om-auto-row">
      <label htmlFor={`${id}-rounds`}>Rounds</label>
      <input id={`${id}-rounds`} aria-label="Auto rounds" type="number" min={1} max={100} className="om-auto-input" disabled={running} value={settings.rounds} onChange={e => setSettings(s => ({ ...s, rounds: clampRounds(Number(e.target.value)) }))} />
      <label className="om-auto-choice"><input type="checkbox" aria-label="Stop on win" disabled={running} checked={settings.stopOnWin} onChange={e => setSettings(s => ({ ...s, stopOnWin: e.target.checked }))} />Win</label>
      <label className="om-auto-choice"><input type="checkbox" aria-label="Stop on loss" disabled={running} checked={settings.stopOnLoss} onChange={e => setSettings(s => ({ ...s, stopOnLoss: e.target.checked }))} />Loss</label>
    </div>
    <Button className="om-bet om-auto-run" onClick={() => void start()} disabled={!running && (disabled || nextStake(mode, baseStake, 0, available) === null)}>{running ? `Stop (${done}/${settings.rounds})` : `Start ${mode} · ${settings.rounds} rounds`}</Button>
    <p className="om-auto-status" role="status">{error || (running ? `Round ${done} / ${settings.rounds}` : done ? `${done} rounds completed` : '')}</p>
  </section>;
}
