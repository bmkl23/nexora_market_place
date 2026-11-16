import { useState } from 'react'
import { gameOffersApi } from '../api/client'

// Owner tool shown under each product in Manage products: add a game offer, switch it on or off.
export default function ProductOffers({ off, shopId, productId, productName }) {
  const mine = off.offers.filter((o) => o.productId === productId)
  const [gameId, setGameId] = useState('')
  const [percent, setPercent] = useState(10)
  const [busy, setBusy] = useState(null)
  const [msg, setMsg] = useState(null)

  const add = async (e) => {
    e.preventDefault()
    const p = Number(percent)
    if (!gameId) return setMsg({ type: 'err', text: 'Choose a game.' })
    if (!(p > 0 && p <= 100)) return setMsg({ type: 'err', text: 'Discount must be between 1 and 100.' })
    setBusy('add'); setMsg(null)
    try {
      await gameOffersApi.create({ product_id: productId, offering_id: gameId, shop_id: shopId, prize: p })
      setMsg({ type: 'ok', text: 'Offer added.' }); setGameId(''); await off.reload()
    } catch (err) { setMsg({ type: 'err', text: err.message }) } finally { setBusy(null) }
  }
  const toggle = async (o) => {
    setBusy(o.id); setMsg(null)
    try { await (o.active ? gameOffersApi.deactivate(o.id) : gameOffersApi.activate(o.id)); await off.reload() }
    catch (err) { setMsg({ type: 'err', text: err.message }) } finally { setBusy(null) }
  }

  return (
    <div className="po-panel">
      <h4>Game offers for {productName}</h4>
      {off.loading && <p className="po-note">Loading offers…</p>}
      {off.error && <p className="pm-msg err" role="alert">{off.error}</p>}
      {!off.loading && !off.error && !mine.length && <p className="po-note">No offers yet. Shoppers who win the game get the discount on this product.</p>}
      {mine.length > 0 && (
        <ul className="po-list">
          {mine.map((o) => (
            <li key={o.id}>
              <span><b>{o.gameName}</b> · {o.percent}% off</span>
              <span className={`pm-badge ${o.active ? 'on' : 'off'}`}>{o.active ? 'Active' : 'Off'}</span>
              <button type="button" className="btn btn-outline btn-small" disabled={busy === o.id} onClick={() => toggle(o)}>
                {busy === o.id ? '…' : o.active ? 'Deactivate' : 'Activate'}
              </button>
            </li>
          ))}
        </ul>
      )}
      <form className="po-add" onSubmit={add}>
        <select value={gameId} onChange={(e) => { setGameId(e.target.value); setMsg(null) }} aria-label="Game">
          <option value="">Choose a game</option>
          {off.games.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <label className="po-pct"><input type="number" min="1" max="100" value={percent} onChange={(e) => setPercent(e.target.value)} aria-label="Discount percent" /> % off</label>
        <button className="btn btn-filled btn-small" disabled={busy === 'add'}>{busy === 'add' ? 'Adding…' : 'Add offer'}</button>
      </form>
      {off.gamesError && <p className="pm-msg err">Could not load the game list: {off.gamesError}</p>}
      {msg && <p className={`pm-msg ${msg.type}`} role="alert">{msg.text}</p>}
    </div>
  )
}
