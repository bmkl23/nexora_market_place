import { useEffect, useState } from 'react'

// Shop background image chosen by the owner. The API has no field for it yet, so it is kept in this browser.
const key = (id) => `nexora.shopBg.${id}`
export const getShopBg = (id) => { try { return (id && localStorage.getItem(key(id))) || '' } catch { return '' } }
export function setShopBg(id, url) {
  try { url ? localStorage.setItem(key(id), url) : localStorage.removeItem(key(id)) } catch { throw new Error('Image is too large to save. Try a smaller one.') }
  window.dispatchEvent(new Event('nexora:shopbg'))
}
export function useShopBg(id) {
  const [bg, setBg] = useState(() => getShopBg(id))
  useEffect(() => {
    const f = () => setBg(getShopBg(id)); f()
    window.addEventListener('nexora:shopbg', f)
    return () => window.removeEventListener('nexora:shopbg', f)
  }, [id])
  return bg
}

// Shrinks a picked photo to a JPEG data URL small enough to store.
export async function imageToDataUrl(file, max = 1600, quality = 0.78) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', quality)
  } finally { URL.revokeObjectURL(url) }
}
