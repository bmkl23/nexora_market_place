import { useRef, useState } from 'react'
import { useOwnerView } from './OwnerView'
import { useShopBg, setShopBg, imageToDataUrl } from './shopBg'

// Wraps the hero area: shows the owner's background image behind it, and gives the owner a pencil to change it.
export default function HeroBg({ shopId, children }) {
  const ov = useOwnerView()
  const bg = useShopBg(shopId)
  const ref = useRef(null)
  const [err, setErr] = useState('')
  const editable = !!ov?.owner && !ov?.asShopper
  const pick = async (f) => {
    if (!f) return
    setErr('')
    try { setShopBg(shopId, await imageToDataUrl(f)) } catch (e) { setErr(e.message || 'Could not use that image.') }
    if (ref.current) ref.current.value = ''
  }
  return (
    <div className={`hero-bg ${bg ? 'has-bg' : ''}`}>
      {bg && <div className="hero-bg-img" aria-hidden="true" style={{ backgroundImage: `url(${bg})` }} />}
      {editable && (
        <div className="hero-bg-tools">
          <button type="button" className="hero-bg-btn" aria-label="Change shop background" title="Change background" onClick={() => ref.current?.click()}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
          </button>
          {bg && <button type="button" className="hero-bg-btn" aria-label="Remove background" title="Remove background" onClick={() => setShopBg(shopId, '')}>×</button>}
          {err && <span className="hero-bg-err">{err}</span>}
          <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
        </div>
      )}
      {children}
    </div>
  )
}
