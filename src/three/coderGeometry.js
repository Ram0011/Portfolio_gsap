import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const TAU = Math.PI * 2
export const Y_DOWN = new THREE.Vector3(0, -1, 0)

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
export const lerp = (a, b, t) => a + (b - a) * t

/** Hermite smoothstep that also works for descending edges. */
export function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/** Smooth 0 → 1 → 0 window: fades in between a–b, out between c–d. */
export function envelope(t, a, b, c, d) {
  return smoothstep(a, b, t) * (1 - smoothstep(c, d, t))
}

/** Gaussian bump centred at `center`. */
export function pulse(t, center, width) {
  const x = (t - center) / width
  return Math.exp(-x * x)
}

/** Frame-rate independent exponential damping. */
export function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

/** Piecewise smooth keyframes: [[time, value], ...] (sorted by time). */
export function keyframes(t, keys) {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i]
    const [t1, v1] = keys[i + 1]
    if (t <= t1) return lerp(v0, v1, smoothstep(t0, t1, t))
  }
  return keys[keys.length - 1][1]
}

/** Rounded-rectangle Shape (or Path) centred on the origin, XY plane. */
export function roundedRect(w, h, r, Ctor = THREE.Shape) {
  const path = new Ctor()
  const x = -w / 2
  const y = -h / 2
  const radius = Math.min(r, w / 2, h / 2)
  path.moveTo(x + radius, y)
  path.lineTo(x + w - radius, y)
  path.quadraticCurveTo(x + w, y, x + w, y + radius)
  path.lineTo(x + w, y + h - radius)
  path.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  path.lineTo(x + radius, y + h)
  path.quadraticCurveTo(x, y + h, x, y + h - radius)
  path.lineTo(x, y + radius)
  path.quadraticCurveTo(x, y, x + radius, y)
  return path
}

/** Evenly sampled [x, y] outline of a rounded rectangle, counter-clockwise. */
export function roundedRectPoints(w, h, r, seg = 6) {
  const pts = []
  const x = -w / 2
  const y = -h / 2
  const radius = Math.min(r, w / 2, h / 2)
  const corners = [
    [x + w - radius, y + radius, -Math.PI / 2],
    [x + w - radius, y + h - radius, 0],
    [x + radius, y + h - radius, Math.PI / 2],
    [x + radius, y + radius, Math.PI],
  ]
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2)
      pts.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius])
    }
  }
  return pts
}

export function roundedBox(w, h, d, radius, segments = 4) {
  return new RoundedBoxGeometry(w, h, d, segments, radius)
}

/** Tube through 3D control points. */
export function tube(points, radius, opts = {}) {
  const {
    tension = 0.5,
    tubular = 28,
    radial = 8,
    closed = false,
    curveType = 'catmullrom',
  } = opts
  const vectors = points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p)))
  const curve = new THREE.CatmullRomCurve3(vectors, closed, curveType, tension)
  return new THREE.TubeGeometry(curve, tubular, radius, radial, closed)
}

/**
 * Tapered, slightly flattened sculpted lock along a curve.
 * Used for hair clumps and eyebrows — far more organic than plain capsules.
 */
export function taperedLock(points, opts = {}) {
  const {
    r0 = 0.1,
    r1 = 0.005,
    flatten = 0.68,
    bulge = 0.14,
    power = 0.82,
    root = 0,
    segments = 22,
    radial = 10,
  } = opts

  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))),
    false,
    'centripetal',
  )
  const frames = curve.computeFrenetFrames(segments, false)
  const positions = []
  const uvs = []
  const indices = []

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const center = curve.getPointAt(t)
    const n = frames.normals[i]
    const b = frames.binormals[i]
    const taper = Math.pow(1 - t, power)
    const swell = 1 + bulge * Math.sin(Math.PI * Math.min(1, t * 1.12))
    const rootTaper = root > 0 ? smoothstep(0, root, t) : 1
    const radius = Math.max(0.0025, r1 + (r0 - r1) * taper * swell * rootTaper)

    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * TAU
      const cx = Math.cos(a) * radius
      const sy = Math.sin(a) * radius * flatten
      positions.push(
        center.x + n.x * cx + b.x * sy,
        center.y + n.y * cx + b.y * sy,
        center.z + n.z * cx + b.z * sy,
      )
      uvs.push(j / radial, t)
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j
      const b = i * radial + ((j + 1) % radial)
      const c = (i + 1) * radial + j
      const d = (i + 1) * radial + ((j + 1) % radial)
      indices.push(a, b, c, b, d, c)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/** Soft radial glow sprite texture (canvas, no external asset). */
export function makeGlowTexture(inner = 'rgba(160,120,255,1)', mid = 'rgba(124,92,246,0.45)') {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, inner)
  g.addColorStop(0.35, mid)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Four-point sparkle sprite. */
export function makeSparkTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.translate(size / 2, size / 2)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.18, 'rgba(216,196,255,0.95)')
  g.addColorStop(0.45, 'rgba(139,92,246,0.4)')
  g.addColorStop(1, 'rgba(139,92,246,0)')
  ctx.fillStyle = g
  // Long thin diamond star
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? size * 0.49 : size * 0.075
    const a = (i / 8) * TAU
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
