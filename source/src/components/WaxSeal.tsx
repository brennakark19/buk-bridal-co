// Scalloped wax seal (same silhouette as the Allman wedding site).
export function WaxSeal({ text = "B", color = "#4b2e2a", ink = "#e5d6c3", className = "" }: { text?: string; color?: string; ink?: string; className?: string }) {
  const size = text.length > 2 ? 26 : text.length > 1 ? 32 : 42;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path d="M50 4c6 0 9 5 15 6s11-2 15 3 2 10 5 15 8 8 7 14-6 8-6 14 4 11 0 16-10 3-15 6-7 9-13 11-10-3-16-2-11 5-16 1-2-10-6-15-10-6-11-12 4-9 4-15-6-10-3-15 9-4 13-8 5-9 11-11 9 3 15 2 10-6 16-6z" fill={color} />
      <circle cx="50" cy="50" r="30" fill="none" stroke={ink} strokeOpacity=".45" strokeWidth="1.6" />
      <text x="50" y={50 + size * 0.34} textAnchor="middle" fontFamily="'Cormorant Garamond', Georgia, serif" fontStyle="italic" fontSize={size} fill={ink}>{text}</text>
    </svg>
  );
}

/** A small closed envelope, used on collection cards and in the hero. */
export function EnvelopeArt({ paper = "#efe4d4", flap = "#e3d4bf", seal = "#4b2e2a", ink = "#e5d6c3", text = "B", className = "" }: { paper?: string; flap?: string; seal?: string; ink?: string; text?: string; className?: string }) {
  return (
    <div className={`relative aspect-[1.45] ${className}`} aria-hidden>
      <div className="absolute inset-0 rounded-[4px]" style={{ background: paper, boxShadow: "0 14px 30px -16px rgba(75,46,42,.45)" }} />
      <div className="absolute inset-x-0 top-0 h-[58%]" style={{ background: flap, clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
      <WaxSeal text={text} color={seal} ink={ink} className="absolute left-1/2 top-[58%] w-[24%] -translate-x-1/2 -translate-y-1/2" />
    </div>
  );
}
