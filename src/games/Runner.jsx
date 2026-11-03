import { useState } from 'react'
import GameCanvas from './forest/GameCanvas'
import { awardCoupon } from './wallet'
import { CouponToast } from './GameUi'

const WIN_SCORE = 500 // reach this score to unlock the coupon

export default function Runner() {
  const [coupon, setCoupon] = useState(null)
  const onGameOver = (score) => { if (score >= WIN_SCORE) setCoupon(awardCoupon({ game: 'runner', percent: 10 })) }
  return (
    <div className="forest-run" style={{ position: 'relative', background: '#05080c', borderRadius: 24, padding: 16 }}>
      <GameCanvas onGameOver={onGameOver} />
      <CouponToast coupon={coupon} onClose={() => setCoupon(null)} />
    </div>
  )
}
