// Illustrations for the lower home sections. Pure SVG; motion is CSS in pack.css (.tw-*, .aw-*)
// and stops under prefers-reduced-motion.

// Two shores joined by a bridge: foreign companies on the left, Indian partners on the right.
// Trucks cross both ways, a ship passes underneath and two planes fly in opposite directions.
export function TwoWayIllustration() {
  const cablesL = [150, 170, 190, 230, 250, 270], cablesR = [370, 390, 410, 450, 470, 490];
  return (
    <svg className="tw-art" viewBox="0 0 640 420" role="img" aria-labelledby="tw-t">
      <title id="tw-t">A bridge between a foreign city and an Indian city, with trucks, a ship and planes travelling in both directions</title>
      <defs>
        <clipPath id="tw-card"><rect width="640" height="420" rx="28" /></clipPath>
        <linearGradient id="tw-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e0f2fe" /><stop offset=".62" stopColor="#fff1e0" /><stop offset="1" stopColor="#ffe4cc" /></linearGradient>
        <linearGradient id="tw-sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7dd3c8" /><stop offset="1" stopColor="#2a9d9a" /></linearGradient>
        <radialGradient id="tw-sun"><stop offset="0" stopColor="#fde68a" /><stop offset=".6" stopColor="#fdba74" /><stop offset="1" stopColor="#fdba74" stopOpacity="0" /></radialGradient>
        <linearGradient id="tw-pylon" x1="0" x2="1"><stop offset="0" stopColor="#14b8a6" /><stop offset="1" stopColor="#0d7f78" /></linearGradient>
        <filter id="tw-shadow" x="-30%" y="-40%" width="160%" height="200%"><feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#0b1528" floodOpacity=".16" /></filter>
      </defs>
      <g clipPath="url(#tw-card)">
        <rect width="640" height="420" fill="url(#tw-sky)" />
        <circle cx="320" cy="268" r="120" fill="url(#tw-sun)" className="tw-sun" />
        <circle cx="320" cy="268" r="46" fill="#fcd34d" opacity=".9" />
        <g className="tw-cloud"><ellipse cx="130" cy="70" rx="38" ry="10" fill="#fff" /><ellipse cx="146" cy="62" rx="20" ry="11" fill="#fff" /></g>
        <g className="tw-cloud tw-late"><ellipse cx="500" cy="96" rx="32" ry="9" fill="#fff" opacity=".9" /><ellipse cx="486" cy="89" rx="17" ry="9" fill="#fff" opacity=".9" /></g>

        {/* flight paths and planes, one each way */}
        <path d="M70 190 Q320 -10 570 190" fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 7" opacity=".7" />
        <path d="M560 205 Q320 60 80 205" fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 7" opacity=".5" />
        <g className="tw-plane tw-p1"><path d="M-10 0 L10 0 M2 0 L-4 -8 M2 0 L-4 8 M-9 0 L-12 -4 M-9 0 L-12 4" stroke="#0b1528" strokeWidth="3" strokeLinecap="round" /></g>
        <g className="tw-plane tw-p2"><path d="M-10 0 L10 0 M2 0 L-4 -8 M2 0 L-4 8 M-9 0 L-12 -4 M-9 0 L-12 4" stroke="#0d8f86" strokeWidth="3" strokeLinecap="round" /></g>

        {/* sea */}
        <rect y="282" width="640" height="140" fill="url(#tw-sea)" />
        <g className="tw-waves" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".55">
          <path d="M40 320 q10 -6 20 0 t20 0" /><path d="M250 360 q10 -6 20 0 t20 0" /><path d="M520 330 q10 -6 20 0 t20 0" /><path d="M380 395 q10 -6 20 0 t20 0" /><path d="M120 385 q10 -6 20 0 t20 0" />
        </g>
        <rect x="200" y="282" width="240" height="6" fill="#fde68a" opacity=".45" className="tw-glint" />

        {/* ship sailing under the bridge */}
        <g className="tw-ship">
          <path d="M0 0 h86 l-10 16 h-68 z" fill="#1e293b" />
          <rect x="10" y="-12" width="16" height="12" fill="#14b8a6" /><rect x="27" y="-12" width="16" height="12" fill="#fb7185" /><rect x="44" y="-12" width="16" height="12" fill="#fbbf24" />
          <rect x="18" y="-24" width="16" height="12" fill="#e0e7ff" /><rect x="35" y="-24" width="16" height="12" fill="#14b8a6" />
          <rect x="64" y="-20" width="14" height="20" fill="#f8fafc" /><rect x="67" y="-16" width="8" height="4" fill="#7dd3fc" />
        </g>

        {/* left shore: a foreign city with a turning observation wheel */}
        <path d="M0 262 H168 L186 290 H0 Z" fill="#334155" />
        <g fill="#475569">
          <rect x="18" y="170" width="26" height="92" rx="2" /><rect x="48" y="138" width="30" height="124" rx="2" /><rect x="61" y="118" width="4" height="20" />
          <rect x="82" y="190" width="22" height="72" rx="2" /><rect x="108" y="160" width="28" height="102" rx="2" />
        </g>
        <g fill="#fde68a" className="tw-lit">
          <rect x="54" y="150" width="5" height="5" /><rect x="66" y="166" width="5" height="5" /><rect x="114" y="176" width="5" height="5" /><rect x="24" y="190" width="5" height="5" /><rect x="124" y="208" width="5" height="5" />
        </g>
        <g transform="translate(150 214)">
          <g className="tw-wheel">
            <circle r="34" fill="none" stroke="#64748b" strokeWidth="2.5" />
            {[0, 45, 90, 135].map((a) => <line key={a} x1="-34" x2="34" stroke="#94a3b8" strokeWidth="1.2" transform={`rotate(${a})`} />)}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <circle key={a} cx={34 * Math.cos((a * Math.PI) / 180)} cy={34 * Math.sin((a * Math.PI) / 180)} r="4" fill={a % 90 ? '#14b8a6' : '#fb7185'} />)}
          </g>
          <path d="M-14 48 L0 0 L14 48" fill="none" stroke="#475569" strokeWidth="3" />
        </g>

        {/* right shore: an Indian city with a gateway arch, a domed monument, a factory and a tower */}
        <path d="M640 262 H472 L454 290 H640 Z" fill="#7c2d12" opacity=".85" />
        <g fill="#9a3412">
          <path d="M482 262 V196 H536 V262 H522 V222 a13 13 0 0 0 -26 0 V262 Z" />
          <rect x="478" y="188" width="62" height="10" rx="2" />
          <rect x="492" y="178" width="34" height="11" rx="2" />
        </g>
        <g fill="#c2410c">
          <rect x="548" y="214" width="56" height="48" />
          <path d="M576 214 c-26 0 -24 -34 0 -44 c24 10 26 44 0 44 Z" />
          <rect x="574.5" y="160" width="3" height="12" />
          <rect x="542" y="190" width="5" height="72" /><rect x="605" y="190" width="5" height="72" />
          <circle cx="544.5" cy="188" r="4" /><circle cx="607.5" cy="188" r="4" />
          <path d="M568 262 v-22 a8 8 0 0 1 16 0 v22 Z" fill="#fde68a" opacity=".6" />
        </g>
        <g fill="#7c2d12">
          <rect x="612" y="150" width="24" height="112" rx="2" />
          <path d="M452 262 v-30 l12 -8 v8 l12 -8 v38 Z" />
          <rect x="455" y="200" width="7" height="24" />
        </g>
        <g fill="#fde68a" className="tw-lit tw-late"><rect x="617" y="166" width="5" height="5" /><rect x="626" y="190" width="5" height="5" /><rect x="617" y="222" width="5" height="5" /></g>
        <g fill="#fff" className="tw-smoke"><circle cx="458" cy="192" r="5" /><circle cx="464" cy="182" r="7" /><circle cx="472" cy="170" r="9" /></g>

        {/* the bridge */}
        <g stroke="#0d8f86" strokeWidth="1.2" opacity=".85">
          {cablesL.map((x) => <line key={x} x1="210" y1="128" x2={x} y2="262" />)}
          {cablesR.map((x) => <line key={x} x1="430" y1="128" x2={x} y2="262" />)}
        </g>
        <rect x="203" y="120" width="14" height="170" rx="3" fill="url(#tw-pylon)" />
        <rect x="423" y="120" width="14" height="170" rx="3" fill="url(#tw-pylon)" />
        <circle cx="210" cy="118" r="4" fill="#fb7185" className="tw-blink" /><circle cx="430" cy="118" r="4" fill="#fb7185" className="tw-blink tw-late" />
        <rect x="140" y="258" width="360" height="10" rx="3" fill="#0f172a" />
        <rect x="140" y="268" width="360" height="4" fill="#334155" />
        <g className="tw-truck tw-east"><rect x="-26" y="-12" width="20" height="12" rx="2" fill="#f8fafc" stroke="#cbd5e1" /><rect x="-5" y="-9" width="8" height="9" rx="2" fill="#14b8a6" /></g>
        <g className="tw-truck tw-west"><rect x="6" y="-12" width="20" height="12" rx="2" fill="#fef3c7" stroke="#e7c48a" /><rect x="-3" y="-9" width="8" height="9" rx="2" fill="#fb7185" /></g>

        {/* labels */}
        <g filter="url(#tw-shadow)" className="tw-tag">
          <rect x="22" y="22" width="160" height="34" rx="17" fill="#fff" />
          <circle cx="42" cy="39" r="5" fill="#475569" />
          <text x="54" y="44" className="tw-l">Foreign companies</text>
        </g>
        <g filter="url(#tw-shadow)" className="tw-tag tw-late">
          <rect x="470" y="22" width="148" height="34" rx="17" fill="#fff" />
          <circle cx="490" cy="39" r="5" fill="#c2410c" />
          <text x="502" y="44" className="tw-l">Indian partners</text>
        </g>
        <g filter="url(#tw-shadow)">
          <rect x="256" y="216" width="128" height="30" rx="15" fill="#0b1528" />
          <text x="320" y="236" textAnchor="middle" className="tw-l tw-lw">⇄ Both directions</text>
        </g>
      </g>
    </svg>
  );
}

// Laurel wreath and medal for the 2025 recognition; a light sweep crosses the medal.
export function AwardBadge() {
  const leaves = Array.from({ length: 7 }, (_, i) => i);
  return (
    <svg className="aw-art" viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <linearGradient id="aw-gold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset=".5" stopColor="#f59e0b" /><stop offset="1" stopColor="#b45309" /></linearGradient>
        <linearGradient id="aw-shine" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id="aw-clip"><circle cx="80" cy="72" r="34" /></clipPath>
      </defs>
      <path d="M62 98 L52 146 L66 136 L74 150 L80 104 Z" fill="#14b8a6" />
      <path d="M98 98 L108 146 L94 136 L86 150 L80 104 Z" fill="#0d8f86" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(80 0) scale(${s} 1) translate(-80 0)`}>
          <path d="M80 128 C44 122 30 96 34 56" fill="none" stroke="#0d8f86" strokeWidth="2.5" strokeLinecap="round" />
          {leaves.map((i) => {
            const t = i / 6, x = 80 - 46 * Math.sin(t * 1.35) - 2, y = 126 - 70 * t;
            return <ellipse key={i} cx={x} cy={y} rx="9" ry="4.2" fill={i % 2 ? '#14b8a6' : '#2dd4bf'} transform={`rotate(${-60 - t * 50} ${x} ${y})`} className="aw-leaf" style={{ ['--i' as string]: i }} />;
          })}
        </g>
      ))}
      <circle cx="80" cy="72" r="38" fill="#fff7e0" />
      <circle cx="80" cy="72" r="34" fill="url(#aw-gold)" />
      <circle cx="80" cy="72" r="27" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" />
      <path d="M80 54 l5.3 10.8 11.9 1.7 -8.6 8.4 2 11.8 -10.6 -5.6 -10.6 5.6 2 -11.8 -8.6 -8.4 11.9 -1.7z" fill="#fff" />
      <g clipPath="url(#aw-clip)"><rect x="-30" y="30" width="26" height="90" fill="url(#aw-shine)" transform="rotate(20 80 72)" className="aw-sweep" /></g>
      <circle cx="122" cy="34" r="3" fill="#fbbf24" className="aw-spark" /><circle cx="36" cy="30" r="2.2" fill="#2dd4bf" className="aw-spark aw-late" /><circle cx="130" cy="92" r="2" fill="#fb7185" className="aw-spark" />
    </svg>
  );
}
