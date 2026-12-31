import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createCoderModel, applyModelPose } from './coderModel.js'
import {
  createPose,
  copyPose,
  getBehavior,
  pickBehavior,
  resetNeutral,
  BEHAVIOR_IDS,
} from './coderBehaviors.js'
import { buildStageFx } from './coderStageFx.js'
import { clamp, damp, lerp } from './coderGeometry.js'

const SCALAR_RATES = {
  rootYaw: 5,
  torsoYaw: 5.2,
  torsoPitch: 5.2,
  torsoRoll: 5.2,
  torsoLift: 12,
  headYaw: 7.5,
  headPitch: 7.5,
  headRoll: 7.5,
  eyeX: 11,
  eyeY: 11,
  eyeSquint: 8,
  browRaiseL: 10,
  browRaiseR: 10,
  browTiltL: 9,
  browTiltR: 9,
  smile: 9,
  mouthOpen: 9,
  mouthWide: 8,
  mouthTilt: 9,
  mouthShiftX: 9,
  glassesLift: 13,
  watchGlow: 9,
  blink: 30,
}

const _qG = new THREE.Quaternion()
const _qR = new THREE.Quaternion()
const _euler = new THREE.Euler()

export function createCoderScene(canvas, options = {}) {
  const {
    reduced = false,
    lowPower = false,
    onMessage = () => {},
  } = options

  const isHighDpr = (window.devicePixelRatio || 1) >= 1.5
  const MAX_DPR = lowPower ? 1.25 : 1.5
  const MIN_DPR = lowPower ? 0.75 : 0.85
  let dprCap = MAX_DPR

  // MSAA on top of a high-DPR buffer is costly and barely visible; keep it
  // only on standard-density screens where edges actually need it.
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !lowPower && !isHighDpr,
    stencil: false,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  renderer.shadowMap.enabled = true
  // PCF (not PCFSoft) cuts shadow taps per fragment with little visual change
  // at this scale.
  renderer.shadowMap.type = THREE.PCFShadowMap
  // The shadow pass is the most expensive part of each frame and the soft
  // shadow does not need 60fps updates — refresh it on a short interval.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const SHADOW_INTERVAL = lowPower ? 0.08 : 0.045

  const scene = new THREE.Scene()

  // Studio environment for believable speculars on glasses, skin and metal.
  const pmrem = new THREE.PMREMGenerator(renderer)
  const roomEnv = new RoomEnvironment()
  const envTarget = pmrem.fromScene(roomEnv, 0.04)
  scene.environment = envTarget.texture
  scene.environmentIntensity = 0.28
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40)
  camera.position.set(0.25, 0.58, 8.9)
  camera.lookAt(0, 0.32, 0)

  // ── Lighting: warm key, violet fill, magenta + cyan rims ──
  const hemi = new THREE.HemisphereLight(0xb7a4ff, 0x1a0f2c, 0.55)
  scene.add(hemi)

  const key = new THREE.DirectionalLight(0xfff1e6, 2.4)
  key.position.set(-3.2, 4.2, 5.2)
  key.target.position.set(0, 0.45, 0)
  key.castShadow = true
  key.shadow.mapSize.set(lowPower ? 512 : 1024, lowPower ? 512 : 1024)
  key.shadow.camera.near = 1
  key.shadow.camera.far = 16
  key.shadow.camera.left = -2.4
  key.shadow.camera.right = 2.4
  key.shadow.camera.top = 2.8
  key.shadow.camera.bottom = -2.2
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.035
  key.shadow.radius = 3.5
  scene.add(key, key.target)

  const fill = new THREE.DirectionalLight(0x9b8cff, 1.05)
  fill.position.set(3.6, 1.8, 3.2)
  fill.target.position.set(0, 0.6, 0)
  scene.add(fill, fill.target)

  const rim = new THREE.DirectionalLight(0xa855f7, 3.0)
  rim.position.set(2.2, 2.4, -3.2)
  rim.target.position.set(0, 0.8, 0)
  scene.add(rim, rim.target)

  const rimCyan = new THREE.DirectionalLight(0x38bdf8, 1.2)
  rimCyan.position.set(-2.8, 1.2, -2.6)
  rimCyan.target.position.set(0, 0.5, 0)
  scene.add(rimCyan, rimCyan.target)

  const underGlow = new THREE.PointLight(0x7c3aed, 2.6, 7, 2)
  underGlow.position.set(-0.6, -1.1, 2.2)
  scene.add(underGlow)

  // ── Model + ambient FX ──
  const model = createCoderModel()
  scene.add(model.body.root)
  if (import.meta.env.DEV) window.__coderDebug = { scene, model, camera, renderer }
  const fx = buildStageFx(scene, { lowPower })

  // ── Pose buffers & animation state ──
  const current = createPose()
  const target = createPose()

  let engaged = false
  let activeId = 'idle'
  let active = null
  let behaviorTime = 0
  let behaviorDuration = 0
  let recent = []
  let message = null
  let msgKey = 0

  let pointer = { x: 0, y: 0, active: false, lastMove: -1e9 }
  let pointerBlend = 0

  let nextBlink = 2.0 + Math.random() * 2.0
  let blinkClock = 0
  let blinking = false
  let aura = 0
  let timeGlobal = 0

  let disposed = false
  let visible = true
  let raf = 0
  let lastFrame = 0
  let resizeObserver = null
  // Adaptive resolution: if the device cannot hold a smooth cadence, step the
  // render scale down instead of letting the whole page feel laggy.
  let slowFrames = 0
  let warmupFrames = 45
  let shadowClock = 0
  let lastW = 0
  let lastH = 0
  let lastDpr = 0
  let canvasLeft = 0
  let canvasTopDoc = 0
  let canvasW = 0
  let canvasH = 0

  function setMessage(nextId, text) {
    if (text === message) return
    message = text
    onMessage({ key: ++msgKey, id: nextId, text })
  }

  function computeMessage() {
    if (!engaged || !active) {
      setMessage('idle', null)
      return
    }
    const m = active.message
    const text = typeof m === 'function' ? m({ pointerActive: pointer.active }) : m ?? null
    setMessage(activeId, text)
  }

  function enterBehavior(id, opts = {}) {
    const b = getBehavior(id)
    activeId = id
    active = b
    behaviorTime = 0
    behaviorDuration =
      opts.durationOverride ??
      (typeof b.duration === 'function' ? b.duration(Math.random) : b.duration)
    recent = [id, ...recent.filter((r) => r !== id)].slice(0, 3)

    if (id === 'aha') {
      aura = Math.max(aura, 1)
      fx.sparkBurst(lowPower ? 9 : 15, { x: 0.05, y: 1.25, z: 0.5 }, 0.72)
    } else if (id === 'greeting') {
      aura = Math.max(aura, 0.42)
      fx.sparkBurst(lowPower ? 5 : 9, { x: 0.78, y: 1.05, z: 0.45 }, 0.5)
    } else if (id === 'glasses') {
      aura = Math.max(aura, 0.2)
    }
    computeMessage()
  }

  function advanceBehavior() {
    let next
    if (active?.next) next = active.next
    else if (activeId === 'greeting') next = 'idle'
    else next = pickBehavior(recent.slice(0, 2))

    if (next === 'idle' && activeId === 'greeting') {
      enterBehavior('idle', { durationOverride: 1.35 })
    } else {
      enterBehavior(next)
    }
  }

  function updateBlinkFor(t, dt) {
    if (!blinking) {
      nextBlink -= dt
      if (nextBlink <= 0) {
        blinking = true
        blinkClock = 0
      }
    } else {
      blinkClock += dt
      if (blinkClock >= 0.155) {
        blinking = false
        blinkClock = 0
        nextBlink = Math.random() < 0.22 ? 0.13 : 2.3 + Math.random() * 3.3
      }
    }
    if (blinking) {
      const p = blinkClock / 0.155
      t.blink = Math.max(t.blink, Math.sin(clamp(p, 0, 1) * Math.PI))
    }
  }

  function dampPose(dt) {
    for (const k in SCALAR_RATES) {
      current[k] = damp(current[k], target[k], SCALAR_RATES[k], dt)
    }
    current.gTarget.lerp(target.gTarget, 1 - Math.exp(-12 * dt))
    current.gPole.lerp(target.gPole, 1 - Math.exp(-7 * dt))
    current.rTarget.lerp(target.rTarget, 1 - Math.exp(-12 * dt))
    current.rPole.lerp(target.rPole, 1 - Math.exp(-7 * dt))
    for (let i = 0; i < 5; i++) {
      current.gCurls[i] = damp(current.gCurls[i], target.gCurls[i], 11, dt)
      current.rCurls[i] = damp(current.rCurls[i], target.rCurls[i], 11, dt)
    }
    _euler.set(target.gWrist.x, target.gWrist.y, target.gWrist.z)
    _qG.setFromEuler(_euler)
    current.gWristQ.slerp(_qG, 1 - Math.exp(-11 * dt))
    _euler.set(target.rWrist.x, target.rWrist.y, target.rWrist.z)
    _qR.setFromEuler(_euler)
    current.rWristQ.slerp(_qR, 1 - Math.exp(-11 * dt))
  }

  function applyCurrent(dt) {
    const breath = Math.sin(timeGlobal * 1.55)
    const sway = Math.sin(timeGlobal * 0.55)
    const stringSwing = Math.sin(timeGlobal * 1.65) * 0.018 + sway * 0.012
    applyModelPose(model, current, {
      breath,
      sway,
      time: timeGlobal,
      stringSwing,
      gWristQ: current.gWristQ,
      rWristQ: current.rWristQ,
    })
  }

  function step(dt) {
    const nowMs = performance.now()
    const pointerNow = engaged && pointer.lastMove > 0 && nowMs - pointer.lastMove < 4200
    pointer.active = pointerNow
    pointerBlend = damp(pointerBlend, pointerNow ? 1 : 0, pointerNow ? 5.2 : 2.4, dt)

    if (engaged && active) {
      behaviorTime += dt
      if (behaviorTime >= behaviorDuration) {
        advanceBehavior()
      }
    }

    resetNeutral(target)
    if (engaged && active) {
      active.apply(behaviorTime, target, {
        pointerActive: pointer.active,
        pointerX: pointer.x,
        pointerY: pointer.y,
        time: timeGlobal,
      })

      if (pointer.active && pointerBlend > 0.002) {
        const auth = (1 - (active.lock ?? 0)) * pointerBlend
        if (auth > 0.001) {
          const px = clamp(pointer.x, -1, 1.15)
          const py = clamp(pointer.y, -1, 1.15)
          target.headYaw = lerp(target.headYaw, px * 0.58, auth)
          target.headPitch = lerp(target.headPitch, py * 0.31, auth)
          target.torsoYaw = lerp(target.torsoYaw, target.torsoYaw * 0.55 + px * 0.13, auth)
          target.torsoRoll = lerp(target.torsoRoll, target.torsoRoll * 0.6 + px * 0.014, auth)
          target.eyeX = lerp(target.eyeX, px * 1.05, auth)
          target.eyeY = lerp(target.eyeY, -py * 0.95, auth)
          const curious = 0.01 * auth
          target.browRaiseL += curious
          target.browRaiseR += curious * 0.8
        }
      }
    }

    updateBlinkFor(target, dt)
    computeMessage()
    dampPose(dt)
    applyCurrent(dt)

    aura = damp(aura, 0, 2.7, dt)
    fx.update({ time: timeGlobal, dt, aura })
  }

  function frame(now) {
    raf = 0
    if (disposed || reduced || !visible || document.hidden) return
    const rawDt = lastFrame ? (now - lastFrame) / 1000 : 0
    const dt = Math.min(0.05, rawDt || 0.016)
    lastFrame = now

    if (rawDt > 0) {
      if (warmupFrames > 0) {
        warmupFrames--
      } else if (rawDt > 0.024) {
        slowFrames++
      } else {
        slowFrames = Math.max(0, slowFrames - 1)
      }
      if (slowFrames > 18 && dprCap > MIN_DPR + 0.01) {
        dprCap = Math.max(MIN_DPR, dprCap - 0.15)
        slowFrames = 0
        warmupFrames = 24
        resize()
      }
    }

    timeGlobal += dt
    step(dt)
    shadowClock += dt
    if (shadowClock >= SHADOW_INTERVAL) {
      shadowClock = 0
      renderer.shadowMap.needsUpdate = true
    }
    renderer.render(scene, camera)
    raf = requestAnimationFrame(frame)
  }

  function syncLoop() {
    if (disposed || reduced) return
    const shouldRun = visible && !document.hidden
    if (shouldRun && !raf) {
      lastFrame = 0
      warmupFrames = Math.max(warmupFrames, 20)
      slowFrames = 0
      shadowClock = SHADOW_INTERVAL
      renderer.shadowMap.needsUpdate = true
      raf = requestAnimationFrame(frame)
    } else if (!shouldRun && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  function renderStatic() {
    resetNeutral(current)
    resetNeutral(target)
    copyPose(current, target)
    current.blink = 0
    timeGlobal = 1.4
    applyCurrent(0)
    fx.update({ time: timeGlobal, dt: 0, aura: 0 })
    renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
  }

  // ── Pointer tracking ──
  function onPointerMove(e) {
    if (e.pointerType === 'touch' || !visible) return
    const w = canvasW || canvas.clientWidth
    const h = canvasH || canvas.clientHeight
    if (!w || !h) return
    const cx = canvasLeft + w * 0.5
    const cy = canvasTopDoc - window.scrollY + h * 0.44
    pointer.x = clamp((e.clientX - cx) / (window.innerWidth * 0.42), -1.15, 1.15)
    pointer.y = clamp((e.clientY - cy) / (window.innerHeight * 0.44), -1.15, 1.15)
    pointer.lastMove = performance.now()
  }
  function releasePointer() {
    pointer.lastMove = -1e9
    pointer.active = false
  }

  // ── Resize / responsive camera framing ──
  function resize() {
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(1, rect.width || canvas.clientWidth || 600)
    const h = Math.max(1, rect.height || canvas.clientHeight || 620)
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap)

    // Cache viewport geometry so pointer moves never have to read layout.
    canvasLeft = rect.left
    canvasTopDoc = rect.top + window.scrollY
    canvasW = w
    canvasH = h

    // ResizeObserver fires once on observe and on every transform-free box
    // change; skip redundant buffer reallocations when nothing actually moved.
    if (w === lastW && h === lastH && dpr === lastDpr) return
    lastW = w
    lastH = h
    lastDpr = dpr

    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)

    const aspect = w / h
    camera.aspect = aspect
    const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)
    const distH = 4.16 / 2 / halfTan
    const distW = 3.56 / 2 / (halfTan * aspect)
    const dist = Math.max(distH, distW) * 1.015
    camera.position.set(0.2, 0.6, dist)
    camera.lookAt(0, 0.33, 0)
    camera.updateProjectionMatrix()

    if (reduced) renderStatic()
  }

  function onVisibility() {
    syncLoop()
  }

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize())
    resizeObserver.observe(canvas)
  }
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('mouseleave', releasePointer)
  window.addEventListener('blur', releasePointer)
  document.addEventListener('visibilitychange', onVisibility)

  const intersection =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting
            syncLoop()
          },
          { threshold: 0.02 },
        )
      : null
  intersection?.observe(canvas)

  // First paint — resize() sizes the renderer and paints the static frame
  // when motion is reduced.
  resize()

  if (!reduced) {
    syncLoop()
  }

  return {
    start() {
      if (engaged || reduced) return
      engaged = true
      enterBehavior('greeting')
      syncLoop()
    },
    greet() {
      if (reduced) return
      engaged = true
      enterBehavior('greeting')
      syncLoop()
    },
    /** Debug / test hook: force a specific behaviour immediately. */
    play(id) {
      if (reduced || !BEHAVIOR_IDS.includes(id)) return
      engaged = true
      enterBehavior(id)
      syncLoop()
    },
    getState() {
      return {
        engaged,
        activeId,
        behaviorTime,
        behaviorDuration,
        pointerActive: pointer.active,
        message,
        recent: [...recent],
        visible,
        reduced,
      }
    },
    resize,
    dispose() {
      if (disposed) return
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      resizeObserver?.disconnect()
      intersection?.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('mouseleave', releasePointer)
      window.removeEventListener('blur', releasePointer)
      document.removeEventListener('visibilitychange', onVisibility)

      fx.dispose()
      const disposedTextures = new Set()
      const disposeTexture = (tex) => {
        if (tex && tex.isTexture && tex !== envTarget.texture && !disposedTextures.has(tex)) {
          disposedTextures.add(tex)
          tex.dispose()
        }
      }
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          for (const m of mats) {
            for (const key of ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'emissiveMap']) {
              disposeTexture(m[key])
            }
            m.dispose()
          }
        }
      })
      envTarget.dispose()
      roomEnv.dispose?.()
      renderer.dispose()
    },
  }
}
