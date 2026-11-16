import { useState } from 'react'
import GameCanvas from './forest/GameCanvas'
import { useWinCoupon } from '../offers/useWinCoupon'
import { CouponToast } from './GameUi'

const WIN_SCORE = 500 // reach this score to unlock the coupon

export default function Runner() {
  const [coupon, setCoupon] = useState(null)
  const win = useWinCoupon('runner', 10)
  const onGameOver = (score) => { if (score >= WIN_SCORE) setCoupon(win()) }
  return (
    <div className="forest-run" style={{ position: 'relative', background: '#05080c', borderRadius: 24, padding: 16 }}>
      <GameCanvas onGameOver={onGameOver} />
      <CouponToast coupon={coupon} onClose={() => setCoupon(null)} />
    </div>
  )
}
