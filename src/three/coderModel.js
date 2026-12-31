import * as THREE from 'three'
import { createMaterials } from './coderMaterials.js'
import { buildBody, ARM } from './coderBody.js'
import { buildHead } from './coderHead.js'
import { clamp, smoothstep } from './coderGeometry.js'

const Y_DOWN = new THREE.Vector3(0, -1, 0)
const _dir = new THREE.Vector3()
const _pole = new THREE.Vector3()
const _elbow = new THREE.Vector3()
const _upperDir = new THREE.Vector3()
const _lowerDir = new THREE.Vector3()
const _qUpper = new THREE.Quaternion()
const _qElbow = new THREE.Quaternion()
const _qFore = new THREE.Quaternion()

function solveArm(arm, target, pole, wristQuat, curls) {
  const S = arm.shoulder.position
  _dir.copy(target).sub(S)
  let dist = _dir.length()
  const maxReach = ARM.upper + ARM.lower - 0.018
  const minReach = Math.abs(ARM.upper - ARM.lower) + 0.08
  if (dist < 1e-5) {
    _dir.set(arm.side * 0.15, -1, 0.15)
    dist = _dir.length()
  }
  _dir.normalize()
  const clamped = clamp(dist, minReach, maxReach)
  const a = (ARM.upper * ARM.upper - ARM.lower * ARM.lower + clamped * clamped) / (2 * clamped)
  const h = Math.sqrt(Math.max(0, ARM.upper * ARM.upper - a * a))

  _pole.copy(pole).addScaledVector(_dir, -pole.dot(_dir))
  if (_pole.lengthSq() < 1e-5) {
    _pole.set(arm.side, -0.2, 0.25).addScaledVector(_dir, -_dir.dot(_pole))
  }
  _pole.normalize()

  _elbow.copy(S).addScaledVector(_dir, a).addScaledVector(_pole, h)

  _upperDir.copy(_elbow).sub(S).normalize()
  _qUpper.setFromUnitVectors(Y_DOWN, _upperDir)
  arm.shoulder.quaternion.copy(_qUpper)

  _lowerDir.copy(S).addScaledVector(_dir, clamped).sub(_elbow).normalize()
  // Express the lower-arm direction in the upper arm's local frame.
  _lowerDir.applyQuaternion(_qFore.copy(_qUpper).invert())
  _qElbow.setFromUnitVectors(Y_DOWN, _lowerDir)
  arm.elbow.quaternion.copy(_qElbow)

  // Hand orientation is authored in torso space, then converted to forearm space.
  _qFore.copy(_qUpper).multiply(_qElbow)
  arm.hand.quaternion.copy(_qFore.invert()).multiply(wristQuat)

  // Fingers: index → pinky, then thumb
  for (let i = 0; i < 4; i++) {
    const c = clamp(curls[i], 0, 1.3)
    const finger = arm.fingers[i]
    finger.root.rotation.x = -c * 1.42
    finger.distal.rotation.x = -c * 1.55
  }
  const tc = clamp(curls[4], 0, 1.3)
  arm.thumb.root.rotation.z = arm.side * (0.92 - 0.48 * tc)
  arm.thumb.root.rotation.x = -0.22 - 0.62 * tc
  arm.thumb.distal.rotation.x = -0.55 * tc
}

/**
 * Applies a fully-resolved pose (already smoothed by the scene) to the rig.
 * `extras` carries wrist quaternions and breathing offsets.
 */
export function applyModelPose(model, pose, extras) {
  const { body, head, headPivot } = model
  const breath = extras.breath ?? 0
  const sway = extras.sway ?? 0

  body.root.rotation.y = model.baseYaw + posy(pose.rootYaw)
  body.root.rotation.z = sway * 0.007

  body.torso.position.y = pose.torsoLift + breath * 0.012
  body.torso.rotation.set(
    pose.torsoPitch - breath * 0.014,
    pose.torsoYaw,
    pose.torsoRoll + sway * 0.009,
  )

  headPivot.rotation.set(
    pose.headPitch + Math.sin(extras.time * 0.7) * 0.006,
    pose.headYaw,
    pose.headRoll,
  )

  // ── Eyes ──
  const blink = clamp(pose.blink, 0, 1)
  const squint = clamp(pose.eyeSquint, 0, 1)
  const eyeScaleY = Math.max(0.07, 1 - blink * 0.94 - squint * 0.22)
  for (const eye of head.eyes) {
    eye.group.scale.y = eyeScaleY
    eye.iris.position.x = eye.baseIris.x + clamp(pose.eyeX, -1.15, 1.15) * 0.034
    eye.iris.position.y = eye.baseIris.y + clamp(pose.eyeY, -1.15, 1.15) * 0.027
  }

  // ── Brows ──
  head.brows[0].group.position.y = head.brows[0].baseY + pose.browRaiseL
  head.brows[1].group.position.y = head.brows[1].baseY + pose.browRaiseR
  head.brows[0].group.rotation.z = pose.browTiltL
  head.brows[1].group.rotation.z = pose.browTiltR

  // ── Mouth ──
  const open = clamp(pose.mouthOpen, 0, 1)
  const smile = clamp(pose.smile, 0, 1.2)
  const wide = clamp(pose.mouthWide, 0.6, 1.3)
  const mouth = head.mouth
  const line = mouth.line
  const openMouth = mouth.open
  const underLip = mouth.underLip

  const closedAmt = 1 - smoothstep(0.06, 0.2, open)
  line.visible = closedAmt > 0.02
  if (line.visible) {
    line.scale.set(
      (0.84 + smile * 0.22 * wide) * (0.9 + 0.1 * closedAmt),
      (0.5 + smile * 0.56) * closedAmt,
      1,
    )
    line.position.set(pose.mouthShiftX, -open * 0.045, 0)
    line.rotation.z = pose.mouthTilt
  }

  underLip.visible = closedAmt > 0.05
  if (underLip.visible) {
    underLip.position.set(pose.mouthShiftX, mouth.underLipBaseY - open * 0.02, underLip.position.z)
    underLip.scale.set(0.058, 0.0125 * closedAmt, 0.012)
  }

  openMouth.visible = open > 0.08
  if (openMouth.visible) {
    // Wide, lifted open smile: crescent cavity + a matching band of upper teeth.
    const k = clamp((open - 0.08) / 0.42, 0, 1)
    const ease = k * (2 - k)
    const rx = 0.154 * (0.86 + 0.14 * ease) * (0.88 + 0.12 * wide)
    const ry = 0.011 + 0.043 * ease
    openMouth.position.set(pose.mouthShiftX, -0.004, 0)
    openMouth.rotation.z = pose.mouthTilt * 0.75

    mouth.cavity.scale.set(rx, ry, 1)
    mouth.upperLip.scale.set(rx / 0.154, ry / 0.054, 1)
    mouth.lowerLip.scale.set(rx / 0.154, ry / 0.054, 1)

    const tScale = clamp((ease - 0.04) / 0.22, 0, 1)
    mouth.teeth.visible = tScale > 0.02
    if (mouth.teeth.visible) {
      mouth.teeth.scale.set(rx, ry * (0.45 + 0.55 * tScale), 1)
      mouth.teeth.position.y = 0.012 * ry * (1 - tScale)
    }
  }

  // ── Glasses ──
  const lift = clamp(pose.glassesLift, 0, 1)
  head.glasses.position.set(0, head.glassesBaseY + lift * 0.05, lift * 0.016)
  head.glasses.rotation.x = -lift * 0.06

  // ── Arms ──
  solveArm(body.arms.gesture, pose.gTarget, pose.gPole, extras.gWristQ, pose.gCurls)
  solveArm(body.arms.rest, pose.rTarget, pose.rPole, extras.rWristQ, pose.rCurls)

  // ── Watch glow ──
  const restWatch = body.arms.rest.watch
  if (restWatch) {
    const glow = clamp(pose.watchGlow, 0, 1.4)
    restWatch.screen.emissiveIntensity = 1.1 + glow * 4.2 + glow * Math.sin(extras.time * 17) * 1.6
    restWatch.light.intensity = glow * 3.4
  }

  // ── Drawstrings follow torso motion but hang plumb like real cords ──
  for (let i = 0; i < body.strings.length; i++) {
    const s = body.strings[i]
    const side = i === 0 ? -1 : 1
    s.rotation.x =
      -pose.torsoPitch * 0.85 +
      Math.sin(extras.time * 1.5 + i) * 0.022 +
      extras.stringSwing * side
    s.rotation.z =
      -pose.torsoRoll * 0.85 +
      Math.sin(extras.time * 1.2 + i * 1.4) * 0.016
  }

  // ── Hair soft body follow-through (tiny, gives life) ──
  head.group.rotation.z = 0
}

// Torso root never yaws on its own; kept as a hook for future moves.
function posy(v) {
  return v || 0
}

export function createCoderModel() {
  const materials = createMaterials()
  const body = buildBody(materials)
  const head = buildHead(materials)

  const headPivot = new THREE.Group()
  headPivot.name = 'head-pivot'
  headPivot.position.set(0, 0.46, 0.0)
  body.torso.add(headPivot)

  head.group.position.set(0, 0.75, 0.015)
  // Pixar-kid proportions from the reference: a bigger head (wider than it is
  // tall-scaled) so the face — eyes, glasses, smile — carries the character.
  // Everything facial is a child of this group, so alignment is preserved.
  head.group.scale.set(1.3, 1.12, 1.18)
  headPivot.add(head.group)

  body.root.traverse((obj) => {
    if (!obj.isMesh) return
    obj.frustumCulled = false
    // The shadow pass is drawn every frame; tiny face/finger details add draw
    // calls without changing the silhouette. Only substantial forms cast.
    if (obj.castShadow) {
      if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere()
      const radius = obj.geometry.boundingSphere?.radius ?? 0
      if (radius < 0.17) obj.castShadow = false
    }
  })

  const model = {
    materials,
    body,
    head,
    headPivot,
    baseYaw: -0.045,
  }
  return model
}
