import { useRef } from 'react'
import { useStore } from '../theme/ThemeProvider'

// Mouse position -> CSS vars (--mx/--my in -1..1, --sx/--sy in %). No re-render, just style updates.
export function useParallax() {
  const { reduceMotion, behaviour } = useStore()
  const ref = useRef(null)
  const on = !reduceMotion && behaviour.enable_hover_effects
  const onMove = (e) => {
    if (!on || !ref.current) return
    const el = ref.current, r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', (x * 2 - 1).toFixed(3)); el.style.setProperty('--my', (y * 2 - 1).toFixed(3))
    el.style.setProperty('--sx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--sy', `${(y * 100).toFixed(1)}%`)
  }
  const onLeave = () => { const el = ref.current; if (el) { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0) } }
  return { ref, onMouseMove: onMove, onMouseLeave: onLeave }
}
