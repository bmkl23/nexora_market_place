import { useEffect, useState } from 'react'
import Icon from './Icon'

// Auto-rotating hero with arrows + dots. Pauses on hover/focus; honours reduced motion.
export default function HeroCarousel({ slides }) {
  const [i, setI] = useState(0), [paused, setPaused] = useState(false)
  const n = slides.length
  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setI((x) => (x + 1) % n), 6500)
    return () => clearInterval(id)
  }, [paused, n])
  const go = (d) => setI((x) => (x + d + n) % n)

  return (
    <section className="hc" aria-roledescription="carousel" aria-label="Featured"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="hc-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, k) => (
          <div key={s.key} className={`hc-slide ${s.dark ? 'dark' : ''}`} style={{ background: s.bg }}
            role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`} aria-hidden={k !== i} {...(k !== i ? { inert: '' } : {})}>
            {s.content}
          </div>
        ))}
      </div>
      <button type="button" className="hc-arrow prev" aria-label="Previous slide" onClick={() => go(-1)}><Icon name="left" /></button>
      <button type="button" className="hc-arrow next" aria-label="Next slide" onClick={() => go(1)}><Icon name="right" /></button>
      <div className="hc-dots">{slides.map((s, k) => <button key={s.key} type="button" aria-label={`Go to slide ${k + 1}`} aria-current={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}</div>
    </section>
  )
}
