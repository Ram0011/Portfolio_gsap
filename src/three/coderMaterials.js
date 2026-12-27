import * as THREE from 'three'

/** Physical material with sane defaults — everything in the scene is PBR. */
export function physical(color, options = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.58,
    metalness: 0,
    ...options,
  })
}

/** Soft, grainy fleece bump so the hoodie catches light like fabric, not plastic. */
function makeClothBump() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(size, size)
  for (let i = 0; i < size * size; i++) {
    const v = 112 + Math.floor(Math.random() * 34)
    img.data[i * 4] = v
    img.data[i * 4 + 1] = v
    img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 6)
  return tex
}

/** Shared palette. Kept separate so the whole character can be re-skinned at once. */
export function createMaterials() {
  const clothBump = makeClothBump()

  return {
    skin: physical(0xdd9a74, {
      roughness: 0.58,
      sheen: 0.26,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xffc4a4),
      clearcoat: 0.02,
      clearcoatRoughness: 0.6,
    }),
    skinShade: physical(0xc2825f, {
      roughness: 0.6,
      sheen: 0.2,
      sheenColor: new THREE.Color(0xffb894),
    }),
    skinWarm: physical(0xe6a67e, {
      roughness: 0.54,
      sheen: 0.34,
      sheenColor: new THREE.Color(0xffcdb2),
    }),
    freckle: physical(0xb57e60, { roughness: 0.78 }),
    lip: physical(0xb36a5c, { roughness: 0.56 }),
    lipSoft: physical(0xc07a6a, { roughness: 0.58 }),
    mouthDark: physical(0x38161f, { roughness: 0.52 }),
    tongue: physical(0xd2848c, { roughness: 0.52 }),
    teeth: physical(0xfff8ef, { roughness: 0.3 }),

    hair: physical(0x241710, {
      roughness: 0.55,
      sheen: 0.4,
      sheenRoughness: 0.52,
      sheenColor: new THREE.Color(0x8f6848),
      clearcoat: 0.05,
      clearcoatRoughness: 0.62,
    }),
    hairMid: physical(0x2b1b12, {
      roughness: 0.57,
      sheen: 0.37,
      sheenRoughness: 0.54,
      sheenColor: new THREE.Color(0x99714f),
      clearcoat: 0.045,
      clearcoatRoughness: 0.64,
    }),
    hairSoft: physical(0x332015, {
      roughness: 0.58,
      sheen: 0.35,
      sheenRoughness: 0.56,
      sheenColor: new THREE.Color(0xa57c58),
    }),
    brow: physical(0x2a1c14, { roughness: 0.62 }),

    hoodie: physical(0x5a3fa3, {
      roughness: 0.93,
      sheen: 0.18,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0x9d8ad8),
      bumpMap: clothBump,
      bumpScale: 0.045,
    }),
    hoodieDark: physical(0x463184, {
      roughness: 0.94,
      sheen: 0.16,
      sheenRoughness: 0.62,
      sheenColor: new THREE.Color(0x8a78c8),
      bumpMap: clothBump,
      bumpScale: 0.045,
    }),
    hoodieDeep: physical(0x30215e, {
      roughness: 0.95,
      sheen: 0.12,
      sheenRoughness: 0.66,
      sheenColor: new THREE.Color(0x7c68bc),
    }),
    tee: physical(0xe8e2f2, { roughness: 0.9 }),
    cord: physical(0xeee9e2, { roughness: 0.75, sheen: 0.35, sheenColor: new THREE.Color(0xffffff) }),
    metalLight: physical(0xcfc9dd, { roughness: 0.3, metalness: 0.75 }),
    trousers: physical(0x121321, { roughness: 0.88 }),

    frame: physical(0x121214, {
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
    }),
    frameAccent: physical(0x2f2b3a, { roughness: 0.35, metalness: 0.5 }),
    lens: physical(0xbcc9ff, {
      roughness: 0.04,
      metalness: 0.05,
      transparent: true,
      opacity: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),

    eyeWhite: physical(0xf9f4ee, { roughness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.14 }),
    irisRing: physical(0x1d1410, { roughness: 0.24, clearcoat: 0.8 }),
    iris: physical(0x7a4a28, { roughness: 0.26, clearcoat: 0.7, clearcoatRoughness: 0.16 }),
    irisInner: physical(0xb47a42, {
      roughness: 0.32,
      emissive: new THREE.Color(0x4a2c12),
      emissiveIntensity: 0.2,
    }),
    pupil: physical(0x06060a, { roughness: 0.14, clearcoat: 1 }),
    eyeGlint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    eyeGlintSoft: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }),

    watchBand: physical(0x25233a, { roughness: 0.62 }),
    watchCase: physical(0x2c2a45, { roughness: 0.26, metalness: 0.65 }),
    watchScreen: new THREE.MeshStandardMaterial({
      color: 0x120b28,
      emissive: new THREE.Color(0x8b5cf6),
      emissiveIntensity: 1.5,
      roughness: 0.25,
      metalness: 0.1,
    }),
    glyph: physical(0xdcd3fa, {
      roughness: 0.6,
      emissive: new THREE.Color(0x7c5cff),
      emissiveIntensity: 0.22,
    }),
  }
}
