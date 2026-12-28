import * as THREE from 'three'
import {
  woodTexture, marbleTexture, rugTexture, runnerTexture, paintingTexture, signTexture,
  windowGlowTexture, glowTexture, heartTexture, sparkleTexture,
} from './textures.js'
import { std, basic, box, cyl, sph, plane, pointLight, sprite, cylinderBetween } from './helpers.js'
import { WALLS, DOOR } from './config.js'
import { buildFurniture } from './furniture.js'

function addRug(parent, tex, w, d, x, z, y = 0.078, rot = 0) {
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, metalness: 0.0 })
  const m = plane(parent, w, d, mat, x, y, z, { receive: true })
  m.rotation.z = rot
  return m
}

function createPainting(parent, variant, w, h, x, y, z, ry, frameMat, opts = {}) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.rotation.y = ry
  parent.add(g)
  // frame
  box(g, w + 0.16, h + 0.16, 0.085, frameMat, 0, 0, 0, { cast: opts.cast !== false })
  // inner gold fillet
  box(g, w + 0.03, h + 0.03, 0.095, std('#e8bd65', { rough: 0.38, metal: 0.55 }), 0, 0, 0.005, { cast: false })
  // canvas
  const tex = paintingTexture(variant)
  const artMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: opts.glow ?? 0.14 })
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), artMat)
  art.position.z = 0.054
  g.add(art)
  // museum picture light
  if (opts.light !== false) {
    box(g, w * 0.62, 0.04, 0.13, std('#d7a348', { rough: 0.35, metal: 0.72 }), 0, h / 2 + 0.15, 0.1, { cast: false })
    const lampMat = std('#ffe2a4', { rough: 0.3, emissive: '#ffc66b', ei: 2.4 })
    box(g, w * 0.5, 0.025, 0.05, lampMat, 0, h / 2 + 0.125, 0.15, { cast: false })
  }
  return g
}

function createWindow(parent, x, width, height, centerY, curtainColor, T, goldMat) {
  const zWall = -11.86
  // frame
  box(parent, width + 0.26, height + 0.26, 0.1, std('#15203d', { rough: 0.5, metal: 0.25 }), x, centerY, zWall + 0.08, { cast: false })
  box(parent, width + 0.38, 0.11, 0.16, goldMat, x, centerY + height / 2 + 0.16, zWall + 0.1, { cast: false })
  box(parent, width + 0.38, 0.11, 0.16, goldMat, x, centerY - height / 2 - 0.16, zWall + 0.1, { cast: false })
  // glowing skyline glass
  const glassMat = new THREE.MeshBasicMaterial({ map: T.windowGlow, color: '#cfe0ff', toneMapped: false })
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height), glassMat)
  glass.position.set(x, centerY, zWall + 0.135)
  parent.add(glass)
  // mullions
  const barMat = std('#131c36', { rough: 0.45, metal: 0.25 })
  box(parent, 0.07, height, 0.06, barMat, x, centerY, zWall + 0.16, { cast: false })
  box(parent, width, 0.07, 0.06, barMat, x, centerY + 0.06, zWall + 0.16, { cast: false })
  box(parent, width, 0.045, 0.06, goldMat, x, centerY - height * 0.22, zWall + 0.17, { cast: false })
  // art deco fan in the top pane
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.2 + i * 0.15)
    const len = Math.min(width, height) * 0.3
    const rod = box(parent, len, 0.035, 0.04, goldMat, x + Math.cos(a) * len * 0.5, centerY + height / 2 - 0.08 + Math.sin(a) * len * 0.35, zWall + 0.18, { cast: false })
    rod.rotation.z = Math.PI - a + 0.6
  }
  // curtains
  const curtainMat = std(curtainColor, { rough: 0.92 })
  for (const s of [-1, 1]) {
    const cx = x + s * (width / 2 + 0.26)
    for (let k = 0; k < 3; k++) {
      cyl(parent, 0.11, 0.14, height + 0.5, curtainMat, cx + s * (k - 1) * 0.12, centerY + 0.12, zWall + 0.22 + (k % 2) * 0.035, { seg: 8, cast: false })
    }
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 16), goldMat)
    tie.position.set(cx, centerY - 0.12, zWall + 0.24)
    tie.rotation.x = Math.PI / 2
    tie.scale.set(1.1, 0.8, 1)
    parent.add(tie)
  }
  // valance
  box(parent, width + 0.95, 0.2, 0.2, curtainMat, x, centerY + height / 2 + 0.25, zWall + 0.24, { cast: false })
  // scalloped valance trim
  for (let i = 0; i < 7; i++) {
    sph(parent, 0.13, curtainMat, x - width / 2 - 0.3 + i * ((width + 0.6) / 6), centerY + height / 2 + 0.15, zWall + 0.28, { low: true, cast: false, scale: [1, 0.7, 0.8] })
  }
}

function createChandelier(parent, x, z, y, scale, T, goldMat) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(scale)
  parent.add(g)
  const rodTop = 6.6 - y
  cyl(g, 0.025, 0.025, rodTop, goldMat, 0, rodTop / 2 + 0.1, 0, { seg: 6, cast: false })
  sph(g, 0.14, goldMat, 0, 0.08, 0, { low: true, cast: false })
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.035, 8, 36), goldMat)
  r1.rotation.x = Math.PI / 2
  g.add(r1)
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 28), goldMat)
  r2.rotation.x = Math.PI / 2
  r2.position.y = 0.22
  g.add(r2)
  const bulbMat = std('#ffe6b0', { rough: 0.25, emissive: '#ffc66b', ei: 3.0 })
  const candleMat = std('#f6e9cf', { rough: 0.55 })
  const crystalMat = std('#fff3d6', { rough: 0.1, metal: 0.25, emissive: '#ffd89a', ei: 0.55, flat: true })
  const n = 8
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const px = Math.cos(a) * 0.68
    const pz = Math.sin(a) * 0.68
    cyl(g, 0.034, 0.042, 0.2, candleMat, px, 0.14, pz, { seg: 8, cast: false })
    sph(g, 0.085, bulbMat, px, 0.3, pz, { low: true, detail: 2, cast: false, scale: [0.8, 1.35, 0.8] })
    // hanging crystal drop
    const cx = Math.cos(a + 0.39) * 0.68
    const cz = Math.sin(a + 0.39) * 0.68
    const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), crystalMat)
    drop.position.set(cx, -0.13, cz)
    drop.scale.y = 1.6
    g.add(drop)
    // spoke
    cylinderBetween(g, new THREE.Vector3(Math.cos(a) * 0.1, 0.08, Math.sin(a) * 0.1), new THREE.Vector3(px, 0.02, pz), 0.016, goldMat, { cast: false, seg: 5 })
  }
  // centre crystal cascade
  for (let i = 0; i < 3; i++) {
    const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.13 - i * 0.025, 0), crystalMat)
    drop.position.set(0, -0.14 - i * 0.2, 0)
    drop.scale.y = 1.5
    g.add(drop)
  }
  sprite(g, T.glowWarm, 0, 0.16, 0, 3.6, '#ffd28a', { opacity: 0.34 })
  return g
}

export function buildMansion(scene) {
  const root = new THREE.Group()
  root.name = 'mansion'
  scene.add(root)

  const T = {
    woodLounge: woodTexture([3.3, 3.4], 7),
    woodDining: woodTexture([3.3, 3.4], 12),
    woodBedroom: woodTexture([3.3, 4.7], 21),
    woodStudy: woodTexture([3.3, 4.7], 28),
    marbleHall: marbleTexture([1.95, 5.6]),
    glowWarm: glowTexture('255,200,120'),
    windowGlow: windowGlowTexture(),
    sparkleCyan: sparkleTexture('140,240,255'),
    heart: heartTexture(),
  }

  const M = {
    ivory: std('#e8d5b4', { rough: 0.88 }),
    ivoryWarm: std('#efdcc0', { rough: 0.86 }),
    trimNavy: std('#14213f', { rough: 0.52, metal: 0.12 }),
    trimTeal: std('#1d6570', { rough: 0.5, metal: 0.12 }),
    gold: std('#d7a348', { rough: 0.34, metal: 0.72 }),
    goldEm: std('#e6b458', { rough: 0.28, metal: 0.65, emissive: '#c98e2f', ei: 0.35 }),
    darkStone: std('#5c564d', { rough: 0.9 }),
    woodDark: std('#3a2118', { rough: 0.68 }),
    wood: std('#6f4327', { rough: 0.72 }),
  }

  // ── Foundation & floors ────────────────────────────────
  box(root, 23.2, 0.22, 20.4, M.darkStone, 0, -0.06, -2.35, { cast: false, receive: true })
  // corridor + foyer marble
  const hallMat = new THREE.MeshStandardMaterial({ map: T.marbleHall, roughness: 0.32, metalness: 0.08 })
  plane(root, 6.72, 18.85, hallMat, 0, 0.06, -2.48, { receive: true })
  // lounge
  plane(root, 7.75, 8.05, new THREE.MeshStandardMaterial({ map: T.woodLounge, roughness: 0.6, metalness: 0.04 }), -7.04, 0.06, 2.9, { receive: true })
  // dining
  plane(root, 7.75, 8.05, new THREE.MeshStandardMaterial({ map: T.woodDining, roughness: 0.6, metalness: 0.04 }), 7.04, 0.06, 2.9, { receive: true })
  // bedroom
  plane(root, 7.75, 10.9, new THREE.MeshStandardMaterial({ map: T.woodBedroom, roughness: 0.64, metalness: 0.03 }), -7.04, 0.06, -6.45, { receive: true })
  // study
  plane(root, 7.75, 10.9, new THREE.MeshStandardMaterial({ map: T.woodStudy, roughness: 0.64, metalness: 0.03 }), 7.04, 0.06, -6.45, { receive: true })

  // ── Walls ──────────────────────────────────────────────
  for (const w of WALLS) {
    const width = w.x2 - w.x1
    const depth = w.z2 - w.z1
    const cx = (w.x1 + w.x2) / 2
    const cz = (w.z1 + w.z2) / 2
    const mat = w.kind === 'partition' ? M.ivoryWarm : M.ivory
    box(root, width, w.h, depth, mat, cx, w.h / 2, cz)
    const capMat = w.cap === 'gold' ? M.gold : w.cap === 'teal' ? M.trimTeal : M.trimNavy
    // top trim cap
    box(root, width + 0.07, 0.1, depth + 0.07, capMat, cx, w.h + 0.045, cz, { cast: false })
    if (w.kind === 'partition') {
      // subtle wainscot inlay line
      box(root, width + 0.012, 0.035, depth + 0.012, M.gold, cx, 0.44, cz, { cast: false })
    } else if (w.kind === 'low') {
      // gold band on cutaway walls
      box(root, width + 0.02, 0.045, depth + 0.02, w.id === 'eastLow' ? M.gold : M.gold, cx, w.h - 0.2, cz, { cast: false })
    } else {
      // outer stucco base plinth
      box(root, width + 0.04, 0.3, depth + 0.04, std('#cdbb9f', { rough: 0.9 }), cx, 0.15, cz, { cast: false })
    }
  }

  // ── North-wall glowing windows ─────────────────────────
  createWindow(root, -7.2, 2.7, 1.72, 1.72, '#7e2339', T, M.gold) // bedroom
  createWindow(root, 0, 2.5, 1.85, 1.68, '#1d5a6a', T, M.gold) // grand hall
  createWindow(root, 9.3, 2.2, 1.66, 1.72, '#1d5a6a', T, M.gold) // study (behind the Star)
  // display-eave gold strip above windows inside
  box(root, 20.4, 0.1, 0.13, M.gold, 0, 2.74, -11.79, { cast: false })

  // ── Rugs ───────────────────────────────────────────────
  addRug(root, rugTexture('scallop', '#7a1f32', '#f0dfbf', '#d6a14a'), 3.5, 4.9, 0, 3.45)
  const runnerTex = runnerTexture('#13254c', '#f0dfbf', '#d6a14a')
  runnerTex.repeat.set(1, 2.15)
  addRug(root, runnerTex, 2.2, 10.9, 0, -4.95)
  addRug(root, rugTexture('medallion', '#742137', '#efdfc0', '#d6a14a'), 4.9, 4.2, -6.4, 3.35)
  addRug(root, rugTexture('diamond', '#123f4c', '#efdfc0', '#e0ac52'), 4.9, 4.0, 7.2, 3.15)
  addRug(root, rugTexture('medallion', '#5c2f4c', '#f2e3cd', '#e0ac52'), 4.0, 3.7, -6.35, -5.25)
  addRug(root, rugTexture('diamond', '#143b46', '#efdfc0', '#e0ac52'), 4.5, 3.7, 7.0, -2.85)

  // ── Front facade: Art-Deco door portal ─────────────────
  for (const s of [-1, 1]) {
    const px = s * 1.82
    box(root, 0.86, 0.34, 0.78, M.trimNavy, px, 0.17, 7.04)
    box(root, 0.72, 2.9, 0.66, M.ivory, px, 1.78, 7.04)
    // fluted grooves
    for (const ox of [-0.18, 0, 0.18]) box(root, 0.035, 2.35, 0.03, std('#cdb999', { rough: 0.9 }), px + ox, 1.72, 7.385, { cast: false })
    box(root, 0.82, 0.12, 0.76, M.gold, px, 3.0, 7.04, { cast: false })
    box(root, 0.78, 0.16, 0.72, M.trimNavy, px, 2.88, 7.04, { cast: false })
    // wall sconce
    box(root, 0.12, 0.22, 0.07, M.gold, px, 2.05, 7.39, { cast: false })
    sph(root, 0.11, std('#ffe3a6', { rough: 0.25, emissive: '#ffc66b', ei: 2.8 }), px, 2.2, 7.48, { low: true, detail: 2, cast: false, scale: [0.85, 1.3, 0.85] })
    sprite(root, T.glowWarm, px, 2.22, 7.52, 1.25, '#ffc46e', { opacity: 0.55 })
  }
  // lintel & sign
  box(root, 4.5, 0.27, 0.64, M.trimNavy, 0, 3.03, 7.02)
  box(root, 4.6, 0.055, 0.72, M.gold, 0, 3.18, 7.02, { cast: false })
  box(root, 4.6, 0.055, 0.72, M.gold, 0, 2.88, 7.02, { cast: false })
  const signMat = new THREE.MeshBasicMaterial({ map: signTexture('THE IVORY'), transparent: true, toneMapped: false, side: THREE.DoubleSide })
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 0.5), signMat)
  sign.position.set(0, 2.58, 7.39)
  root.add(sign)
  // rising sun fan above the lintel
  const fanCenter = new THREE.Vector3(0, 3.16, 7.3)
  for (const [r, tube] of [[0.88, 0.04], [1.28, 0.05]]) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 6, 30, Math.PI), M.goldEm)
    arc.position.copy(fanCenter)
    arc.castShadow = false
    root.add(arc)
  }
  const fanAngles = [18, 42, 66, 90, 114, 138, 162]
  fanAngles.forEach((deg, i) => {
    const a = (deg * Math.PI) / 180
    const inner = i % 2 === 0 ? 0.28 : 0.62
    const outer = i === 3 ? 1.72 : 1.52
    const len = outer - inner
    const rod = box(root, len, 0.052, 0.052, M.goldEm, Math.cos(a) * (inner + len / 2), fanCenter.y + Math.sin(a) * (inner + len / 2), fanCenter.z, { cast: false })
    rod.rotation.z = a
  })
  const sunDisc = cyl(root, 0.22, 0.22, 0.07, M.goldEm, 0, 3.16, 7.31, { rx: Math.PI / 2, seg: 16, cast: false })
  sph(root, 0.11, std('#fff0c4', { rough: 0.2, emissive: '#ffd27a', ei: 1.5 }), 0, 3.16, 7.36, { low: true, cast: false })
  pointLight(root, '#ffbf72', 10, 6.5, 0, 2.45, 8.15, 2)

  // ── Break-in door (animated double doors) ──────────────
  const door = {
    open: false,
    target: 0,
    angle: 0,
    collider: { id: 'frontDoor', x1: -1.25, z1: 6.85, x2: 1.25, z2: 7.15, sight: true, active: true },
    leftPivot: null,
    rightPivot: null,
  }
  {
    const leafMat = std('#5a2b1e', { rough: 0.48, metal: 0.08 })
    const leafTrim = std('#2a1712', { rough: 0.5 })
    const panelMat = std('#174852', { rough: 0.35, metal: 0.15 })
    const brass = std('#e4b458', { rough: 0.22, metal: 0.8 })
    function makeLeaf(side) {
      const pivot = new THREE.Group()
      pivot.position.set(side * 1.25, 0, 7.0)
      root.add(pivot)
      const leaf = new THREE.Group()
      pivot.add(leaf)
      // leaf body extends toward centre (side=-1 => +x; side=+1 => -x)
      const cx = side * -0.625
      box(leaf, 1.25, 2.27, 0.1, leafMat, cx, 1.135, 0)
      box(leaf, 1.25, 0.14, 0.125, brass, cx, 0.07, 0, { cast: false })
      box(leaf, 1.25, 0.1, 0.125, leafTrim, cx, 2.2, 0, { cast: false })
      for (const zz of [0.07, -0.07]) {
        // upper & lower deco panels
        box(leaf, 0.84, 0.08, 0.03, brass, cx, 1.88, zz, { cast: false })
        box(leaf, 0.84, 0.08, 0.03, brass, cx, 1.18, zz, { cast: false })
        box(leaf, 0.08, 0.78, 0.03, brass, cx - 0.4, 1.53, zz, { cast: false })
        box(leaf, 0.08, 0.78, 0.03, brass, cx + 0.4, 1.53, zz, { cast: false })
        box(leaf, 0.72, 0.62, 0.022, panelMat, cx, 1.53, zz, { cast: false })
        box(leaf, 0.84, 0.08, 0.03, brass, cx, 0.92, zz, { cast: false })
        box(leaf, 0.84, 0.08, 0.03, brass, cx, 0.24, zz, { cast: false })
        box(leaf, 0.08, 0.76, 0.03, brass, cx - 0.4, 0.58, zz, { cast: false })
        box(leaf, 0.08, 0.76, 0.03, brass, cx + 0.4, 0.58, zz, { cast: false })
        box(leaf, 0.72, 0.6, 0.022, panelMat, cx, 0.58, zz, { cast: false })
        // brass handle near the centre edge
        const hx = side * -1.02
        sph(leaf, 0.07, brass, hx, 1.04, zz > 0 ? 0.11 : -0.11, { low: true, detail: 2, cast: false })
        box(leaf, 0.04, 0.26, 0.04, brass, hx, 0.93, zz > 0 ? 0.1 : -0.1, { cast: false })
      }
      return { pivot, leaf }
    }
    const L = makeLeaf(-1)
    const R = makeLeaf(1)
    door.leftPivot = L.pivot
    door.rightPivot = R.pivot
  }
  door.update = (dt) => {
    const target = door.open ? 1 : 0
    if (Math.abs(door.angle - target) > 0.001) {
      door.angle = THREE.MathUtils.damp(door.angle, target, 6.5, dt)
      if (Math.abs(door.angle - target) < 0.004) door.angle = target
      const a = door.angle * 1.88
      door.leftPivot.rotation.y = a
      door.rightPivot.rotation.y = -a
    }
  }
  door.setOpen = (open) => {
    door.open = open
    door.collider.active = !open
  }

  // ── Grand hall / gallery dressing ──────────────────────
  // gold gallery rails above corridor cutaway walls
  for (const s of [-1, 1]) {
    box(root, 0.05, 0.05, 3.9, M.gold, s * 3.08, 1.56, -3.6, { cast: false })
    box(root, 0.05, 0.05, 3.7, M.gold, s * 3.08, 1.56, -10.1, { cast: false })
    for (let i = 0; i < 5; i++) {
      cyl(root, 0.022, 0.022, 0.14, M.gold, s * 3.08, 1.51, -1.95 - i * 0.82, { seg: 6, cast: false })
      cyl(root, 0.022, 0.022, 0.14, M.gold, s * 3.08, 1.51, -8.65 - i * 0.78, { seg: 6, cast: false })
    }
  }
  // armillary statue "The Golden Muse" (visual + collider in config)
  {
    const g = new THREE.Group()
    g.position.set(0, 0, -10.55)
    root.add(g)
    box(g, 1.08, 0.26, 1.08, M.darkStone, 0, 0.13, 0)
    box(g, 0.86, 0.72, 0.86, std('#d8c9b1', { rough: 0.7 }), 0, 0.62, 0)
    box(g, 0.98, 0.12, 0.98, M.gold, 0, 1.02, 0, { cast: false })
    box(g, 0.7, 0.08, 0.7, M.trimNavy, 0, 0.27, 0, { cast: false })
    const orbMat = std('#3fd6e0', { rough: 0.1, metal: 0.25, emissive: '#2aaec8', ei: 1.25 })
    sph(g, 0.4, orbMat, 0, 1.66, 0, { detail: 1, flat: true })
    for (const [rx, rz, r] of [[Math.PI / 2, 0.35, 0.74], [0.6, -0.6, 0.84], [0.2, 1.0, 0.66]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 8, 40), M.gold)
      ring.position.y = 1.66
      ring.rotation.set(rx, rz, 0.2)
      ring.castShadow = true
      g.add(ring)
    }
    cyl(g, 0.06, 0.09, 0.42, M.gold, 0, 1.16, 0, { seg: 10 })
    sph(g, 0.1, M.gold, 0, 2.46, 0, { low: true, cast: false })
    const star = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), M.goldEm)
    star.position.y = 2.62
    g.add(star)
    const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.025, 6, 36), M.goldEm)
    ringGlow.position.y = 1.66
    ringGlow.rotation.x = Math.PI / 2
    g.add(ringGlow)
    sprite(g, glowTexture('110,235,245'), 0, 1.66, 0, 2.8, '#7ff0ff', { opacity: 0.38 })
    pointLight(g, '#4fd9e8', 10, 6, 0, 1.9, 0.4, 2)
  }
  // potted palms flanking corridor entrance to foyer
  for (const s of [-1, 1]) {
    const g = new THREE.Group()
    g.position.set(s * 2.81, 0, 0.2)
    root.add(g)
    cyl(g, 0.25, 0.19, 0.46, M.trimTeal, 0, 0.23, 0, { seg: 12 })
    cyl(g, 0.28, 0.28, 0.06, M.gold, 0, 0.47, 0, { seg: 12, cast: false })
    cyl(g, 0.04, 0.055, 0.95, std('#4a3526', { rough: 0.9 }), 0, 0.94, 0, { seg: 6 })
    const leafMat = std('#28664d', { rough: 0.9, flat: true })
    const leafMat2 = std('#1e5642', { rough: 0.9, flat: true })
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4
      const tilt = 0.6 + (i % 3) * 0.18
      const leaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.55, 4, 7), i % 2 ? leafMat : leafMat2)
      leaf.position.set(Math.cos(a) * 0.3, 1.42 + (i % 3) * 0.1, Math.sin(a) * 0.3)
      leaf.rotation.set(Math.sin(a) * tilt, a, -Math.cos(a) * tilt)
      leaf.scale.z = 0.5
      leaf.castShadow = true
      g.add(leaf)
    }
  }
  // foyer console + mirror on the east wall
  {
    const g = new THREE.Group()
    g.position.set(2.9, 0, 5.0)
    root.add(g)
    box(g, 0.42, 0.08, 1.25, M.woodDark, 0, 0.88, 0)
    box(g, 0.38, 0.03, 1.18, M.gold, 0, 0.925, 0, { cast: false })
    for (const [ox, oz] of [[-0.14, -0.5], [0.14, 0.5], [-0.14, 0.5], [0.14, -0.5]]) cyl(g, 0.025, 0.025, 0.86, M.gold, ox, 0.44, oz, { seg: 6 })
    box(g, 0.32, 0.04, 0.9, M.gold, 0, 0.26, 0, { cast: false })
    // bowl of keys / calling cards
    cyl(g, 0.16, 0.11, 0.07, std('#e6b85c', { rough: 0.3, metal: 0.65 }), 0, 0.98, 0.28, { seg: 14 })
    sph(g, 0.045, std('#ffe6a8', { rough: 0.25, metal: 0.7 }), 0.02, 1.02, 0.28, { low: true, cast: false })
    // mirror
    const mirrorG = new THREE.Group()
    mirrorG.position.set(0.17, 1.58, 0)
    g.add(mirrorG)
    box(mirrorG, 0.08, 1.25, 1.0, M.gold, 0, 0, 0, { cast: false })
    const mMat = std('#9dc9e2', { rough: 0.08, metal: 0.9, emissive: '#396a92', ei: 0.45 })
    box(mirrorG, 0.09, 1.1, 0.86, mMat, -0.01, 0, 0, { cast: false })
    // fan ornament on top of mirror
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) box(mirrorG, 0.05, 0.3, 0.045, M.gold, -0.05, 0.7 + Math.cos(a) * 0.12, Math.sin(a) * 0.32, { rz: 0, rx: a, cast: false })
  }

  // ── Gallery paintings ──────────────────────────────────
  createPainting(root, 2, 0.66, 0.86, -3.06, 0.99, -2.65, Math.PI / 2, M.gold)
  createPainting(root, 0, 0.66, 0.86, -3.06, 0.99, -4.7, Math.PI / 2, M.gold)
  createPainting(root, 4, 0.66, 0.86, 3.06, 0.99, -2.65, -Math.PI / 2, M.gold)
  createPainting(root, 1, 0.66, 0.86, 3.06, 0.99, -4.7, -Math.PI / 2, M.gold)
  createPainting(root, 3, 0.7, 0.82, -3.06, 0.98, -9.35, Math.PI / 2, M.gold)
  createPainting(root, 2, 0.65, 0.8, 3.06, 0.98, -9.35, -Math.PI / 2, M.gold)
  // dining-side wall painting (faces dining room from the corridor partition)
  createPainting(root, 4, 0.72, 0.86, 3.345, 0.99, 5.55, Math.PI / 2, M.gold)

  // ── Furniture & diamond ────────────────────────────────
  const furniture = buildFurniture(root, M, T)

  // ── Chandeliers ────────────────────────────────────────
  createChandelier(root, 0, 3.05, 3.15, 1.12, T, M.gold)
  createChandelier(root, 7.2, 3.15, 2.95, 0.94, T, M.gold)
  pointLight(root, '#ffd49b', 34, 12, 0, 2.85, 3.05, 2)
  pointLight(root, '#ffcf96', 26, 10, 7.2, 2.65, 3.15, 2)

  // Hall gallery light
  pointLight(root, '#ffd9a6', 18, 10, 0, 2.45, -4.4, 2)
  // soft warm fill above bedroom & study for readability
  pointLight(root, '#ffc891', 16, 9, -7.2, 2.1, -7.2, 2)
  pointLight(root, '#ffd09a', 15, 9, 6.4, 2.1, -7.0, 2)

  return { root, M, T, door, ...furniture }
}
