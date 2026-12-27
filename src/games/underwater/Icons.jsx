import { useRef } from "react"
// Small glossy "3D" icons drawn as SVG (same look on every phone/PC, unlike emoji).
let n = 0
function Grad({ id, a, b }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  )
}
function useId() { const r = useRef(null); if (r.current === null) r.current = `uwi${n++}`; return r.current }


export function Arrow({ dir = 'up', size = 26 }) {
  const id = useId()
  const rot = { up: 0, right: 90, down: 180, left: 270 }[dir]
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" style={{ transform: `rotate(${rot}deg)` }}>
      <defs><Grad id={id} a="#9ff6ff" b="#1aa6c4" /></defs>
      <path d="M16 4 L28 22 H20 V28 H12 V22 H4 Z" fill="#0a5a70" transform="translate(0 1.5)" />
      <path d="M16 4 L28 22 H20 V28 H12 V22 H4 Z" fill={`url(#${id})`} stroke="#e8fdff" strokeWidth="1" strokeLinejoin="round" />
      <path d="M16 7 L9 18 H14 V12 Z" fill="#fff" opacity=".35" />
    </svg>
  )
}

export function Blast({ size = 40 }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#fff6a8" /><stop offset=".5" stopColor="#ffb02e" /><stop offset="1" stopColor="#e2531b" /></radialGradient>
      </defs>
      <path d="M24 3 L29 15 L42 10 L35 22 L46 28 L33 31 L36 44 L24 36 L12 44 L15 31 L2 28 L13 22 L6 10 L19 15 Z" fill="#8a2a0c" transform="translate(0 2)" />
      <path d="M24 3 L29 15 L42 10 L35 22 L46 28 L33 31 L36 44 L24 36 L12 44 L15 31 L2 28 L13 22 L6 10 L19 15 Z" fill={`url(#${id})`} stroke="#fff3c4" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="19" cy="17" r="4" fill="#fff" opacity=".5" />
    </svg>
  )
}

export function Hand({ size = 22 }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs><Grad id={id} a="#ffe0a3" b="#e8a24a" /></defs>
      <g stroke="#7a4a12" strokeWidth="1" strokeLinejoin="round" fill={`url(#${id})`}>
        <rect x="7" y="9" width="4" height="11" rx="2" />
        <rect x="11.5" y="4" width="4" height="16" rx="2" />
        <rect x="16" y="5" width="4" height="15" rx="2" />
        <rect x="20.5" y="9" width="4" height="11" rx="2" />
        <path d="M6 19 C6 27 11 29 15 29 C20 29 25 26 25 19 L25 17 L20 20 L12 20 L6 16 Z" />
        <path d="M6 16 C3 13 2 12 4 10 C6 9 8 12 10 16 Z" />
      </g>
      <path d="M13 6 V15" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function Tip({ size = 18 }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" style={{ verticalAlign: '-3px' }}>
      <defs><radialGradient id={id} cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#fffbd0" /><stop offset="1" stopColor="#ffb400" /></radialGradient></defs>
      <path d="M16 3 C9 3 6 8 6 12 C6 16 9 18 10 21 H22 C23 18 26 16 26 12 C26 8 23 3 16 3 Z" fill={`url(#${id})`} stroke="#8a5a00" strokeWidth="1" />
      <rect x="11" y="22.5" width="10" height="3" rx="1.5" fill="#9aa7b2" />
      <rect x="13" y="26.5" width="6" height="2.5" rx="1.2" fill="#6f7c88" />
    </svg>
  )
}
