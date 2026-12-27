import { useEffect, useRef, useState } from 'react'
import { classifyPose, handHint, ShootDetector } from './gestureLogic'

// Hand tracking that runs fully inside the browser (MediaPipe Hands). No gesture server needed, works on https.
// The library and the small hand model are downloaded from public CDNs the first time (about 8 MB).
const LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

export function useLocalGesture({ onResult }) {
  const [enabled, setEnabled] = useState(false)
  const [status, setStatus] = useState('off')
  const [error, setError] = useState('')
  const [gestures, setGestures] = useState([])
  const [command, setCommand] = useState('WAITING')
  const [pose, setPose] = useState('')
  const [hint, setHint] = useState('')
  const [batches, setBatches] = useState(0)
  const videoRef = useRef(null)
  const cb = useRef(onResult)
  cb.current = onResult

  useEffect(() => {
    if (!enabled) return
    let active = true
    let stream = null
    let landmarker = null
    let timer = null
    ;(async () => {
      try {
        setError('')
        setStatus('camera')
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, audio: false })
        if (!active) { stream.getTracks().forEach((t) => t.stop()); return }
        videoRef.current.srcObject = stream
        await videoRef.current.play()

        setStatus('loading hand model')
        const vision = await import(/* @vite-ignore */ `${LIB}/vision_bundle.mjs`)
        const files = await vision.FilesetResolver.forVisionTasks(`${LIB}/wasm`)
        const make = (delegate) => vision.HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numHands: 1 })
        try { landmarker = await make('GPU') } catch { landmarker = await make('CPU') }
        if (!active) { landmarker.close(); return }

        setStatus('live')
        const det = new ShootDetector()
        let lastVideoTime = -1
        let miss = 0
        const tick = () => {
          if (!active) return
          const v = videoRef.current
          if (v && v.readyState >= 2 && v.currentTime !== lastVideoTime) {
            lastVideoTime = v.currentTime
            const res = landmarker.detectForVideo(v, performance.now())
            const pose = classifyPose(res.landmarks?.[0])
            miss = pose ? 0 : miss + 1
            setHint(handHint(res.landmarks?.[0], miss))
            const out = det.push(pose, performance.now())
            setPose(res.landmarks?.[0] ? pose || 'tilted' : 'no hand')
            setGestures(out.gestures)
            if (out.shoot) {
              setCommand('SHOOT')
              setBatches((n) => n + 1)
              cb.current?.({ gestures: out.gestures, shoot: true, command: 'SHOOT' })
              setTimeout(() => active && setCommand('NO_SHOOT'), 900)
            }
          }
          timer = setTimeout(tick, 80)
        }
        tick()
      } catch (e) {
        if (active) {
          setError(e?.name === 'NotAllowedError' ? 'Camera permission was blocked.' : e?.message || String(e))
          setStatus('error')
        }
      }
    })()
    return () => {
      active = false
      clearTimeout(timer)
      try { landmarker?.close() } catch { /* ignore */ }
      stream?.getTracks().forEach((t) => t.stop())
      setStatus('off'); setGestures([]); setCommand('WAITING'); setPose(''); setHint('')
    }
  }, [enabled])

  return { videoRef, enabled, setEnabled, status, error, gestures, command, batches, pose, hint }
}
