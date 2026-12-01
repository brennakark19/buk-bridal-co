// Hand-drawn bridal ornaments as inline SVG (no images to load).

/** A soft satin ribbon bow. */
export function Bow({ className = "", color = "#9fd8d1" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 70" className={className} aria-hidden fill="none">
      <defs>
        <linearGradient id="bowg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6f8f6" />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <path d="M60 30 C44 6 14 4 12 20 C10 34 38 36 60 30Z" fill="url(#bowg)" stroke={color} strokeWidth=".8" />
      <path d="M60 30 C76 6 106 4 108 20 C110 34 82 36 60 30Z" fill="url(#bowg)" stroke={color} strokeWidth=".8" />
      <path d="M57 31 C50 44 42 58 34 66 L44 64 L48 70 C54 58 58 46 60 34Z" fill="url(#bowg)" stroke={color} strokeWidth=".8" />
      <path d="M63 31 C70 44 78 58 86 66 L76 64 L72 70 C66 58 62 46 60 34Z" fill="url(#bowg)" stroke={color} strokeWidth=".8" />
      <ellipse cx="60" cy="30" rx="7" ry="6" fill="#d6f2ef" stroke={color} strokeWidth=".8" />
      <path d="M22 18 C32 14 44 18 52 26 M98 18 C88 14 76 18 68 26" stroke="#fff" strokeOpacity=".7" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/** A delicate sprig of baby's breath. */
export function Sprig({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  const blooms: [number, number, number][] = [
    [30, 18, 3.2], [22, 26, 2.6], [38, 24, 2.4], [16, 40, 2.8], [44, 36, 2.2], [28, 44, 2.6], [10, 56, 2.2],
    [36, 52, 2.4], [52, 48, 2], [20, 64, 2.3], [46, 62, 2], [30, 74, 2.1], [56, 30, 2], [14, 30, 2],
  ];
  return (
    <svg viewBox="0 0 70 140" className={className} style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden fill="none">
      <g stroke="#b9c9b8" strokeWidth=".9" strokeLinecap="round">
        <path d="M34 138 C34 110 32 90 30 74" />
        <path d="M31 92 C24 80 20 70 20 64 M31 92 C40 80 46 70 46 62 M30 74 C26 60 22 50 16 40 M30 74 C34 60 40 48 44 36 M28 60 C28 46 30 30 30 18 M30 50 C36 44 48 40 52 48 M22 52 C14 54 10 56 10 56 M38 30 C44 30 52 28 56 30 M24 34 C20 32 16 30 14 30 M30 86 C30 82 30 78 30 74" />
      </g>
      {blooms.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#fff" stroke="#e5d6c3" strokeWidth=".7" />
          <circle cx={x} cy={y} r={r * 0.35} fill="#f1e6d8" />
        </g>
      ))}
    </svg>
  );
}

/** A thin flourish rule with a small heart-shaped knot. */
export function Flourish({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 20" className={className} aria-hidden fill="none" stroke="#c9b293" strokeWidth=".9" strokeLinecap="round">
      <path d="M4 10 H96 C104 10 108 4 114 4 C118 4 120 8 120 10 C120 8 122 4 126 4 C132 4 136 10 144 10 H236" />
      <path d="M120 10 C118 14 116 16 120 18 C124 16 122 14 120 10Z" fill="#e5d6c3" />
    </svg>
  );
}
