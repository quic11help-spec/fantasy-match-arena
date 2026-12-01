import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { soundEnabled, setSoundEnabled } from '@/lib/game-sound';
import './game-auto.css';
/** Only connected controls are shown; no invented live-player counts or fairness certification. */
export function GameControlBar() {
  const [sound, setSound] = useState(false);
  useEffect(() => setSound(soundEnabled()), []);
  return <div className="om-controls" role="toolbar" aria-label="Game controls">
    <span className="om-mode">Real</span>
    <Button variant="ghost" size="icon" aria-label={sound ? 'Mute sound' : 'Enable sound'} title={sound ? 'Mute sound' : 'Enable sound'} onClick={() => { const next = !soundEnabled(); setSoundEnabled(next); setSound(next); }}>
      {sound ? <Volume2 /> : <VolumeX />}
    </Button>
  </div>;
}
