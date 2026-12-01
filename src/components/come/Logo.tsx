import comeLogo from "@/assets/come-logo-white-sm.png.asset.json";

export function ComeLogo({ className = "h-8" }: { className?: string }) {
  return <img src={comeLogo.url} alt="Come" width={240} height={135} className={`w-auto select-none ${className}`} />;
}
