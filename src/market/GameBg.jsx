// Fixed, code-drawn game-themed background for the Game Hub (/play).
export default function GameBg() {
  return (
    <div className="gm-bg" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="gmA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0b1020" /><stop offset=".55" stopColor="#1b1450" /><stop offset="1" stopColor="#0f3d5e" /></linearGradient>
          <radialGradient id="gmB" cx=".8" cy=".15" r=".6"><stop offset="0" stopColor="#a855f7" stopOpacity=".55" /><stop offset="1" stopColor="#a855f7" stopOpacity="0" /></radialGradient>
          <radialGradient id="gmC" cx=".1" cy=".9" r=".55"><stop offset="0" stopColor="#06b6d4" stopOpacity=".45" /><stop offset="1" stopColor="#06b6d4" stopOpacity="0" /></radialGradient>
          <pattern id="gmG" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#fff" strokeOpacity=".05" /></pattern>
        </defs>
        <rect width="1440" height="900" fill="url(#gmA)" />
        <rect width="1440" height="900" fill="url(#gmB)" /><rect width="1440" height="900" fill="url(#gmC)" />
        <rect width="1440" height="900" fill="url(#gmG)" />
        {/* controller */}
        <g transform="translate(980 520) rotate(-12)" opacity=".16" fill="#fff">
          <path d="M60 40h240c50 0 80 40 96 110l22 110c8 40-40 60-70 30l-50-52H112l-50 52c-30 30-78 10-70-30l22-110C30 80 10 40 60 40z" />
        </g>
        <g transform="translate(1010 560) rotate(-12)" fill="#0b1020" opacity=".55"><rect x="40" y="60" width="14" height="46" rx="4" /><rect x="24" y="76" width="46" height="14" rx="4" /><circle cx="300" cy="72" r="11" /><circle cx="330" cy="98" r="11" /></g>
        {/* dice, pawns, shapes */}
        <g opacity=".14" fill="none" stroke="#fff" strokeWidth="3"><rect x="140" y="140" width="110" height="110" rx="20" transform="rotate(14 195 195)" /><circle cx="170" cy="170" r="7" fill="#fff" /><circle cx="220" cy="220" r="7" fill="#fff" /><circle cx="195" cy="195" r="7" fill="#fff" /></g>
        <g opacity=".12" fill="#fff"><path d="M1160 140l40 70h-80z" /><circle cx="1290" cy="300" r="34" /><rect x="240" y="640" width="70" height="70" rx="14" transform="rotate(-18 275 675)" /><path d="M520 120l16 34 38 5-28 26 7 37-33-18-33 18 7-37-28-26 38-5z" /></g>
        {[[300, 80], [700, 200], [1100, 60], [420, 420], [900, 380], [1300, 620], [160, 520], [640, 760], [1180, 800]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 + 1.5} fill="#fff" opacity=".5" />)}
        <path d="M0 780c180-60 340-40 520 10s380 80 560 20 260-50 360-10v100H0z" fill="#0b1020" opacity=".45" />
      </svg>
    </div>
  )
}
