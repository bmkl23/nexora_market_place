import { useEffect, useRef } from 'react'

// Small interactive 3D objects for the Play & Save cards (a gift box and a game pad).
// They float and slowly spin; when the pointer is over the parent card they turn to follow it.
// three r128 is loaded only when a card is on screen, and nothing is drawn if WebGL is unavailable.
const mat = (T, color, rough = 0.4, metal = 0.15) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal })

function gift(T) {
  const g = new T.Group()
  const box = (w, h, d, m, y) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.y = y; g.add(b); return b }
  const gold = mat(T, 0xf59e0b, 0.35), dark = mat(T, 0xd97706, 0.35), rib = mat(T, 0x4f46e5, 0.25, 0.3)
  box(1.6, 1.2, 1.6, gold, -0.2); box(1.82, 0.4, 1.82, dark, 0.6)
  box(0.32, 1.22, 1.62, rib, -0.2); box(1.62, 1.22, 0.32, rib, -0.2)
  box(0.32, 0.42, 1.84, rib, 0.6); box(1.84, 0.42, 0.32, rib, 0.6)
  ;[-1, 1].forEach((s) => {
    const loop = new T.Mesh(new T.TorusGeometry(0.34, 0.1, 14, 32), rib)
    loop.position.set(s * 0.34, 1.02, 0); loop.rotation.z = s * -0.55; loop.scale.set(1, 1.25, 1); g.add(loop)
  })
  const knot = new T.Mesh(new T.SphereGeometry(0.15, 20, 16), rib); knot.position.y = 0.9; g.add(knot)
  g.rotation.x = 0.28
  return g
}

function pad(T) {
  const g = new T.Group()
  const add = (geo, m, x, y, z, s) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...s); g.add(o); return o }
  const body = mat(T, 0x2f2b6b, 0.35, 0.3), top = mat(T, 0x4338ca, 0.3, 0.35), white = mat(T, 0xf1f5f9, 0.5, 0.05), black = mat(T, 0x0f172a, 0.6, 0.2)
  const sph = new T.SphereGeometry(1, 36, 24)
  add(sph, body, 0, 0, 0, [2.05, 0.58, 1.08])
  add(sph, body, -1.3, -0.1, 0.45, [0.7, 0.5, 1.0]).rotation.y = 0.35
  add(sph, body, 1.3, -0.1, 0.45, [0.7, 0.5, 1.0]).rotation.y = -0.35
  add(sph, top, 0, 0.14, 0, [1.7, 0.4, 0.86])
  add(new T.BoxGeometry(0.52, 0.14, 0.17), white, -1.0, 0.5, 0.0); add(new T.BoxGeometry(0.17, 0.14, 0.52), white, -1.0, 0.5, 0.0)
  ;[[0xf43f5e, 1.0, -0.26], [0x22c55e, 1.0, 0.26], [0x3b82f6, 0.74, 0], [0xfacc15, 1.26, 0]].forEach(([c, x, z]) => add(new T.SphereGeometry(0.12, 18, 14), mat(T, c, 0.3, 0.2), x, 0.5, z))
  ;[-0.42, 0.42].forEach((x) => { add(new T.CylinderGeometry(0.19, 0.19, 0.1, 24), black, x, 0.44, 0.4); add(new T.SphereGeometry(0.14, 16, 12), white, x, 0.52, 0.4, [1, 0.6, 1]) })
  g.rotation.x = 0.55
  return g
}

export default function Model3D({ kind = 'gift' }) {
  const host = useRef(null)
  useEffect(() => {
    let dead = false, stop = () => {}
    ;(async () => {
      let T
      try { T = await import('three128') } catch { return }
      const el = host.current
      if (dead || !el) return
      let R
      try { R = new T.WebGLRenderer({ antialias: true, alpha: true }) } catch { return }
      R.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
      el.appendChild(R.domElement)
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.1, 50)
      cam.position.set(0, 1.4, 7.2); cam.lookAt(0, 0.1, 0)
      scene.add(new T.AmbientLight(0xffffff, 0.75))
      const key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(3, 5, 5); scene.add(key)
      const rim = new T.PointLight(0xa78bfa, 1.1, 20); rim.position.set(-4, -1, 3); scene.add(rim)
      const model = kind === 'pad' ? pad(T) : gift(T)
      const root = new T.Group(); root.add(model); scene.add(root)

      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      let base = 0.5, offY = 0, offX = 0, tY = 0, tX = 0, hover = false, raf = 0
      const card = el.closest('.play-card') || el
      const move = (e) => {
        const r = card.getBoundingClientRect()
        tY = ((e.clientX - r.left) / r.width - 0.5) * 2.4; tX = ((e.clientY - r.top) / r.height - 0.5) * 0.9; hover = true
      }
      const leave = () => { hover = false; tY = 0; tX = 0 }
      card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave)

      const fit = () => { const w = el.clientWidth || 200, h = el.clientHeight || 200; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
      const ro = new ResizeObserver(fit); ro.observe(el); fit()
      R.domElement.style.cssText = 'width:100%;height:100%;display:block'

      const loop = (t) => {
        if (!calm && !hover) base += 0.008
        offY += (tY - offY) * 0.1; offX += (tX - offX) * 0.1
        root.rotation.y = base + offY; root.rotation.x = offX
        root.position.y = calm ? 0 : Math.sin(t / 700) * 0.09
        R.render(scene, cam); raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
      stop = () => {
        cancelAnimationFrame(raf); ro.disconnect()
        card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave)
        scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.() })
        R.dispose(); R.domElement.remove()
      }
    })()
    return () => { dead = true; stop() }
  }, [kind])
  return <div ref={host} className="m3d" aria-hidden="true" />
}
