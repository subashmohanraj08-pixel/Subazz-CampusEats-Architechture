// Original cliffside-villa illustration for the home page.
const rnd = (i, n) => (i * 9301 + 49297) % n;
const Bush = ({ x, y, r, c = '#123a44' }) => (
  <g transform={`translate(${x} ${y})`} fill={c}>{[[0, 0, 1], [-.8, .3, .7], [.8, .3, .75], [.2, -.55, .65]].map(([dx, dy, s], i) => <circle key={i} cx={dx * r} cy={dy * r} r={r * s} />)}</g>
);
export default function HeroScene() {
  return (
    <svg className="scene" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cliffside hotel with a pool above the sea at dusk">
      <defs>
        <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050718" /><stop offset=".55" stopColor="#1b2a7a" /><stop offset="1" stopColor="#ff5fa2" /></linearGradient>
        <linearGradient id="h-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5ac8" /><stop offset=".25" stopColor="#1d4ed8" /><stop offset="1" stopColor="#071033" /></linearGradient>
        <linearGradient id="h-stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a3f6e" /><stop offset="1" stopColor="#1b1838" /></linearGradient>
        <linearGradient id="h-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe3a8" /><stop offset="1" stopColor="#ff8a7a" /></linearGradient>
        <radialGradient id="h-sun"><stop offset="0" stopColor="#fff0f6" /><stop offset=".35" stopColor="#ff9cc8" /><stop offset="1" stopColor="#ff2e88" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1280" height="800" fill="url(#h-sky)" />
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={rnd(i + 3, 1277)} cy={rnd(i * 7 + 1, 240)} r={i % 5 ? 1 : 1.8} fill="#fff" opacity=".6" />)}
      <circle cx="430" cy="470" r="170" fill="url(#h-sun)" />
      <path d="M0 470 L70 440 130 455 220 400 290 430 370 468 430 480 H0Z" fill="#2a2466" />
      <path d="M560 480 L640 330 700 300 760 215 830 250 900 160 990 230 1080 190 1180 280 1280 250 V500 H560Z" fill="#35307a" />
      <path d="M700 480 L790 340 850 350 920 270 1000 330 1120 300 1280 380 V500 H700Z" fill="#241f57" />
      <rect y="478" width="1280" height="322" fill="url(#h-sea)" />
      {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${430 + ((i % 2 ? 1 : -1) * rnd(i, 90))} ${486 + i * 7}h${20 + rnd(i * 3, 70)}`} stroke="#ffc2dc" strokeWidth="2.5" opacity={Math.max(.08, .7 - i * .018)} />)}
      {/* cliff and terraces */}
      <path d="M520 800 L590 700 640 690 690 610 800 590 860 540 1280 500 V800Z" fill="url(#h-stone)" />
      {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${640 + rnd(i, 620)} ${660 + rnd(i * 5, 130)}l24 -6 16 14`} fill="none" stroke="#0d0b22" strokeWidth="3" opacity=".6" />)}
      {/* villa */}
      <g>
        <rect x="860" y="330" width="380" height="240" fill="#e9d3c4" /><rect x="950" y="240" width="270" height="92" fill="#d8bdb4" />
        <path d="M840 330H1262M935 240H1240" stroke="#3a2b3f" strokeWidth="12" /><path d="M846 322H1256M941 232H1234" stroke="#ff2e88" strokeWidth="3" />
        {[885, 1005, 1125].map((x) => <g key={x}><path d={`M${x} 560v-130a45 45 0 0 1 90 0v130Z`} fill="url(#h-glow)" /><path d={`M${x + 45} 385v175M${x} 470h90`} stroke="#3a2b3f" strokeWidth="4" /></g>)}
        {[975, 1045, 1115].map((x) => <rect key={x} x={x} y="260" width="46" height="60" fill="url(#h-glow)" />)}
        <path d="M950 318h270" stroke="#3a2b3f" strokeWidth="3" />
        {Array.from({ length: 28 }, (_, i) => <circle key={i} cx={1215 + rnd(i, 50)} cy={300 + rnd(i * 11, 200)} r={7 + (i % 4) * 2} fill={i % 3 ? '#ff2e88' : '#ff7ab6'} />)}
      </g>
      {/* infinity pool */}
      <path d="M660 610 L900 566 H1280 V640 L720 660Z" fill="#46d5ff" /><path d="M660 610 L720 660 1280 640 V662 L716 682 660 630Z" fill="#cbb7c9" />
      {[900, 1010, 1120].map((x) => <path key={x} d={`M${x} 590h50M${x - 20} 620h40`} stroke="#fff" strokeWidth="3" opacity=".7" />)}
      {[1000, 1110].map((x) => <g key={x}><path d={`M${x} 530v34`} stroke="#2a2040" strokeWidth="4" /><path d={`M${x - 46} 534Q${x} 494 ${x + 46} 534Z`} fill="#fff0e8" /></g>)}
      {[840, 858, 1262].map((x, i) => <path key={x} d={`M${x} ${560 - i * 8}c-22-40-14-130 0-170 14 40 22 130 0 170Z`} fill="#0b2b33" />)}
      <Bush x={690} y={680} r={34} /><Bush x={780} y={710} r={46} c="#0d2c36" /><Bush x={960} y={720} r={52} /><Bush x={1140} y={710} r={60} c="#0d2c36" /><Bush x={1250} y={670} r={46} /><Bush x={600} y={760} r={50} c="#09202a" />
    </svg>
  );
}
