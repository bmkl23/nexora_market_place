import { useMemo } from 'react'

// Illustrations drawn in code (SVG). Same seed => same picture, so a product always keeps its look.
const PALS = [
  ['#4f46e5', '#7c3aed', '#c4b5fd'], ['#0284c7', '#0ea5e9', '#bae6fd'], ['#059669', '#14b8a6', '#a7f3d0'],
  ['#d97706', '#f59e0b', '#fde68a'], ['#db2777', '#f472b6', '#fbcfe8'], ['#6d28d9', '#4f46e5', '#ddd6fe'], ['#0f766e', '#0891b2', '#a5f3fc'],
]
const hash = (s = '') => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
let n = 0
const useUid = () => useMemo(() => `art${++n}`, [])

function Backdrop({ id, p, h }) {
  const r = (i, m) => ((h >>> i) % m)
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={p[0]} /><stop offset="1" stopColor={p[1]} /></linearGradient>
        <radialGradient id={`${id}r`} cx=".8" cy=".1" r=".7"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <pattern id={`${id}d`} width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#fff" opacity=".22" /></pattern>
      </defs>
      <rect width="400" height="240" fill={`url(#${id}g)`} />
      <rect width="400" height="240" fill={`url(#${id}d)`} />
      <rect width="400" height="240" fill={`url(#${id}r)`} />
      <circle cx={40 + r(3, 60)} cy={200 - r(5, 40)} r={70 + r(7, 30)} fill="#fff" opacity=".10" />
      <circle cx={350 - r(2, 50)} cy={30 + r(9, 40)} r={48 + r(4, 24)} fill="#fff" opacity=".12" />
    </>
  )
}

const Card = ({ x, y, w, h, r = 12, fill = '#fff', o = 0.96, shadow = true }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} opacity={o} style={shadow ? { filter: 'drop-shadow(0 10px 14px rgba(15,23,42,.22))' } : undefined} />
)

const SCENES = [
  // 0: dashboard
  (p) => (<>
    <Card x="62" y="38" w="276" h="170" />
    <rect x="62" y="38" width="276" height="24" rx="12" fill="#f1f5f9" /><rect x="62" y="50" width="276" height="12" fill="#f1f5f9" />
    {[78, 90, 102].map((x, i) => <circle key={x} cx={x} cy="50" r="3.5" fill={['#fca5a5', '#fcd34d', '#86efac'][i]} />)}
    <rect x="78" y="76" width="70" height="42" rx="8" fill={p[0]} opacity=".14" /><rect x="156" y="76" width="70" height="42" rx="8" fill={p[1]} opacity=".14" /><rect x="234" y="76" width="88" height="42" rx="8" fill={p[2]} opacity=".5" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={88 + i * 16} y={178 - [18, 34, 26, 46, 38, 56, 44][i]} width="9" height={[18, 34, 26, 46, 38, 56, 44][i]} rx="3" fill={p[i % 2]} opacity={0.85} />)}
    <path d="M206 186 C230 150 252 176 272 140 S310 150 322 128" fill="none" stroke={p[0]} strokeWidth="3.5" strokeLinecap="round" />
  </>),
  // 1: mobile app
  (p) => (<>
    <Card x="150" y="20" w="100" h="200" r="18" />
    <rect x="190" y="26" width="20" height="4" rx="2" fill="#e2e8f0" />
    <rect x="162" y="42" width="76" height="40" rx="9" fill={p[0]} opacity=".9" /><rect x="170" y="52" width="36" height="6" rx="3" fill="#fff" opacity=".9" /><rect x="170" y="64" width="54" height="5" rx="2.5" fill="#fff" opacity=".6" />
    {[92, 124, 156].map((y, i) => <g key={y}><rect x="162" y={y} width="76" height="26" rx="8" fill="#f1f5f9" /><circle cx="176" cy={y + 13} r="7" fill={p[i % 2]} opacity=".8" /><rect x="188" y={y + 8} width="38" height="5" rx="2.5" fill="#cbd5e1" /><rect x="188" y={y + 16} width="24" height="4" rx="2" fill="#e2e8f0" /></g>)}
    <rect x="162" y="190" width="76" height="18" rx="9" fill={p[1]} />
    <Card x="48" y="70" w="86" h="46" r="12" /><rect x="58" y="82" width="26" height="6" rx="3" fill={p[0]} /><rect x="58" y="94" width="60" height="5" rx="2.5" fill="#cbd5e1" /><rect x="58" y="103" width="40" height="5" rx="2.5" fill="#e2e8f0" />
    <Card x="268" y="128" w="84" h="44" r="12" /><circle cx="286" cy="150" r="9" fill={p[1]} opacity=".85" /><rect x="302" y="142" width="40" height="5" rx="2.5" fill="#cbd5e1" /><rect x="302" y="152" width="28" height="5" rx="2.5" fill="#e2e8f0" />
  </>),
  // 2: code editor
  (p) => (<>
    <Card x="54" y="36" w="292" h="172" r="14" fill="#0f172a" o=".94" />
    {[72, 86, 100].map((x, i) => <circle key={x} cx={x} cy="52" r="4" fill={['#f87171', '#fbbf24', '#4ade80'][i]} />)}
    {[[0, 70, '#a78bfa'], [14, 110, '#38bdf8'], [14, 80, '#f9a8d4'], [28, 120, '#86efac'], [28, 60, '#fcd34d'], [14, 90, '#38bdf8'], [0, 50, '#a78bfa'], [14, 140, '#94a3b8'], [14, 64, '#f9a8d4']].map(([ind, w, c], i) => (
      <g key={i}><rect x="72" y={72 + i * 15} width="16" height="6" rx="3" fill="#475569" opacity=".6" /><rect x={98 + ind} y={72 + i * 15} width={w} height="6" rx="3" fill={c} opacity=".9" /></g>
    ))}
    <rect x="258" y="62" width="76" height="60" rx="10" fill="#fff" opacity=".08" />
    <path d="M272 108 L284 92 L296 100 L322 74" fill="none" stroke={p[2]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </>),
  // 3: network
  (p) => (<>
    {[[200, 120, 90, 52], [200, 120, 312, 70], [200, 120, 84, 186], [200, 120, 318, 188], [90, 52, 156, 24], [312, 70, 352, 130], [84, 186, 152, 218]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="4 5" />)}
    {[[90, 52], [312, 70], [84, 186], [318, 188], [156, 24], [352, 130], [152, 218]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={i < 4 ? 16 : 9} fill="#fff" opacity={i < 4 ? 0.95 : 0.7} />)}
    {[[90, 52], [312, 70], [84, 186], [318, 188]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="7" fill={p[i % 2]} />)}
    <circle cx="200" cy="120" r="44" fill="#fff" style={{ filter: 'drop-shadow(0 12px 16px rgba(15,23,42,.25))' }} />
    <path d="M182 128 a14 14 0 0 1 4-24 a18 18 0 0 1 34 4 a12 12 0 0 1 0 20 Z" fill={p[0]} opacity=".9" />
    <path d="M200 112 v18 M193 122 l7 -8 l7 8" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </>),
  // 4: map / fleet
  (p) => (<>
    <Card x="50" y="34" w="300" h="176" r="16" />
    <rect x="50" y="34" width="300" height="176" rx="16" fill={p[2]} opacity=".25" />
    {[78, 118, 158].map((y) => <line key={y} x1="50" y1={y} x2="350" y2={y} stroke="#fff" strokeWidth="6" opacity=".8" />)}
    {[110, 170, 230, 290].map((x) => <line key={x} x1={x} y1="34" x2={x} y2="210" stroke="#fff" strokeWidth="6" opacity=".8" />)}
    <path d="M80 190 C120 150 150 180 190 130 S270 120 320 70" fill="none" stroke={p[0]} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 10" />
    <circle cx="80" cy="190" r="9" fill="#fff" stroke={p[0]} strokeWidth="4" />
    <g transform="translate(320 56)"><path d="M0 22 C-14 4 -12 -12 0 -12 C12 -12 14 4 0 22Z" fill={p[1]} /><circle cx="0" cy="-2" r="5" fill="#fff" /></g>
    <Card x="156" y="82" w="86" h="34" r="10" /><rect x="166" y="92" width="22" height="14" rx="3" fill={p[0]} /><rect x="194" y="94" width="38" height="5" rx="2.5" fill="#cbd5e1" /><rect x="194" y="103" width="26" height="4" rx="2" fill="#e2e8f0" />
  </>),
  // 5: analytics
  (p) => (<>
    <Card x="60" y="36" w="280" h="170" />
    <circle cx="140" cy="116" r="40" fill="none" stroke="#e2e8f0" strokeWidth="16" />
    <circle cx="140" cy="116" r="40" fill="none" stroke={p[0]} strokeWidth="16" strokeDasharray="150 251" strokeLinecap="round" transform="rotate(-90 140 116)" />
    <circle cx="140" cy="116" r="40" fill="none" stroke={p[1]} strokeWidth="16" strokeDasharray="52 251" strokeDashoffset="-158" strokeLinecap="round" transform="rotate(-90 140 116)" />
    <text x="140" y="122" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">68%</text>
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x="208" y={70 + i * 30} width="110" height="8" rx="4" fill="#eef2f7" /><rect x="208" y={70 + i * 30} width={[96, 70, 84, 46][i]} height="8" rx="4" fill={p[i % 2]} opacity=".9" /><rect x="208" y={84 + i * 30} width="40" height="5" rx="2.5" fill="#cbd5e1" /></g>)}
  </>),
]

// Picture for a product card without a real photo.
export function ProductArt({ seed, category }) {
  const id = useUid(), h = hash(`${seed}${category || ''}`)
  const p = PALS[h % PALS.length], scene = SCENES[(h >>> 3) % SCENES.length]
  return (
    <svg className="tm-art" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">
      <Backdrop id={id} p={p} h={h} />
      {scene(p)}
    </svg>
  )
}

// Large illustration for the login / register side panel and the Tech home hero.
export function AuthArt({ variant = 'login', hero = false }) {
  const id = useUid()
  const p = variant === 'register' ? PALS[2] : variant === 'hero' ? PALS[0] : PALS[5]
  return (
    <svg className={`tm-authart${hero ? ' tm-heroart' : ''}`} viewBox={hero ? '0 0 560 440' : '0 0 440 600'} preserveAspectRatio={hero ? 'xMidYMid meet' : 'xMidYMid slice'} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={p[0]} /><stop offset="1" stopColor={p[1]} /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor={p[2]} /><stop offset="1" stopColor="#fff" /></linearGradient>
        <pattern id={`${id}p`} width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill={p[0]} opacity=".22" /></pattern>
        <filter id={`${id}s`} x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#1e1b4b" floodOpacity=".22" /></filter>
      </defs>
      {!hero && <><rect width="440" height="600" fill={`url(#${id}b)`} opacity=".5" /><rect width="440" height="600" fill={`url(#${id}p)`} /></>}
      <circle cx={hero ? 430 : 380} cy={hero ? 90 : 130} r={hero ? 150 : 130} fill={p[1]} opacity=".18" />
      <circle cx={hero ? 120 : 50} cy={hero ? 380 : 470} r={hero ? 130 : 150} fill={p[0]} opacity=".14" />
      <g transform={hero ? 'translate(70 40)' : 'translate(36 190) rotate(-4 180 120)'} filter={`url(#${id}s)`}>
        <rect width={hero ? 380 : 330} height={hero ? 250 : 220} rx="20" fill="#fff" />
        <rect width={hero ? 380 : 330} height="34" rx="20" fill="#f1f5f9" /><rect y="18" width={hero ? 380 : 330} height="16" fill="#f1f5f9" />
        {[18, 34, 50].map((x, i) => <circle key={x} cx={x} cy="17" r="4.5" fill={['#fca5a5', '#fcd34d', '#86efac'][i]} />)}
        <rect x="18" y="54" width="86" height="54" rx="10" fill={p[0]} opacity=".14" /><rect x="114" y="54" width="86" height="54" rx="10" fill={p[1]} opacity=".14" /><rect x="210" y="54" width={hero ? 150 : 100} height="54" rx="10" fill={p[2]} opacity=".55" />
        <rect x="28" y="66" width="34" height="7" rx="3.5" fill={p[0]} /><rect x="28" y="80" width="54" height="9" rx="4.5" fill={p[0]} opacity=".5" />
        <rect x="124" y="66" width="34" height="7" rx="3.5" fill={p[1]} /><rect x="124" y="80" width="54" height="9" rx="4.5" fill={p[1]} opacity=".5" />
        <path d={hero ? 'M20 200 C70 150 110 190 160 150 S250 170 290 120 S340 110 362 90' : 'M20 190 C60 150 100 180 140 146 S210 160 250 120 S290 110 312 96'} fill="none" stroke={p[0]} strokeWidth="4" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={24 + i * 20} y={(hero ? 232 : 212) - [14, 24, 18, 32, 26, 38][i]} width="10" height={[14, 24, 18, 32, 26, 38][i]} rx="3" fill={p[1]} opacity=".35" />)}
      </g>
      {/* floating cards */}
      <g transform={hero ? 'translate(20 20)' : 'translate(36 92)'} filter={`url(#${id}s)`}>
        <rect width="170" height="56" rx="14" fill="#fff" /><circle cx="30" cy="28" r="15" fill="#d1fae5" /><path d="M23 28 l5 5 l9 -10" fill="none" stroke="#047857" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="55" y="16" width="86" height="8" rx="4" fill="#0f172a" opacity=".85" /><rect x="55" y="32" width="64" height="6" rx="3" fill="#94a3b8" />
      </g>
      <g transform={hero ? 'translate(360 300)' : 'translate(228 420)'} filter={`url(#${id}s)`}>
        <rect width="170" height="64" rx="14" fill="#fff" /><rect x="14" y="14" width="38" height="36" rx="10" fill={p[0]} opacity=".15" />
        <path d="M24 38 l8 -12 l6 8 l6 -10" fill="none" stroke={p[0]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="62" y="16" width="30" height="6" rx="3" fill="#94a3b8" /><text x="62" y="44" fontSize="17" fontWeight="800" fill="#0f172a">2,000,000</text>
      </g>
      <g transform={hero ? 'translate(400 60)' : 'translate(290 150)'} filter={`url(#${id}s)`}>
        <rect width="120" height="46" rx="23" fill={p[0]} /><circle cx="24" cy="23" r="12" fill="#fff" opacity=".25" /><path d="M18 24 l4 4 l8 -9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="44" y="14" width="58" height="7" rx="3.5" fill="#fff" opacity=".95" /><rect x="44" y="26" width="40" height="6" rx="3" fill="#fff" opacity=".6" />
      </g>
      {!hero && (
        <g transform="translate(250 80)" filter={`url(#${id}s)`}>
          <rect width="130" height="86" rx="14" fill="#0f172a" />
          {[[12, 20, 50, '#a78bfa'], [24, 36, 70, '#38bdf8'], [24, 52, 44, '#f9a8d4'], [12, 68, 60, '#86efac']].map(([x, y, w, c], i) => <rect key={i} x={x} y={y} width={w} height="6" rx="3" fill={c} />)}
        </g>
      )}
    </svg>
  )
}
