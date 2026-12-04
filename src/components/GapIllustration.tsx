// "Registered → first order": the journey Connect Ventures runs after incorporation.
// Pure SVG + CSS (pack.css, .gap-*); motion stops under prefers-reduced-motion.
const PATH = 'M206 104 C250 104 236 214 284 214 C336 214 338 120 392 120 C446 120 474 176 470 222 C466 262 430 272 410 290';
const NODES: [number, number, string, number, number, string][] = [
  // x, y, label, chip x, chip y, delay class
  [284, 214, 'Distributor found', 196, 238, 'd1'],
  [392, 120, 'Partner vetted', 318, 64, 'd2'],
  [470, 222, 'Meeting booked', 480, 238, 'd3'],
];

export function GapIllustration() {
  return (
    <svg className="gap-art" viewBox="0 0 640 420" role="img" aria-labelledby="gap-t">
      <title id="gap-t">From a registered company to a first order: distributor found, partner vetted, meeting booked</title>
      <defs>
        <radialGradient id="gap-g1"><stop offset="0" stopColor="#00c9a7" stopOpacity=".35" /><stop offset="1" stopColor="#00c9a7" stopOpacity="0" /></radialGradient>
        <radialGradient id="gap-g2"><stop offset="0" stopColor="#6d7cff" stopOpacity=".22" /><stop offset="1" stopColor="#6d7cff" stopOpacity="0" /></radialGradient>
        <linearGradient id="gap-line" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#94a3b8" /><stop offset=".55" stopColor="#00b394" /><stop offset="1" stopColor="#00c9a7" /></linearGradient>
        <linearGradient id="gap-win" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#00b394" /><stop offset="1" stopColor="#0a7a8c" /></linearGradient>
        <pattern id="gap-dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#c8d6e5" /></pattern>
        <radialGradient id="gap-fade"><stop offset=".3" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id="gap-mask"><rect width="640" height="420" fill="url(#gap-fade)" /></mask>
        <filter id="gap-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#0b1528" floodOpacity=".12" /></filter>
        <filter id="gap-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>

      <circle cx="460" cy="290" r="170" fill="url(#gap-g1)" className="gap-breathe" />
      <circle cx="150" cy="110" r="170" fill="url(#gap-g2)" className="gap-breathe gap-late" />
      <rect width="640" height="420" fill="url(#gap-dots)" mask="url(#gap-mask)" />

      {/* the route */}
      <path d={PATH} fill="none" stroke="url(#gap-line)" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
      <path d={PATH} fill="none" stroke="#00c9a7" strokeWidth="4" strokeLinecap="round" pathLength="1000" className="gap-comet" />

      {/* registered company */}
      <g filter="url(#gap-shadow)" className="gap-float">
        <rect x="30" y="44" width="176" height="120" rx="16" fill="#fff" stroke="#e2eaf3" />
        <circle cx="62" cy="80" r="16" fill="#eef2f7" />
        <path d="M54 80 l6 6 l11 -12" fill="none" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="88" y="72" width="92" height="8" rx="4" fill="#e2e8f0" />
        <rect x="88" y="86" width="60" height="6" rx="3" fill="#eef2f7" />
        <text x="48" y="128" className="gap-k">Step 0</text>
        <text x="48" y="148" className="gap-h">Company registered</text>
      </g>

      {/* milestones */}
      {NODES.map(([x, y, label, cx, cy, d]) => (
        <g key={label}>
          <circle cx={x} cy={y} r="16" fill="#00c9a7" opacity=".18" className={`gap-ping ${d}`} />
          <circle cx={x} cy={y} r="8" fill="#fff" stroke="#00b394" strokeWidth="3" />
          <g filter="url(#gap-shadow)" className={`gap-chip ${d}`}>
            <rect x={cx} y={cy} width={label.length * 8.2 + 38} height="32" rx="16" fill="#fff" stroke="#e2eaf3" />
            <circle cx={cx + 16} cy={cy + 16} r="4" fill="#00b394" />
            <text x={cx + 27} y={cy + 20.5} className="gap-c">{label}</text>
          </g>
        </g>
      ))}

      {/* first order */}
      <ellipse cx="420" cy="346" rx="120" ry="44" fill="#00c9a7" opacity=".35" filter="url(#gap-glow)" className="gap-breathe" />
      <g filter="url(#gap-shadow)" className="gap-float gap-late">
        <rect x="316" y="290" width="208" height="100" rx="18" fill="url(#gap-win)" />
        <circle cx="352" cy="340" r="18" fill="#fff" fillOpacity=".18" />
        <path d="M343 340 l6 6 l12 -13" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <text x="382" y="333" className="gap-k gap-w">Ready to deal</text>
        <text x="382" y="355" className="gap-h gap-w gap-big">First order</text>
        <path d="M500 304 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#fff" className="gap-twinkle" />
      </g>
      <path d="M586 300 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5z" fill="#00b394" className="gap-twinkle gap-late" />
      <path d="M262 324 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z" fill="#6d7cff" opacity=".7" className="gap-twinkle" />
    </svg>
  );
}
