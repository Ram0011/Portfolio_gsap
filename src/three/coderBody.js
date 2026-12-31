import * as THREE from 'three'
import { roundedBox } from './coderGeometry.js'

export const ARM = {
  shoulderX: 0.64,
  shoulderY: 0.075,
  shoulderZ: -0.01,
  upper: 0.62,
  lower: 0.56,
}

function bar(group, a, b, radius, material) {
  const va = new THREE.Vector3(...a)
  const vb = new THREE.Vector3(...b)
  const dir = vb.clone().sub(va)
  const len = dir.length()
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), material)
  mesh.position.copy(va).add(vb).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  mesh.castShadow = true
  group.add(mesh)
  return mesh
}

function buildTorso(materials) {
  const torso = new THREE.Group()
  torso.name = 'torso'

  // Oversized hoodie: rounded drop shoulders, easy chest, straight ribbed hem.
  const profile = [
    [0.53, -1.62],
    [0.562, -1.55],
    [0.572, -1.38],
    [0.582, -1.2],
    [0.602, -0.98],
    [0.648, -0.72],
    [0.692, -0.44],
    [0.72, -0.16],
    [0.714, 0.03],
    [0.658, 0.19],
    [0.54, 0.31],
    [0.41, 0.395],
    [0.33, 0.45],
    [0.285, 0.49],
    [0.22, 0.518],
    [0.001, 0.535],
  ]
  const curve = new THREE.CatmullRomCurve3(profile.map(([r, y]) => new THREE.Vector3(r, y, 0)))
  const lathePts = curve
    .getPoints(44)
    .map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y))
  const bodyGeo = new THREE.LatheGeometry(lathePts, 56)
  const body = new THREE.Mesh(bodyGeo, materials.hoodie)
  body.scale.set(1.06, 1, 0.72)
  body.castShadow = true
  body.receiveShadow = true
  torso.add(body)

  // Ribbed hem band — a slightly denser knit wrapping the waist.
  const hem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.578, 0.566, 0.2, 44, 1, true),
    materials.hoodieDark,
  )
  hem.position.y = -1.53
  hem.scale.set(1.062, 1, 0.726)
  hem.castShadow = true
  torso.add(hem)
  for (const y of [-1.455, -1.53, -1.605]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.576, 0.007, 6, 44), materials.hoodieDeep)
    rib.rotation.x = Math.PI / 2
    rib.position.y = y
    rib.scale.set(1.062, 0.726, 1)
    torso.add(rib)
  }

  // Trousers below the hem — mostly dissolved by the stage's bottom fade.
  const hips = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.5, 0.95, 36, 1, false),
    materials.trousers,
  )
  hips.position.y = -1.98
  hips.scale.set(1.04, 1, 0.72)
  torso.add(hips)

  // Tee peeking out of the V-neck, shaped to lie on the chest slope.
  const teeShape = new THREE.Shape()
  teeShape.moveTo(-0.138, 0.012)
  teeShape.quadraticCurveTo(0, -0.022, 0.138, 0.012)
  teeShape.lineTo(0.086, -0.07)
  teeShape.quadraticCurveTo(0.036, -0.17, 0.0, -0.195)
  teeShape.quadraticCurveTo(-0.036, -0.17, -0.086, -0.07)
  teeShape.closePath()
  const tee = new THREE.Mesh(new THREE.ShapeGeometry(teeShape, 12), materials.tee)
  tee.position.set(0, 0.398, 0.318)
  tee.rotation.x = -0.72
  torso.add(tee)

  // Folded hood / ribbed collar wrapped snugly around the neck.
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.358, 0.078, 14, 52),
    materials.hoodieDark,
  )
  collar.rotation.x = Math.PI / 2 + 0.12
  collar.position.set(0, 0.474, -0.018)
  collar.scale.set(1.08, 0.82, 0.94)
  collar.castShadow = true
  collar.receiveShadow = true
  torso.add(collar)

  // Hood bunched behind the neck.
  const hoodBack = new THREE.Mesh(
    new THREE.TorusGeometry(0.33, 0.132, 12, 36, Math.PI * 1.12),
    materials.hoodie,
  )
  hoodBack.rotation.set(Math.PI / 2, 0, Math.PI * 0.94)
  hoodBack.position.set(0, 0.478, -0.15)
  hoodBack.scale.set(1.06, 0.68, 0.92)
  hoodBack.castShadow = true
  torso.add(hoodBack)

  // Kangaroo pocket, flush against the lower chest — same fabric as the body
  // (the reference pocket reads through its angled openings, not contrast),
  // tilted to hug the belly slope so no edge floats off the torso.
  const pocket = new THREE.Group()
  pocket.position.set(0, -0.88, 0.446)
  pocket.rotation.x = 0.1
  const pouch = new THREE.Mesh(roundedBox(0.66, 0.34, 0.06, 0.04, 4), materials.hoodie)
  pouch.castShadow = true
  pouch.receiveShadow = true
  pocket.add(pouch)

  const pocketLip = new THREE.Mesh(roundedBox(0.52, 0.035, 0.03, 0.013, 2), materials.hoodieDark)
  pocketLip.position.set(0, 0.148, 0.034)
  pocket.add(pocketLip)

  for (const side of [-1, 1]) {
    // Same fabric as the pouch — the angled openings read through relief
    // and shadow, not a dark outline drawn on the belly.
    const seam = new THREE.Mesh(roundedBox(0.036, 0.24, 0.03, 0.012, 2), materials.hoodie)
    seam.position.set(side * 0.28, 0.03, 0.034)
    seam.rotation.z = side * 0.56
    pocket.add(seam)
  }
  torso.add(pocket)

  // Drawstrings — animated independently so they hang plumb as the torso moves.
  const strings = []
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.105, 0.385, 0.388)
    const pts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.012, -0.075, 0.028),
      new THREE.Vector3(side * -0.004, -0.17, 0.096),
      new THREE.Vector3(side * 0.008, -0.29, 0.142),
      new THREE.Vector3(side * -0.004, -0.4, 0.152),
      new THREE.Vector3(side * 0.004, -0.47, 0.146),
    ]
    const curveStr = new THREE.CatmullRomCurve3(pts)
    const cord = new THREE.Mesh(new THREE.TubeGeometry(curveStr, 18, 0.019, 6, false), materials.cord)
    cord.castShadow = true
    pivot.add(cord)

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), materials.cord)
    knot.position.set(side * 0.002, -0.014, 0.008)
    pivot.add(knot)

    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.0205, 0.09, 12), materials.metalLight)
    tip.position.set(side * 0.004 - side * 0.004, -0.51, 0.144)
    tip.rotation.z = side * 0.05
    pivot.add(tip)
    torso.add(pivot)
    strings.push(pivot)
  }

  // Embroidered "</>" on the chest.
  const glyph = new THREE.Group()
  glyph.position.set(0.33, -0.325, 0.485)
  glyph.rotation.y = 0.5
  const r = 0.021
  bar(glyph, [-0.132, 0, 0], [-0.058, 0.06, 0], r, materials.glyph)
  bar(glyph, [-0.132, 0, 0], [-0.058, -0.06, 0], r, materials.glyph)
  bar(glyph, [0.03, 0.066, 0], [-0.016, -0.066, 0], r, materials.glyph)
  bar(glyph, [0.132, 0, 0], [0.058, 0.06, 0], r, materials.glyph)
  bar(glyph, [0.132, 0, 0], [0.058, -0.06, 0], r, materials.glyph)
  glyph.scale.setScalar(1.22)
  torso.add(glyph)

  return { torso, strings }
}

function buildHand(side, materials, withWatch) {
  const hand = new THREE.Group()
  hand.name = side > 0 ? 'hand-gesture' : 'hand-watch'

  // Wrist stub so no gap appears when the hand bends.
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.112, 0.15, 20), materials.skin)
  stub.position.y = 0.035
  hand.add(stub)

  const palm = new THREE.Mesh(roundedBox(0.2, 0.206, 0.094, 0.044, 5), materials.skin)
  palm.position.y = -0.085
  palm.castShadow = true
  palm.receiveShadow = true
  hand.add(palm)

  // Soft knuckle ridge
  const knuckles = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), materials.skin)
  knuckles.position.set(0, -0.168, 0.004)
  knuckles.scale.set(0.105, 0.036, 0.05)
  hand.add(knuckles)

  const defs = [
    { x: 0.069, l1: 0.094, l2: 0.072, r: 0.0255, splay: 0.08 },
    { x: 0.0235, l1: 0.104, l2: 0.08, r: 0.0265, splay: 0.026 },
    { x: -0.0235, l1: 0.096, l2: 0.074, r: 0.025, splay: -0.028 },
    { x: -0.069, l1: 0.08, l2: 0.062, r: 0.0225, splay: -0.086 },
  ]

  const fingers = defs.map((def) => {
    const root = new THREE.Group()
    root.position.set(side * def.x, -0.176, 0)
    root.rotation.z = side * def.splay

    const p1 = new THREE.Mesh(
      new THREE.CapsuleGeometry(def.r, Math.max(0.01, def.l1 - def.r * 2), 3, 8),
      materials.skin,
    )
    p1.position.y = -def.l1 / 2
    p1.castShadow = true
    root.add(p1)

    const distal = new THREE.Group()
    distal.position.y = -def.l1
    const p2 = new THREE.Mesh(
      new THREE.CapsuleGeometry(def.r * 0.9, Math.max(0.01, def.l2 - def.r * 1.8), 3, 8),
      materials.skin,
    )
    p2.position.y = -def.l2 / 2
    p2.castShadow = true
    distal.add(p2)
    root.add(distal)

    hand.add(root)
    return { root, distal, splay: side * def.splay }
  })

  // Thumb — mirrored per hand, points toward the thumb side when relaxed.
  const thumb = { root: new THREE.Group(), distal: new THREE.Group() }
  thumb.root.position.set(side * 0.096, -0.058, 0.022)
  const t1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0285, 0.03, 3, 8), materials.skin)
  t1.position.y = -0.038
  t1.castShadow = true
  thumb.root.add(t1)
  thumb.distal.position.y = -0.078
  const t2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0255, 0.022, 3, 8), materials.skin)
  t2.position.y = -0.034
  t2.castShadow = true
  thumb.distal.add(t2)
  thumb.root.add(thumb.distal)
  hand.add(thumb.root)

  let watch = null
  if (withWatch) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.124, 0.03, 10, 28), materials.watchBand)
    band.rotation.x = Math.PI / 2
    band.position.set(0, 0.035, -0.004)
    band.scale.set(0.94, 0.82, 1.12)
    hand.add(band)

    const watchGroup = new THREE.Group()
    watchGroup.position.set(0, 0.032, -0.108)
    const casing = new THREE.Mesh(roundedBox(0.176, 0.2, 0.062, 0.03, 4), materials.watchCase)
    casing.castShadow = true
    watchGroup.add(casing)

    const screen = new THREE.Mesh(roundedBox(0.138, 0.162, 0.02, 0.01, 4), materials.watchScreen)
    screen.position.z = -0.031
    watchGroup.add(screen)

    const uiMat = new THREE.MeshBasicMaterial({ color: 0xe9e1ff, transparent: true, opacity: 0.9 })
    const bar1 = new THREE.Mesh(new THREE.PlaneGeometry(0.074, 0.013), uiMat)
    bar1.position.set(-0.012, 0.032, -0.043)
    bar1.rotation.y = Math.PI
    watchGroup.add(bar1)
    const bar2 = new THREE.Mesh(new THREE.PlaneGeometry(0.048, 0.012), uiMat)
    bar2.position.set(-0.025, 0.0, -0.043)
    bar2.rotation.y = Math.PI
    watchGroup.add(bar2)
    const pulseDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.02, 16),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9 }),
    )
    pulseDot.position.set(0.034, -0.04, -0.043)
    pulseDot.rotation.y = Math.PI
    watchGroup.add(pulseDot)

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.036, 12), materials.metalLight)
    crown.rotation.z = Math.PI / 2
    crown.position.set(0.102, 0.036, 0)
    watchGroup.add(crown)

    const light = new THREE.PointLight(0x9b7bff, 0, 1.1, 2)
    light.position.set(0, 0, -0.22)
    watchGroup.add(light)

    hand.add(watchGroup)
    watch = { screen, light }
  }

  return { hand, fingers, thumb, watch }
}

function buildArm(side, torso, materials, withWatch) {
  const shoulder = new THREE.Group()
  shoulder.position.set(side * ARM.shoulderX, ARM.shoulderY, ARM.shoulderZ)
  // Rest pose: hang naturally with a slight outward angle.
  shoulder.rotation.z = side * 0.08
  torso.add(shoulder)

  // Puffy hoodie sleeve — slim enough to stay a sleeve, not a balloon.
  const shoulderPuff = new THREE.Mesh(new THREE.SphereGeometry(0.178, 18, 14), materials.hoodie)
  shoulderPuff.position.set(0, -0.03, 0)
  shoulderPuff.scale.set(1.03, 0.92, 1)
  shoulderPuff.castShadow = true
  shoulder.add(shoulderPuff)

  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.172, 0.3, 6, 18), materials.hoodie)
  upper.position.y = -0.3
  upper.castShadow = true
  upper.receiveShadow = true
  shoulder.add(upper)

  const elbow = new THREE.Group()
  elbow.position.y = -ARM.upper
  shoulder.add(elbow)

  const elbowFill = new THREE.Mesh(new THREE.SphereGeometry(0.167, 16, 12), materials.hoodie)
  elbowFill.castShadow = true
  elbow.add(elbowFill)

  const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.27, 6, 18), materials.hoodie)
  lower.position.y = -0.28
  lower.castShadow = true
  lower.receiveShadow = true
  elbow.add(lower)

  // Ribbed cuff
  const cuff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.162, 0.15, 0.15, 24, 1, true),
    materials.hoodieDark,
  )
  cuff.position.y = -0.5
  cuff.castShadow = true
  elbow.add(cuff)
  for (const y of [-0.56, -0.5, -0.44]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.0075, 6, 32), materials.hoodieDeep)
    rib.rotation.x = Math.PI / 2
    rib.position.y = y
    elbow.add(rib)
  }

  const handParts = buildHand(side, materials, withWatch)
  handParts.hand.position.y = -ARM.lower
  elbow.add(handParts.hand)

  return {
    side,
    shoulder,
    elbow,
    hand: handParts.hand,
    fingers: handParts.fingers,
    thumb: handParts.thumb,
    watch: handParts.watch,
  }
}

export function buildBody(materials) {
  const root = new THREE.Group()
  root.name = 'coder-root'
  const torsoData = buildTorso(materials)
  const torso = torsoData.torso
  root.add(torso)

  const gestureArm = buildArm(1, torso, materials, false)
  const restArm = buildArm(-1, torso, materials, true)

  return {
    root,
    torso,
    strings: torsoData.strings,
    arms: { gesture: gestureArm, rest: restArm },
  }
}
