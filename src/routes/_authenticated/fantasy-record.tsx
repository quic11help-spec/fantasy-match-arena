import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ChevronLeft, UserRound, X } from 'lucide-react';
import { getPayoutRecords } from '@/lib/payout-records.functions';
import { payoutDate, payoutMoney, payoutTotal, type PayoutData, type PayoutTeam } from '@/lib/payout-records';
import archives from '@/data/payout-archives.json';
import { TopHeader } from '@/components/come/TopHeader';
import { Flag } from '@/components/come/Flag';
import { PlayerPortrait } from '@/components/come/TeamPitch';
import { Button } from '@/components/ui/button';
import banner from '@/assets/payout-records/banner.webp.asset.json';
import logo from '@/assets/payout-records/logo.webp.asset.json';
import gem from '@/assets/payout-records/gem.webp.asset.json';
import portrait from '@/assets/payout-records/player.webp.asset.json';

const recordsQuery = queryOptions({ queryKey: ['public-payout-records'], queryFn: () => getPayoutRecords({ data: {} }), staleTime: 12 * 60 * 60 * 1000 });
export const Route = createFileRoute('/_authenticated/fantasy-record')({
  staticData: { sitemap: false },
  head: () => ({ links: [portrait, banner, logo].map(asset => ({ rel: 'preload', as: 'image', href: asset.url })), meta: [
    { title: 'Fantasy Payout Records – Come Sports' },
    { name: 'description', content: 'Original fantasy payout history, IPL and ICC winners and their published lineups.' },
    { property: 'og:title', content: 'Fantasy Payout Records – Come Sports' },
    { property: 'og:description', content: 'Published fantasy winnings and original winner lineups.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(recordsQuery); },
  component: PayoutRecords,
});
const EMPTY_RECORDS: PayoutData = { totalBonus: '0', matchBonusList: [], pagination: { hasMore: false, nextCursor: null, count: 0 } };
function PayoutRecords() {
  const { data: feed } = useSuspenseQuery(recordsQuery);
  const data = feed ?? EMPTY_RECORDS;
  const [tab, setTab] = useState('Payout Records');
  const [extra, setExtra] = useState<typeof data.matchBonusList>([]);
  const [cursor, setCursor] = useState(data.pagination.nextCursor);
  const [more, setMore] = useState(data.pagination.hasMore);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(feed ? '' : 'Payout records are temporarily unavailable. Please try again later.');
  const [team, setTeam] = useState<PayoutTeam | null>(null);
  const [archiveCount, setArchiveCount] = useState(20);
  const archive = tab === 'IPL 2026' ? archives['IPL-2026'] : archives['ICC-2026'];
  async function loadMore() {
    if (!cursor || busy) return;
    setBusy(true); setError('');
    try { const next = await getPayoutRecords({ data: { cursor } }); if (!next) throw new Error('unavailable'); setExtra(rows => [...rows, ...next.matchBonusList]); setCursor(next.pagination.nextCursor); setMore(next.pagination.hasMore); }
    catch { setError('Payout records are temporarily unavailable.'); }
    finally { setBusy(false); }
  }
  return <div className="payout-records min-h-screen bg-night text-night-text">
    <TopHeader />
    <header className="flex h-14 items-center bg-night-bar px-4"><Link to="/explore" aria-label="Back to Explore"><ChevronLeft className="h-5 w-5" /></Link><h1 className="flex-1 text-center text-[16px] font-semibold text-night-sub">Fantasy</h1></header>
    <div className="payout-cover"><img src={logo.url} alt="Come Sports" className="absolute left-3 top-5 w-[106px]" /><img src={banner.url} alt="Historical fantasy payouts" className="block w-full" /><div className="payout-cover-copy"><p className="text-[10px] uppercase">Total Historical Payout</p><p className="payout-cover-total">{feed ? payoutTotal(data.totalBonus) : '—'}</p><p className="text-[9px]">Updated every 12 hours</p></div><img src={gem.url} alt="" className="absolute bottom-0 left-1/2 h-5 w-5 -translate-x-1/2" /></div>
    <nav className="grid grid-cols-3 gap-2 px-4 py-4">{['Payout Records', 'IPL 2026', 'ICC 2026'].map(t => <Button key={t} variant="ghost" aria-selected={tab === t} onClick={() => { setTab(t); setArchiveCount(20); }} className={`payout-tab h-9 text-[11px] ${tab === t ? 'is-active' : ''}`}>{t}</Button>)}</nav>
    <div className="space-y-3 px-3 pb-6">
      {tab === 'Payout Records' ? [...data.matchBonusList, ...extra].flatMap((match, index) => match.winners.map((winner, j) => <article key={`${match.matchId}-${index}-${j}`} className="payout-card">
        <div className="flex items-start gap-2 text-[12px]"><UserRound className="h-3.5 w-3.5 shrink-0" /><strong className="min-w-0 flex-1 break-words">{winner.userName}</strong><time className="shrink-0 text-[9px]">{payoutDate(match.endAt)}</time></div>
        <div className="mt-4 flex items-center gap-1.5 text-[11px] text-night-sub"><Flag code={match.homeSquad.shortName} size={27} team={match.homeSquad.shortName} /><span>{match.homeSquad.shortName}</span><span className="mx-1 text-[9px]">VS</span><Flag code={match.awaySquad.shortName} size={27} team={match.awaySquad.shortName} /><span>{match.awaySquad.shortName}</span><strong className="ml-auto text-[16px] text-payout-gold">{payoutMoney(winner.userBonus)}</strong></div>
        {winner.bestTeams[0] && <Button variant="outline" onClick={() => setTeam(winner.bestTeams[0] ?? null)} className="payout-lineup mt-3 h-7 text-[11px]">VIEW LINEUP</Button>}
      </article>)) : archive.slice(0, archiveCount).map((row, i) => <article key={i} className="payout-card"><div className="flex items-center gap-2 text-[12px]"><UserRound className="h-3 w-3" /><strong className="flex-1">{row.user}</strong><time className="text-[9px]">{row.date}</time></div><div className="mt-4 flex items-center justify-between gap-3 text-[11px] text-night-sub"><span>{row.match}</span><strong className="text-[16px] text-payout-gold">{row.amount}</strong></div></article>)}
      {error && tab === 'Payout Records' && <p role="alert" className="text-[12px] text-night-sub">{error}</p>}
      {(tab === 'Payout Records' ? more : archiveCount < archive.length) && <Button variant="outline" disabled={busy} onClick={() => tab === 'Payout Records' ? void loadMore() : setArchiveCount(n => n + 20)} className="payout-lineup mx-auto flex">{busy ? 'Loading…' : 'SHOW MORE'}</Button>}
    </div>
    {team && <div className="fixed inset-0 z-50 bg-night/80" onClick={() => setTeam(null)}><section role="dialog" aria-label="Winner lineup" aria-modal="true" className="payout-roster absolute inset-x-0 bottom-0 mx-auto max-h-[78dvh] max-w-[430px] overflow-y-auto rounded-t-2xl border border-night-line bg-night-deep p-4" onClick={e => e.stopPropagation()}><div className="flex justify-end"><Button variant="ghost" size="icon" aria-label="Close lineup" onClick={() => setTeam(null)}><X className="h-4 w-4" /></Button></div>{[{ label: 'CAPTAIN', players: [team.captain] }, { label: 'VICE CAPTAIN', players: [team.viceCaptain] }, { label: 'MEMBERS', players: team.members }].map(group => <div key={group.label}><h2 className="my-3 text-[12px] font-semibold">{group.label}</h2>{group.players.map((p, i) => <div key={p.playerId} className="payout-card mb-2 flex items-center gap-3"><span className="h-12 w-12 shrink-0 [&_img]:h-12 [&_img]:w-12 [&_img]:object-contain"><PlayerPortrait player={{ id: p.playerId, name: p.playerName }} /></span><div><p className="text-[12px]">{p.playerName}</p><p className="mt-1 text-[9px] text-night-sub">{group.label === 'MEMBERS' ? 'Members' : group.label === 'CAPTAIN' ? 'Captain' : 'Vice Captain'}</p></div><b className="ml-auto text-[28px] text-night-chip">{i + (group.label === 'CAPTAIN' ? 1 : group.label === 'VICE CAPTAIN' ? 2 : 3)}</b></div>)}</div>)}</section></div>}
  </div>;
}