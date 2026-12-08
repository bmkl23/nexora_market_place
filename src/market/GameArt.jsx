// Original poster-style artwork for the Game Hub tiles (drawn in code).
export default function GameArt({ kind }) {
  const g = kind === 'offers'
  const id = `ga-${kind}`
  return (
    <svg className="gp-art" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={g ? '#7c2d12' : '#1e1b4b'} /><stop offset=".5" stopColor={g ? '#be185d' : '#4c1d95'} /><stop offset="1" stopColor={g ? '#f59e0b' : '#0e7490'} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx=".7" cy=".35" r=".55"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset="1" stopColor="#f59e0b" /></linearGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${id}-bg)`} />
      <rect width="640" height="400" fill={`url(#${id}-glow)`} />
      {/* rays */}
      <g opacity=".12" fill="#fff">{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M440 170 L${-60 + i * 110} 0 L${10 + i * 110} 0Z`} />)}</g>
      {g ? (
        <>
          {/* coupon ticket + gift + coins */}
          <g transform="translate(120 120) rotate(-10)">
            <path d="M0 20a20 20 0 0 1 20-20h260a20 20 0 0 1 20 20v34a14 14 0 0 0 0 28v34a20 20 0 0 1-20 20H20a20 20 0 0 1-20-20V82a14 14 0 0 0 0-28z" fill="#fff" opacity=".96" />
            <path d="M210 8v136" stroke="#e5e7eb" strokeWidth="3" strokeDasharray="6 7" />
            <text x="24" y="70" fontSize="58" fontWeight="900" fill="#be185d" fontFamily="Inter,system-ui">50%</text>
            <text x="26" y="108" fontSize="20" fontWeight="800" fill="#475569" fontFamily="Inter,system-ui" letterSpacing="3">OFF · WIN IT</text>
            <circle cx="255" cy="76" r="26" fill="url(#ga-offers-gold)" /><path d="M244 78l8 8 14-16" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g transform="translate(400 190)"><rect width="140" height="110" rx="14" fill="#fbbf24" /><rect y="34" width="140" height="22" fill="#7c3aed" opacity=".9" /><rect x="58" width="24" height="110" fill="#7c3aed" opacity=".9" /><path d="M70 0C40-34 6-8 40 4M70 0C100-34 134-8 100 4" fill="none" stroke="#7c3aed" strokeWidth="14" strokeLinecap="round" /></g>
          {[[360, 120, 24], [560, 140, 18], [520, 330, 22], [90, 330, 16]].map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r} fill="url(#ga-offers-gold)" /><circle cx={x} cy={y} r={r * 0.62} fill="none" stroke="#b45309" strokeWidth="3" opacity=".6" /></g>)}
        </>
      ) : (
        <>
          {/* forest silhouette + ring + wheel + pad */}
          <path d="M0 400V300l40-70 36 60 44-96 46 100 40-60 50 90 56-120 54 120 44-70 50 90 60-110 50 90 70-80v146z" fill="#0b1020" opacity=".7" />
          <path d="M0 400V330l60-50 50 40 70-70 70 76 60-44 80 66 70-60 60 50 60-40 60 30v72z" fill="#020617" opacity=".85" />
          <g transform="translate(430 130)">
            <circle r="86" fill="none" stroke="#67e8f9" strokeWidth="10" opacity=".9" /><circle r="86" fill="none" stroke="#fff" strokeWidth="2" opacity=".7" /><circle r="58" fill="none" stroke="#a78bfa" strokeWidth="6" strokeDasharray="14 10" />
            {[0, 60, 120, 180, 240, 300].map((a, i) => <path key={a} d={`M0 0L${Math.cos(a * Math.PI / 180) * 40} ${Math.sin(a * Math.PI / 180) * 40}`} stroke={['#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#fbbf24'][i]} strokeWidth="5" strokeLinecap="round" />)}
          </g>
          <g transform="translate(110 130) rotate(-8)">
            <path d="M40 30h170c36 0 58 30 70 82l16 82c6 30-30 44-52 22l-34-38H70l-34 38c-22 22-58 8-52-22l16-82C12 60 4 30 40 30z" fill="#0f172a" />
            <path d="M40 30h170c36 0 58 30 70 82l16 82c6 30-30 44-52 22l-34-38H70l-34 38c-22 22-58 8-52-22l16-82C12 60 4 30 40 30z" fill="none" stroke="#a5f3fc" strokeWidth="3" opacity=".6" />
            <rect x="52" y="76" width="12" height="40" rx="3" fill="#fff" /><rect x="38" y="90" width="40" height="12" rx="3" fill="#fff" />
            {[[200, 80, '#f472b6'], [226, 100, '#fbbf24'], [200, 118, '#34d399'], [174, 100, '#60a5fa']].map(([x, y, c]) => <circle key={x + c} cx={x} cy={y} r="10" fill={c} />)}
          </g>
          {[[60, 60], [300, 40], [590, 70], [250, 250], [600, 260]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 9}l3 6 6 3-6 3-3 6-3-6-6-3 6-3z`} fill="#fff" opacity=".8" />)}
        </>
      )}
      <rect width="640" height="400" fill="#000" opacity=".04" />
    </svg>
  )
}
