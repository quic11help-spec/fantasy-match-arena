// Vector India flag (round) — crisp at any resolution, no edge ring.
export function IndiaFlag({ size = 20 }: { size?: number }) {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" role="img" aria-label="India" className="shrink-0">
      <defs>
        <clipPath id="in-flag-clip">
          <circle cx="30" cy="30" r="30" />
        </clipPath>
      </defs>
      <g clipPath="url(#in-flag-clip)">
        <rect width="60" height="20" fill="#FF9933" />
        <rect y="20" width="60" height="20" fill="#FFFFFF" />
        <rect y="40" width="60" height="20" fill="#138808" />
        <circle cx="30" cy="30" r="8" fill="none" stroke="#000080" strokeWidth="1.2" />
        <circle cx="30" cy="30" r="1.4" fill="#000080" />
        {spokes.map((a) => (
          <line key={a} x1="30" y1="30" x2="30" y2="22.4" stroke="#000080" strokeWidth="0.55" transform={`rotate(${a} 30 30)`} />
        ))}
      </g>
    </svg>
  );
}
