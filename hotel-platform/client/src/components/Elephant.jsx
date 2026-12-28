// Our own mascot: a little elephant bellboy. Covers its eyes while a password is typed.
export default function Elephant({ hide = false }) {
  return (
    <svg viewBox="0 0 220 260" className="elephant" role="img" aria-label="Little elephant bellboy mascot">
      <ellipse cx="110" cy="248" rx="70" ry="9" fill="#000" opacity=".18" />
      <path d="M62 170 Q110 148 158 170 L166 232 Q110 250 54 232Z" fill="#1b2a6b" />
      {[184, 202, 220].map((y) => <circle key={y} cx="110" cy={y} r="5" fill="#ffd36e" />)}
      <rect x="70" y="228" width="30" height="20" rx="9" fill="#8fa6d8" /><rect x="120" y="228" width="30" height="20" rx="9" fill="#8fa6d8" />
      <ellipse cx="42" cy="108" rx="38" ry="48" fill="#8fa6d8" /><ellipse cx="42" cy="108" rx="23" ry="32" fill="#ffaccf" />
      <ellipse cx="178" cy="108" rx="38" ry="48" fill="#8fa6d8" /><ellipse cx="178" cy="108" rx="23" ry="32" fill="#ffaccf" />
      <circle cx="110" cy="108" r="62" fill="#a9bde8" />
      <path d="M98 128 Q96 180 126 184 Q146 184 142 166 Q136 174 128 170 Q118 164 122 128Z" fill="#a9bde8" />
      <circle cx="88" cy="104" r="9" fill="#0b0d1c" /><circle cx="132" cy="104" r="9" fill="#0b0d1c" />
      <circle cx="91" cy="101" r="3" fill="#fff" /><circle cx="135" cy="101" r="3" fill="#fff" />
      <circle cx="72" cy="128" r="9" fill="#ff2e88" opacity=".45" /><circle cx="148" cy="128" r="9" fill="#ff2e88" opacity=".45" />
      <path d="M72 58 Q110 30 148 58 L144 70 Q110 52 76 70Z" fill="#ff2e88" /><rect x="86" y="36" width="48" height="20" rx="8" fill="#ff2e88" />
      <path d="M70 163 Q110 184 150 163 L146 176 Q128 188 116 186 L112 206 L98 183 Q80 180 74 175Z" fill="#ff2e88" />
      <g className={`paws ${hide ? 'up' : ''}`} fill="#8fa6d8" stroke="#6c83b8" strokeWidth="2">
        <ellipse cx="82" cy="196" rx="20" ry="17" /><ellipse cx="138" cy="196" rx="20" ry="17" />
      </g>
    </svg>
  );
}

export function CottageGarden() {
  const flowers = Array.from({ length: 46 }, (_, i) => [((i * 137) % 790) + 5, 410 + ((i * 53) % 85), ['#ff2e88', '#fff', '#ffd36e', '#7aa2ff'][i % 4]]);
  return (
    <svg className="scene" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cottage garden with green hills">
      <rect width="800" height="500" fill="#bfe3ff" />
      <g fill="#fff" opacity=".9"><ellipse cx="520" cy="80" rx="80" ry="24" /><ellipse cx="565" cy="66" rx="48" ry="28" /><ellipse cx="710" cy="140" rx="60" ry="18" /></g>
      <path d="M0 300 Q180 190 400 280 T800 240 V500 H0Z" fill="#9ccf7a" /><path d="M0 350 Q250 270 500 350 T800 330 V500 H0Z" fill="#74b65b" />
      <g transform="translate(40 110)">
        <rect y="100" width="300" height="200" fill="#fff0d6" /><path d="M-25 110 L150 -10 L325 110Z" fill="#a8492f" />
        <path d="M95 110 L150 55 L205 110Z" fill="#fff0d6" stroke="#6b3d22" strokeWidth="7" />
        {[30, 210].map((x) => <g key={x}><rect x={x} y="140" width="60" height="60" fill="#8fc7ee" stroke="#6b3d22" strokeWidth="6" /><path d={`M${x + 30} 140v60M${x} 170h60`} stroke="#6b3d22" strokeWidth="4" /><rect x={x - 4} y="202" width="68" height="12" fill="#c2527a" /></g>)}
        <path d="M115 300 v-85 a35 35 0 0 1 70 0 v85Z" fill="#8a5530" /><path d="M100 192h100l12 22H88Z" fill="#ffd36e" />
      </g>
      <path d="M175 410 Q260 440 250 500 H390 Q350 430 215 410Z" fill="#e6cfa3" />
      {[380, 700, 760].map((x) => <g key={x}><rect x={x - 6} y="290" width="12" height="80" fill="#6b3d22" /><circle cx={x} cy="270" r="45" fill="#3f8a45" /></g>)}
      {flowers.map(([x, y, c], i) => <g key={i}><path d={`M${x} ${y}v14`} stroke="#2f6d35" strokeWidth="3" /><circle cx={x} cy={y} r="6" fill={c} /></g>)}
    </svg>
  );
}
