import { useEffect, useState } from 'react'

// Light, colourful background for the Game Hub: white base, vibrant blobs, soft game doodles and real photos.
// Photos: put your own at /public/hub/bg-1.jpg, bg-2.jpg, bg-3.jpg (used first), otherwise the Unsplash links below.
// Override with VITE_HUB_BG_IMAGES="https://a.jpg,https://b.jpg,https://c.jpg". A photo that fails to load is simply skipped.
const Q = '?auto=format&fit=crop&w=1000&q=70'
const U = (id) => `https://images.unsplash.com/${id}${Q}`
const FALLBACK = [
  [U('photo-1511512578047-dfb367046420')], // gaming
  [U('photo-1441986300917-64674bd600d8')], // shop interior
  [U('photo-1493711662062-fa541adb3fc8')], // controller
]
const FROM_ENV = (import.meta.env.VITE_HUB_BG_IMAGES || '').split(',').map((s) => s.trim()).filter(Boolean)

function useFirstLoaded(list) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    let dead = false
    ;(async () => {
      for (const u of list) {
        const ok = await new Promise((res) => { const im = new Image(); im.onload = () => res(true); im.onerror = () => res(false); im.src = u })
        if (ok && !dead) { setSrc(u); return }
      }
    })()
    return () => { dead = true }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return src
}

function Photo({ i, list }) {
  const src = useFirstLoaded(list)
  return <i className={`hub-ph p${i} ${src ? 'on' : ''}`} style={src ? { backgroundImage: `url(${src})` } : undefined} />
}

export default function HubBg() {
  return (
    <div className="hub-bg" aria-hidden="true">
      <div className="hub-photos">
        {[0, 1, 2].map((i) => <Photo key={i} i={i} list={[`/hub/bg-${i + 1}.jpg`, ...(FROM_ENV[i] ? [FROM_ENV[i]] : FALLBACK[i])]} />)}
      </div>
      <b className="hub-blob a" /><b className="hub-blob b" /><b className="hub-blob c" /><b className="hub-blob d" />
      <svg className="hub-doodles" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#7c4dff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".28">
          <path transform="translate(80 120) rotate(-14)" d="M20 20h90c22 0 36 18 42 46l8 40c3 16-18 24-30 12l-18-20H38l-18 20c-12 12-33 4-30-12l8-40c6-28 8-46 22-46z" />
          <path transform="translate(1180 640) rotate(12)" d="M20 20h90c22 0 36 18 42 46l8 40c3 16-18 24-30 12l-18-20H38l-18 20c-12 12-33 4-30-12l8-40c6-28 8-46 22-46z" />
        </g>
        <g fill="none" stroke="#ff7a30" strokeWidth="3" strokeLinejoin="round" opacity=".32">
          <rect x="1180" y="120" width="86" height="86" rx="18" transform="rotate(16 1223 163)" />
          <rect x="150" y="700" width="70" height="70" rx="14" transform="rotate(-18 185 735)" />
        </g>
        <g fill="#18c28b" opacity=".3"><circle cx="1230" cy="150" r="6" /><circle cx="1255" cy="175" r="6" /><circle cx="1205" cy="175" r="6" /><circle cx="170" cy="720" r="5" /><circle cx="200" cy="750" r="5" /></g>
        <g fill="#ff4fa3" opacity=".28"><path d="M720 70l14 30 33 4-24 23 6 33-29-16-29 16 6-33-24-23 33-4z" /><path d="M360 560l10 21 23 3-17 16 4 23-20-11-20 11 4-23-17-16 23-3z" /><path d="M1010 780l10 21 23 3-17 16 4 23-20-11-20 11 4-23-17-16 23-3z" /></g>
        <g fill="#22b8ff" opacity=".3"><path d="M520 140l36 62h-72z" /><circle cx="1330" cy="430" r="30" /><rect x="60" y="430" width="44" height="44" rx="10" transform="rotate(20 82 452)" /></g>
      </svg>
    </div>
  )
}
