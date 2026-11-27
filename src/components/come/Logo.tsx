import comeLogo from "@/assets/come-logo-white-flat.png.asset.json";

export function ComeLogo({ className = "h-8" }: { className?: string }) {
  return <img src={comeLogo.url} alt="Come" width={1448} height={816} className={`w-auto select-none ${className}`} />;
}
