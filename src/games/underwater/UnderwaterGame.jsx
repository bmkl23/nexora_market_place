import { useCallback, useEffect, useRef, useState } from 'react'
import './underwater.css'
import { useWinCoupon } from '../../offers/useWinCoupon'
import { CouponToast } from '../GameUi'
import { Game, WIDTH, HEIGHT } from './engine'
import { Arrow, Blast, Hand, Tip } from './Icons'
import { useGestureSocket } from './useGestureSocket'
import { useLocalGesture } from './useLocalGesture'

// Gestures: by default the hand is tracked inside the browser (no server, works on https).
// Set VITE_GESTURE_WS_URL (e.g. wss://host/ws/gesture) to use the mentor's gesture server instead.
const WS_URL = import.meta.env.VITE_GESTURE_WS_URL || ''
const useGesture = WS_URL ? (opts) => useGestureSocket({ url: WS_URL, ...opts }) : useLocalGesture
const INSECURE = !!WS_URL && typeof window !== 'undefined' && window.location.protocol === 'https:' && WS_URL.startsWith('ws://')

const KEY_MAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }

export default function UnderwaterGame() {
  const canvasRef = useRef(null)
  const gameRef = useRef(null)
  const startedRef = useRef(false)
  const [started, setStarted] = useState(false)
  const [over, setOver] = useState('') // '' | result text
  const [coupon, setCoupon] = useState(null)
  const winCoupon = useWinCoupon('underwater', 15)
  const winRef = useRef(winCoupon)
  winRef.current = winCoupon
  const awarded = useRef(false)

  const handleResult = useCallback(({ shoot }) => {
    if (shoot && gameRef.current) gameRef.current.mortarRequested = 'gesture'
  }, [])
  const { videoRef, enabled, setEnabled, status, error, gestures, command, pose, hint } =
    useGesture({ onResult: handleResult })

  useEffect(() => { startedRef.current = started }, [started])

  // game loop + keyboard
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const game = new Game()
    gameRef.current = game
    let raf
    let last = performance.now()
    let reported = false
    const frame = (now) => {
      const dt = (now - last) / 1000
      last = now
      if (startedRef.current) game.update(dt)
      game.draw(ctx, now)
      if (game.gameOver && !reported) {
        reported = true
        setOver(game.result)
        if (game.result === 'PLAYER WINS!' && !awarded.current) {
          awarded.current = true
          setCoupon(winRef.current()) // saved to the wallet and shown
        }
      }
      if (!game.gameOver) reported = false
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const restart = () => { game.restart(); awarded.current = false; setOver(''); setCoupon(null) }
    gameRef.current.doRestart = restart
    const down = (e) => {
      if (!startedRef.current) return
      if (KEY_MAP[e.key]) { game.input[KEY_MAP[e.key]] = true; e.preventDefault() }
      else if (e.code === 'Space') { game.mortarRequested = true; e.preventDefault() }
      else if ((e.key === 'r' || e.key === 'R') && game.gameOver) restart()
    }
    const up = (e) => { if (KEY_MAP[e.key]) { game.input[KEY_MAP[e.key]] = false; e.preventDefault() } }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  // on-screen buttons (phones / tablets)
  const hold = (dir) => ({
    onPointerDown: (e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); if (gameRef.current) gameRef.current.input[dir] = true },
    onPointerUp: () => { if (gameRef.current) gameRef.current.input[dir] = false },
    onPointerCancel: () => { if (gameRef.current) gameRef.current.input[dir] = false },
    onPointerLeave: () => { if (gameRef.current) gameRef.current.input[dir] = false },
    onContextMenu: (e) => e.preventDefault(),
  })

  const statusColor = status === 'live' ? '#41f087' : status === 'error' ? '#ff5555' : '#ffa537'

  return (
    <main className="uw-main">
      <div className="uw-stage">
        <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="uw-canvas" />
        <video ref={videoRef} muted playsInline className="uw-video" style={{ display: enabled ? 'block' : 'none' }} />
        {enabled && (error || hint) && (
          <div className="uw-hint" style={error ? { color: '#ff8a8a' } : undefined}><Tip /> {error || hint}</div>
        )}

        {!started && (
          <div className="uw-overlay">
            <h1>Underwater Battle</h1>
            <p>Sink 5 fish, then beat the Octopus Boss.<br />Your torpedoes fire on their own. Dodge and use the mortar!</p>
            <ul>
              <li><b>Move</b> arrow keys (or the buttons on phone)</li>
              <li><b>Mortar</b> SPACE, the Mortar button, or the hand gesture (5 s reload)</li>
              <li><b>Win</b> destroy every enemy for a 15% coupon</li>
            </ul>
            <button type="button" className="uw-go" onClick={() => setStarted(true)}>Dive in</button>
          </div>
        )}
        {started && over && (
          <div className="uw-again">
            <button type="button" className="uw-go" onClick={() => gameRef.current?.doRestart()}>Play again</button>
          </div>
        )}
      </div>

      <p className="uw-rotate">Tip: turn your phone sideways for a bigger view.</p>

      {started && (
        <div className="uw-pad">
          <div className="uw-dpad">
            <button type="button" className="u" {...hold('up')}><Arrow dir="up" /></button>
            <button type="button" className="l" {...hold('left')}><Arrow dir="left" /></button>
            <button type="button" className="r" {...hold('right')}><Arrow dir="right" /></button>
            <button type="button" className="d" {...hold('down')}><Arrow dir="down" /></button>
          </div>
          <button type="button" className="uw-fire" onPointerDown={(e) => { e.preventDefault(); if (gameRef.current) gameRef.current.mortarRequested = true }}><Blast /><small>Mortar</small></button>
        </div>
      )}

      <div className="uw-bar">
        <button type="button" className="uw-toggle" disabled={INSECURE} onClick={() => setEnabled((v) => !v)} style={{ background: enabled ? '#ff5555' : '#41f087' }}>
          <Hand /> {enabled ? 'Stop gestures' : 'Start gestures'}
        </button>
        {enabled && <span style={{ color: statusColor }}>● {status}</span>}
        {enabled && status === 'live' && (
          <>
            <span>hand: <b>{pose || '-'}</b></span>
            <span style={{ letterSpacing: 1 }}>
              {['UP', 'SIDEWAYS', 'UP'].map((p, i) => (
                <b key={i} style={{ color: gestures.length > i && gestures[i] === p ? '#41f087' : '#6b8fa8', marginRight: 6 }}>{i + 1}.{p}{i < 2 ? ' >' : ''}</b>
              ))}
            </span>
            {command === 'SHOOT' && <b style={{ color: '#41f087' }}>FIRE!</b>}
          </>
        )}
        {INSECURE && <span className="uw-warn">This gesture server needs wss:// on the live site.</span>}
      </div>

      <CouponToast coupon={coupon} onClose={() => setCoupon(null)} />
    </main>
  )
}
