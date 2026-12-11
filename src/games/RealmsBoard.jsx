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
      <div id="howScreen">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=Cinzel+Decorative:wght@700&display=swap');
          #howScreen{position:fixed;inset:0;z-index:26;display:none;align-items:center;justify-content:center;padding:14px;background:radial-gradient(ellipse at center,rgba(20,12,6,.55),rgba(6,3,2,.92))}
          #howScreen.show{display:flex}
          #howScreen .scroll{position:relative;width:min(640px,100%);max-height:94vh;display:flex;flex-direction:column;animation:howUnroll .9s cubic-bezier(.2,.8,.2,1) both;filter:drop-shadow(0 24px 40px rgba(0,0,0,.75))}
          @keyframes howUnroll{from{opacity:0;transform:translateY(-30px) scaleY(.2);transform-origin:top}to{opacity:1;transform:none}}
          #howScreen .rod{height:20px;margin:0 -10px;border-radius:10px;position:relative;z-index:2;flex:none;
            background:linear-gradient(#e9c581 0%,#a8742b 45%,#5a3513 100%);box-shadow:0 3px 6px rgba(0,0,0,.5),inset 0 1px 1px rgba(255,255,255,.5)}
          #howScreen .rod::before,#howScreen .rod::after{content:"";position:absolute;top:-4px;width:20px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f3d894,#8a5a1c 70%);box-shadow:0 2px 4px rgba(0,0,0,.5)}
          #howScreen .rod::before{left:-8px}#howScreen .rod::after{right:-8px}
          #howScreen .paper{position:relative;overflow:auto;flex:1 1 auto;min-height:0;margin:-6px 6px;padding:34px 40px 26px;color:#3a2410;
            background:
              radial-gradient(ellipse at 20% 10%,rgba(255,244,214,.85),transparent 55%),
              radial-gradient(ellipse at 85% 90%,rgba(150,95,40,.35),transparent 55%),
              url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"),
              linear-gradient(#ecd9a8,#e3c88e 50%,#d8b878);
            box-shadow:inset 0 0 50px rgba(120,70,20,.55),inset 0 0 8px rgba(90,50,10,.7)}
          #howScreen .paper::before{content:"";position:absolute;inset:12px;border:2px double rgba(110,65,20,.55);border-radius:3px;pointer-events:none}
          #howScreen .kick{text-align:center;font:italic 14px 'IM Fell English',Georgia,serif;letter-spacing:.2em;text-transform:uppercase;color:#7a4a1a}
          #howScreen h2{margin:4px 0 2px;text-align:center;font:700 30px 'Cinzel Decorative',Cinzel,Georgia,serif;color:#5a1d10;letter-spacing:.06em;text-shadow:0 1px 0 rgba(255,240,200,.7)}
          #howScreen .orn{display:flex;align-items:center;gap:10px;justify-content:center;margin:6px 0 14px;color:#8a5a1c;font-size:15px}
          #howScreen .orn::before,#howScreen .orn::after{content:"";height:1px;width:90px;background:linear-gradient(90deg,transparent,#8a5a1c,transparent)}
          #howScreen .howKey{display:flex;gap:12px;margin:0 0 16px}
          #howScreen .howKey span{flex:1;text-align:center;padding:8px 8px;font:italic 14px/1.3 'IM Fell English',Georgia,serif;color:#3a2410;border:1px solid rgba(110,65,20,.5);border-radius:2px;background:rgba(255,240,200,.35)}
          #howScreen .howKey b{display:block;font:700 18px Cinzel,Georgia,serif;color:#8a1f10;letter-spacing:.08em}
          #howScreen ol{counter-reset:r;list-style:none;margin:0 0 16px;padding:0}
          #howScreen li{counter-increment:r;position:relative;padding:5px 0 5px 44px;font:17px/1.4 'IM Fell English',Georgia,serif}
          #howScreen li::before{content:counter(r,upper-roman);position:absolute;left:0;top:5px;width:34px;text-align:right;font:700 13px Cinzel,Georgia,serif;color:#8a1f10;line-height:1.9}
          #howScreen li b{color:#7a1608;font-weight:700}
          #howScreen li:first-letter{font-size:1.15em}
          #howScreen .sign{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:6px}
          #howScreen .sign i{font:italic 15px 'IM Fell English',Georgia,serif;color:#5a3a1a}
          #howScreen button{cursor:pointer;padding:11px 26px;font:700 13px Cinzel,Georgia,serif;letter-spacing:.16em;text-transform:uppercase;color:#f6e3b4;border:1px solid #3a0c06;border-radius:3px;
            background:linear-gradient(#a8301c,#6a160a);box-shadow:0 3px 0 #3a0c06,0 6px 12px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .15s}
          #howScreen button:hover{transform:translateY(-1px)}
          #howScreen .seal{flex:none;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font:700 26px Georgia,serif;color:#f0b9a6;
            background:radial-gradient(circle at 35% 30%,#c4402a,#7a170b 70%);box-shadow:0 3px 6px rgba(0,0,0,.5),inset 0 0 0 3px rgba(0,0,0,.18),inset 0 0 8px rgba(0,0,0,.5);transform:rotate(-8deg)}
          @media(max-width:520px){#howScreen .paper{padding:26px 22px 20px}#howScreen h2{font-size:23px}#howScreen li{font-size:15.5px}#howScreen .howKey{flex-direction:column;gap:8px}}
        `}</style>
        <div className="scroll">
          <div className="rod"></div>
          <div className="paper">
            <div className="kick">By Order of the Palace</div>
            <h2>The Royal Decree</h2>
            <div className="orn">❖</div>
            <div className="howKey"><span><b>A6</b>The Palace · where the Mighty Ring lies</span><span><b>F6</b>The Fire Mountain · where it must be destroyed</span></div>
            <ol>
            <li dangerouslySetInnerHTML={{ __html: 'The game has two opposing sides: the <b>Palace Guardians</b> and the <b>Shadow Army</b>.' }} />
            <li dangerouslySetInnerHTML={{ __html: 'The <b>Mighty Ring</b> starts at <b>A6</b> (The Palace).' }} />
            <li dangerouslySetInnerHTML={{ __html: '<b>Fennwick</b> must reach A6 to collect the Mighty Ring.' }} />
            <li dangerouslySetInnerHTML={{ __html: 'Once he has the ring, Fennwick must travel across the board to <b>F6</b> (The Fire Mountain).' }} />
            <li dangerouslySetInnerHTML={{ __html: 'Fennwick must reach F6 <b>while carrying the Mighty Ring</b> to destroy it.' }} />
            <li dangerouslySetInnerHTML={{ __html: 'The Palace Guardians must protect Fennwick and help him reach the Fire Mountain safely.' }} />
            <li dangerouslySetInnerHTML={{ __html: 'The Shadow Army must hunt down and eliminate Fennwick before he reaches F6.' }} />
            <li dangerouslySetInnerHTML={{ __html: 'If Fennwick is eliminated before destroying the Mighty Ring, the <b>Shadow Army wins</b>.' }} />
            <li dangerouslySetInnerHTML={{ __html: 'If Fennwick reaches F6 and destroys the Mighty Ring, the <b>Palace Guardians win</b>.' }} />
            <li dangerouslySetInnerHTML={{ __html: 'The game ends immediately when either winning condition is achieved.' }} />
            </ol>
            <div className="orn">❖</div>
            <div className="sign"><i>Sealed &amp; proclaimed, that all warriors may know the law of the realm.</i><div className="seal">◎</div><button id="howBtn">Accept the Decree</button></div>
          </div>
          <div className="rod"></div>
        </div>
      </div>
      <div id="roleScreen">
        <h2>Choose Your Side</h2>
        <p>Who will lead the battle?</p>
        <div className="roleCards">
          <button id="rolePlayer" className="roleCard light"><span className="roleIcon">🛡️</span><b>Player</b><small>Lead the Palace Guardians: Fennwick, Eldrion, Arvandor and the heroes of the realm.</small></button>
          <button id="roleComputer" className="roleCard dark"><span className="roleIcon">👁️</span><b>Computer</b><small>Command the Shadow Army: the Orcs, Vaelthor, Varkhan and Morghul.</small></button>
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
