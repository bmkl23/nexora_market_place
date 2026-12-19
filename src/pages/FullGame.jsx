import { lazy, Suspense } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'

const WheelPicker = lazy(() => import('../games/WheelPicker'))
const Runner = lazy(() => import('../games/Runner'))
const TreasureGame = lazy(() => import('../games/treasure/TreasureGame'))
const UnderwaterGame = lazy(() => import('../games/underwater/UnderwaterGame'))
const COMPONENTS = { wheel: WheelPicker, runner: Runner, treasure: TreasureGame, underwater: UnderwaterGame }

// Full-screen player for the wheel and the runner (the Mighty Ring has its own full-screen route).
export default function FullGame() {
  const { id } = useParams()
  const Game = COMPONENTS[id]
  if (!Game) return <Navigate to="/play" replace />
  return (
    <div className={`fs-game fs-${id}`}>
      <Link to={`/play/${id}`} className="fs-back">← NexOra</Link>
      <Suspense fallback={<div className="fs-loading">Loading…</div>}><Game /></Suspense>
    </div>
  )
}
