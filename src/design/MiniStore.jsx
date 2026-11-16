import { CORNERS } from './options'
import { palette, productSectionList } from './build'
import { RADIUS, fontStack } from '../theme/tokens'

const HERO_PX = { medium: 62, large: 84, xl: 108 }

// A tiny drawing of the storefront built from the wizard answers, so the owner sees every choice straight away.
export default function MiniStore({ a }) {
  const p = palette(a)
  const r = Math.round(RADIUS[CORNERS[a.corners].radius] / 2.4)
  const font = fontStack(a.font).css
  const img = `linear-gradient(135deg, ${p.primary}, ${p.secondary})`
  const heroH = HERO_PX[a.heroHeight] || 84
  const centered = a.headerLayout === 'logo-center'
  const cols = a.columns
  const cardBox = a.cardStyle === 'minimal' ? {} : a.cardStyle === 'bordered' ? { border: `1px solid ${p.border}` } : { background: p.surface }
  const shadow = a.shadow === 'none' ? 'none' : a.shadow === 'subtle' ? '0 1px 3px rgba(0,0,0,.18)' : '0 6px 14px rgba(0,0,0,.28)'
  const carousel = a.display === 'carousel'
  const secs = productSectionList(a)
  const icon = (k) => a.icons[k] && <i key={k} className="ms-ic" style={{ background: p.muted }} />
  const btn = { borderRadius: a.corners === 'sharp' ? 2 : 99, background: p.primary }

  const card = (i) => (
    <div key={i} className="ms-card" style={{ ...cardBox, borderRadius: r, boxShadow: a.cardStyle === 'rounded' ? shadow : 'none', flex: carousel ? `0 0 ${100 / (cols + 0.45)}%` : undefined }}>
      <div className="ms-img" style={{ background: img, borderRadius: Math.max(r - 2, 1), opacity: 0.55 + (i % 3) * 0.15 }}>{a.cardShow.badge && i === 0 && <b style={{ background: p.text, color: p.background }}>NEW</b>}</div>
      <span style={{ background: p.text }} />
      {a.cardShow.rating && <em style={{ color: p.primary }}>★★★★</em>}
      {a.cardShow.addToCart && <u style={btn} />}
    </div>
  )

  return (
    <div className="ms" style={{ background: p.background, color: p.text, fontFamily: font, borderColor: p.border }}>
      <div className="ms-head" style={{ borderBottom: `1px solid ${p.border}`, justifyContent: centered ? 'center' : 'space-between', position: a.sticky ? 'sticky' : 'relative', background: p.background }}>
        <b>Your shop</b>
        {!centered && <div className="ms-nav"><i style={{ background: p.muted }} /><i style={{ background: p.muted }} /><i style={{ background: p.muted }} /></div>}
        <div className="ms-icons" style={centered ? { position: 'absolute', right: 8 } : undefined}>{['search', 'wishlist', 'account', 'cart'].map(icon)}</div>
      </div>

      {a.hero === 'image-background' ? (
        <div className="ms-hero bg" style={{ height: heroH, background: img }}>
          <div style={{ background: 'rgba(0,0,0,.45)' }} />
          <section><b>New season</b><u style={btn} /></section>
        </div>
      ) : (
        <div className="ms-hero" style={{ height: heroH, flexDirection: a.hero === 'image-left' ? 'row-reverse' : 'row' }}>
          <section style={{ flex: 1 }}><b>New season</b><span style={{ background: p.muted }} /><u style={btn} /></section>
          <div className="ms-himg" style={{ background: img, borderRadius: r, boxShadow: shadow }} />
        </div>
      )}

      <div className={`ms-cats ${a.categoriesRow === 'grid' ? 'grid' : ''}`}>
        {[0, 1, 2, 3, 4, 5].slice(0, a.categoriesRow === 'grid' ? 4 : 6).map((i) => <i key={i} style={{ background: img, opacity: 0.45 + (i % 3) * 0.15, borderRadius: r }} />)}
      </div>

      {secs.slice(0, 2).map((s) => (
        <div key={s.id} className="ms-sec">
          <small style={{ color: p.text }}>{s.label}</small>
          <div className={carousel ? 'ms-row car' : 'ms-row'} style={carousel ? undefined : { gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            {Array.from({ length: carousel ? cols + 1 : cols }, (_, i) => card(i))}
          </div>
        </div>
      ))}

      {a.sections.banner && <div className="ms-strip" style={{ background: img, borderRadius: r }}><b>Limited-time offer</b></div>}
      {a.sections.testimonials && <div className="ms-strip alt" style={{ background: p.surface, borderRadius: r, border: `1px solid ${p.border}` }}><span style={{ background: p.muted }} /></div>}
      {a.sections.newsletter && <div className="ms-strip alt" style={{ background: p.surface, borderRadius: r, border: `1px solid ${p.border}` }}><span style={{ background: p.muted, width: '55%' }} /><u style={btn} /></div>}
    </div>
  )
}
