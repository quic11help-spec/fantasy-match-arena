/** Source "bet result scroller": last five results, newest on the right, green when the round won. */
export type RecentResult = { id: number; label: string; win: boolean };
export const pushRecent = (list: RecentResult[], label: string, win: boolean) => [...list, { id: Date.now() + Math.random(), label, win }].slice(-5);
export function ResultPills({ items }: { items: RecentResult[] }) {
  if (!items.length) return null;
  return <div className="om-recent" aria-label="Recent results">{items.map(x => <span key={x.id} className={x.win ? "win" : ""}>{x.label}</span>)}</div>;
}
