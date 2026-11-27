import { createFileRoute, Link } from "@tanstack/react-router";
import vip from "@/assets/promos/current/vip.png.asset.json";
import coins from "@/assets/promos/current/coins.png.asset.json";
import refer from "@/assets/promos/current/refer.png.asset.json";
import race from "@/assets/promos/current/race.png.asset.json";
import fungame from "@/assets/promos/current/games.png.asset.json";
import job from "@/assets/promos/current/promoter.png.asset.json";
import rtp from "@/assets/promos/current/fair.png.asset.json";
import withdrawal from "@/assets/promos/current/withdrawal.png.asset.json";
import vendor from "@/assets/promos/current/marketing.png.asset.json";

// Same order as the original app's Promos page.
const PROMOS = [
  { img: vip.url, to: "/vip", alt: "VIP perks up to ₹20,000" },
  { img: coins.url, to: "/games", alt: "Claim 500 play coins" },
  { img: refer.url, to: "/refer", alt: "Friend registers, you earn ₹110" },
  { img: race.url, to: "/race", alt: "Daily race prize pool" },
  { img: fungame.url, to: "/casino", alt: "Fun game win cash" },
  { img: job.url, href: "https://forms.gle/Doi18dYuV74CuVgH9", alt: "Become a fantasy promoter" },
  { img: rtp.url, to: "/casino", alt: "99% RTP originals" },
  { img: withdrawal.url, to: "/withdraw", alt: "100% withdrawal assurance" },
  { img: vendor.url, href: "https://forms.gle/8Dky9zvxoNiRj83d7", alt: "Marketing vendor registration" },
] as const;
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { ExploreNav } from "@/components/come/ExploreNav";

export const Route = createFileRoute("/_authenticated/promos")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Promotions – Come Sports" },
      { name: "description", content: "Current promotions and offers on Come." },
      { property: "og:title", content: "Promotions – Come Sports" },
      { property: "og:description", content: "Current promotions on Come." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Promos,
});

function Promos() {
  return (
    <div className="min-h-screen bg-night pb-[90px] font-roboto text-night-text">
      <TopHeader />
      <CategoryBar />
      <div className="flex flex-col gap-[14px] px-3 pt-5">
        {PROMOS.map((p) => "href" in p ? (
          <a key={p.img} href={p.href} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-[8px]">
            <img src={p.img} alt={p.alt} loading="lazy" className="block aspect-[3/1] w-full object-cover" />
          </a>
        ) : (
          <Link key={p.img} to={p.to} className="block overflow-hidden rounded-[8px]">
            <img src={p.img} alt={p.alt} loading="lazy" className="block aspect-[3/1] w-full object-cover" />
          </Link>
        ))}
      </div>
      <ExploreNav />
    </div>
  );
}
