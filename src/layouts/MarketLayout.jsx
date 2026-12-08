import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ThemeProvider } from '../theme/ThemeProvider'
import { MARKET_CONFIG, BG_IMAGE } from '../market/config'
import GameBg from '../market/GameBg'
import MarketHeader from './MarketHeader'
import MarketFooter from './MarketFooter'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  return null
}

// Loads the photo in the background; if the link is blocked or broken the plain gradient stays.
function PhotoBg() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    if (!BG_IMAGE) return
    const im = new Image(); im.onload = () => setOk(true); im.src = BG_IMAGE
  }, [])
  return <div className={`mk-bg ${ok ? 'ready' : ''}`} style={ok ? { backgroundImage: `url(${BG_IMAGE})` } : undefined} aria-hidden="true" />
}

export default function MarketLayout() {
  const game = useLocation().pathname.startsWith('/play')
  return (
    <ThemeProvider config={MARKET_CONFIG}>
      <div className="page mkt">
        {game ? <GameBg /> : <PhotoBg />}
        <div className="ambient" aria-hidden="true"><i /><i /></div>
        <ScrollTop />
        <MarketHeader />
        <main><Outlet /></main>
        <MarketFooter />
      </div>
    </ThemeProvider>
  )
}
