import { useEffect, useRef } from 'react'
import { CONTACT } from '../market/config'

// Small Leaflet map (OpenStreetMap tiles). Leaflet is loaded only when the footer is shown.
export default function FooterMap() {
  const el = useRef(null)
  useEffect(() => {
    let map, dead = false
    Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]).then(([mod]) => {
      if (dead || !el.current) return
      const L = mod.default || mod
      map = L.map(el.current, { scrollWheelZoom: false }).setView([CONTACT.lat, CONTACT.lng], CONTACT.zoom)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      }).addTo(map)
      const icon = L.divIcon({ className: 'mk-pin', html: '<span></span>', iconSize: [30, 38], iconAnchor: [15, 38] })
      L.marker([CONTACT.lat, CONTACT.lng], { icon, title: 'NexOra' }).addTo(map)
    }).catch(() => {})
    return () => { dead = true; if (map) map.remove() }
  }, [])
  return <div ref={el} className="mk-map" role="region" aria-label="Map showing our location" />
}
