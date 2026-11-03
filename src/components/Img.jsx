import { useState } from 'react'
import Art from './Art'

export const isUrl = (s) => typeof s === 'string' && /^(https?:)?\/\/|^data:|^\//.test(s)

// Real image when a URL is given; if it fails to load, theme-coloured procedural art stays in its place.
export default function Img({ src, alt = '', seed = 0, fit = 'cover' }) {
  const [bad, setBad] = useState(false)
  if (isUrl(src) && !bad) return <img src={src} alt={alt} loading="lazy" draggable={false} style={{ objectFit: fit }} onError={() => setBad(true)} />
  return <Art seed={seed} />
}
