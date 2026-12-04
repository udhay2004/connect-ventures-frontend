// Isometric "market" scene beside "The company is registered. Now what?":
// your office tower, a distributor's shop, a warehouse and a port, joined by light.
// Pure SVG + CSS (pack.css, .gap-*); motion stops under prefers-reduced-motion.
import type { ReactNode } from 'react';

const U = 25, CX = 290, CY = 236;
type P = [number, number, number];
const iso = ([x, y, z]: P) => [CX + (x - y) * 0.866 * U, CY + (x + y) * 0.5 * U - z * U];
const pts = (ps: P[]) => ps.map((p) => iso(p).map((n) => n.toFixed(1)).join(',')).join(' ');
const poly = (ps: P[], fill: string, cls?: string, key?: string | number) => <polygon key={key} points={pts(ps)} fill={fill} className={cls} />;

// [top, left (faces viewer at y+d), right (faces viewer at x+w)]
type Tone = [string, string, string];
const TONES: Record<string, Tone> = {
  land: ['#eef6f4', '#cfe5e0', '#b5d4cd'],
  water: ['#cde9f6', '#a9d5ec', '#8cc3df'],
  teal: ['#5eead4', '#14b8a6', '#0d8f86'],
  slate: ['#f1f5f9', '#d9e2ec', '#b9c7d6'],
  mist: ['#eef2ff', '#d5dcf5', '#b7c1e6'],
  sand: ['#fbf1dc', '#f1dcb2', '#e0c48e'],
  white: ['#ffffff', '#eef2f7', '#dfe6ee'],
  navy: ['#334155', '#1e293b', '#0f172a'],
  coral: ['#fecaca', '#fb7185', '#e45369'],
  road: ['#d4dde7', '#c3cfdb', '#b3c1cf'],
};
function box(x: number, y: number, z: number, w: number, d: number, h: number, t: Tone, key?: string | number): ReactNode {
  return (
    <g key={key}>
      {poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], t[1])}
      {poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], t[2])}
      {poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], t[0])}
    </g>
  );
}
// Window grid on both visible faces; a few windows are lit and twinkle
function windows(x: number, y: number, w: number, d: number, h: number, rows: number, colsL: number, colsR: number, glass: string, lit: number[] = []) {
  const out: ReactNode[] = []; let n = 0;
  const zh = h / rows;
  for (let r = 0; r < rows; r++) {
    const z0 = r * zh + zh * 0.28, z1 = z0 + zh * 0.5;
    for (let c = 0; c < colsL; c++) {
      const cw = w / colsL, a = x + c * cw + cw * 0.22, b = a + cw * 0.56, on = lit.includes(n++);
      out.push(poly([[a, y + d, z0], [b, y + d, z0], [b, y + d, z1], [a, y + d, z1]], on ? '#fde68a' : glass, on ? `gap-lit l${n % 3}` : undefined, `l${r}-${c}`));
    }
    for (let c = 0; c < colsR; c++) {
      const cd = d / colsR, a = y + c * cd + cd * 0.22, b = a + cd * 0.56, on = lit.includes(n++);
      out.push(poly([[x + w, a, z0], [x + w, b, z0], [x + w, b, z1], [x + w, a, z1]], on ? '#fcd34d' : glass, on ? `gap-lit l${n % 3}` : undefined, `r${r}-${c}`));
    }
  }
  return out;
}
const tree = (x: number, y: number, s = 1, key?: string) => {
  const [bx, by] = iso([x, y, 0]), [tx, ty] = iso([x, y, 0.55 * s]);
  return (
    <g key={key}>
      <ellipse cx={bx} cy={by + 1} rx={7 * s} ry={3.5 * s} fill="#0b1528" opacity=".08" />
      <rect x={bx - 1.5} y={ty} width="3" height={by - ty} fill="#a16207" opacity=".55" />
      <circle cx={tx} cy={ty - 6 * s} r={9 * s} fill="#34d399" />
      <circle cx={tx - 3 * s} cy={ty - 9 * s} r={5 * s} fill="#6ee7b7" />
    </g>
  );
};
const tag = (p: P, text: string, dark = false) => {
  const [x, y] = iso(p), w = text.length * 7.2 + 22;
  return (
    <g className="gap-tag">
      <line x1={x} y1={y} x2={x} y2={y - 16} stroke={dark ? '#0d8f86' : '#94a3b8'} strokeWidth="1.5" />
      <circle cx={x} cy={y} r="2.5" fill={dark ? '#0d8f86' : '#94a3b8'} />
      <rect x={x - w / 2} y={y - 44} width={w} height="28" rx="14" fill={dark ? '#0b1528' : '#fff'} filter="url(#gap-shadow)" />
      <text x={x} y={y - 25.5} textAnchor="middle" className={dark ? 'gap-t gap-tw' : 'gap-t'}>{text}</text>
    </g>
  );
};
const arc = (a: P, b: P, lift: number, d: string) => {
  const [x1, y1] = iso(a), [x2, y2] = iso(b), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - lift;
  const path = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  return (
    <g key={d}>
      <path d={path} fill="none" stroke="#14b8a6" strokeWidth="1.6" strokeDasharray="2 6" strokeLinecap="round" opacity=".55" />
      <path d={path} fill="none" stroke="#2dd4bf" strokeWidth="3" strokeLinecap="round" pathLength="1000" className={`gap-beam ${d}`} />
    </g>
  );
};

export function GapIllustration() {
  const T = TONES;
  const [sx, sy] = iso([0, 5.5, 0.02]), [ex, ey] = iso([9.6, 5.5, 0.02]);
  const beacon = iso([2, 2, 8.45]);
  return (
    <svg className="gap-art" viewBox="0 0 640 580" role="img" aria-labelledby="gap-t">
      <title id="gap-t">An illustrated business district: your office tower, a distributor's shop, a warehouse and a port, linked by light</title>
      <defs>
        <radialGradient id="gap-g1"><stop offset="0" stopColor="#5eead4" stopOpacity=".38" /><stop offset="1" stopColor="#5eead4" stopOpacity="0" /></radialGradient>
        <radialGradient id="gap-g2"><stop offset="0" stopColor="#a5b4fc" stopOpacity=".32" /><stop offset="1" stopColor="#a5b4fc" stopOpacity="0" /></radialGradient>
        <linearGradient id="gap-glass" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#99f6e4" /><stop offset="1" stopColor="#14b8a6" /></linearGradient>
        <filter id="gap-shadow" x="-30%" y="-40%" width="160%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#0b1528" floodOpacity=".14" /></filter>
        <filter id="gap-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>

      {/* sky glow, sun and clouds */}
      <circle cx="420" cy="240" r="200" fill="url(#gap-g1)" className="gap-breathe" />
      <circle cx="180" cy="190" r="160" fill="url(#gap-g2)" className="gap-breathe gap-late" />
      <circle cx="540" cy="100" r="44" fill="#fde68a" opacity=".25" filter="url(#gap-blur)" />
      <circle cx="540" cy="100" r="24" fill="#fde68a" opacity=".8" />
      <g className="gap-cloud"><ellipse cx="110" cy="110" rx="40" ry="11" fill="#fff" /><ellipse cx="128" cy="102" rx="22" ry="12" fill="#fff" /><ellipse cx="98" cy="104" rx="15" ry="9" fill="#fff" /></g>
      <g className="gap-cloud gap-late"><ellipse cx="430" cy="70" rx="34" ry="9" fill="#fff" opacity=".9" /><ellipse cx="444" cy="63" rx="18" ry="10" fill="#fff" opacity=".9" /></g>

      {/* ground, water and road */}
      <ellipse cx={iso([6.5, 5, -0.8])[0]} cy={iso([6.5, 5, -0.8])[1] + 26} rx="270" ry="40" fill="#0b1528" opacity=".07" filter="url(#gap-blur)" />
      {box(10, 0, -0.9, 3.4, 10, 0.55, T.water, 'water')}
      <g className="gap-waves">{[2, 4.5, 7].map((y) => { const [wx, wy] = iso([10.4, y, -0.35]); return <path key={y} d={`M${wx.toFixed(1)} ${wy.toFixed(1)} l8 5 l8 -5 l8 5`} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".8" />; })}</g>
      {box(0, 0, -0.9, 10, 10, 0.9, T.land, 'land')}
      {poly([[0, 4.8, 0.01], [10, 4.8, 0.01], [10, 6.2, 0.01], [0, 6.2, 0.01]], T.road[0])}
      {[0.6, 2.4, 4.2, 6, 7.8].map((x) => poly([[x, 5.45, 0.02], [x + 0.9, 5.45, 0.02], [x + 0.9, 5.55, 0.02], [x, 5.55, 0.02]], '#fff', undefined, `dash${x}`))}
      {poly([[9.2, 0.6, 0.01], [10, 0.6, 0.01], [10, 9.4, 0.01], [9.2, 9.4, 0.01]], '#dbe7ef')}

      {/* ship */}
      <g className="gap-ship">
        {box(10.7, 2.2, -0.45, 1.9, 6, 0.55, T.navy, 'hull')}
        {box(10.85, 7.1, 0.1, 1.6, 0.9, 0.9, T.white, 'bridge')}
        {([[2.5, T.teal, 0], [3.5, T.coral, 0], [4.5, T.sand, 0], [5.5, T.teal, 0], [2.5, T.sand, 1], [3.5, T.mist, 1], [4.5, T.coral, 1], [5.5, T.mist, 1]] as [number, Tone, number][]).map(([y, t, row], i) =>
          box(10.85, y, 0.1 + row * 0.45, 1.6, 0.9, 0.45, t, `c${i}`))}
      </g>

      {/* back row: crane, offices, your tower */}
      {box(9.3, 1.3, 0, 0.35, 0.35, 4.2, T.coral, 'mast')}
      {box(8.6, 1.3, 4.2, 4.2, 0.35, 0.3, T.coral, 'jib')}
      <line x1={iso([12.4, 1.48, 4.2])[0]} y1={iso([12.4, 1.48, 4.2])[1]} x2={iso([12.4, 1.48, 2.2])[0]} y2={iso([12.4, 1.48, 2.2])[1]} stroke="#475569" strokeWidth="1.2" />
      {box(6.3, 0.8, 0, 1.6, 1.6, 3, T.mist, 'c')}
      {windows(6.3, 0.8, 1.6, 1.6, 3, 4, 2, 2, '#c7d2fe', [3, 12])}
      {box(4, 0.6, 0, 1.8, 1.8, 4.6, T.slate, 'b')}
      {windows(4, 0.6, 1.8, 1.8, 4.6, 6, 3, 3, '#a9c1dd', [4, 15, 26, 31])}
      {box(4.6, 1.2, 4.6, 0.6, 0.6, 0.5, T.white, 'b-top')}
      {box(0.9, 0.9, 0, 2.2, 2.2, 7, T.teal, 'hq')}
      {[0.35, 0.8, 1.25, 1.7].map((a) => poly([[0.9 + a - 0.2, 3.1, 0.3], [0.9 + a + 0.05, 3.1, 0.3], [0.9 + a + 0.05, 3.1, 6.7], [0.9 + a - 0.2, 3.1, 6.7]], 'url(#gap-glass)', undefined, `hl${a}`))}
      {[0.35, 0.8, 1.25, 1.7].map((a) => poly([[3.1, 0.9 + a - 0.2, 0.3], [3.1, 0.9 + a + 0.05, 0.3], [3.1, 0.9 + a + 0.05, 6.7], [3.1, 0.9 + a - 0.2, 6.7]], '#5eead4', 'gap-glint', `hr${a}`))}
      {box(1.5, 1.5, 7, 1, 1, 0.5, T.white, 'hq-top')}
      {box(1.95, 1.95, 7.5, 0.1, 0.1, 0.9, T.navy, 'antenna')}
      <circle cx={beacon[0]} cy={beacon[1]} r="4" fill="#2dd4bf" />
      <circle cx={beacon[0]} cy={beacon[1]} r="4" fill="#2dd4bf" className="gap-beacon" />
      {tree(0.4, 4.3, 1, 't1')}{tree(3.6, 4.2, 0.85, 't2')}{tree(8.6, 4.2, 0.9, 't3')}

      {/* truck on the road */}
      <g className="gap-truck" style={{ ['--dx' as string]: `${(ex - sx).toFixed(0)}px`, ['--dy' as string]: `${(ey - sy).toFixed(0)}px` }}>
        {box(0, 5.15, 0.05, 1.1, 0.7, 0.65, T.white, 'load')}
        {box(1.12, 5.2, 0.05, 0.4, 0.6, 0.5, T.teal, 'cab')}
      </g>

      {/* front row: distributor's shop and warehouse */}
      {box(0.8, 6.9, 0, 2.6, 2.2, 1.9, T.white, 'shop')}
      {[0, 1, 2, 3, 4, 5].map((i) => poly([[0.8 + i * 0.433, 9.1, 1.55], [0.8 + (i + 1) * 0.433, 9.1, 1.55], [0.8 + (i + 1) * 0.433, 9.55, 1.25], [0.8 + i * 0.433, 9.55, 1.25]], i % 2 ? '#fff' : '#fb7185', undefined, `aw${i}`))}
      {poly([[1.1, 9.1, 0.05], [2.1, 9.1, 0.05], [2.1, 9.1, 1.1], [1.1, 9.1, 1.1]], '#bae6fd')}
      {poly([[2.4, 9.1, 0.05], [3.1, 9.1, 0.05], [3.1, 9.1, 1.1], [2.4, 9.1, 1.1]], '#7dd3fc')}
      {poly([[3.4, 7.3, 0.3], [3.4, 8.7, 0.3], [3.4, 8.7, 1.3], [3.4, 7.3, 1.3]], '#bae6fd')}
      {box(4.4, 6.8, 0, 4.4, 2.6, 1.7, T.sand, 'wh')}
      {[0, 1, 2].map((i) => box(4.4 + i * 1.466, 6.8, 1.7, 1.466, 2.6, 0.3, T.sand, `roof${i}`))}
      {[0, 1, 2].map((i) => (
        <g key={`door${i}`}>
          {poly([[4.75 + i * 1.4, 9.4, 0], [5.75 + i * 1.4, 9.4, 0], [5.75 + i * 1.4, 9.4, 1.1], [4.75 + i * 1.4, 9.4, 1.1]], '#c8a76a')}
          {[0.25, 0.5, 0.75].map((z) => poly([[4.75 + i * 1.4, 9.4, z], [5.75 + i * 1.4, 9.4, z], [5.75 + i * 1.4, 9.4, z + 0.04], [4.75 + i * 1.4, 9.4, z + 0.04]], '#b08f55', undefined, `s${z}`))}
        </g>
      ))}
      {box(8.85, 7.4, 0, 0.6, 0.6, 0.45, T.sand, 'crate1')}{box(8.85, 8.2, 0, 0.45, 0.45, 0.35, T.coral, 'crate2')}
      {tree(0.3, 9.6, 0.9, 't4')}{tree(9.5, 9.6, 1, 't5')}{tree(3.9, 9.7, 0.75, 't6')}

      {/* connections from your tower */}
      {arc([2, 2, 8.45], [2.1, 8, 1.9], 30, 'a1')}
      {arc([2, 2, 8.45], [6.6, 8.1, 2.05], 60, 'a2')}
      {arc([2, 2, 8.45], [11.65, 5, 1.1], 120, 'a3')}

      {tag([2, 2, 8.45], 'Your company', true)}
      {tag([2.1, 8, 1.9], 'Distributor')}
      {tag([6.6, 8.1, 2.05], 'Warehouse')}
      {tag([11.65, 5, 1.1], 'Buyers abroad')}
    </svg>
  );
}
