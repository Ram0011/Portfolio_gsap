import * as THREE from 'three'
import { TAU, clamp, lerp, envelope, keyframes } from './coderGeometry.js'

/**
 * Pose = everything the rig needs for one frame. `createPose` returns the
 * neutral pose (hands relaxed at the sides, a soft smile, eyes on camera).
 */
export function createPose() {
  return {
    rootYaw: 0,
    torsoYaw: 0,
    torsoPitch: 0,
    torsoRoll: 0,
    torsoLift: 0,
    headYaw: 0,
    headPitch: 0,
    headRoll: 0,
    eyeX: 0,
    eyeY: 0,
    eyeSquint: 0,
    browRaiseL: 0.004,
    browRaiseR: 0.004,
    browTiltL: 0,
    browTiltR: 0,
    smile: 0.55,
    mouthOpen: 0,
    mouthWide: 1,
    mouthTilt: 0,
    mouthShiftX: 0,
    glassesLift: 0,
    watchGlow: 0,
    blink: 0,
    rTarget: new THREE.Vector3(-0.88, -1.02, 0.14),
    rPole: new THREE.Vector3(-0.45, 0.0, -1.0),
    rWrist: new THREE.Vector3(-0.15, 0.78, -0.1),
    rCurls: [0.42, 0.48, 0.54, 0.6, 0.32],
    gTarget: new THREE.Vector3(0.88, -1.02, 0.14),
    gPole: new THREE.Vector3(0.45, 0.0, -1.0),
    gWrist: new THREE.Vector3(-0.15, -0.78, 0.1),
    gCurls: [0.42, 0.48, 0.54, 0.6, 0.32],
    gWristQ: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, -0.78, 0.1)),
    rWristQ: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0.78, -0.1)),
  }
}

const VECTORS = ['gTarget', 'gPole', 'gWrist', 'rTarget', 'rPole', 'rWrist']
const SCALARS = [
  'rootYaw',
  'torsoYaw',
  'torsoPitch',
  'torsoRoll',
  'torsoLift',
  'headYaw',
  'headPitch',
  'headRoll',
  'eyeX',
  'eyeY',
  'eyeSquint',
  'browRaiseL',
  'browRaiseR',
  'browTiltL',
  'browTiltR',
  'smile',
  'mouthOpen',
  'mouthWide',
  'mouthTilt',
  'mouthShiftX',
  'glassesLift',
  'watchGlow',
  'blink',
]

export function copyPose(dst, src) {
  for (const k of SCALARS) dst[k] = src[k]
  for (const k of VECTORS) dst[k].copy(src[k])
  for (let i = 0; i < 5; i++) {
    dst.gCurls[i] = src.gCurls[i]
    dst.rCurls[i] = src.rCurls[i]
  }
  dst.gWristQ.copy(src.gWristQ)
  dst.rWristQ.copy(src.rWristQ)
  return dst
}

const NEUTRAL = createPose()

function resetNeutral(p) {
  for (const k of SCALARS) p[k] = NEUTRAL[k]
  for (const k of VECTORS) p[k].copy(NEUTRAL[k])
  for (let i = 0; i < 5; i++) {
    p.gCurls[i] = NEUTRAL.gCurls[i]
    p.rCurls[i] = NEUTRAL.rCurls[i]
  }
}

/** Set the five finger curls on a hand in one go. */
function curls(target, values) {
  for (let i = 0; i < 5; i++) target[i] = values[i]
}

/* ──────────────────────────────────────────────────────────────
   Behaviours. Each `apply(t, p, ctx)` writes into the target pose.
   `lock` (0–1) is how much the behaviour ignores the pointer.
   ────────────────────────────────────────────────────────────── */

const BEHAVIORS = {
  greeting: {
    duration: 3.7,
    weight: 0,
    lock: 0.5,
    // After the wave he settles into the glasses-adjust pose — the hero's
    // signature resting look — before the random cycle takes over.
    next: 'glasses',
    message: 'Hey! Welcome to my code corner.',
    apply(t, p) {
      const raise = envelope(t, 0.02, 0.58, 2.95, 3.55)
      const env = raise
      const waving = envelope(t, 0.45, 0.8, 2.45, 2.95)
      const phase = (t - 0.55) * TAU * 1.66
      const swing = Math.sin(phase) * waving
      const bob = Math.cos(phase * 2) * 0.018 * waving

      p.gTarget.set(
        lerp(0.86, 0.89, env) + swing * 0.06,
        lerp(-1.02, 0.94, env) + bob,
        lerp(0.14, 0.44, env),
      )
      p.gPole.set(lerp(0.45, 0.95, env), lerp(0, -0.5, env), lerp(-1.0, 0.28, env))
      p.gWrist.set(
        lerp(-0.15, 0.05, env),
        lerp(-0.78, 0.04, env),
        lerp(0.1, Math.PI - 0.16 + swing * 0.46, env),
      )
      curls(p.gCurls, [
        lerp(0.42, 0.04, env),
        lerp(0.48, 0.06, env),
        lerp(0.54, 0.08, env),
        lerp(0.6, 0.1, env),
        lerp(0.32, 0.02, env),
      ])
      p.headRoll = 0.06 * env + swing * 0.025
      p.headPitch = -0.03 * env + bob * 0.35
      p.headYaw = -0.05 * env
      p.torsoRoll = -0.022 * env
      p.torsoYaw = 0.03 * env
      p.torsoPitch = -0.012 * env
      p.smile = lerp(0.45, 0.95, env)
      p.mouthOpen = 0.36 * env
      p.mouthWide = 1.04
      p.browRaiseL = lerp(0.004, 0.034, env)
      p.browRaiseR = lerp(0.004, 0.034, env)
      p.eyeX = 0.05 * env
      p.eyeY = 0.06 * env
    },
  },

  idle: {
    duration: (rng) => 1.9 + rng() * 1.3,
    weight: 1.6,
    lock: 0,
    message: (ctx) => (ctx.pointerActive ? 'Following your lead.' : null),
    apply(t, p, ctx) {
      const s = Math.sin(t * 0.7)
      p.headRoll = s * 0.022
      p.headYaw = Math.sin(t * 0.42) * 0.07
      p.headPitch = Math.sin(t * 0.55 + 1) * 0.028
      p.torsoYaw = Math.sin(t * 0.42) * 0.025
      p.torsoRoll = Math.sin(t * 0.6) * 0.012
      p.smile = 0.55 + 0.07 * Math.sin(t * 0.9 + 0.4)
      p.eyeX = Math.sin(t * 0.85) * 0.14
      p.eyeY = Math.sin(t * 0.62 + 1) * 0.09
      p.gTarget.x += Math.sin(t * 0.6) * 0.02
      p.gTarget.y += Math.sin(t * 0.7 + 0.6) * 0.008
      p.rTarget.x += Math.sin(t * 0.6 + 0.8) * 0.016
      p.rTarget.y += Math.sin(t * 0.7 + 1.4) * 0.007
      if (ctx.pointerActive) {
        // A little openness when someone takes the lead.
        p.gTarget.x += 0.02
        p.rTarget.x -= 0.02
      }
    },
  },

  scan: {
    duration: 4.7,
    weight: 3.0,
    lock: 0.12,
    message: 'Scanning for fresh ideas…',
    apply(t, p, ctx) {
      const yaw = keyframes(t, [
        [0, 0],
        [0.65, -0.56],
        [1.45, -0.53],
        [2.15, 0.58],
        [2.95, 0.54],
        [3.55, 0.1],
        [3.95, -0.07],
        [4.7, 0],
      ])
      const pitch = keyframes(t, [
        [0, 0],
        [0.7, -0.055],
        [1.4, -0.02],
        [2.1, -0.085],
        [2.9, -0.035],
        [3.6, 0.01],
        [4.7, 0.015],
      ])
      const curious = clamp(Math.abs(yaw) / 0.5, 0, 1)
      const lift = keyframes(t, [
        [0, 0],
        [2.05, 0],
        [2.45, 0.05],
        [3.35, 0.038],
        [3.85, 0],
        [4.7, 0],
      ])

      p.headYaw = yaw
      p.headPitch = pitch
      p.headRoll = -yaw * 0.15 + lift
      p.torsoYaw = yaw * 0.32
      p.torsoRoll = -yaw * 0.03 + lift * 0.15
      p.eyeX = ctx.pointerActive
        ? yaw * 0.2
        : clamp(yaw * 1.45 + Math.sin(t * 2.2) * 0.06, -1.1, 1.1)
      p.eyeY = 0.12 + (pitch < -0.04 ? 0.35 : 0)
      p.browRaiseL = 0.004 + 0.024 * curious
      p.browRaiseR = 0.004 + 0.02 * curious + lift * 0.4
      p.smile = 0.39 + 0.09 * curious
      p.mouthOpen = 0.03
      p.mouthWide = 0.95
      p.gTarget.set(0.88 + yaw * 0.07, -1.02 + Math.abs(yaw) * 0.07, 0.15)
      p.rTarget.set(-0.88 + yaw * 0.03, -1.02 + Math.abs(yaw) * 0.04, 0.15)
    },
  },

  think: {
    duration: 3.9,
    weight: 3.0,
    lock: 0.22,
    next: 'aha',
    message: 'Hmm… how do we make this scale?',
    apply(t, p) {
      const env = envelope(t, 0.02, 0.62, 3.3, 3.85)
      const support = envelope(t, 0.2, 0.75, 3.2, 3.8)

      p.headYaw = -0.2 * env + Math.sin(t * 0.8) * 0.025 * env
      p.headPitch = -0.075 * env + Math.sin(t * 1.3) * 0.015 * env
      p.headRoll = 0.09 * env + Math.sin(t * 0.65) * 0.018 * env
      p.torsoYaw = -0.05 * env
      p.torsoRoll = 0.022 * env
      p.torsoPitch = 0.012 * env
      p.eyeX = -0.5 * env + Math.sin(t * 1.9) * 0.08 * env
      p.eyeY = 0.58 * env
      p.eyeSquint = 0.12 * env
      p.browRaiseL = 0.004 + 0.036 * env
      p.browRaiseR = 0.004 - 0.012 * env
      p.browTiltL = 0.09 * env
      p.browTiltR = -0.1 * env
      p.smile = lerp(0.45, 0.14, env)
      p.mouthWide = lerp(1, 0.82, env)
      p.mouthTilt = -0.18 * env
      p.mouthShiftX = 0.022 * env

      // Index finger rests against the cheek while the hand props up the chin.
      p.gTarget.set(
        lerp(0.88, 0.39, env),
        lerp(-1.02, 0.53, env) + Math.sin(t * 2.2) * 0.01 * env,
        lerp(0.14, 0.66, env),
      )
      p.gPole.set(lerp(0.45, 0.95, env), lerp(0, -0.72, env), lerp(-1.0, 0.3, env))
      p.gWrist.set(
        lerp(-0.15, -0.12, env),
        lerp(-0.78, -0.05, env),
        lerp(0.1, Math.PI + 0.08 + Math.sin(t * 1.4) * 0.045, env),
      )
      curls(p.gCurls, [
        lerp(0.42, 0.12, env),
        lerp(0.48, 1.04, env),
        lerp(0.54, 1.12, env),
        lerp(0.6, 1.18, env),
        lerp(0.32, 0.58, env),
      ])

      // Other arm folds across the waist.
      p.rTarget.set(
        lerp(-0.88, -0.15, support),
        lerp(-1.02, -0.46, support),
        lerp(0.14, 0.56, support),
      )
      p.rPole.set(lerp(-0.45, -0.96, support), lerp(0, -0.8, support), lerp(-1.0, 0.2, support))
      p.rWrist.set(
        lerp(-0.15, Math.PI, support),
        lerp(0.78, 0, support),
        lerp(-0.1, Math.PI / 2 + 0.12, support),
      )
      curls(p.rCurls, [
        lerp(0.42, 0.58, support),
        lerp(0.48, 0.68, support),
        lerp(0.54, 0.74, support),
        lerp(0.6, 0.8, support),
        lerp(0.32, 0.42, support),
      ])
    },
  },

  aha: {
    duration: 2.4,
    weight: 0,
    lock: 0.15,
    next: 'idle',
    message: 'Aha! There’s always a cleaner way.',
    apply(t, p) {
      const env = envelope(t, 0, 0.3, 1.85, 2.3)
      const hop = Math.sin(clamp(t / 0.5, 0, 1) * Math.PI)
      const open = env * (0.38 - 0.16 * (t > 0.5 ? Math.min(1, (t - 0.5) / 0.9) : 0))

      p.headPitch = -0.07 * env - hop * 0.03
      p.headRoll = -0.06 * env + Math.sin(t * 5.2) * 0.012 * env
      p.headYaw = 0.05 * env
      p.torsoPitch = -0.028 * env
      p.torsoLift = hop * 0.022
      p.eyeX = 0.08 * env
      p.eyeY = 0.18 * env
      p.browRaiseL = lerp(0.004, 0.052, env)
      p.browRaiseR = lerp(0.004, 0.052, env)
      p.browTiltL = 0.035 * env
      p.browTiltR = -0.035 * env
      p.smile = lerp(0.45, 0.98, env)
      p.mouthOpen = open
      p.mouthWide = 0.9

      p.gTarget.set(
        lerp(0.39, 0.66, env),
        lerp(0.53, 0.88, env) + Math.sin(t * 4.4) * 0.016 * env + hop * 0.045,
        lerp(0.66, 0.48, env),
      )
      p.gPole.set(lerp(0.95, 0.86, env), lerp(-0.72, -0.5, env), lerp(0.3, 0.12, env))
      p.gWrist.set(
        lerp(-0.12, 0.02, env),
        lerp(-0.05, -0.03, env),
        lerp(Math.PI + 0.08, Math.PI - 0.04, env),
      )
      curls(p.gCurls, [
        lerp(0.12, 0.02, env),
        lerp(1.04, 1.12, env),
        lerp(1.12, 1.16, env),
        lerp(1.18, 1.2, env),
        lerp(0.58, 0.55, env),
      ])
    },
  },

  lookDown: {
    duration: 5.0,
    weight: 2.7,
    lock: 0.88,
    message: 'One sec — checking my build timer.',
    apply(t, p) {
      const env = envelope(t, 0.02, 0.65, 4.2, 4.9)
      const watchEnv = envelope(t, 0.12, 0.72, 4.15, 4.85)
      const tapGate = envelope(t, 1.25, 1.5, 3.6, 3.95)
      const tapOsc = 0.5 + 0.5 * Math.sin((t - 1.3) * TAU * 1.55)
      const tap = tapGate * tapOsc

      p.headPitch = 0.27 * env + 0.015 * Math.sin(t * 1.2) * env
      p.headYaw = -0.08 * env
      p.headRoll = -0.04 * env
      p.torsoPitch = 0.04 * env
      p.torsoYaw = -0.035 * env
      p.eyeX = -0.18 * env
      p.eyeY = -0.72 * env
      p.eyeSquint = 0.05 * env
      p.browRaiseL = 0.004 + 0.006 * env
      p.browRaiseR = 0.004 + 0.006 * env
      p.browTiltL = 0.02 * env
      p.browTiltR = -0.02 * env
      p.smile = lerp(0.45, 0.3, env)
      p.mouthWide = lerp(1, 0.94, env)
      p.mouthTilt = 0.035 * env

      // Watch wrist (character's right arm / viewer's left) lifts across the chest.
      p.rTarget.set(
        lerp(-0.88, -0.13, watchEnv),
        lerp(-1.02, 0.03, watchEnv) + tap * 0.004,
        lerp(0.14, 0.68, watchEnv),
      )
      p.rPole.set(lerp(-0.45, -0.98, watchEnv), lerp(0, -0.62, watchEnv), lerp(-1.0, 0.06, watchEnv))
      p.rWrist.set(
        lerp(-0.15, Math.PI, watchEnv),
        lerp(0.78, 0.02, watchEnv),
        lerp(-0.1, Math.PI / 2 - 0.06, watchEnv),
      )
      curls(p.rCurls, [
        lerp(0.42, 0.46, watchEnv),
        lerp(0.48, 0.56, watchEnv),
        lerp(0.54, 0.62, watchEnv),
        lerp(0.6, 0.68, watchEnv),
        lerp(0.32, 0.32, watchEnv),
      ])

      // Free hand reaches over to tap the watch face.
      p.gTarget.set(
        lerp(0.88, 0.24, watchEnv),
        lerp(-1.02, 0.075, watchEnv) + tap * 0.026,
        lerp(0.14, 0.72, watchEnv),
      )
      p.gPole.set(lerp(0.45, 0.96, watchEnv), lerp(0, -0.56, watchEnv), lerp(-1.0, 0.1, watchEnv))
      p.gWrist.set(
        lerp(-0.15, Math.PI / 2, watchEnv),
        lerp(-0.78, 0.0, watchEnv),
        lerp(0.1, -Math.PI / 2 + 0.05, watchEnv),
      )
      curls(p.gCurls, [
        lerp(0.42, 0.16 + tap * 0.74, watchEnv),
        lerp(0.48, 1.06, watchEnv),
        lerp(0.54, 1.12, watchEnv),
        lerp(0.6, 1.17, watchEnv),
        lerp(0.32, 0.52, watchEnv),
      ])
      p.watchGlow = watchEnv * (0.72 + 0.28 * tapOsc * tapGate)
    },
  },

  glasses: {
    duration: 3.6,
    weight: 2.3,
    lock: 0.5,
    message: 'Let me take a closer look…',
    apply(t, p) {
      const env = envelope(t, 0.02, 0.62, 3.1, 3.55)
      const push = envelope(t, 1.05, 1.35, 1.7, 2.05)
      const nod = envelope(t, 2.15, 2.38, 2.55, 2.95)

      p.glassesLift = push * 0.95
      p.headPitch = -0.03 * env - 0.055 * push + 0.05 * nod
      p.headRoll = 0.035 * env + 0.02 * push
      p.headYaw = 0.03 * env
      p.eyeSquint = 0.34 * env
      p.eyeX = 0.07 * env
      p.eyeY = 0.06 * env
      p.browRaiseL = 0.004 - 0.006 * env + 0.02 * push
      p.browRaiseR = 0.004 - 0.006 * env + 0.02 * push
      p.browTiltL = 0.08 * env
      p.browTiltR = -0.08 * env
      p.smile = lerp(0.45, 0.52, env)
      p.mouthWide = 0.9
      p.blink = envelope(t, 1.85, 1.93, 2.02, 2.12)

      // Fingers slide up the temple of the frames and nudge them higher.
      // Wrist stays below/right of the temple — the extended index bridges it.
      p.gTarget.set(
        lerp(0.88, 0.6, env),
        lerp(-1.02, 0.95, env) + push * 0.055,
        lerp(0.14, 0.62, env),
      )
      p.gPole.set(lerp(0.45, 0.95, env), lerp(0, -0.52, env), lerp(-1.0, 0.22, env))
      p.gWrist.set(
        lerp(-0.15, -0.1, env),
        lerp(-0.78, -0.05, env),
        lerp(0.1, Math.PI - 0.26, env),
      )
      curls(p.gCurls, [
        lerp(0.42, 0.15, env),
        lerp(0.48, 0.85, env),
        lerp(0.54, 1.0, env),
        lerp(0.6, 1.05, env),
        lerp(0.32, 0.35, env),
      ])
    },
  },
}

export const BEHAVIOR_IDS = Object.keys(BEHAVIORS)
export const getBehavior = (id) => BEHAVIORS[id] ?? BEHAVIORS.idle

/** Weighted pick that avoids repeating recent behaviours. */
export function pickBehavior(exclude = []) {
  const pool = []
  let total = 0
  for (const id of BEHAVIOR_IDS) {
    const b = BEHAVIORS[id]
    if (!b.weight || exclude.includes(id)) continue
    total += b.weight
    pool.push([id, total])
  }
  if (!pool.length) return 'idle'
  const roll = Math.random() * total
  for (const [id, upto] of pool) {
    if (roll <= upto) return id
  }
  return pool[pool.length - 1][0]
}

export { BEHAVIORS, resetNeutral }
