import * as THREE from 'three'
import {
  roundedRect,
  roundedRectPoints,
  taperedLock,
  tube,
  smoothstep,
  clamp,
  TAU,
} from './coderGeometry.js'
import { buildHair } from './coderHair.js'

const SKULL = { x: 0.445, y: 0.6, z: 0.5 }
const DEG = Math.PI / 180
const gauss = (v, center, width) => Math.exp(-Math.pow((v - center) / width, 2))

/** Smooth Hermite curve through [x, y] knots (centred-difference tangents). */
function curve(x, k) {
  const n = k.length
  if (x <= k[0][0]) return k[0][1]
  if (x >= k[n - 1][0]) return k[n - 1][1]
  let i = 1
  while (i < n - 1 && x > k[i][0]) i++
  const [x0, y0] = k[i - 1]
  const [x1, y1] = k[i]
  const h = x1 - x0
  const t = (x - x0) / h
  const m0 = i - 2 >= 0 ? ((y1 - k[i - 2][1]) / (x1 - k[i - 2][0])) * h : y1 - y0
  const m1 = i + 1 < n ? ((k[i + 1][1] - y0) / (k[i + 1][0] - x0)) * h : y1 - y0
  const t2 = t * t
  const t3 = t2 * t
  return (
    (2 * t3 - 3 * t2 + 1) * y0 +
    (t3 - 2 * t2 + t) * m0 +
    (-2 * t3 + 3 * t2) * y1 +
    (t3 - t2) * m1
  )
}

// Where the underside of the jaw sits at each longitude (degrees of latitude):
// low under the chin, sweeping up to the jaw corner by the ear, then the nape.
const JAW_LAT = [
  [0, -86],
  [16, -85],
  [30, -80],
  [44, -68],
  [58, -56],
  [72, -47],
  [86, -41],
  [102, -36],
  [126, -31],
  [156, -26],
  [180, -24],
]

// Front-view half-width multiplier by latitude: widest at the cheekbones, a
// defined jaw corner around -42°, then a crisp taper into a neat chin.
const WIDTH_LAT = [
  [90, 1.0],
  [48, 0.98],
  [22, 1.0],
  [6, 1.035],
  [-6, 1.03],
  [-18, 0.985],
  [-30, 0.93],
  [-42, 0.95],
  [-50, 0.85],
  [-58, 0.64],
  [-66, 0.45],
  [-74, 0.32],
  [-82, 0.23],
  [-86, 0.2],
]

// Forward projection of the lower face from the lip line down over the chin
// and under the jaw (units added to z, faded toward the sides).
const CHIN_PUSH = [
  [-90, 0.04],
  [-84, 0.125],
  [-76, 0.205],
  [-68, 0.232],
  [-60, 0.195],
  [-50, 0.125],
  [-40, 0.062],
  [-28, 0.02],
  [-16, 0.005],
  [0, 0],
]

/**
 * Handsome boy's head, sculpted analytically.
 *
 * Longitude 0° = front, +90° = his left. The base ellipsoid is remapped so the
 * jaw underside rises from the chin to the jaw corner and nape (a real jaw
 * silhouette instead of a ball). On top of that:
 *  - a flat-ish facial plane across the orbital/cheek zone (so the eyes and
 *    cheeks sit on a face, not a sphere);
 *  - a forward lower-face profile (lips → chin → under-chin roll);
 *  - gentle width curves: cheekbones, temple tuck, held jaw corner, clean
 *    taper to a neat chin;
 *  - soft brow ridge, eye sockets, cheek apples, subtle hollow, chin dimple.
 */
function sculpt(lon, lat) {
  const al = Math.abs(lon)
  const lonR = lon * DEG
  const latR = lat * DEG
  const cLat = Math.cos(latR)
  const sLon = Math.sin(lonR)
  const cLon = Math.cos(lonR)
  const fc = clamp(cLon, 0, 1)
  const front = smoothstep(-0.15, 0.45, cLon)

  const x0 = cLat * sLon * SKULL.x
  const ax0 = Math.abs(x0)
  let z = cLat * cLon * SKULL.z
  const y = Math.sin(latR) * SKULL.y

  // Facial plane: full across the orbital / cheek zone so the front reads as
  // a face plane, then wrapping back into the temples.
  const plane =
    smoothstep(0.05, 0.28, ax0) *
    (1 - smoothstep(0.35, 0.5, ax0)) *
    gauss(lat, -3, 26) *
    smoothstep(-0.15, 0.5, cLon)
  z += 0.07 * plane

  // Lips → chin → under-chin profile.
  z += curve(lat, CHIN_PUSH) * Math.pow(fc, 1.5)

  // Forehead eases back toward the crown.
  z *= 1 - 0.04 * smoothstep(30, 76, lat) * front

  // Brow ridge.
  z += 0.016 * gauss(lat, 25, 8) * front * (1 - smoothstep(62, 90, al))

  // Eye sockets — shallow recess, eyes sit on the face plane.
  z -= 0.012 * gauss(lat, 7, 8.5) * gauss(ax0, 0.185, 0.095) * front

  // Cheekbones + soft apple under the outer eye, and a light hollow beneath.
  z += 0.012 * gauss(lat, -4, 10) * gauss(ax0, 0.3, 0.085) * front
  z += 0.008 * gauss(lat, -17, 10) * gauss(ax0, 0.255, 0.09) * front
  z -=
    0.009 *
    gauss(lat, -31, 10) *
    smoothstep(0.23, 0.36, ax0) *
    (1 - smoothstep(0.4, 0.52, ax0)) *
    front

  // Soft mouth mound around the lips.
  z += 0.013 * gauss(lat, -24, 11) * (1 - smoothstep(0.14, 0.36, ax0)) * front

  // Chin: forward presence with a whisper of centre dimple.
  const chin = gauss(lat, -68, 12) * fc * fc
  z += 0.02 * chin
  z -= 0.004 * chin * gauss(ax0, 0, 0.04)

  // Lower-face sides keep their depth, so the jaw never bulges sideways.
  z *= 1 - 0.12 * smoothstep(-12, -58, lat) * smoothstep(30, 85, al)

  // Bottom of the chin rolls under toward the neck.
  z *= 1 - 0.1 * smoothstep(-74, -90, lat) * fc

  // Width curves.
  let width = curve(lat, WIDTH_LAT)
  width +=
    0.032 *
    gauss(lat, -40, 7) *
    smoothstep(46, 66, al) *
    (1 - smoothstep(98, 122, al)) // defined gonial jaw corner
  width +=
    0.02 *
    gauss(lat, -3, 9) *
    smoothstep(48, 68, al) *
    (1 - smoothstep(90, 108, al)) // cheekbone flare
  width -=
    0.022 *
    gauss(lat, -27, 9) *
    smoothstep(38, 56, al) *
    (1 - smoothstep(72, 90, al)) // cheek hollow
  width -= 0.022 * gauss(lat, 24, 13) * smoothstep(28, 60, al) // temple tuck

  return { x: x0 * width, y, z, lon, lat }
}

/** Analytic outward normal of the sculpted surface at (lon, lat). */
function sculptNormal(lon, lat, out) {
  if (lat > 89.4) {
    out.x = 0
    out.y = 1
    out.z = 0
    return out
  }
  const e = 0.4
  const la = Math.max(-89.5, lat - e)
  const lb = Math.min(89.5, lat + e)
  const a = sculpt(lon + e, lat)
  const b = sculpt(lon - e, lat)
  const c = sculpt(lon, lb)
  const d = sculpt(lon, la)
  const ux = a.x - b.x
  const uy = a.y - b.y
  const uz = a.z - b.z
  const vx = c.x - d.x
  const vy = c.y - d.y
  const vz = c.z - d.z
  // The trig in sculpt is smooth across the ±180° seam, so no special-casing.
  let nx = uy * vz - uz * vy
  let ny = uz * vx - ux * vz
  let nz = ux * vy - uy * vx
  const len = Math.hypot(nx, ny, nz) || 1
  out.x = nx / len
  out.y = ny / len
  out.z = nz / len
  return out
}

/**
 * Builds the sculpted head as two smooth-shaded pieces:
 *  - the outer head surface (longitude × latitude grid lofted over the jaw),
 *  - a darker under-jaw cap closing the underside from the chin to the neck.
 * Normals are analytic (from the sculpt itself), so the jaw silhouette stays
 * crisp while the shading stays perfectly smooth.
 */
function createHeadGeometry(materials) {
  // 104 × 62 is still perfectly smooth at the buddy's on-screen size and
  // cuts the sculpted head from ~20k triangles to ~12k.
  const NI = 104
  const NJ = 62
  const cols = NI + 1
  const positions = []
  const normals = []
  const indices = []
  const n = { x: 0, y: 0, z: 0 }

  for (let j = 0; j <= NJ; j++) {
    const s = j / NJ
    for (let i = 0; i <= NI; i++) {
      const lon = -180 + (360 * i) / NI
      const lb = curve(Math.abs(lon), JAW_LAT)
      const lat = lb + s * (90 - lb)
      const p = sculpt(lon, lat)
      positions.push(p.x, p.y, p.z)
      if (j === NJ) {
        normals.push(0, 1, 0)
      } else {
        sculptNormal(lon, Math.min(lat, 89.5), n)
        normals.push(n.x, n.y, n.z)
      }
    }
  }
  for (let j = 0; j < NJ; j++) {
    for (let i = 0; i < NI; i++) {
      const a = j * cols + i
      const b = a + 1
      const c = a + cols
      const d = c + 1
      indices.push(a, b, c, b, d, c)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setIndex(indices)
  geo.computeBoundingSphere()

  const group = new THREE.Group()

  const outer = new THREE.Mesh(geo, materials.skin)
  outer.castShadow = true
  outer.receiveShadow = true
  group.add(outer)

  // Under-jaw cap: fan from the chin-bottom apex out to the jaw ring.
  const capPos = []
  const capNormals = []
  const capIdx = []
  const apex = sculpt(0, curve(0, JAW_LAT))
  capPos.push(apex.x, apex.y, apex.z)
  capNormals.push(0, -1, 0)
  for (let i = 0; i <= NI; i++) {
    capPos.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2])
    capNormals.push(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2])
  }
  for (let i = 0; i < NI; i++) {
    capIdx.push(0, i + 2, i + 1)
  }
  const capGeo = new THREE.BufferGeometry()
  capGeo.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3))
  capGeo.setAttribute('normal', new THREE.Float32BufferAttribute(capNormals, 3))
  capGeo.setIndex(capIdx)
  capGeo.computeBoundingSphere()

  const cap = new THREE.Mesh(capGeo, materials.skinShade)
  cap.receiveShadow = true
  group.add(cap)

  return group
}

/** Front-surface Z of the sculpted head for a given (x, y) on the face. */
function skullFront(x, y) {
  const lat = Math.asin(clamp(y / SKULL.y, -0.995, 0.995)) / DEG
  const cl = Math.cos(lat * DEG)
  let lon = Math.asin(clamp(x / (SKULL.x * cl), -0.98, 0.98)) / DEG
  const e = 0.05
  for (let i = 0; i < 10; i++) {
    const p = sculpt(lon, lat)
    const dx = (sculpt(lon + e, lat).x - p.x) / e
    const step = (x - p.x) / dx
    lon = clamp(lon + step, -82, 82)
    if (Math.abs(step) < 1e-5) break
  }
  return sculpt(lon, lat).z
}

/** Point + normal on the face surface — used to pin decals flush to the skin. */
function faceDecal(x, y, lift = 0.002) {
  const eps = 0.004
  const z = skullFront(x, y)
  const dzdx = (skullFront(x + eps, y) - skullFront(x - eps, y)) / (2 * eps)
  const dzdy = (skullFront(x, y + eps) - skullFront(x, y - eps)) / (2 * eps)
  const normal = new THREE.Vector3(-dzdx, -dzdy, 1).normalize()
  const position = new THREE.Vector3(x, y, z).addScaledVector(normal, lift)
  return { position, normal }
}

function buildEye(side, materials) {
  const eye = new THREE.Group()
  eye.position.set(side * 0.19, 0.07, 0.438)

  // Sclera — big, round, wide-open like the reference (lids below cover far
  // less of it than a naturalistic eye would).
  const ER = 0.15
  const SX = 1.04
  const SY = 0.96
  const SZ = 0.52
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(ER, 24, 18), materials.eyeWhite)
  sclera.scale.set(SX, SY, SZ)
  eye.add(sclera)

  // Lids: skin caps hugging the top and bottom of the eyeball, tilted a
  // whisper up toward the outer corner (relaxed, confident gaze). The lids
  // settle over the top and bottom of the iris for a warmer, less startled look.
  const lids = new THREE.Group()
  lids.rotation.z = side * 0.075
  const LID_R = ER + 0.006
  const LID_T = 0.6
  const LID_B = 0.66
  const LID_SZ = SZ + 0.05

  const capTop = new THREE.Mesh(
    new THREE.SphereGeometry(LID_R, 24, 14, 0, TAU, 0, LID_T),
    materials.skin,
  )
  capTop.scale.set(SX, SY, LID_SZ)
  capTop.castShadow = true
  lids.add(capTop)

  const capBottom = new THREE.Mesh(
    new THREE.SphereGeometry(LID_R, 24, 12, 0, TAU, Math.PI - LID_B, LID_B),
    materials.skin,
  )
  capBottom.scale.set(SX, SY, LID_SZ)
  capBottom.castShadow = true
  lids.add(capBottom)

  // Lash line hugging the upper lid's front rim.
  const rimA = LID_R * SX * Math.sin(LID_T) + 0.001
  const rimB = LID_R * LID_SZ * Math.sin(LID_T) + 0.001
  const rimTopY = LID_R * SY * Math.cos(LID_T) - 0.002
  const lashPts = []
  for (let i = 0; i <= 10; i++) {
    const t = 0.1 + (i / 10) * (Math.PI - 0.2)
    lashPts.push([Math.cos(t) * rimA, rimTopY, Math.sin(t) * rimB])
  }
  const lash = new THREE.Mesh(tube(lashPts, 0.008, { tubular: 20, radial: 5 }), materials.brow)
  lids.add(lash)

  // Soft lower-lid rim — a thin skin-shade ridge just under the eye.
  const rimBotY = -LID_R * SY * Math.cos(LID_B) + 0.001
  const botPts = []
  for (let i = 0; i <= 10; i++) {
    const t = 0.22 + (i / 10) * (Math.PI - 0.44)
    botPts.push([Math.cos(t) * rimA, rimBotY, Math.sin(t) * rimB * 0.99])
  }
  const lowerRim = new THREE.Mesh(tube(botPts, 0.0038, { tubular: 18, radial: 5 }), materials.skinShade)
  lids.add(lowerRim)

  eye.add(lids)

  // Gaze rig: limbal ring → amber iris → inner glow → pupil → glints
  const iris = new THREE.Group()
  // Sclera front sits at ER*SZ = 0.078 — the iris stack must sit proud of it
  // or the bigger eyeball swallows the iris entirely.
  iris.position.set(0, 0, 0.07)

  const ring = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), materials.irisRing)
  ring.scale.set(1, 1, 0.28)
  iris.add(ring)

  const amber = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), materials.iris)
  amber.scale.set(1, 1, 0.28)
  amber.position.z = 0.008
  iris.add(amber)

  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 12), materials.irisInner)
  inner.scale.set(1, 1, 0.26)
  inner.position.set(0, -0.007, 0.015)
  iris.add(inner)

  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.037, 16, 12), materials.pupil)
  pupil.scale.set(1, 1, 0.3)
  pupil.position.z = 0.022
  iris.add(pupil)

  const glintA = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), materials.eyeGlint)
  glintA.position.set(-0.026, 0.024, 0.042)
  iris.add(glintA)

  const glintB = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), materials.eyeGlintSoft)
  glintB.position.set(0.022, -0.02, 0.04)
  iris.add(glintB)

  eye.add(iris)

  return { group: eye, iris, baseIris: iris.position.clone() }
}

/** Strong, straight brow that hugs the brow ridge instead of floating flat. */
function buildBrow(side, materials) {
  const group = new THREE.Group()

  // Inner end → outer tail, in face coordinates (x from centre, y height).
  // Strong, straight brows with just a whisper of arch — warm, not stern.
  const spec = [
    [0.05, 0.243],
    [0.098, 0.258],
    [0.152, 0.27],
    [0.21, 0.274],
    [0.264, 0.27],
    [0.308, 0.262],
    [0.342, 0.251],
  ]
  const anchorX = side * 0.198
  const anchorY = 0.26
  const anchorZ = skullFront(anchorX, anchorY) + 0.005
  group.position.set(anchorX, anchorY, anchorZ)

  const pts = spec.map(([x, y], i) => {
    const t = i / (spec.length - 1)
    const px = side * x
    const lift = 0.005 + 0.007 * Math.sin(Math.PI * t)
    return [px - anchorX, y - anchorY, skullFront(px, y) + lift - anchorZ]
  })

  // Flat ribbon-like loft: thin in depth, tall vertically, tapering outward.
  const geo = taperedLock(pts, {
    r0: 0.021,
    r1: 0.005,
    flatten: 1.5,
    bulge: 0.12,
    power: 0.85,
    segments: 24,
    radial: 10,
  })
  const mesh = new THREE.Mesh(geo, materials.brow)
  mesh.castShadow = true
  group.add(mesh)
  return { group, baseY: group.position.y, baseZ: group.rotation.z }
}

// Chunky rectangular acetate frames from the reference — thick borders that
// the big eyes fill almost edge to edge.
const FRAME = {
  w: 0.35,
  h: 0.3,
  r: 0.055,
  borderX: 0.019,
  borderY: 0.018,
  bevel: 0.004,
  depth: 0.03,
  centerX: 0.192,
  centerY: 0.062,
  centerZ: 0.452,
  wrap: 0.36,
}

function buildLens(side, materials) {
  const lens = new THREE.Group()
  lens.position.set(side * FRAME.centerX, FRAME.centerY, FRAME.centerZ)
  lens.rotation.y = side * FRAME.wrap

  const holeW = FRAME.w - FRAME.borderX * 2
  const holeH = FRAME.h - FRAME.borderY * 2
  const holeR = FRAME.r - 0.02
  const faceZ = FRAME.depth / 2 + FRAME.bevel

  // Acetate frame: a bevelled rounded-rectangle plate with a lens cut-out.
  const outline = roundedRect(FRAME.w, FRAME.h, FRAME.r)
  outline.holes.push(roundedRect(holeW, holeH, holeR, THREE.Path))
  const frameGeo = new THREE.ExtrudeGeometry(outline, {
    depth: FRAME.depth,
    bevelEnabled: true,
    bevelThickness: FRAME.bevel,
    bevelSize: FRAME.bevel,
    bevelSegments: 2,
    curveSegments: 12,
  })
  frameGeo.translate(0, 0, -FRAME.depth / 2)
  const frame = new THREE.Mesh(frameGeo, materials.frame)
  frame.castShadow = true
  lens.add(frame)

  // Delicate violet accent rim tracing the inside edge of the frame.
  const rimPts = roundedRectPoints(holeW + 0.01, holeH + 0.01, holeR + 0.004, 6).map(([x, y]) => [
    x,
    y,
    faceZ + 0.0005,
  ])
  const rim = new THREE.Mesh(
    tube(rimPts, 0.0032, { closed: true, tubular: 40, radial: 4 }),
    materials.frameAccent,
  )
  lens.add(rim)

  // Lens glass.
  const glass = new THREE.Mesh(
    new THREE.ShapeGeometry(roundedRect(holeW - 0.002, holeH - 0.002, holeR - 0.004), 10),
    materials.lens,
  )
  glass.position.z = 0.004
  glass.renderOrder = 3
  lens.add(glass)

  // Stylised lens sheen — two slim diagonal highlights.
  const sheenMatA = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const sheenMatB = new THREE.MeshBasicMaterial({
    color: 0xd8ccff,
    transparent: true,
    opacity: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const sheenA = new THREE.Mesh(new THREE.PlaneGeometry(0.024, 0.12), sheenMatA)
  sheenA.position.set(-0.068, 0.026, 0.011)
  sheenA.rotation.z = -0.56
  sheenA.renderOrder = 4
  lens.add(sheenA)

  const sheenB = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.08), sheenMatB)
  sheenB.position.set(-0.046, 0.032, 0.011)
  sheenB.rotation.z = -0.56
  sheenB.renderOrder = 4
  lens.add(sheenB)

  // Hinge barrel tucked on the outer corner, as a child so it tracks the wrap.
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.026, 12), materials.frameAccent)
  hinge.position.set(side * (FRAME.w / 2 - 0.004), 0.01, -0.002)
  hinge.rotation.z = Math.PI / 2
  lens.add(hinge)

  // Small metal rivet on the front face, like real acetate frames.
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.007, 12), materials.frameAccent)
  rivet.position.set(side * (FRAME.w / 2 - 0.009), 0.006, faceZ + 0.0005)
  rivet.rotation.x = Math.PI / 2
  lens.add(rivet)

  return lens
}

function buildGlasses(materials) {
  const group = new THREE.Group()
  group.name = 'glasses'

  group.add(buildLens(-1, materials))
  group.add(buildLens(1, materials))

  // Bridge: slim keyhole bar spanning the top of the nose bridge.
  const cosW = Math.cos(FRAME.wrap)
  const sinW = Math.sin(FRAME.wrap)
  const innerX = FRAME.centerX - (FRAME.w / 2) * cosW
  const innerZ = FRAME.centerZ + (FRAME.w / 2) * sinW
  const bridgeY = FRAME.centerY + FRAME.h * 0.16
  const bridge = new THREE.Mesh(
    tube(
      [
        [-innerX - 0.004, bridgeY - 0.004, innerZ - 0.012],
        [-0.03, bridgeY + 0.002, innerZ - 0.004],
        [0, bridgeY + 0.006, innerZ + 0.002],
        [0.03, bridgeY + 0.002, innerZ - 0.004],
        [innerX + 0.004, bridgeY - 0.004, innerZ - 0.012],
      ],
      0.0115,
      { tubular: 18, radial: 6 },
    ),
    materials.frame,
  )
  bridge.castShadow = true
  group.add(bridge)

  const outerX = FRAME.centerX + (FRAME.w / 2) * cosW
  const outerZ = FRAME.centerZ - (FRAME.w / 2) * sinW

  // Temple arms: leave the wrapped outer corner, follow the temple back and
  // down to tuck just behind the top of each ear.
  for (const side of [-1, 1]) {
    const armGeo = tube(
      [
        [side * (outerX - 0.004), FRAME.centerY + 0.012, outerZ - 0.004],
        [side * 0.354, FRAME.centerY + 0.014, 0.34],
        [side * 0.39, FRAME.centerY + 0.015, 0.282],
        [side * 0.416, FRAME.centerY + 0.013, 0.22],
        [side * 0.432, FRAME.centerY + 0.009, 0.155],
        [side * 0.44, FRAME.centerY + 0.003, 0.09],
        [side * 0.438, FRAME.centerY - 0.008, 0.04],
      ],
      0.0105,
      { tubular: 18, radial: 6 },
    )
    const arm = new THREE.Mesh(armGeo, materials.frame)
    arm.castShadow = true
    group.add(arm)

    // Nose pad peeking below the bridge.
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), materials.lens)
    pad.position.set(side * 0.044, FRAME.centerY - 0.055, 0.528)
    group.add(pad)
  }

  return group
}

/** Crescent outline: pointed, lifted tips; top edge dips, bottom edge rounds down. */
function crescentShape(tipX, tipY, topMid, botMid, steps = 20) {
  const s = new THREE.Shape()
  for (let i = 0; i <= steps; i++) {
    const x = -tipX + (i / steps) * tipX * 2
    const y = topMid + (tipY - topMid) * Math.pow(x / tipX, 2)
    i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)
  }
  for (let i = steps; i >= 0; i--) {
    const x = -tipX + (i / steps) * tipX * 2
    s.lineTo(x, botMid + (tipY - botMid) * Math.pow(x / tipX, 2))
  }
  return s
}

/** Band of upper teeth that follows the lifted smile curve (unit space). */
function teethShape() {
  const xHalf = 0.82
  const steps = 18
  const tipY = 0.72
  const topAt = (x) => 0.09 + (tipY - 0.09) * Math.pow(x, 2)
  const thickAt = (x) => 0.68 * (1 - 0.34 * Math.pow(x / xHalf, 2))
  const s = new THREE.Shape()
  for (let i = 0; i <= steps; i++) {
    const x = -xHalf + (i / steps) * xHalf * 2
    const y = topAt(x)
    i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)
  }
  for (let i = steps; i >= 0; i--) {
    const x = -xHalf + (i / steps) * xHalf * 2
    s.lineTo(x, topAt(x) - thickAt(x))
  }
  return s
}

const MOUTH_Y = -0.252

function buildMouth(materials) {
  const group = new THREE.Group()
  const zc = skullFront(0, MOUTH_Y) + 0.002
  group.position.set(0, MOUTH_Y, zc)
  group.name = 'mouth'

  // Local point pinned just off the sculpted skin (so the lips wrap the face).
  const onFace = (x, y, lift) => [x, y - MOUTH_Y, skullFront(x, y) + lift - zc]

  // Closed-lip smile — soft, confident curve whose corners tuck into the cheeks.
  const lipPoints = [
    onFace(-0.168, MOUTH_Y + 0.03, -0.006),
    onFace(-0.102, MOUTH_Y - 0.002, 0.012),
    onFace(0, MOUTH_Y - 0.022, 0.018),
    onFace(0.102, MOUTH_Y - 0.002, 0.012),
    onFace(0.168, MOUTH_Y + 0.03, -0.006),
  ]
  const line = new THREE.Mesh(tube(lipPoints, 0.02, { tubular: 32, radial: 10 }), materials.lip)
  group.add(line)

  // Lower lip — soft colour below the smile line gives the closed mouth
  // a little fullness instead of a flat stroke.
  const underLip = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), materials.lipSoft)
  const underLipBaseY = -0.048
  underLip.position.set(0, underLipBaseY, skullFront(0, MOUTH_Y + underLipBaseY) + 0.005 - zc)
  underLip.scale.set(0.058, 0.0125, 0.012)
  group.add(underLip)

  // Open smile rig — a crescent opening (corners lifted, floor rounded) with
  // a matching band of upper teeth. Scaled from the open amount in `coderModel`.
  const open = new THREE.Group()
  open.name = 'mouth-open'

  const cavity = new THREE.Mesh(
    new THREE.ShapeGeometry(crescentShape(1, 0.72, 0.12, -1), 20),
    materials.mouthDark,
  )
  cavity.position.set(0, 0, 0.006)
  open.add(cavity)

  const teethGeo = new THREE.ExtrudeGeometry(teethShape(), {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 4,
  })
  const teeth = new THREE.Mesh(teethGeo, materials.teeth)
  teeth.position.set(0, 0, 0.012)
  open.add(teeth)

  // Lip rims authored at full open size, scaled with the opening.
  const upperLip = new THREE.Mesh(
    tube(
      [
        [-0.156, 0.039, -0.02],
        [-0.082, 0.019, 0.008],
        [0, 0.008, 0.02],
        [0.082, 0.019, 0.008],
        [0.156, 0.039, -0.02],
      ],
      0.0155,
      { tubular: 26, radial: 8 },
    ),
    materials.lip,
  )
  open.add(upperLip)

  const lowerLip = new THREE.Mesh(
    tube(
      [
        [-0.156, 0.039, -0.02],
        [-0.09, -0.014, 0.004],
        [0, -0.054, 0.014],
        [0.09, -0.014, 0.004],
        [0.156, 0.039, -0.02],
      ],
      0.0165,
      { tubular: 26, radial: 8 },
    ),
    materials.lip,
  )
  open.add(lowerLip)

  open.visible = false
  group.add(open)

  return { group, line, open, cavity, upperLip, teeth, lowerLip, underLip, underLipBaseY }
}

/** Straight, refined nose: slim bridge flowing into a softly squared tip. */
function buildNose(materials) {
  const nose = new THREE.Group()
  nose.name = 'nose'

  const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.027, 0.148, 6, 12), materials.skinWarm)
  bridge.position.set(0, 0.042, 0.511)
  bridge.rotation.x = -0.38
  bridge.castShadow = true
  nose.add(bridge)

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 16), materials.skinWarm)
  tip.position.set(0, -0.086, 0.548)
  tip.scale.set(0.94, 0.88, 0.98)
  tip.castShadow = true
  nose.add(tip)

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.0285, 14, 10), materials.skinWarm)
    wing.position.set(side * 0.037, -0.097, 0.526)
    wing.scale.set(0.95, 0.72, 0.9)
    nose.add(wing)
  }

  return nose
}

export function buildHead(materials) {
  const head = new THREE.Group()
  head.name = 'head'

  const skull = createHeadGeometry(materials)
  skull.name = 'skull'
  head.add(skull)

  // Neck (child of head, extends under the collar when the head tilts)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.196, 0.56, 20), materials.skin)
  neck.position.set(0, -0.56, -0.03)
  neck.castShadow = true
  neck.receiveShadow = true
  head.add(neck)

  // Ears — tucked in against the slimmer skull.
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), materials.skin)
    ear.position.set(side * 0.452, 0.034, 0.006)
    ear.scale.set(0.058, 0.108, 0.05)
    ear.rotation.z = side * -0.07
    ear.rotation.y = side * -0.3
    ear.castShadow = true
    head.add(ear)

    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), materials.skinShade)
    inner.position.set(side * 0.482, 0.043, 0.01)
    inner.scale.set(0.018, 0.058, 0.025)
    inner.rotation.y = side * -0.3
    head.add(inner)
  }

  head.add(buildNose(materials))

  // Warm cheeks — barely-there colour, pinned flush to the sculpted face.
  const blushMat = new THREE.MeshBasicMaterial({
    color: 0xf08a7a,
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
  })
  for (const side of [-1, 1]) {
    const decal = faceDecal(side * 0.262, -0.098, 0.002)
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.08, 28), blushMat)
    blush.position.copy(decal.position)
    blush.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), decal.normal)
    blush.scale.set(1, 0.58, 1)
    blush.renderOrder = 1
    head.add(blush)
  }

  // A few restrained freckles scattered over the cheeks and nose bridge.
  const freckleSpots = [
    [-0.252, -0.052],
    [-0.212, -0.07],
    [-0.172, -0.054],
    [-0.126, -0.072],
    [-0.072, -0.062],
    [0.072, -0.064],
    [0.126, -0.07],
    [0.172, -0.052],
    [0.212, -0.072],
    [0.252, -0.05],
  ]
  for (const [x, y] of freckleSpots) {
    const decal = faceDecal(x, y, 0.0012)
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.005, 10, 8), materials.freckle)
    dot.position.copy(decal.position)
    dot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), decal.normal)
    dot.scale.set(1, 0.85, 0.3)
    head.add(dot)
  }

  const eyeL = buildEye(-1, materials)
  const eyeR = buildEye(1, materials)
  head.add(eyeL.group, eyeR.group)

  const browL = buildBrow(-1, materials)
  const browR = buildBrow(1, materials)
  head.add(browL.group, browR.group)

  const mouth = buildMouth(materials)
  head.add(mouth.group)

  const glasses = buildGlasses(materials)
  head.add(glasses)

  const hair = buildHair(materials)
  head.add(hair)

  return {
    group: head,
    eyes: [eyeL, eyeR],
    brows: [browL, browR],
    mouth,
    glasses,
    glassesBaseY: glasses.position.y,
  }
}
