// Pure gesture logic (no camera, no network) so it can be tested on its own.
// Pose is read from the hand's direction: wrist (0) -> middle finger knuckle (9), in image coordinates (y grows downwards).
export function classifyPose(lm) {
  if (!lm || lm.length < 10) return null
  const dx = lm[9].x - lm[0].x
  const dy = lm[9].y - lm[0].y
  const len = Math.hypot(dx, dy)
  if (len < 0.02) return null // hand too small / pointing at the camera
  if (dy < 0 && Math.abs(dy) > Math.abs(dx) * 0.9) return 'UP'
  if (Math.abs(dx) > Math.abs(dy) * 1.1) return 'SIDEWAYS'
  return null // in between: keep the previous pose
}

// UP -> SIDEWAYS -> UP within `windowMs` = SHOOT.
export class ShootDetector {
  constructor({ windowMs = 3500, cooldownMs = 1200, holdFrames = 2 } = {}) {
    this.windowMs = windowMs
    this.cooldownMs = cooldownMs
    this.holdFrames = holdFrames // a pose must be seen this many frames in a row (removes flicker)
    this.history = [] // [{pose, t}]
    this.candidate = null
    this.count = 0
    this.lastShot = -Infinity
  }
  // returns { pose, shoot, gestures }
  push(pose, t) {
    let shoot = false
    if (pose) {
      if (pose === this.candidate) this.count++
      else { this.candidate = pose; this.count = 1 }
      if (this.count >= this.holdFrames && this.history[this.history.length - 1]?.pose !== pose) {
        this.history.push({ pose, t })
      }
    }
    this.history = this.history.filter((h) => t - h.t <= this.windowMs).slice(-3)
    const seq = this.history.map((h) => h.pose)
    if (seq.length === 3 && seq[0] === 'UP' && seq[1] === 'SIDEWAYS' && seq[2] === 'UP' && t - this.lastShot >= this.cooldownMs) {
      shoot = true
      this.lastShot = t
      this.history = [{ pose: 'UP', t }]
    }
    return { pose: this.candidate, shoot, gestures: seq }
  }
}

// Advice shown when the hand can't be read well. `missFrames` = frames in a row without a usable pose.
export function handHint(lm, missFrames) {
  if (!lm) return missFrames > 12 ? 'No hand found: hold your hand in front of the camera, in good light, against a plain background.' : ''
  const xs = lm.map((p) => p.x), ys = lm.map((p) => p.y)
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  if (Math.min(...xs) < 0.03 || Math.max(...xs) > 0.97 || Math.min(...ys) < 0.03 || Math.max(...ys) > 0.97) return 'Your hand is cut off at the edge: move it to the centre of the picture.'
  if (span < 0.14) return 'Your hand is too small: move it closer to the camera.'
  if (missFrames > 15) return 'Cannot tell the direction: hold your forearm straight up, or turn the fist clearly sideways.'
  return ''
}
