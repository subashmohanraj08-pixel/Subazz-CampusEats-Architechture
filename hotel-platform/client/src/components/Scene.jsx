// Original vector landscapes, so the site needs no stock photos and loads fast.
const P = {
  sea: ['#1b2a6b', '#ff5fa2', '#1463ff', '#0b3d91'], hills: ['#10204f', '#ff7ab6', '#1f6f78', '#0e3b46'],
  desert: ['#2a1a4a', '#ff2e88', '#c2527a', '#5b2a55'], backwater: ['#0b1f4d', '#ff6fb0', '#0f8b8d', '#0a4a55'],
  snow: ['#0a1440', '#ff8cc3', '#4a6bd6', '#dfe8ff'], city: ['#070b24', '#ff2e88', '#1a2f80', '#0c1338'],
  river: ['#10204f', '#ff74b1', '#1d86c4', '#0d4a5c'], heritage: ['#141040', '#ff4d9a', '#4b4bbf', '#221d5c']
};

export default function Scene({ terrain = 'sea', className = '' }) {
  const [sky, glow, mid, deep] = P[terrain] || P.sea;
  const id = `sky-${terrain}`;
  const water = ['sea', 'backwater', 'river', 'city', 'heritage'].includes(terrain);
  return (
    <svg className={`scene ${className}`} viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${terrain} landscape`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky} /><stop offset="1" stopColor={glow} /></linearGradient></defs>
      <rect width="800" height="500" fill={`url(#${id})`} />
      <circle cx="560" cy="210" r="62" fill="#ffd9ea" opacity=".9" />
      <path d="M0 300 L130 170 L230 260 L350 130 L480 290 L610 200 L800 310 V500 H0Z" fill={mid} opacity=".75" />
      {terrain === 'snow' && <path d="M312 170 L350 130 L396 186 L370 176 L352 194 L336 174Z M100 200 L130 170 L164 201 L130 192Z" fill="#fff" />}
      <path d="M0 360 Q200 280 400 350 T800 330 V500 H0Z" fill={deep} />
      {water && <g><rect y="385" width="800" height="115" fill={mid} />
        {[400, 422, 446, 470].map((y, i) => <path key={y} d={`M${480 - i * 30} ${y}h${160 + i * 60}`} stroke="#ffc2dc" strokeWidth="3" opacity=".55" />)}</g>}
      {terrain === 'desert' && <path d="M0 420 Q220 340 430 420 T800 390 V500 H0Z" fill="#e0678c" />}
      {/* boutique hotel */}
      <g transform="translate(470 250)">
        <rect width="250" height="130" rx="4" fill="#0b0d1c" /><rect x="30" y="-55" width="150" height="55" fill="#141833" />
        <path d="M-10 0H265M20 -55H192" stroke="#ff2e88" strokeWidth="4" />
        {[20, 80, 140, 200].map((x) => <path key={x} d={`M${x} 130 v-60 a18 18 0 0 1 36 0 v60Z`} fill="#ffd08a" />)}
        {[45, 92, 139].map((x) => <rect key={x} x={x} y="-42" width="28" height="30" fill="#ffd08a" />)}
      </g>
      {[[70, 420, 1], [150, 455, .7], [755, 400, .8]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#07121f">
          {['hills', 'snow'].includes(terrain)
            ? <path d="M0-120 L40-40 H18 L52 30 H-52 L-18-40 H-40Z" />
            : <path d="M-4 60 Q10-20 0-90 L8-90 Q20-10 8 60Z M4-90 Q-40-125-75-80 Q-30-95 4-90 Q-20-145-55-140 Q-5-130 4-90 Q30-145 70-130 Q25-120 4-90 Q55-110 80-65 Q40-90 4-90Z" />}
        </g>
      ))}
    </svg>
  );
}
