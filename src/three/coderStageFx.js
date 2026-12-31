import * as THREE from 'three'
import { makeGlowTexture, makeSparkTexture, TAU } from './coderGeometry.js'

const CONE_VERT = /* glsl */ `
  varying float vY;
  varying vec2 vUv;
  void main() {
    vY = position.y;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const CONE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uAura;
  varying float vY;
  varying vec2 vUv;
  void main() {
    float rise = 1.0 - smoothstep(-0.65, 0.65, vY);
    float edge = 0.35 + 0.65 * sin(vUv.x * 3.14159265);
    float shimmer = 0.86 + 0.14 * sin(vY * 46.0 - uTime * 2.2);
    float alpha = pow(rise, 2.1) * 0.17 * edge * shimmer * (1.0 + uAura * 0.7);
    vec3 color = mix(vec3(0.35, 0.42, 1.0), vec3(0.62, 0.42, 1.0), rise);
    gl_FragColor = vec4(color, alpha);
  }
`

function additive(color, opacity = 1) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

/** Ambient holographic stage behind/around the character. */
export function buildStageFx(scene, { lowPower = false } = {}) {
  const glowTex = makeGlowTexture('rgba(205,185,255,0.95)', 'rgba(124,92,246,0.42)')
  const sparkTex = makeSparkTexture()
  const disposables = [glowTex, sparkTex]

  // ── Soft purple bloom directly behind the character ──
  const backGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const backGlow = new THREE.Sprite(backGlowMat)
  backGlow.position.set(0, 0.5, -1.6)
  backGlow.scale.set(4.9, 4.9, 1)
  scene.add(backGlow)

  // ── Orbital halo ──
  const halo = new THREE.Group()
  halo.position.set(0, 0.55, -0.9)
  scene.add(halo)

  const makeTorus = (radius, tube, arc, color, opacity, tubular = 64, radial = 7) => {
    const geo = new THREE.TorusGeometry(radius, tube, radial, tubular, arc)
    disposables.push(geo)
    const mat = additive(color, opacity)
    const mesh = new THREE.Mesh(geo, mat)
    halo.add(mesh)
    return mesh
  }

  const ringFull = makeTorus(1.44, 0.011, TAU, 0x8b5cf6, 0.5, 96)
  const arcA = makeTorus(1.62, 0.009, Math.PI * 0.66, 0x67e8f9, 0.48, 64)
  arcA.rotation.z = -0.5
  const arcB = makeTorus(1.3, 0.016, Math.PI * 0.28, 0xc4b5fd, 0.58, 36)
  arcB.rotation.z = 1.2
  const arcC = makeTorus(1.74, 0.007, Math.PI * 0.18, 0xa78bfa, 0.5, 28)
  arcC.rotation.z = 2.4
  const arcD = makeTorus(1.53, 0.007, Math.PI * 0.11, 0x8b5cf6, 0.65, 20)
  arcD.rotation.z = -1.9

  // Dotted orbit
  const dotCount = lowPower ? 28 : 48
  const dotPositions = new Float32Array(dotCount * 3)
  for (let i = 0; i < dotCount; i++) {
    const a = (i / dotCount) * TAU
    const r = 1.525
    dotPositions[i * 3] = Math.cos(a) * r
    dotPositions[i * 3 + 1] = Math.sin(a) * r
    dotPositions[i * 3 + 2] = 0
  }
  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3))
  disposables.push(dotGeo)
  const dotMat = new THREE.PointsMaterial({
    color: 0xcdbdff,
    size: 0.042,
    map: glowTex,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const dots = new THREE.Points(dotGeo, dotMat)
  halo.add(dots)

  // Three glowing nodes orbiting on arcs
  const nodeGeo = new THREE.SphereGeometry(0.032, 10, 8)
  disposables.push(nodeGeo)
  const nodeMatA = additive(0xc4b5fd, 0.95)
  const nodeMatB = additive(0x67e8f9, 0.9)
  const nodeA = new THREE.Mesh(nodeGeo, nodeMatA)
  const nodeB = new THREE.Mesh(nodeGeo, nodeMatB)
  nodeB.scale.setScalar(0.8)
  const nodeC = new THREE.Mesh(nodeGeo, nodeMatA)
  nodeC.scale.setScalar(0.65)
  halo.add(nodeA, nodeB, nodeC)

  // ── Projector base: rings, floor glow, light cone ──
  const base = new THREE.Group()
  base.position.set(0, -1.31, 0)
  scene.add(base)

  const baseRingMat = additive(0x9a7bff, 0.72)
  const baseRing1Geo = new THREE.TorusGeometry(0.98, 0.017, 8, 80)
  disposables.push(baseRing1Geo)
  const baseRing1 = new THREE.Mesh(baseRing1Geo, baseRingMat)
  baseRing1.rotation.x = Math.PI / 2
  baseRing1.scale.set(1, 0.62, 1)
  base.add(baseRing1)

  const baseRing2Mat = additive(0x67e8f9, 0.35)
  const baseRing2Geo = new THREE.TorusGeometry(1.13, 0.008, 6, 80)
  disposables.push(baseRing2Geo)
  const baseRing2 = new THREE.Mesh(baseRing2Geo, baseRing2Mat)
  baseRing2.rotation.x = Math.PI / 2
  baseRing2.scale.set(1, 0.62, 1)
  base.add(baseRing2)

  // Broken inner arc for a techy, engineered read
  const baseArcMat = additive(0xc4b5fd, 0.75)
  const baseArcGeo = new THREE.TorusGeometry(0.84, 0.011, 7, 64, Math.PI * 1.25)
  disposables.push(baseArcGeo)
  const baseArc = new THREE.Mesh(baseArcGeo, baseArcMat)
  baseArc.rotation.set(Math.PI / 2, 0, 0.4)
  baseArc.scale.set(1, 0.62, 1)
  base.add(baseArc)

  const baseGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7c5cf6,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const baseGlow = new THREE.Sprite(baseGlowMat)
  baseGlow.position.set(0, -0.02, 0.1)
  baseGlow.scale.set(3.1, 1.15, 1)
  base.add(baseGlow)

  const coneMat = new THREE.ShaderMaterial({
    vertexShader: CONE_VERT,
    fragmentShader: CONE_FRAG,
    uniforms: { uTime: { value: 0 }, uAura: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  })
  const coneGeo = new THREE.ConeGeometry(0.98, 1.3, 40, 1, true)
  disposables.push(coneGeo)
  const cone = new THREE.Mesh(coneGeo, coneMat)
  cone.position.set(0, -0.67, 0)
  cone.scale.set(1, 1, 0.64)
  cone.renderOrder = 2
  scene.add(cone)

  // ── Drifting light motes rising from the projector ──
  const COUNT = lowPower ? 18 : 32
  const positions = new Float32Array(COUNT * 3)
  const colors = new Float32Array(COUNT * 3)
  const seeds = []
  const palette = [new THREE.Color(0xa78bfa), new THREE.Color(0x67e8f9), new THREE.Color(0xe9d5ff)]
  for (let i = 0; i < COUNT; i++) {
    const radius = 0.3 + Math.random() * 0.72
    const angle = Math.random() * TAU
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius * 0.6
    const y = -1.28 + Math.random() * 2.7
    positions.set([x, y, z], i * 3)
    const c = palette[i % palette.length]
    colors.set([c.r, c.g, c.b], i * 3)
    seeds.push({
      x,
      z,
      y,
      baseX: x,
      baseZ: z,
      speed: 0.07 + Math.random() * 0.16,
      sway: Math.random() * TAU,
      swayAmp: 0.03 + Math.random() * 0.05,
    })
  }
  const moteGeo = new THREE.BufferGeometry()
  moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  moteGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  disposables.push(moteGeo)
  const moteMat = new THREE.PointsMaterial({
    size: lowPower ? 0.075 : 0.085,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const motes = new THREE.Points(moteGeo, moteMat)
  scene.add(motes)

  // ── Sparkle burst pool (aha! moments, clicks) ──
  const SPARKS = lowPower ? 10 : 18
  const sparks = []
  const sparkPalette = [0xd8c8ff, 0x9b7bff, 0x7dd3fc, 0xffe9a8]
  for (let i = 0; i < SPARKS; i++) {
    const mat = new THREE.SpriteMaterial({
      map: sparkTex,
      color: sparkPalette[i % sparkPalette.length],
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const sprite = new THREE.Sprite(mat)
    sprite.visible = false
    scene.add(sprite)
    sparks.push({
      sprite,
      mat,
      active: false,
      life: 0,
      maxLife: 1,
      vx: 0,
      vy: 0,
      vz: 0,
      baseScale: 0.2,
    })
  }

  function sparkBurst(count = 10, origin = { x: 0, y: 1.25, z: 0.45 }, spread = 0.55) {
    let spawned = 0
    for (const s of sparks) {
      if (s.active) continue
      if (spawned >= count) break
      const a = Math.random() * TAU
      const b = Math.random() * Math.PI
      const speed = 0.35 + Math.random() * 0.85
      s.active = true
      s.life = 0
      s.maxLife = 0.75 + Math.random() * 0.55
      s.vx = Math.cos(a) * Math.sin(b) * speed
      s.vy = Math.abs(Math.cos(b)) * speed * 0.95 + 0.25
      s.vz = Math.sin(a) * Math.sin(b) * speed * 0.45
      s.baseScale = 0.09 + Math.random() * 0.12
      s.sprite.position.set(
        origin.x + (Math.random() - 0.5) * spread,
        origin.y + (Math.random() - 0.5) * spread * 0.8,
        origin.z + (Math.random() - 0.35) * 0.25,
      )
      s.sprite.visible = true
      s.sprite.scale.setScalar(0.01)
      s.sprite.material.rotation = Math.random() * TAU
      s.sprite.material.opacity = 1
      spawned++
    }
  }

  function update({ time, dt, aura }) {
    const boost = 1 + aura * 0.55
    backGlowMat.opacity = 0.36 + 0.04 * Math.sin(time * 1.1) + aura * 0.2
    halo.rotation.z += dt * 0.035
    halo.scale.setScalar((1 + aura * 0.035) * (1 + Math.sin(time * 0.8) * 0.0035))

    ringFull.rotation.z = time * 0.05
    arcA.rotation.z = -0.5 + time * 0.16
    arcB.rotation.z = 1.2 - time * 0.11
    arcC.rotation.z = 2.4 + time * 0.08
    arcD.rotation.z = -1.9 - time * 0.13
    dots.rotation.z = -time * 0.04

    ringFull.material.opacity = (0.42 + 0.06 * Math.sin(time * 1.3)) * boost
    arcA.material.opacity = 0.4 * boost
    arcB.material.opacity = 0.5 * boost
    arcC.material.opacity = 0.42 * boost
    arcD.material.opacity = 0.58 * boost
    dotMat.opacity = 0.55 + aura * 0.3

    // Orbit nodes
    const rA = 1.62
    const aA = arcA.rotation.z + 0.2
    nodeA.position.set(Math.cos(aA) * rA, Math.sin(aA) * rA, 0.01)
    const aB = arcB.rotation.z + 0.65
    nodeB.position.set(Math.cos(aB) * 1.3, Math.sin(aB) * 1.3, 0.01)
    const aC = arcC.rotation.z + 0.05
    nodeC.position.set(Math.cos(aC) * 1.74, Math.sin(aC) * 1.74, 0.01)

    // Base
    base.rotation.y = Math.sin(time * 0.25) * 0.02
    baseArc.rotation.z = 0.4 + time * 0.12
    baseRingMat.opacity = (0.62 + 0.12 * Math.sin(time * 1.7)) * boost
    baseArcMat.opacity = 0.62 * boost
    baseGlowMat.opacity = 0.46 + 0.06 * Math.sin(time * 1.4) + aura * 0.18
    coneMat.uniforms.uTime.value = time
    coneMat.uniforms.uAura.value = aura

    // Motes
    const pos = moteGeo.attributes.position.array
    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i]
      s.y += s.speed * dt * (1 + aura * 0.8)
      if (s.y > 1.55) {
        s.y = -1.3
        s.sway = Math.random() * TAU
      }
      const norm = (s.y + 1.3) / 2.85
      const sway = Math.sin(time * 0.8 + s.sway) * s.swayAmp
      pos[i * 3] = s.baseX * (1 - norm * 0.25) + sway
      pos[i * 3 + 1] = s.y
      pos[i * 3 + 2] = s.baseZ * (1 - norm * 0.25) + Math.cos(time * 0.6 + s.sway) * s.swayAmp * 0.5
    }
    moteGeo.attributes.position.needsUpdate = true
    moteMat.opacity = 0.68 + 0.1 * Math.sin(time * 1.5) + aura * 0.15

    // Sparks
    for (const s of sparks) {
      if (!s.active) continue
      s.life += dt
      if (s.life >= s.maxLife) {
        s.active = false
        s.sprite.visible = false
        s.mat.opacity = 0
        continue
      }
      const p = s.life / s.maxLife
      s.vy -= 1.35 * dt
      s.sprite.position.x += s.vx * dt
      s.sprite.position.y += s.vy * dt
      s.sprite.position.z += s.vz * dt
      s.mat.rotation += dt * 1.6
      s.mat.opacity = Math.pow(1 - p, 0.8) * 0.95
      const scale = s.baseScale * (0.45 + Math.sin(Math.min(1, p * 2.5) * Math.PI * 0.5) * 0.75) * (1 - p * 0.35)
      s.sprite.scale.setScalar(scale)
    }
  }

  function dispose() {
    scene.remove(backGlow, halo, base, cone, motes)
    for (const s of sparks) {
      scene.remove(s.sprite)
      s.mat.dispose()
    }
    // Materials not in the geometry disposal list:
    backGlowMat.dispose()
    dotMat.dispose()
    nodeMatA.dispose()
    nodeMatB.dispose()
    baseRingMat.dispose()
    baseRing2Mat.dispose()
    baseArcMat.dispose()
    baseGlowMat.dispose()
    coneMat.dispose()
    moteMat.dispose()
    for (const d of disposables) d.dispose()
  }

  return { update, sparkBurst, dispose }
}
