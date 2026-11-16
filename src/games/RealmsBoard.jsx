import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { startGame } from './realms/game'
import { useWinCoupon } from '../offers/useWinCoupon'
import { useGameFont, CouponToast } from './GameUi'

// Full-screen Realms of the Ring battle board (3D, live game API at /design-api/mighty-ring).
export default function RealmsBoard() {
  const [coupon, setCoupon] = useState(null)
  const win = useWinCoupon('mighty-ring', 15)
  const winRef = useRef(win); winRef.current = win
  useGameFont('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@400;600&display=swap', 'gf-realms')

  // the board's own stylesheet is page-wide (html/body/#ids), so load it only while this page is open
  useEffect(() => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/realms/realms.css'; document.head.appendChild(l)
    return () => l.remove()
  }, [])

  useEffect(() => {
    let dead = false, stop
    ;(async () => {
      const THREE = await import('three128') // the board was written for three r128
      if (!dead) stop = startGame(THREE, { onEnd: (kind) => { if (kind === 'victory') setCoupon(winRef.current()) } })
    })()
    return () => { dead = true; if (stop) stop() }
  }, [])

  return (
    <>
      <div id="intro">
        <div className="embers" id="embers"></div>
        <div className="sub">Realms of the Ring</div>
        <h1>Battle for the Shadow Kingdom</h1>
        <p className="sinh">A power that has slumbered for ages stirs once more. Between the Queen&apos;s stronghold and the dark realm beyond, the hour of the final battle has come. Gather your warriors, cross the bridge, and defend your kingdom.</p>
        <button id="startBtn">Enter the Battle</button>
        <div id="note">Win the battle to unlock a 15% NexOra coupon.</div>
      </div>
      <div id="roleScreen">
        <h2>Choose Your Side</h2>
        <p>Who will lead the battle?</p>
        <div className="roleCards">
          <button id="rolePlayer" className="roleCard light"><span className="roleIcon">🛡️</span><b>Player</b><small>Lead the Fellowship: Frodo, Gandalf, Aragorn and the heroes of the realm.</small></button>
          <button id="roleComputer" className="roleCard dark"><span className="roleIcon">👁️</span><b>Computer</b><small>Command the Shadow army: the Orcs, Saruman, Angmar and Gothmog.</small></button>
        </div>
      </div>
      <div id="roleTag"></div>
      <button id="muteBtn" aria-label="Toggle sound" title="Sound on/off">🔊</button>
      <canvas id="c"></canvas>
      <div id="endOverlay"><div className="endCard"><h2></h2><p></p><button id="againBtn">Play again</button></div></div>
      <div id="hud"><b id="t">Tap a piece</b><br /><span id="s">Drag to rotate, scroll or pinch to zoom</span></div>
      <Link to="/play/mighty-ring" style={{ position: 'fixed', right: 14, bottom: 14, zIndex: 30, color: '#e8c274', font: '600 12px Cinzel,serif', letterSpacing: '.12em', textTransform: 'uppercase', background: 'rgba(20,14,9,.65)', border: '1px solid rgba(232,194,116,.45)', padding: '8px 14px', borderRadius: 3 }}>← NexOra</Link>
      {coupon && <div style={{ position: 'fixed', inset: 0, zIndex: 40, pointerEvents: 'none' }}><div style={{ pointerEvents: 'auto' }}><CouponToast coupon={coupon} onClose={() => setCoupon(null)} /></div></div>}
    </>
  )
}
