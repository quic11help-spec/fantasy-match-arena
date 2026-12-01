import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
export function GameIntro({ game, title }: { game: string; title: string }) {
  const key = `come-intro-${game}`;
  const [open, setOpen] = useState(false), [dontShow, setDontShow] = useState(false);
  useEffect(() => { try { setOpen(localStorage.getItem(key) !== '1'); } catch { setOpen(true); } }, [key]);
  const dismiss = () => { if (dontShow) { try { localStorage.setItem(key, '1'); } catch { /* restricted storage */ } } setOpen(false); };
  return <Dialog open={open} onOpenChange={next => { if (!next) dismiss(); }}><DialogContent className="native-game-dialog gi-card">
    <DialogTitle>WELCOME</DialogTitle><DialogDescription>{title}</DialogDescription>
    <Button className="gi-continue" onClick={dismiss}>Continue</Button>
    <label className="gi-dontshow"><input type="checkbox" checked={dontShow} onChange={e => setDontShow(e.target.checked)} />Don't show next time</label>
  </DialogContent></Dialog>;
}
