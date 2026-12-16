import { useCallback, useEffect, useRef, useState } from 'react';
import './treasure.css';
import { useWinCoupon } from '../../offers/useWinCoupon';
import { CouponToast } from '../GameUi';
import Scene, { useImage } from './Scene';
import Icon from './Icon';
import Boundary from './Boundary';
import { dig, gridSize, initialState, parseGame, proxied } from './game';
import { play, speak } from './sound';

const MESSAGES = {
  tip: 'You found a clue!',
  win: 'Treasure found!',
  hot: 'Hot! Very close',
  warm: 'Warm… not far',
  cold: 'Cold. Far away',
};

export default function TreasureGame() {
  const [level, setLevel] = useState(null);
  const [state, setState] = useState(null); // null = start screen
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [veil, setVeil] = useState(false); // shown from the moment the data arrives until the board has drawn
  const map = useImage(level?.background);
  const winCoupon = useWinCoupon('treasure', 10); // hands out the coupon (or the shop owner's offer when opened from one)
  const [coupon, setCoupon] = useState(null);
  const awarded = useRef(false);

  async function load() {
    setLoading(true);
    setError('');
    const slowTimer = setTimeout(() => setSlow(true), 4000);
    let failure = 'Could not load the game. Please try again.';
    try {
      const res = await fetch('/api/treasure-game', { cache: 'no-store', signal: AbortSignal.timeout(25000) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        failure = body.error || failure;
        throw new Error(failure);
      }
      const next = parseGame(body); // fresh data = fresh image links
      setVeil(true);
      // let the "setting up" message paint before the heavy first 3D frame
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      setLevel(next);
      setState(initialState(next));
      play('start');
    } catch (err) {
      console.error(err);
      setVeil(false);
      setError(err?.name === 'TimeoutError' ? 'The game server took too long. Check your internet connection and try again.' : failure);
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setLoading(false);
    }
  }

  const onReady = useCallback(() => setVeil(false), []);

  // Wake the server (and the API) while the player is still looking at the start screen.
  useEffect(() => {
    fetch('/api/treasure-game', { cache: 'no-store' }).catch(() => {});
  }, []);

  const size = level && gridSize(level, map?.image && map.image.width / map.image.height);
  const onDig = (r, c) => setState((s) => dig(level, s, r, c));

  useEffect(() => {
    if (!state) return;
    if (state.status === 'lost') play('lost');
    else if (state.last) play(state.last);
  }, [state?.moves, state?.status]);

  // Audio-type clues are read aloud.
  useEffect(() => {
    if (state?.popup?.type === 'audio') speak(state.popup.content);
    return () => window.speechSynthesis?.cancel();
  }, [state?.popup]);

  // Treasure found = coupon (once per game)
  useEffect(() => {
    if (state?.status === 'won' && !awarded.current) {
      awarded.current = true;
      const prize = winCoupon(); // saved to the wallet right away
      setTimeout(() => setCoupon(prize), 3200); // shown after the chest has opened
    }
    if (state?.status === 'playing') awarded.current = false;
  }, [state?.status]);

  const clue = state?.found[state.found.length - 1];

  return (
    <main className={state ? 'tg-main tg-play' : 'tg-main tg-home'}>
      {/* Start screen: the full picture (title, chests and button are part of it). The invisible button sits on its "Find Treasure" button. */}
      {!state && (
        <div className="tg-splash">
          <div className="tg-splash-box">
            <img src="/treasure/home.jpg" alt="Find the Treasure" draggable={false} />
            <button className="tg-splash-go" onClick={load} disabled={loading} aria-label="Find Treasure">
              {loading && <span>Loading…</span>}
            </button>
          </div>
          {slow && !error && <p className="tg-note tg-splash-note">Waking up the game server, one moment…</p>}
          {error && <p className="tg-note tg-bad tg-splash-note">{error}</p>}
        </div>
      )}

      {state && (
        <Boundary>
          <Scene {...{ level, state, size, map, onDig, onReady }} />
        </Boundary>
      )}

      {state && (
        <>
          <header className="tg-hud">
            <div className="tg-pill"><Icon name="heart" /> {state.moves} / {level.maxMoves}</div>
            <div className="tg-title">{level.name}</div>
            <div className="tg-pill"><Icon name="scroll" /> {state.found.length} / {level.tips.length}</div>
          </header>
          <footer className="tg-hud tg-bottom">
            {state.last && <div className={`tg-toast tg-${state.last}`} key={state.moves}>
              {['hot', 'warm', 'cold'].includes(state.last) && <Icon name={state.last} />}
              {MESSAGES[state.last]}
            </div>}
            <div className="tg-clue">
              {clue ? clue.content : 'Dig the glowing square to get your first clue.'}
            </div>
          </footer>
        </>
      )}

      {veil && (
        <div className="tg-veil">
          <div className="tg-spin" />
          Setting up the board…
        </div>
      )}

      {state?.popup && (
        <div className="tg-overlay">
          <Card>
            <small>Clue {state.popup.id} · {state.popup.type}</small>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={state.popup.id} src={proxied(state.popup.image) || undefined} alt="" onError={(e) => (e.target.style.display = 'none')} />
            <p>{state.popup.content}</p>
            {state.popup.type === 'audio' && (
              <button className="tg-ghost" onClick={() => speak(state.popup.content)}><Icon name="sound" /> Play again</button>
            )}
            <button className="tg-go" onClick={() => setState((s) => ({ ...s, popup: null }))}>Keep searching</button>
          </Card>
        </div>
      )}

      <CouponToast coupon={coupon} onClose={() => setCoupon(null)} />

      {state && state.status !== 'playing' && <End state={state} level={level} onAgain={() => { setCoupon(null); load(); }} loading={loading} />}
    </main>
  );
}

// Popup that leans a few degrees towards the pointer.
function Card({ children }) {
  const tilt = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    e.currentTarget.style.transform = `rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
  };
  return (
    <div className="tg-pop3d">
      <div className="tg-card" onPointerMove={tilt} onPointerLeave={(e) => (e.currentTarget.style.transform = '')}>
        {children}
      </div>
    </div>
  );
}

function End({ state, level, onAgain, loading }) {
  const won = state.status === 'won';
  const [show, setShow] = useState(!won);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 3200); // let the chest open first
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  const used = level.maxMoves - state.moves;
  const perfect = level.tips.length + 1;
  const stars = used <= perfect ? 3 : used <= perfect + 4 ? 2 : 1;
  return (
    <div className="tg-overlay">
      <Card>
        <h2>{won ? 'Treasure Found!' : 'Out of moves'}</h2>
        {won && <div className="tg-stars">{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>}
        <p>{won ? `You used ${used} of ${level.maxMoves} moves.` : 'The treasure is still hidden. Try again?'}</p>
        <button className="tg-go" onClick={onAgain} disabled={loading}>Play again</button>
      </Card>
    </div>
  );
}
