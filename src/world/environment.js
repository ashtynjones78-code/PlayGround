import * as THREE from 'three'
import {
  woodTexture, grassTexture, asphaltTexture, sidewalkTexture, stoneTexture, poolTexture,
  paintingTexture, vanLabelTexture, glowTexture, moonTexture, skylineTexture, sparkleTexture,
} from './textures.js'
import { std, basic, box, cyl, sph, plane, pointLight, sprite, shade } from './helpers.js'
import { HIDING_SPOTS, VAN, ESTATE } from './config.js'

function mulberry(seed) {
  let t = seed
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function hedgeMaterial() {
  return std('#1c4a3a', { rough: 0.96 })
}

function addHedgeBox(parent, x1, z1, x2, z2, h, opts = {}) {
  const w = x2 - x1
  const d = z2 - z1
  const cx = (x1 + x2) / 2
  const cz = (z1 + z2) / 2
  const mat = opts.mat || hedgeMaterial()
  const base = box(parent, w, h, d, mat, cx, h / 2, cz, { cast: true, receive: true })
  base.geometry.translate(0, 0, 0)
  // organic top clumps, instanced for cheapness
  const rng = mulberry(Math.round((cx + 50) * 13 + (cz + 50) * 7 + w * 3))
  const alongX = w >= d
  const length = alongX ? w : d
  const count = Math.max(3, Math.floor(length / 0.85))
  const geo = new THREE.IcosahedronGeometry(1, 1)
  const inst = new THREE.InstancedMesh(geo, mat, count)
  inst.castShadow = true
  inst.receiveShadow = true
  const dummy = new THREE.Object3D()
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count
    const sx = 0.55 + rng() * 0.38
    const sy = 0.36 + rng() * 0.3
    if (alongX) {
      dummy.position.set(x1 + t * w + (rng() - 0.5) * 0.3, h - 0.14 + (rng() - 0.5) * 0.1, cz + (rng() - 0.5) * Math.min(d * 0.45, 0.45))
      dummy.scale.set(sx, sy, Math.min(d * 0.62, 0.62))
    } else {
      dummy.position.set(cx + (rng() - 0.5) * Math.min(w * 0.45, 0.45), h - 0.14 + (rng() - 0.5) * 0.1, z1 + t * d + (rng() - 0.5) * 0.3)
      dummy.scale.set(Math.min(w * 0.62, 0.62), sy, sx)
    }
    dummy.rotation.set(rng() * 0.4, rng() * Math.PI, rng() * 0.3)
    dummy.updateMatrix()
    inst.setMatrixAt(i, dummy.matrix)
  }
  inst.instanceMatrix.needsUpdate = true
  parent.add(inst)
  return base
}

function createTree(parent, x, z, scale = 1, opts = {}) {
  const rng = mulberry(Math.round(x * 31 + z * 17 + 100))
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  g.scale.setScalar(scale)
  parent.add(g)
  const trunkMat = std('#3a2a22', { rough: 0.95 })
  const leafCols = opts.cols || ['#164039', '#1b4c40', '#215846', '#123830']
  const leafMats = leafCols.map((c) => std(c, { rough: 0.95, flat: true }))
  if (opts.conifer) {
    cyl(g, 0.16, 0.26, 1.7, trunkMat, 0, 0.85, 0, { seg: 7, cast: opts.cast !== false })
    for (let i = 0; i < 4; i++) {
      const r = 1.0 - i * 0.16
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, 1.7, 8), leafMats[i % leafMats.length])
      m.position.y = 1.7 + i * 1.02
      m.rotation.y = rng() * 3
      m.castShadow = opts.cast !== false
      g.add(m)
    }
    return g
  }
  // trunk + branches
  const th = 2.2 + rng() * 0.8
  cyl(g, 0.2, 0.34, th, trunkMat, 0, th / 2, 0, { seg: 7, cast: opts.cast !== false })
  const n = 5
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rng()
    const rr = 0.85 + rng() * 0.55
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), leafMats[i % leafMats.length])
    m.position.set(Math.cos(a) * (0.55 + rng() * 0.5), th + 0.2 + rng() * 0.9, Math.sin(a) * (0.55 + rng() * 0.5))
    m.rotation.set(rng(), rng() * 3, rng())
    m.scale.y = 0.82 + rng() * 0.2
    m.castShadow = opts.cast !== false
    g.add(m)
  }
  return g
}

function createBushCluster(parent, x, z, r, seed, flowers = true) {
  const rng = mulberry(seed)
  const cols = ['#1d5443', '#246149', '#184638', '#2c6c52', '#153c34']
  const mats = cols.map((c) => std(c, { rough: 0.95, flat: true }))
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  parent.add(g)
  const clumps = 9
  for (let i = 0; i < clumps; i++) {
    const ang = (i / clumps) * Math.PI * 2 + rng() * 0.5
    const rad = i === 0 ? 0 : r * (0.38 + rng() * 0.32)
    const rr = r * (0.46 + rng() * 0.22)
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), mats[Math.floor(rng() * mats.length)])
    m.position.set(Math.cos(ang) * rad, rr * 0.78 + (i === 0 ? 0.28 : rng() * 0.15), Math.sin(ang) * rad)
    m.rotation.set(rng() * 2, rng() * 3, rng() * 2)
    m.scale.y = 0.86 + rng() * 0.2
    m.castShadow = true
    m.receiveShadow = true
    g.add(m)
  }
  if (flowers) {
    const flowerMat = std('#ff9db2', { rough: 0.5, emissive: '#ff6a8c', ei: 0.1 })
    const flowerMat2 = std('#ffe08a', { rough: 0.5, emissive: '#f2c46a', ei: 0.15 })
    for (let i = 0; i < 12; i++) {
      const a = rng() * Math.PI * 2
      const rr = r * (0.25 + rng() * 0.58)
      sph(g, 0.055 + rng() * 0.035, i % 3 ? flowerMat : flowerMat2, Math.cos(a) * rr, 0.62 + rng() * 0.48, Math.sin(a) * rr, { low: true, cast: false })
    }
  }
  return g
}

function createGateLeaf(parent, x, z, side, mat, goldMat) {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  parent.add(g)
  // open gate leaf laid back along the path (north / -z)
  const len = 1.55
  const zc = -len / 2
  box(g, 0.055, 0.055, len, mat, 0, 0.42, zc, { cast: true })
  box(g, 0.055, 0.055, len, mat, 0, 1.38, zc, { cast: true })
  for (let i = 0; i <= 6; i++) {
    const zz = -0.04 - (i / 6) * (len - 0.08)
    const bar = cyl(g, 0.028, 0.028, 1.55, mat, 0, 0.98, zz, { seg: 6, cast: true })
    if (i % 2 === 0) sph(g, 0.062, goldMat, 0, 1.8, zz, { low: true, cast: false })
  }
  // decorative scroll ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 6, 20), mat)
  ring.position.set(side * 0.01, 0.9, -len * 0.5)
  ring.rotation.y = Math.PI / 2
  g.add(ring)
  return g
}

function createStreetLamp(parent, x, z, glowTex, height = 4.2) {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  parent.add(g)
  const iron = std('#141a2c', { rough: 0.5, metal: 0.45 })
  const gold = std('#d7a348', { rough: 0.35, metal: 0.7 })
  cyl(g, 0.26, 0.34, 0.26, iron, 0, 0.13, 0, { seg: 10 })
  cyl(g, 0.2, 0.28, 0.3, iron, 0, 0.4, 0, { seg: 10 })
  cyl(g, 0.07, 0.1, height, iron, 0, height / 2 + 0.3, 0, { seg: 8 })
  cyl(g, 0.11, 0.11, 0.1, gold, 0, 1.1, 0, { seg: 10, cast: false })
  // lantern head
  const glassMat = std('#ffd58a', { rough: 0.25, emissive: '#ffc66b', ei: 2.6 })
  const head = new THREE.Group()
  head.position.set(0, height + 0.38, 0)
  g.add(head)
  cyl(head, 0.16, 0.27, 0.08, gold, 0, -0.28, 0, { seg: 6 })
  cyl(head, 0.25, 0.17, 0.5, glassMat, 0, 0, 0, { seg: 6, cast: false })
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    box(head, 0.025, 0.5, 0.025, iron, Math.cos(a) * 0.215, 0, Math.sin(a) * 0.215, { cast: false })
  }
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.26, 6), iron)
  cap.position.y = 0.36
  head.add(cap)
  sph(head, 0.055, gold, 0, 0.52, 0, { low: true, cast: false })
  // hanging flower basket
  const basket = cyl(g, 0.22, 0.16, 0.18, std('#5c3a24', { rough: 0.9 }), 0, height - 0.25, 0.45, { seg: 8 })
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    sph(g, 0.12, std(i % 2 ? '#d95a78' : '#2f7d5f', { rough: 0.8, flat: true }), Math.cos(a) * 0.18, height - 0.12 + (i % 3) * 0.04, 0.45 + Math.sin(a) * 0.18, { low: true, cast: false })
  }
  sprite(g, glowTex, 0, height + 0.38, 0, 3.0, '#ffc46e', { opacity: 0.55 })
  pointLight(g, '#ffbb66', 18, 10, 0, height + 0.3, 0, 2)
  return g
}

function createBollard(parent, x, z, glowTex) {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  parent.add(g)
  const iron = std('#131a2c', { rough: 0.5, metal: 0.5 })
  const gold = std('#d7a348', { rough: 0.35, metal: 0.7 })
  cyl(g, 0.11, 0.15, 0.14, iron, 0, 0.07, 0, { seg: 10 })
  cyl(g, 0.065, 0.085, 0.68, iron, 0, 0.42, 0, { seg: 8 })
  const glassMat = std('#ffd58a', { rough: 0.25, emissive: '#ffc66b', ei: 2.5 })
  cyl(g, 0.15, 0.12, 0.3, glassMat, 0, 0.88, 0, { seg: 8, cast: false })
  cyl(g, 0.17, 0.17, 0.035, gold, 0, 0.72, 0, { seg: 8, cast: false })
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 8), gold)
  cap.position.y = 1.13
  cap.castShadow = true
  g.add(cap)
  sph(g, 0.045, gold, 0, 1.26, 0, { low: true, cast: false })
  sprite(g, glowTex, 0, 0.9, 0, 1.2, '#ffc46e', { opacity: 0.45 })
  return g
}

function createTopiary(parent, x, z) {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  parent.add(g)
  const pot = std('#e2d2b6', { rough: 0.8 })
  const gold = std('#d7a348', { rough: 0.35, metal: 0.7 })
  cyl(g, 0.32, 0.25, 0.5, pot, 0, 0.25, 0, { seg: 14 })
  cyl(g, 0.36, 0.36, 0.08, gold, 0, 0.5, 0, { seg: 14, cast: false })
  cyl(g, 0.05, 0.07, 0.5, std('#3a2a22', { rough: 0.9 }), 0, 0.78, 0, { seg: 6 })
  const leaf = std('#235d47', { rough: 0.95, flat: true })
  const leaf2 = std('#1b4d3c', { rough: 0.95, flat: true })
  for (const [yy, rr] of [[1.08, 0.38], [1.42, 0.31], [1.72, 0.22]]) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), yy === 1.42 ? leaf2 : leaf)
    m.position.y = yy
    m.castShadow = true
    g.add(m)
  }
  return g
}

function createFountain(parent, x, z) {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  parent.add(g)
  const stone = std('#cdbfa6', { rough: 0.78 })
  const stoneDark = std('#9e9079', { rough: 0.82 })
  const gold = std('#d7a348', { rough: 0.35, metal: 0.7 })
  cyl(g, 1.52, 1.62, 0.16, stoneDark, 0, 0.08, 0, { seg: 28 })
  cyl(g, 1.46, 1.5, 0.36, stone, 0, 0.32, 0, { seg: 28 })
  cyl(g, 1.34, 1.34, 0.06, stoneDark, 0, 0.5, 0, { seg: 28, cast: false })
  // water
  const waterMat = std('#36b6c9', { rough: 0.12, metal: 0.15, emissive: '#1d8fa8', ei: 0.55, transparent: true, opacity: 0.92 })
  cyl(g, 1.3, 1.3, 0.05, waterMat, 0, 0.525, 0, { seg: 28, cast: false })
  cyl(g, 0.34, 0.44, 0.95, stone, 0, 0.95, 0, { seg: 14 })
  cyl(g, 0.86, 0.22, 0.24, stone, 0, 1.48, 0, { seg: 20 })
  cyl(g, 0.76, 0.76, 0.06, waterMat, 0, 1.59, 0, { seg: 20, cast: false })
  cyl(g, 0.12, 0.18, 0.72, stone, 0, 1.9, 0, { seg: 10 })
  const topBowl = cyl(g, 0.34, 0.12, 0.16, stone, 0, 2.3, 0, { seg: 16 })
  cyl(g, 0.28, 0.28, 0.05, waterMat, 0, 2.38, 0, { seg: 16, cast: false })
  const jetMat = std('#7df2ff', { rough: 0.1, emissive: '#4de3d0', ei: 1.8, transparent: true, opacity: 0.75 })
  cyl(g, 0.045, 0.075, 0.62, jetMat, 0, 2.7, 0, { seg: 8, cast: false })
  sph(g, 0.085, jetMat, 0, 3.02, 0, { low: true, cast: false })
  sph(g, 0.07, gold, 0, 2.26, 0, { low: true, cast: false })
  // small stream spheres
  for (const [sx, sz, sy] of [[-0.56, 0.2, 1.12], [0.55, -0.25, 1.15], [0.1, 0.57, 1.18], [-0.15, -0.56, 1.14]]) {
    const s = sph(g, 0.045, jetMat, sx, sy, sz, { low: true, cast: false, scale: [1, 2.2, 1] })
    s.rotation.z = -sx * 0.4
  }
  g.userData.waterMat = waterMat
  return g
}

function createGardenFountain(parent, x, z, glowTex) {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  parent.add(g)
  const stone = std('#d3c6ad', { rough: 0.8 })
  const leaf = std('#1f5a46', { rough: 0.95, flat: true })
  const waterMat = std('#3fc4d2', { rough: 0.1, metal: 0.1, emissive: '#1d8fa8', ei: 0.5, transparent: true, opacity: 0.9 })
  cyl(g, 1.0, 1.12, 0.18, stone, 0, 0.09, 0, { seg: 20 })
  cyl(g, 0.9, 0.94, 0.34, stone, 0, 0.32, 0, { seg: 20 })
  cyl(g, 0.8, 0.8, 0.05, waterMat, 0, 0.52, 0, { seg: 20, cast: false })
  cyl(g, 0.16, 0.24, 1.25, stone, 0, 1.12, 0, { seg: 12 })
  cyl(g, 0.56, 0.16, 0.2, stone, 0, 1.8, 0, { seg: 16 })
  cyl(g, 0.48, 0.48, 0.05, waterMat, 0, 1.92, 0, { seg: 16, cast: false })
  const jet = std('#8df4ff', { rough: 0.15, emissive: '#4de3d0', ei: 1.6, transparent: true, opacity: 0.7 })
  cyl(g, 0.04, 0.06, 0.45, jet, 0, 2.18, 0, { seg: 8, cast: false })
  // foliage ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3
    sph(g, 0.25, leaf, Math.cos(a) * 1.25, 0.16, Math.sin(a) * 1.25, { low: true, scale: [1, 0.7, 1] })
  }
  sprite(g, glowTex, 0, 2.2, 0, 2.2, '#6fe9ff', { opacity: 0.4 })
  pointLight(g, '#58d9ea', 8, 6, 0, 1.8, 0, 2)
  return g
}

export function buildEnvironment(scene) {
  const root = new THREE.Group()
  root.name = 'environment'
  scene.add(root)
  const R = mulberry(1337)

  scene.background = new THREE.Color('#070b1e')
  scene.fog = new THREE.FogExp2('#091026', 0.0125)

  // ── Shared textures & materials ─────────────────────────
  const T = {
    grass: grassTexture([10, 9]),
    asphalt: asphaltTexture(),
    sidewalk: sidewalkTexture([12, 1]),
    stone: stoneTexture([1.6, 4.6]),
    pool: poolTexture(),
    glowWarm: glowTexture('255,200,120'),
    glowCool: glowTexture('120,220,255'),
    glowPink: glowTexture('255,120,160'),
    glowGreen: glowTexture('140,255,190'),
    moon: moonTexture(),
    skyline: skylineTexture(),
  }
  const M = {
    lawn: std('#ffffff', { rough: 1 }),
    base: std('#0a1224', { rough: 1 }),
    asphalt: std('#ffffff', { rough: 0.9 }),
    sidewalk: std('#ffffff', { rough: 0.95 }),
    curb: std('#7d8094', { rough: 0.9 }),
    stone: std('#ffffff', { rough: 0.9 }),
    hedge: hedgeMaterial(),
    iron: std('#141a2c', { rough: 0.5, metal: 0.4 }),
    gold: std('#d7a348', { rough: 0.34, metal: 0.72 }),
    goldBright: std('#e8b85c', { rough: 0.25, metal: 0.6, emissive: '#c98e2f', ei: 0.22 }),
    white: std('#f1e6d2', { rough: 0.7 }),
    ivory: std('#e7d3b1', { rough: 0.82 }),
    teal: std('#2c8b90', { rough: 0.65 }),
    tealDeep: std('#174f5c', { rough: 0.7 }),
    rose: std('#d4575f', { rough: 0.7 }),
    navy: std('#131d3d', { rough: 0.7 }),
    deck: std('#cdbfa7', { rough: 0.88 }),
  }

  // ── Sky: moon, stars, distant city ─────────────────────
  {
    const starGeo = new THREE.BufferGeometry()
    const count = 420
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const az = R() * Math.PI * 2
      const el = 0.12 + R() * 1.25
      const r = 78 + R() * 20
      pos[i * 3] = Math.cos(az) * Math.cos(el) * r
      pos[i * 3 + 1] = 8 + Math.sin(el) * r * 0.7
      pos[i * 3 + 2] = Math.sin(az) * Math.cos(el) * r - 10
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#cfe0ff', size: 0.5, map: sparkleTexture('220,235,255'), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, sizeAttenuation: true }))
    root.add(stars)
    // moon
    const moonGroup = new THREE.Group()
    moonGroup.position.set(-23, 21, -38)
    root.add(moonGroup)
    const moonMat = new THREE.MeshBasicMaterial({ map: T.moon, transparent: true, fog: false, depthWrite: false, toneMapped: false })
    const moon = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), moonMat)
    moon.lookAt(0, 5, 10)
    moonGroup.add(moon)
    sprite(moonGroup, T.glowWarm, 0, 0, -0.4, 24, '#bcd2ff', { opacity: 0.28, blending: THREE.AdditiveBlending })
    // distant skyline silhouettes (north & west of estate)
    const skyMat = new THREE.MeshStandardMaterial({ color: '#1a2450', roughness: 1, map: T.skyline, emissive: '#ffd58a', emissiveMap: T.skyline, emissiveIntensity: 0.35 })
    for (let i = 0; i < 16; i++) {
      const w = 4 + R() * 4.5
      const h = 9 + R() * 19
      const b = box(root, w, h, 4, skyMat, -42 + i * 5.6 + R() * 2, h / 2 - 0.5, -38 - R() * 9, { cast: false, receive: false })
      b.material = skyMat
    }
    // horizon silhouettes left/right
    for (let i = 0; i < 8; i++) {
      const w = 4 + R() * 5
      const h = 7 + R() * 12
      box(root, w, h, 4, std('#0d1634', { rough: 1 }), -45 - R() * 8, h / 2, -22 + i * 7, { cast: false, receive: false })
      box(root, w, h, 4, std('#0d1634', { rough: 1 }), 45 + R() * 8, h / 2, -22 + i * 7, { cast: false, receive: false })
    }
  }

  // ── Lights ─────────────────────────────────────────────
  const hemi = new THREE.HemisphereLight('#86a3ff', '#221a2e', 1.15)
  scene.add(hemi)
  const moonLight = new THREE.DirectionalLight('#a9c2ff', 2.35)
  moonLight.position.set(-17, 30, 15)
  moonLight.target.position.set(0, 0, 1)
  moonLight.castShadow = true
  moonLight.shadow.mapSize.set(2048, 2048)
  moonLight.shadow.camera.left = -27
  moonLight.shadow.camera.right = 27
  moonLight.shadow.camera.top = 27
  moonLight.shadow.camera.bottom = -27
  moonLight.shadow.camera.near = 2
  moonLight.shadow.camera.far = 70
  moonLight.shadow.bias = -0.0005
  moonLight.shadow.normalBias = 0.04
  scene.add(moonLight, moonLight.target)
  const fill = new THREE.DirectionalLight('#ff9e77', 0.5)
  fill.position.set(18, 9, 20)
  scene.add(fill)

  // ── Ground planes ──────────────────────────────────────
  plane(root, 140, 130, M.base, 0, -0.1, 0, { receive: true })
  // lawn
  M.lawn.map = T.grass
  plane(root, 43.3, 38.0, M.lawn, 0, 0.0, -3.8, { receive: true })
  // outer grass beyond hedges (darker, purely visual)
  const outerGrassMat = std('#0e262a', { rough: 1 })
  plane(root, 34, 46, outerGrassMat, -38.5, -0.04, -4, { receive: false })
  plane(root, 34, 46, outerGrassMat, 38.5, -0.04, -4, { receive: false })
  plane(root, 90, 12, std('#0c1c2c', { rough: 1 }), 0, -0.05, -29, { receive: false })

  // street
  M.asphalt.map = T.asphalt
  const street = plane(root, 64, 16.0, M.asphalt, 0, 0.012, 25.3, { receive: true })
  plane(root, 80, 20, std('#0b1022', { rough: 1 }), 0, -0.08, 44, { receive: false })
  // sidewalk (between hedge line and street)
  M.sidewalk.map = T.sidewalk
  plane(root, 46, 2.25, M.sidewalk, 0, 0.045, 16.3, { receive: true })
  // curb
  box(root, 60, 0.16, 0.24, M.curb, 0, 0.07, 17.38, { cast: false, receive: true })
  // sidewalk grooves along gate side
  box(root, 60, 0.12, 0.12, std('#3d4258', { rough: 0.9 }), 0, 0.055, 15.18, { cast: false })

  // front path + landing
  M.stone.map = T.stone
  plane(root, 2.8, 6.9, M.stone, 0, 0.055, 11.85, { receive: true })
  const landingMat = std('#ffffff', { rough: 0.88, map: stoneTexture([2, 1]) })
  plane(root, 5.3, 1.95, landingMat, 0, 0.058, 7.72, { receive: true })
  // path edging
  const edgeMat = std('#b8a98d', { rough: 0.85 })
  for (const s of [-1, 1]) {
    box(root, 0.16, 0.09, 6.9, edgeMat, s * 1.48, 0.055, 11.85, { cast: false })
    box(root, 0.16, 0.09, 1.95, edgeMat, s * 2.73, 0.058, 7.72, { cast: false })
  }
  // steps up to the door
  box(root, 3.0, 0.1, 0.45, std('#d6c8ad', { rough: 0.85 }), 0, 0.05, 6.78, { cast: false })

  // ── Perimeter hedges ───────────────────────────────────
  addHedgeBox(root, -21.9, 14.78, -3.02, 15.58, 1.5)
  addHedgeBox(root, 3.02, 14.78, 21.9, 15.58, 1.5)
  addHedgeBox(root, -21.95, -23.2, -21.05, 14.78, 1.9)
  addHedgeBox(root, 21.05, -23.2, 21.95, 14.78, 1.9)
  addHedgeBox(root, -21.95, -23.2, 21.95, -22.3, 2.1)
  // extra clipped topiary balls along front hedge for texture
  for (const [hx, hz] of [[-16.5, 15.18], [-10.2, 15.18], [10.2, 15.18], [16.5, 15.18]]) {
    sph(root, 0.52, M.hedge, hx, 1.62, hz, { low: true, scale: [1.1, 0.86, 0.86] })
  }

  // ── Gate & street lamps ────────────────────────────────
  for (const s of [-1, 1]) {
    const px = s * 2.75
    box(root, 0.74, 0.3, 0.74, M.navy, px, 0.15, 15.2)
    box(root, 0.6, 2.2, 0.6, M.ivory, px, 1.35, 15.2)
    box(root, 0.74, 0.14, 0.74, M.navy, px, 2.46, 15.2)
    box(root, 0.68, 0.08, 0.68, M.gold, px, 2.55, 15.2, { cast: false })
    // lantern
    const glass = std('#ffd58a', { rough: 0.25, emissive: '#ffc66b', ei: 2.7 })
    box(root, 0.3, 0.36, 0.3, glass, px, 2.84, 15.2, { cast: false })
    for (const [ox, oz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) box(root, 0.035, 0.42, 0.035, M.iron, px + ox, 2.84, 15.2 + oz, { cast: false })
    sph(root, 0.24, M.iron, px, 3.13, 15.2, { low: true, detail: 1, scale: [1, 0.65, 1] })
    sph(root, 0.06, M.gold, px, 3.3, 15.2, { low: true, cast: false })
    sprite(root, T.glowWarm, px, 2.86, 15.2, 2.4, '#ffc46e', { opacity: 0.55 })
    pointLight(root, '#ffbb66', 13, 8, px, 2.85, 15.0, 2)
  }
  createGateLeaf(root, -2.52, 15.08, -1, M.iron, M.gold)
  createGateLeaf(root, 2.52, 15.08, 1, M.iron, M.gold)

  createStreetLamp(root, -8.5, 16.7, T.glowWarm)
  createStreetLamp(root, 13.5, 16.7, T.glowWarm)

  // ── Front yard dressing ────────────────────────────────
  createFountain(root, -6.6, 10.9)
  createTopiary(root, -3.8, 8.4)
  createTopiary(root, 3.8, 8.4)
  createBollard(root, -2.25, 13.6, T.glowWarm)
  createBollard(root, 2.25, 13.6, T.glowWarm)
  createBollard(root, -2.25, 9.47, T.glowWarm)
  createBollard(root, 2.25, 9.47, T.glowWarm)

  // hiding bushes (passable; each is a leafy pocket)
  HIDING_SPOTS.forEach((b, i) => createBushCluster(root, b.x, b.z, b.r, 40 + i * 11, true))

  // facade flower beds
  const bedLeaf = [std('#1f5a45', { rough: 0.95, flat: true }), std('#286a4f', { rough: 0.95, flat: true }), std('#194a3a', { rough: 0.95, flat: true })]
  const bedFlowerMats = ['#ff9db2', '#ffe08a', '#ff7b93', '#f7ecd6', '#c4a3ff'].map((c) => std(c, { rough: 0.55, emissive: c, ei: 0.14 }))
  for (const [x1, x2] of [[-10.4, -4.5], [4.5, 10.4]]) {
    const cx = (x1 + x2) / 2
    const w = x2 - x1
    box(root, w, 0.22, 0.62, std('#2a2019', { rough: 1 }), cx, 0.11, 7.62, { cast: false })
    for (let i = 0; i < 16; i++) {
      const fx = x1 + 0.25 + R() * (w - 0.5)
      const fz = 7.4 + R() * 0.45
      sph(root, 0.17 + R() * 0.08, bedLeaf[i % 3], fx, 0.24, fz, { low: true, cast: false, scale: [1, 0.7, 1] })
      for (let k = 0; k < 2; k++) sph(root, 0.055 + R() * 0.03, bedFlowerMats[Math.floor(R() * bedFlowerMats.length)], fx + (R() - 0.5) * 0.25, 0.34 + R() * 0.14, fz + (R() - 0.5) * 0.25, { low: true, cast: false })
    }
  }

  // ── Pool terrace (east side) ───────────────────────────
  {
    const px1 = 11.95, px2 = 21.05, pz1 = -1.65, pz2 = 7.75
    plane(root, px2 - px1, pz2 - pz1, M.deck, (px1 + px2) / 2, 0.042, (pz1 + pz2) / 2, { receive: true })
    const wx1 = 13.1, wx2 = 19.4, wz1 = -0.3, wz2 = 5.9
    const wcx = (wx1 + wx2) / 2, wcz = (wz1 + wz2) / 2
    // dark basin
    box(root, wx2 - wx1 + 0.3, 0.08, wz2 - wz1 + 0.3, std('#123b4a', { rough: 0.7 }), wcx, 0.07, wcz, { cast: false })
    // water (transparent, scrolling texture)
    const waterMat = std('#ffffff', { map: T.pool, rough: 0.12, metal: 0.2, emissive: '#1d9eb5', ei: 0.45, transparent: true, opacity: 0.88 })
    T.pool.repeat.set(2.2, 2.2)
    const water = plane(root, wx2 - wx1, wz2 - wz1, waterMat, wcx, 0.105, wcz, { receive: true })
    // pool lights along south & north inner walls
    const poolGlow = basic('#7ff4ff', { opacity: 0.9 })
    for (const zz of [wz1 - 0.01, wz2 + 0.01]) box(root, wx2 - wx1, 0.06, 0.04, poolGlow, wcx, 0.2, zz, { cast: false, receive: false })
    // coping
    const cope = std('#ddd0b8', { rough: 0.8 })
    box(root, wx2 - wx1 + 0.5, 0.09, 0.25, cope, wcx, 0.11, wz1 - 0.12, { cast: false })
    box(root, wx2 - wx1 + 0.5, 0.09, 0.25, cope, wcx, 0.11, wz2 + 0.12, { cast: false })
    box(root, 0.25, 0.09, wz2 - wz1 + 0.25, cope, wx1 - 0.12, 0.11, wcz, { cast: false })
    box(root, 0.25, 0.09, wz2 - wz1 + 0.25, cope, wx2 + 0.12, 0.11, wcz, { cast: false })
    // pool steps
    for (let i = 0; i < 3; i++) box(root, 1.2, 0.08, 0.42 - i * 0.1, std('#c6b79d', { rough: 0.85 }), wx1 + 0.8, 0.145 + i * 0.045, wz2 - 0.25 - i * 0.12, { cast: false })
    // floating ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.13, 10, 24), std('#ff7f97', { rough: 0.6 }))
    ring.rotation.x = Math.PI / 2
    ring.position.set(17.7, 0.185, 3.8)
    ring.castShadow = true
    root.add(ring)
    // loungers on the south deck
    for (const lx of [13.7, 15.7]) {
      const lg = new THREE.Group()
      lg.position.set(lx, 0.05, 6.85)
      root.add(lg)
      box(lg, 0.8, 0.12, 1.6, M.gold, 0, 0.34, 0, {})
      box(lg, 0.74, 0.1, 1.05, std('#f7ecd8', { rough: 0.85 }), 0, 0.46, 0.25, {})
      const back = box(lg, 0.74, 0.09, 0.7, std('#f7ecd8', { rough: 0.85 }), 0, 0.64, -0.52, { rx: -0.55 })
      box(lg, 0.74, 0.03, 1.5, std('#2c8b90', { rough: 0.8 }), 0, 0.52, 0.06, {})
      for (const [ox, oz] of [[-0.33, -0.65], [0.33, -0.65], [-0.33, 0.65], [0.33, 0.65]]) box(lg, 0.08, 0.36, 0.08, M.gold, ox, 0.18, oz, {})
    }
    // side table + drinks
    const tableG = new THREE.Group()
    tableG.position.set(16.75, 0.05, 7.05)
    root.add(tableG)
    cyl(tableG, 0.28, 0.28, 0.05, M.white, 0, 0.55, 0, { seg: 14 })
    cyl(tableG, 0.04, 0.06, 0.52, M.gold, 0, 0.28, 0, { seg: 8 })
    cyl(tableG, 0.055, 0.04, 0.16, std('#ff7f97', { rough: 0.3, emissive: '#ff6a8a', ei: 0.25 }), 0.09, 0.66, 0.02, { seg: 8, cast: false })
    cyl(tableG, 0.018, 0.018, 0.22, std('#fff5e2', { rough: 0.5 }), 0.09, 0.72, 0.02, { seg: 6, cast: false })
    // poolside lamps + string lights
    const postPositions = [[12.25, 7.55], [20.75, 7.55], [20.75, -1.4]]
    for (const [px, pz] of postPositions) {
      cyl(root, 0.05, 0.065, 2.65, M.iron, px, 1.32, pz, { seg: 7 })
      sph(root, 0.12, std('#ffe0a0', { rough: 0.3, emissive: '#ffc66b', ei: 2 }), px, 2.68, pz, { low: true, cast: false })
      sprite(root, T.glowWarm, px, 2.68, pz, 1.6, '#ffc46e', { opacity: 0.45 })
    }
    const bulbGeo = new THREE.SphereGeometry(0.055, 8, 6)
    const bulbMat = std('#ffe3a6', { rough: 0.3, emissive: '#ffc66b', ei: 2.5 })
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, 26)
    const dm = new THREE.Object3D()
    let bi = 0
    for (const [a, b, sag] of [[[12.25, 2.55, 7.55], [20.75, 2.55, 7.55], 0.5], [[20.75, 2.55, 7.55], [20.75, 2.55, -1.4], 0.45]]) {
      for (let i = 0; i < 13; i++) {
        const t = (i + 0.5) / 13
        dm.position.set(a[0] + (b[0] - a[0]) * t, a[1] - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t)
        dm.scale.setScalar(0.8 + R() * 0.4)
        dm.updateMatrix()
        bulbs.setMatrixAt(bi++, dm.matrix)
      }
    }
    bulbs.count = bi
    bulbs.instanceMatrix.needsUpdate = true
    root.add(bulbs)
    pointLight(root, '#4de3d0', 14, 8, wcx, 0.8, wcz, 2)
  }

  // ── Left moonlit garden ────────────────────────────────
  {
    plane(root, 7.4, 1.5, landingMat, -15.2, 0.052, 10.4, { receive: true })
    cyl(root, 2.75, 2.9, 0.12, std('#b9ad96', { rough: 0.9 }), -16.3, 0.06, 4.3, { seg: 28 })
    cyl(root, 2.35, 2.35, 0.03, std('#d7c9b1', { rough: 0.9 }), -16.3, 0.132, 4.3, { seg: 28, cast: false })
    // radial paths
    plane(root, 4.8, 1.25, landingMat, -18.4, 0.054, 10.4, { receive: true })
    createGardenFountain(root, -16.3, 4.3, T.glowCool)
    // bench
    const bench = new THREE.Group()
    bench.position.set(-17.6, 0, 0.98)
    root.add(bench)
    box(bench, 2.3, 0.12, 0.62, std('#e6d8bf', { rough: 0.8 }), 0, 0.5, 0)
    box(bench, 2.3, 0.55, 0.1, std('#e6d8bf', { rough: 0.8 }), 0, 0.86, 0.3, { rx: 0.12 })
    for (const s of [-1, 1]) {
      box(bench, 0.1, 0.52, 0.56, M.iron, s * 1.02, 0.26, 0)
      box(bench, 0.08, 0.55, 0.08, M.iron, s * 1.02, 0.78, 0.32, { rx: 0.12 })
    }
    // bench pergola (open beams, fairy-lit)
    for (const [ox, oz] of [[-1.35, -0.5], [1.35, -0.5], [-1.35, 0.55], [1.35, 0.55]]) box(root, 0.1, 2.45, 0.1, M.white, -17.6 + ox, 1.23, 0.98 + oz)
    for (const ox of [-1.35, -0.45, 0.45, 1.35]) box(root, 0.09, 0.09, 1.55, M.white, -17.6 + ox, 2.5, 1.0)
    box(root, 3.1, 0.09, 0.1, M.white, -17.6, 2.56, 0.26)
    box(root, 3.1, 0.09, 0.1, M.white, -17.6, 2.56, 1.72)
    // climbing roses
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? -1 : 1
      const yy = 1.1 + R() * 1.55
      const zz = 0.6 + R() * 0.7
      const fx = -17.6 + side * 1.33 + (R() - 0.5) * 0.22
      sph(root, 0.1 + R() * 0.07, bedLeaf[i % 3], fx, yy, zz, { low: true, cast: false })
      if (i % 3 === 0) sph(root, 0.06, bedFlowerMats[i % bedFlowerMats.length], fx + 0.1, yy + 0.05, zz + 0.08, { low: true, cast: false })
    }
    // lavender parterre beds
    for (const [bx, bz, bw, bd] of [[-19.8, 6.5, 1.3, 4.8], [-12.8, 6.5, 1.3, 4.8], [-19.8, 2.0, 1.3, 2.4], [-12.8, 2.0, 1.3, 2.4]]) {
      addHedgeBox(root, bx - bw / 2, bz - bd / 2, bx + bw / 2, bz + bd / 2, 0.55, { mat: std('#255642', { rough: 0.95 }) })
      for (let i = 0; i < 12; i++) {
        sph(root, 0.07, std('#a991ff', { rough: 0.6, emissive: '#8d6cff', ei: 0.15 }), bx + (R() - 0.5) * bw * 0.8, 0.62 + R() * 0.13, bz + (R() - 0.5) * bd * 0.86, { low: true, cast: false, scale: [1, 0.85, 1] })
      }
    }
    createStreetLamp(root, -12.55, 9.35, T.glowWarm, 3.2)
    // garden lantern posts
    for (const [lx, lz] of [[-19.6, 9.4], [-13.0, 9.4]]) {
      cyl(root, 0.05, 0.075, 1.25, M.iron, lx, 0.62, lz, { seg: 7 })
      box(root, 0.22, 0.26, 0.22, std('#ffe0a0', { rough: 0.3, emissive: '#ffc66b', ei: 2.2 }), lx, 1.36, lz, { cast: false })
      sph(root, 0.17, M.iron, lx, 1.53, lz, { low: true, scale: [1.15, 0.55, 1.15] })
      sprite(root, T.glowWarm, lx, 1.36, lz, 1.5, '#ffc46e', { opacity: 0.45 })
    }
  }

  // ── Trees & distant greenery ───────────────────────────
  const treeSpecs = [
    [-19.4, 12.6, 1.12, {}], [-19.2, 8.3, 0.95, {}], [-19.4, -2.4, 1.2, {}], [-19.2, -8.5, 1.1, {}],
    [-19.3, -14.8, 1.25, {}], [-6.5, -17.2, 1.35, {}], [1.2, -18.8, 1.2, {}], [8.2, -17.4, 1.3, {}],
    [15.2, -15.6, 1.15, {}], [19.4, -8.6, 1.05, {}], [19.5, 12.9, 1.0, {}], [18.9, -16.8, 1.2, {}],
    [25.5, 4, 1.35, {}], [26.5, -12, 1.45, {}], [-26, -14, 1.4, {}], [-27, 3, 1.3, {}], [27, 12, 1.25, {}],
  ]
  for (const [tx, tz, ts, opt] of treeSpecs) createTree(root, tx, tz, ts, { ...opt, cast: tx > -22 && tx < 22 && tz > -23 })
  // conifer row behind the estate
  for (let i = 0; i < 11; i++) createTree(root, -25 + i * 5.0 + (R() - 0.5) * 1.7, -27.2 - R() * 2.2, 1.05 + R() * 0.45, { conifer: true, cast: false })
  // cypress pair framing the mansion facade
  createTree(root, -11.95, 8.25, 0.82, { conifer: true, cast: true })
  createTree(root, 11.95, 8.25, 0.82, { conifer: true, cast: true })

  // ── Getaway van: Fleur ─────────────────────────────────
  function createVan() {
    const g = new THREE.Group()
    g.position.set(VAN.x, 0, VAN.z)
    root.add(g)
    const bodyMat = std('#f0e2c7', { rough: 0.45, metal: 0.15 })
    const stripeMat = std('#8c243a', { rough: 0.45, metal: 0.1 })
    const roofMat = std('#2c8b90', { rough: 0.5, metal: 0.1 })
    const glassMat = std('#13294a', { rough: 0.12, metal: 0.55, emissive: '#0d2347', ei: 0.25 })
    const chrome = std('#e8d8bd', { rough: 0.2, metal: 0.85 })
    const tire = std('#10121c', { rough: 0.85 })
    const hub = std('#d7a348', { rough: 0.3, metal: 0.75 })
    // chassis & lower body
    box(g, 4.78, 0.95, 1.96, bodyMat, 0, 1.03, 0)
    // rounded front hood
    box(g, 0.62, 0.56, 1.86, bodyMat, 2.23, 1.2, 0)
    box(g, 0.42, 0.3, 1.7, bodyMat, 2.48, 0.86, 0)
    // upper cabin
    box(g, 3.55, 0.86, 1.86, bodyMat, -0.46, 1.93, 0)
    // teal roof cap
    box(g, 3.72, 0.16, 1.96, roofMat, -0.42, 2.42, 0)
    const roofTop = box(g, 3.35, 0.16, 1.78, roofMat, -0.42, 2.55, 0)
    // burgundy belt stripe
    box(g, 4.82, 0.14, 2.0, stripeMat, 0, 0.8, 0, { cast: false })
    box(g, 3.5, 0.1, 1.9, stripeMat, -0.46, 1.5, 0, { cast: false })
    // side windows
    for (const zz of [0.945, -0.945]) {
      const ry = zz > 0 ? 0 : Math.PI
      for (const [wx, ww] of [[-1.55, 0.86], [-0.5, 0.9], [0.52, 0.86]]) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(ww, 0.5), glassMat)
        win.position.set(wx, 1.95, zz + (zz > 0 ? 0.01 : -0.01))
        win.rotation.y = ry
        g.add(win)
        // light frame
        const fr = new THREE.Mesh(new THREE.PlaneGeometry(ww + 0.08, 0.58), chrome)
        fr.position.set(wx, 1.95, zz + (zz > 0 ? 0.005 : -0.005))
        fr.rotation.y = ry
        g.add(fr)
      }
    }
    // windscreen + rear glass
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.56), glassMat)
    ws.position.set(1.36, 1.96, 0)
    ws.rotation.y = Math.PI / 2
    g.add(ws)
    const wsFrame = box(g, 0.08, 0.64, 1.72, chrome, 1.33, 1.96, 0, { cast: false })
    const rear = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.48), glassMat)
    rear.position.set(-2.245, 1.98, 0)
    rear.rotation.y = -Math.PI / 2
    g.add(rear)
    // side logo panels with "FLEUR"
    const labelTex = vanLabelTexture('FLEUR')
    for (const [zz, ry] of [[1.002, 0], [-1.002, Math.PI]]) {
      const label = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.78), std('#ffffff', { map: labelTex, rough: 0.5 }))
      label.position.set(-0.42, 1.18, zz)
      label.rotation.y = ry
      g.add(label)
    }
    // bumpers
    box(g, 0.22, 0.24, 2.04, chrome, 2.68, 0.56, 0)
    box(g, 0.2, 0.24, 2.04, chrome, -2.43, 0.56, 0)
    // headlights & tail lights
    const headMat = std('#fff0c0', { rough: 0.2, emissive: '#ffe29a', ei: 2.4 })
    const tailMat = std('#ff4d5e', { rough: 0.25, emissive: '#ff2d44', ei: 2 })
    for (const zz of [0.62, -0.62]) {
      cyl(g, 0.16, 0.16, 0.08, chrome, 2.7, 1.1, zz, { rz: Math.PI / 2, seg: 14, cast: false })
      cyl(g, 0.115, 0.115, 0.1, headMat, 2.73, 1.1, zz, { rz: Math.PI / 2, seg: 14, cast: false })
      box(g, 0.06, 0.22, 0.2, tailMat, -2.42, 1.08, zz, { cast: false })
    }
    sprite(g, T.glowWarm, 2.82, 1.1, 0.62, 1.5, '#ffe0a0', { opacity: 0.55 })
    sprite(g, T.glowWarm, 2.82, 1.1, -0.62, 1.5, '#ffe0a0', { opacity: 0.55 })
    // wheels
    for (const wx of [-1.55, 1.55]) {
      for (const wz of [-1.02, 1.02]) {
        cyl(g, 0.44, 0.44, 0.28, tire, wx, 0.46, wz, { rx: Math.PI / 2, seg: 16 })
        cyl(g, 0.25, 0.25, 0.3, hub, wx, 0.46, wz, { rx: Math.PI / 2, seg: 12, cast: false })
        cyl(g, 0.1, 0.1, 0.32, tire, wx, 0.46, wz, { rx: Math.PI / 2, seg: 10, cast: false })
      }
    }
    // wheel arches
    for (const wx of [-1.55, 1.55]) for (const wz of [-1.0, 1.0]) box(g, 1.06, 0.2, 0.14, bodyMat, wx, 0.92, wz, { cast: false })
    // roof luggage
    box(g, 1.35, 0.36, 0.85, std('#b3374d', { rough: 0.75 }), -1.1, 2.88, 0.12, {})
    box(g, 0.95, 0.28, 0.66, std('#e8d6b5', { rough: 0.8 }), -0.15, 2.82, -0.12, {})
    for (const ox of [-1.7, -0.5, 0.6]) box(g, 0.06, 0.1, 1.55, chrome, ox, 2.67, 0, { cast: false })
    // little flower in a rooftop vase, a calling card
    cyl(g, 0.1, 0.14, 0.24, std('#f3e6cc', { rough: 0.5 }), 0.35, 2.82, 0.52, { seg: 10 })
    cyl(g, 0.02, 0.02, 0.34, std('#2a7a5a', { rough: 0.8 }), 0.35, 3.08, 0.52, { seg: 6, cast: false })
    cyl(g, 0.07, 0.07, 0.07, std('#ff6a86', { rough: 0.5, emissive: '#ff4d70', ei: 0.3 }), 0.35, 3.26, 0.52, { seg: 8, cast: false })
    // soft interior light & shadow blob not needed
    // ground glow under van
    const under = sprite(g, T.glowWarm, 0, 0.08, 0, [5.6, 2.8], '#ffb56a', { opacity: 0.16, blending: THREE.AdditiveBlending })
    under.material.rotation = 0
    return g
  }
  createVan()

  // ── Parked vintage coupe across the street ─────────────
  {
    const g = new THREE.Group()
    g.position.set(-13.25, 0, 20.5)
    root.add(g)
    const bodyMat = std('#1f6b77', { rough: 0.4, metal: 0.3 })
    const chrome = std('#dcd0ba', { rough: 0.22, metal: 0.85 })
    const glass = std('#11233f', { rough: 0.15, metal: 0.5 })
    box(g, 4.0, 0.62, 1.76, bodyMat, 0, 0.66, 0)
    box(g, 1.05, 0.36, 1.6, bodyMat, 1.95, 0.82, 0)
    // cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.62, 1.56), bodyMat)
    cabin.position.set(-0.35, 1.22, 0)
    cabin.castShadow = true
    g.add(cabin)
    box(g, 1.8, 0.6, 1.48, glass, -0.35, 1.26, 0, { cast: false })
    box(g, 1.86, 0.1, 1.62, bodyMat, -0.35, 1.56, 0)
    for (const wx of [-1.25, 1.25]) for (const wz of [-0.9, 0.9]) {
      cyl(g, 0.38, 0.38, 0.24, std('#0f111a', { rough: 0.85 }), wx, 0.4, wz, { rx: Math.PI / 2, seg: 16 })
      cyl(g, 0.2, 0.2, 0.26, chrome, wx, 0.4, wz, { rx: Math.PI / 2, seg: 12, cast: false })
    }
    box(g, 0.15, 0.16, 1.82, chrome, 2.55, 0.46, 0)
    box(g, 0.15, 0.16, 1.82, chrome, -2.55, 0.46, 0)
    for (const zz of [0.58, -0.58]) {
      cyl(g, 0.11, 0.11, 0.08, std('#fff0c0', { rough: 0.2, emissive: '#ffe29a', ei: 1.8 }), 2.49, 0.9, zz, { rz: Math.PI / 2, seg: 12, cast: false })
      box(g, 0.05, 0.16, 0.18, std('#ff4d5e', { rough: 0.25, emissive: '#ff2d44', ei: 1.5 }), -2.53, 0.88, zz, { cast: false })
    }
  }

  // ── Fireflies & drifting motes ─────────────────────────
  const fireflyCount = 95
  const fPos = new Float32Array(fireflyCount * 3)
  const fCol = new Float32Array(fireflyCount * 3)
  const fBase = []
  for (let i = 0; i < fireflyCount; i++) {
    const zone = R()
    let x, z
    if (zone < 0.6) {
      x = -19 + R() * 38
      z = -20 + R() * 34
    } else if (zone < 0.85) {
      x = -20 + R() * 40
      z = 17.5 + R() * 5
    } else {
      x = 12 + R() * 9
      z = -1 + R() * 9
    }
    const y = 0.5 + R() * 2.6
    fBase.push({ x, y, z, ph: R() * Math.PI * 2, sp: 0.25 + R() * 0.55, amp: 0.3 + R() * 0.7 })
    fPos[i * 3] = x
    fPos[i * 3 + 1] = y
    fPos[i * 3 + 2] = z
    const c = new THREE.Color(zone > 0.7 ? '#8ff2e2' : '#ffd98a')
    fCol[i * 3] = c.r
    fCol[i * 3 + 1] = c.g
    fCol[i * 3 + 2] = c.b
  }
  const fGeo = new THREE.BufferGeometry()
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3))
  fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3))
  const fireflies = new THREE.Points(fGeo, new THREE.PointsMaterial({ size: 0.36, map: sparkleTexture('255,235,170'), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true }))
  fireflies.frustumCulled = false
  root.add(fireflies)

  // ── Tick (water shimmer, fireflies, pool ring bob) ─────
  function tick(time, dt) {
    T.pool.offset.x = (time * 0.018) % 1
    T.pool.offset.y = (time * 0.011) % 1
    const arr = fGeo.attributes.position.array
    for (let i = 0; i < fireflyCount; i++) {
      const b = fBase[i]
      arr[i * 3] = b.x + Math.sin(time * b.sp + b.ph) * b.amp
      arr[i * 3 + 1] = b.y + Math.sin(time * b.sp * 1.7 + b.ph * 2) * 0.28
      arr[i * 3 + 2] = b.z + Math.cos(time * b.sp * 0.8 + b.ph) * b.amp
    }
    fGeo.attributes.position.needsUpdate = true
  }

  return { root, T, M, moonLight, hemi, tick, street, vanGroup: root.children[root.children.length - 1] }
}
