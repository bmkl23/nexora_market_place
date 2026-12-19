import { useCallback, useEffect, useRef, useState } from 'react'
import './underwater.css'
import { useWinCoupon } from '../../offers/useWinCoupon'
import { CouponToast } from '../GameUi'
import { Game, WIDTH, HEIGHT } from './engine'
import { useGestureSocket } from './useGestureSocket'

// Gesture server (mentor's). Override with VITE_GESTURE_WS_URL in .env. Browsers block ws:// on an https page, so on the live site it needs wss://.
const WS_URL = import.meta.env.VITE_GESTURE_WS_URL || 'ws://15.135.69.16:8000/ws/gesture'
const INSECURE = typeof window !== 'undefined' && window.location.protocol === 'https:' && WS_URL.startsWith('ws://')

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
  const { videoRef, enabled, setEnabled, status, error, gestures, command, batches } =
    useGestureSocket({ url: WS_URL, onResult: handleResult })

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

        {!started && (
          <div className="uw-overlay">
            <h1>Underwater Battle</h1>
            <p>Sink 5 fish, then beat the Octopus Boss.<br />Your torpedoes fire on their own. Dodge and use the mortar!</p>
            <ul>
              <li><b>Move</b> arrow keys (or the buttons on phone)</li>
              <li><b>Mortar</b> SPACE, the 💥 button, or the hand gesture (5 s reload)</li>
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
            <button type="button" className="u" {...hold('up')}>▲</button>
            <button type="button" className="l" {...hold('left')}>◀</button>
            <button type="button" className="r" {...hold('right')}>▶</button>
            <button type="button" className="d" {...hold('down')}>▼</button>
          </div>
          <button type="button" className="uw-fire" onPointerDown={(e) => { e.preventDefault(); if (gameRef.current) gameRef.current.mortarRequested = true }}>💥<small>Mortar</small></button>
        </div>
      )}

      <div className="uw-bar">
        <button type="button" className="uw-toggle" disabled={INSECURE} onClick={() => setEnabled((v) => !v)} style={{ background: enabled ? '#ff5555' : '#41f087' }}>
          {enabled ? '✋ Stop gestures' : '✋ Start gestures'}
        </button>
        {enabled && <span style={{ color: statusColor }}>● {status}</span>}
        {enabled && status === 'live' && <span style={{ color: command === 'SHOOT' ? '#41f087' : undefined, fontWeight: 700 }}>{gestures.length ? gestures.join(' → ') : '-'} · {command}</span>}
        {error && <span style={{ color: '#ff5555' }}>{error}</span>}
        {INSECURE && <span className="uw-warn">Gestures need a wss:// server on the live site.</span>}
        <video ref={videoRef} muted playsInline className="uw-video" style={{ display: enabled ? 'block' : 'none' }} />
      </div>

      <CouponToast coupon={coupon} onClose={() => setCoupon(null)} />
    </main>
  )
}
