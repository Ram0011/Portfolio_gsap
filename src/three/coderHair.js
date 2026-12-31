import * as THREE from 'three'
import { taperedLock, smoothstep, clamp } from './coderGeometry.js'

/**
 * Styled, side-swept quiff in head-local space (face looks +Z).
 *
 * A tidy scalp shell (clean hairline, tapered sides) carries a brushed-up
 * front volume, then ~25 tapered hair clumps are swept up from the hairline
 * and across to his left. The clumps overlap in loose waves: the front row
 * builds the quiff, the middle row carries volume over the crown, and the
 * short side / nape pieces close the cut. Longitude 0° = front, +90° = his
 * left (viewer's right).
 */

const HAIR = { cx: 0, cy: 0.055, cz: -0.008 }

/** Scalp position before volume lift. */
function basePoint(lon, lat) {
  const al = Math.abs(lon)
  const lonR = (lon * Math.PI) / 180
  const latR = (lat * Math.PI) / 180
  const cl = Math.cos(latR)
  const rx = 0.485 - 0.03 * smoothstep(28, 86, al) - 0.025 * smoothstep(100, 180, al)
  const ry = 0.6
  const rz = 0.53 - 0.05 * smoothstep(58, 170, al)
  return new THREE.Vector3(
    Math.sin(lonR) * cl * rx,
    HAIR.cy + Math.sin(latR) * ry,
    HAIR.cz + Math.cos(lonR) * cl * rz,
  )
}

/** Extra volume sculpted into the scalp shell: the base mass of the quiff. */
function shellLift(lon, lat) {
  let lift = 0
  // Brushed-up front volume, peaking above the forehead and carried left.
  lift += 0.092 * Math.exp(-Math.pow((lon - 6) / 42, 2)) * Math.exp(-Math.pow((lat - 54) / 15, 2))
  // Soft crown fullness.
  lift += 0.032 * Math.exp(-Math.pow((lon - 8) / 55, 2)) * Math.exp(-Math.pow((lat - 75) / 14, 2))
  // Taper the sides so the cut reads short and neat.
  lift -= 0.014 * smoothstep(62, 94, Math.abs(lon)) * (1 - smoothstep(8, 30, lat))
  return lift
}

/** Hairline elevation: tall clean forehead, temple recess, sideburn, low nape. */
function hairlineLat(lon) {
  const al = Math.abs(lon)
  let lat = 40
  lat -= 3 * Math.exp(-Math.pow((al - 44) / 10, 2)) // slight temple recession
  lat -= 15 * smoothstep(44, 72, al) // drop toward the temple / sideburn
  lat -= 6 * smoothstep(72, 96, al)
  lat -= 8 * smoothstep(96, 124, al)
  lat -= 26 * smoothstep(124, 168, al) // nape taper
  lat += 1.5 * Math.exp(-Math.pow((lon + 36) / 11, 2)) // part lifts his right temple
  return lat
}

/** Point on (or `climb` units above) the finished hair shell. */
function hairPoint(lon, lat, climb = 0) {
  const p = basePoint(lon, lat)
  const s = 1 + shellLift(lon, lat)
  p.x *= s
  p.y = HAIR.cy + (p.y - HAIR.cy) * s
  p.z = HAIR.cz + (p.z - HAIR.cz) * s
  if (climb) {
    const out = new THREE.Vector3(p.x - HAIR.cx, p.y - HAIR.cy, p.z - HAIR.cz).normalize()
    p.addScaledVector(out, climb)
  }
  return p
}

/** Clump helper: [lon, lat, climb] points; negative climb beds the root in. */
const clump = (r0, pts, extra = {}) => ({
  r0,
  flatten: 0.66,
  bulge: 0.16,
  root: 0.3,
  power: 0.86,
  mat: 'hair',
  pts,
  ...extra,
})

const LOCKS = [
  // ── Front row: brushed up from the hairline, carried across to his left ──
  clump(0.068, [
    [-14, 36, -0.03],
    [-12, 44, -0.002],
    [-4, 51, 0.034],
    [10, 57, 0.07],
    [26, 60, 0.09],
    [40, 59, 0.08],
  ]),
  clump(0.06, [
    [-34, 35, -0.03],
    [-36, 42, -0.004],
    [-30, 50, 0.026],
    [-18, 56, 0.056],
    [-4, 61, 0.078],
  ]),
  clump(0.05, [
    [-52, 34, -0.026],
    [-50, 41, -0.006],
    [-42, 48, 0.012],
    [-30, 54, 0.03],
    [-16, 58, 0.042],
  ], { mat: 'hairMid' }),
  clump(0.064, [
    [12, 36, -0.028],
    [18, 43, 0.004],
    [28, 50, 0.036],
    [42, 53, 0.06],
    [56, 52, 0.07],
    [68, 48, 0.062],
  ]),
  // Tousled spikes kicked up at the front hairline, tips flicking right.
  clump(0.044, [
    [-2, 38, -0.02],
    [2, 48, 0.032],
    [12, 58, 0.078],
    [24, 64, 0.092],
  ], { r1: 0.006, mat: 'hairMid' }),
  clump(0.04, [
    [18, 37, -0.02],
    [26, 47, 0.03],
    [38, 55, 0.072],
    [50, 60, 0.084],
  ], { r1: 0.005 }),
  clump(0.05, [
    [34, 34, -0.026],
    [42, 40, -0.008],
    [52, 46, 0.012],
    [64, 48, 0.03],
    [76, 46, 0.036],
    [86, 41, 0.03],
  ], { mat: 'hairMid' }),
  // Loose forelock falling across his right brow.
  clump(0.03, [
    [-6, 37, -0.006],
    [-16, 39, 0.012],
    [-28, 39, 0.022],
    [-38, 36, 0.022],
    [-46, 32, 0.014],
  ], { flatten: 0.6, bulge: 0.1, mat: 'hairSoft' }),
  // Low fringe pieces resting on the hairline so no bare cap edge shows.
  // Tips dip a few degrees below the shell edge so the hairline reads as
  // broken strands instead of a straight rim.
  clump(0.052, [
    [-10, 31, -0.02],
    [-2, 38, -0.004],
    [8, 42, 0.01],
    [20, 42, 0.02],
    [32, 40, 0.024],
    [42, 36, 0.018],
  ], { flatten: 0.64, bulge: 0.12, root: 0.1 }),
  clump(0.046, [
    [-34, 31, -0.022],
    [-26, 37, -0.006],
    [-14, 41, 0.008],
    [-2, 42, 0.016],
    [10, 41, 0.018],
  ], { flatten: 0.64, bulge: 0.12, mat: 'hairMid', root: 0.1 }),
  clump(0.044, [
    [16, 32, -0.022],
    [26, 38, -0.006],
    [36, 41, 0.008],
    [46, 38, 0.016],
    [54, 31, 0.006],
  ], { flatten: 0.62, bulge: 0.1, mat: 'hairSoft', root: 0.1 }),

  // ── Middle row: volume over the top, sweeping back and to his left ──
  clump(0.062, [
    [-20, 49, -0.022],
    [-12, 57, 0.0],
    [4, 64, 0.024],
    [24, 68, 0.046],
    [46, 67, 0.054],
    [64, 61, 0.048],
    [80, 54, 0.036],
  ]),
  clump(0.058, [
    [8, 49, -0.02],
    [20, 56, -0.002],
    [38, 61, 0.02],
    [58, 61, 0.04],
    [78, 56, 0.046],
    [98, 48, 0.04],
    [114, 39, 0.026],
  ], { mat: 'hairMid' }),
  clump(0.058, [
    [-42, 47, -0.022],
    [-30, 55, -0.004],
    [-12, 62, 0.018],
    [10, 68, 0.036],
    [34, 72, 0.05],
    [58, 70, 0.05],
    [80, 63, 0.04],
  ]),
  clump(0.054, [
    [-6, 63, -0.016],
    [12, 71, 0.0],
    [36, 77, 0.016],
    [62, 77, 0.03],
    [86, 71, 0.036],
    [106, 61, 0.03],
  ], { mat: 'hairMid' }),
  clump(0.054, [
    [-58, 41, -0.022],
    [-54, 49, -0.008],
    [-44, 57, 0.008],
    [-26, 65, 0.022],
    [-6, 71, 0.034],
    [16, 75, 0.04],
  ]),
  // Crown.
  clump(0.05, [
    [-30, 67, -0.014],
    [-8, 75, 0.0],
    [18, 81, 0.014],
    [46, 82, 0.024],
    [72, 78, 0.03],
    [96, 70, 0.028],
  ], { mat: 'hairMid' }),
  clump(0.052, [
    [64, 61, -0.014],
    [86, 63, 0.0],
    [106, 59, 0.01],
    [124, 51, 0.018],
    [140, 41, 0.016],
    [152, 29, 0.01],
  ]),
  clump(0.05, [
    [-76, 57, -0.014],
    [-60, 65, -0.002],
    [-38, 73, 0.008],
    [-14, 79, 0.016],
    [12, 83, 0.02],
  ], { mat: 'hairMid' }),
  clump(0.05, [
    [-72, 43, -0.018],
    [-74, 51, -0.006],
    [-64, 59, 0.006],
    [-48, 67, 0.016],
    [-28, 73, 0.02],
  ]),

  // ── His right side (viewer's left): short, combed back from the part ──
  clump(0.05, [
    [-56, 35, -0.022],
    [-62, 41, -0.012],
    [-74, 46, -0.004],
    [-90, 46, 0.004],
    [-106, 41, 0.006],
    [-120, 33, 0.004],
    [-132, 23, -0.004],
  ]),
  clump(0.04, [
    [-64, 26, -0.026],
    [-72, 31, -0.02],
    [-84, 33, -0.016],
    [-98, 30, -0.016],
    [-110, 24, -0.02],
  ], { mat: 'hairMid' }),
  // Sideburn his right.
  clump(0.036, [
    [-80, 22, -0.022],
    [-83, 15, -0.02],
    [-84, 8, -0.02],
    [-84, 2, -0.024],
    [-83, -3, -0.03],
  ], { r1: 0.008, flatten: 0.55, bulge: 0.08, power: 0.95 }),

  // ── His left side (viewer's right): thick sweep with a clean temple ──
  clump(0.05, [
    [58, 33, -0.022],
    [66, 38, -0.012],
    [80, 40, -0.004],
    [96, 37, 0.002],
    [110, 31, 0.0],
    [122, 22, -0.008],
  ], { mat: 'hairMid' }),
  clump(0.04, [
    [68, 25, -0.026],
    [78, 30, -0.02],
    [90, 30, -0.016],
    [102, 25, -0.018],
    [112, 18, -0.024],
  ]),
  // Sideburn his left.
  clump(0.036, [
    [82, 22, -0.022],
    [84, 15, -0.02],
    [86, 8, -0.02],
    [86, 2, -0.024],
    [85, -3, -0.03],
  ], { r1: 0.008, flatten: 0.55, bulge: 0.08, power: 0.95, mat: 'hairMid' }),

  // ── Back and nape: layered downward sweeps closing the cut ──
  clump(0.048, [
    [104, 43, -0.016],
    [120, 37, -0.008],
    [136, 29, -0.002],
    [150, 19, 0.0],
    [162, 7, -0.004],
    [168, -5, -0.012],
  ]),
  clump(0.048, [
    [-128, 35, -0.016],
    [-144, 27, -0.008],
    [-158, 16, -0.002],
    [-168, 4, -0.004],
    [-176, -8, -0.012],
  ], { mat: 'hairMid' }),
  clump(0.046, [
    [150, 11, -0.018],
    [164, 1, -0.012],
    [176, -10, -0.008],
    [-172, -20, -0.01],
    [-158, -26, -0.016],
  ]),
  clump(0.046, [
    [-152, 9, -0.018],
    [-166, -1, -0.012],
    [-178, -12, -0.008],
    [170, -22, -0.01],
    [156, -27, -0.016],
  ], { mat: 'hairMid' }),
]

function buildShell(materials) {
  const geo = new THREE.SphereGeometry(1, 72, 48)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i)
    const dy = pos.getY(i)
    const dz = pos.getZ(i)
    const lat = (Math.asin(clamp(dy, -1, 1)) * 180) / Math.PI
    const lon = (Math.atan2(dx, dz) * 180) / Math.PI
    const line = hairlineLat(lon)

    // Below the hairline the shell tucks well inside the skull so it never
    // pokes through the slimmer jaw or cheeks.
    const tuck = smoothstep(line - 8, line + 2, lat)
    const r = 0.68 + 0.32 * tuck
    const swell = 1 + shellLift(lon, lat) * smoothstep(line - 2, line + 8, lat)

    const p = basePoint(lon, lat).multiplyScalar(r)
    // Scale around the hair centre for the volume lift, keeping the crown anchored.
    p.x *= swell
    p.y = HAIR.cy + (p.y - HAIR.cy) * swell
    p.z = HAIR.cz + (p.z - HAIR.cz) * swell
    pos.setXYZ(i, p.x, p.y, p.z)
  }
  geo.computeVertexNormals()

  // Shell in the mid tone so the darker locks read as strands over it.
  const mesh = new THREE.Mesh(geo, materials.hairMid)
  mesh.name = 'hair-shell'
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

export function buildHair(materials) {
  const hairGroup = new THREE.Group()
  hairGroup.name = 'hair'

  hairGroup.add(buildShell(materials))

  LOCKS.forEach((lock, index) => {
    const pts = lock.pts.map(([lon, lat, climb]) => hairPoint(lon, lat, climb))
    const geo = taperedLock(pts, {
      r0: lock.r0,
      r1: lock.r1 ?? 0.004,
      flatten: lock.flatten ?? 0.66,
      bulge: lock.bulge ?? 0.16,
      power: lock.power ?? 0.86,
      root: lock.root ?? 0.3,
      segments: lock.segments ?? 22,
      radial: 10,
    })
    const mesh = new THREE.Mesh(geo, materials[lock.mat] ?? materials.hair)
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.name = `hair-lock-${index}`
    hairGroup.add(mesh)
  })

  return hairGroup
}
