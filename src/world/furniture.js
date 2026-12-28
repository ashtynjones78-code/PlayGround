import * as THREE from 'three'
import { std, basic, box, cyl, sph, plane, pointLight, sprite, cylinderBetween } from './helpers.js'
import { glowTexture, sparkleTexture } from './textures.js'
import { DIAMOND } from './config.js'

function torus(parent, radius, tube, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, opts.tubeSeg || 8, opts.radSeg || 24, opts.arc || Math.PI * 2), mat)
  m.position.set(x, y, z)
  m.rotation.set(opts.rx || 0, opts.ry || 0, opts.rz || 0)
  if (opts.scale) m.scale.set(...opts.scale)
  m.castShadow = opts.cast !== false
  parent.add(m)
  return m
}

function createWineGlass(parent, x, y, z, scale = 1) {
  const glass = std('#d8f0f7', { rough: 0.08, metal: 0.1, transparent: true, opacity: 0.55 })
  const wine = std('#8b1f3b', { rough: 0.15, emissive: '#5a0e22', ei: 0.15 })
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(scale)
  parent.add(g)
  cyl(g, 0.085, 0.07, 0.02, glass, 0, 0.01, 0, { seg: 12, cast: false })
  cyl(g, 0.015, 0.02, 0.11, glass, 0, 0.075, 0, { seg: 8, cast: false })
  cyl(g, 0.09, 0.035, 0.14, glass, 0, 0.2, 0, { seg: 12, cast: false })
  cyl(g, 0.075, 0.04, 0.075, wine, 0, 0.165, 0, { seg: 12, cast: false })
  return g
}

function createFlambeau(parent, x, y, z, scale = 1, lit = true) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(scale)
  parent.add(g)
  const gold = std('#d7a348', { rough: 0.3, metal: 0.75 })
  const candle = std('#f8ecd4', { rough: 0.5 })
  const flame = std('#ffe3a0', { rough: 0.2, emissive: '#ffc15c', ei: 3.2 })
  cyl(g, 0.095, 0.11, 0.035, gold, 0, 0.018, 0, { seg: 14, cast: false })
  cyl(g, 0.028, 0.05, 0.22, gold, 0, 0.14, 0, { seg: 8, cast: false })
  for (const [ox, oy, oz, ch] of [[0, 0.3, 0, 0.34], [-0.14, 0.25, 0.02, 0.24], [0.14, 0.25, -0.02, 0.24]]) {
    cyl(g, 0.022, 0.026, ch, candle, ox, oy + ch / 2 - 0.06, oz, { seg: 8, cast: false })
    if (lit) sph(g, 0.035, flame, ox, oy + ch - 0.02, oz, { low: true, detail: 2, cast: false, scale: [0.7, 1.5, 0.7] })
  }
  if (lit) sprite(g, glowTexture('255,190,110'), 0, 0.56, 0, 1.2, '#ffc46e', { opacity: 0.45 })
  return g
}

/* ─────────────────────────── LOUNGE ─────────────────────── */
function buildLounge(root, M, T) {
  const coral = std('#c55360', { rough: 0.86 })
  const coralDark = std('#9f3c4a', { rough: 0.88 })
  const coralLight = std('#d76b76', { rough: 0.86 })
  const cream = std('#f1e3c9', { rough: 0.82 })
  const teal = std('#1f6a70', { rough: 0.78 })
  const stone = std('#e1d1b6', { rough: 0.86 })
  const darkWood = M.woodDark
  const gold = M.gold

  // Fireplace (against the west wall, facing east)
  {
    const g = new THREE.Group()
    g.position.set(0, 0, 0)
    root.add(g)
    const marble = std('#d8c7ab', { rough: 0.75 })
    const marbleDark = std('#bda98a', { rough: 0.8 })
    // hearth & firebox
    box(g, 0.8, 0.2, 2.36, marbleDark, -10.48, 0.1, 3.2)
    box(g, 1.1, 0.08, 2.6, marble, -10.36, 0.2, 3.2)
    box(g, 0.2, 1.35, 1.72, marble, -10.73, 0.86, 3.2)
    // firebox interior
    box(g, 0.55, 1.0, 1.16, std('#1b1210', { rough: 0.9 }), -10.52, 0.72, 3.2, { cast: false })
    const ember = std('#ff7b2e', { rough: 0.4, emissive: '#ff6a1f', ei: 2.1 })
    box(g, 0.05, 0.42, 0.88, ember, -10.21, 0.52, 3.2, { cast: false })
    // logs
    for (const [oz, tilt] of [[-0.28, 0.4], [0.16, -0.35], [0.02, 0.1]]) {
      const log = cyl(g, 0.065, 0.075, 0.86, std('#3a251a', { rough: 0.95 }), -10.12, 0.34, 3.2 + oz, { seg: 7, rx: Math.PI / 2, cast: false })
      log.rotation.z = tilt
    }
    // flames
    const flame1 = std('#ffb03a', { rough: 0.25, emissive: '#ff8a20', ei: 2.8 })
    const flame2 = std('#ffe07a', { rough: 0.2, emissive: '#ffd25a', ei: 3.2 })
    for (const [oz, ht, rad, m] of [[-0.3, 0.5, 0.11, flame1], [0.0, 0.68, 0.14, flame2], [0.27, 0.46, 0.1, flame1], [-0.12, 0.4, 0.08, flame2]]) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(rad, ht, 7), m)
      f.position.set(-10.1, 0.46 + ht / 2, 3.2 + oz)
      f.castShadow = false
      g.add(f)
    }
    sprite(g, T.glowWarm, -10.02, 0.65, 3.2, [1.9, 1.7], '#ff9c4f', { opacity: 0.65 })
    // side columns + mantel
    for (const zz of [2.36, 4.04]) {
      box(g, 0.46, 1.3, 0.32, marble, -10.18, 0.86, zz)
      box(g, 0.52, 0.12, 0.4, marbleDark, -10.16, 0.27, zz, { cast: false })
      box(g, 0.52, 0.1, 0.4, gold, -10.16, 1.5, zz, { cast: false })
    }
    box(g, 0.56, 0.13, 2.36, darkWood, -10.2, 1.56, 3.2)
    box(g, 0.6, 0.045, 2.42, gold, -10.2, 1.64, 3.2, { cast: false })
    // mantel dressing: vases + clock
    for (const zz of [2.45, 3.95]) {
      cyl(g, 0.07, 0.1, 0.3, std('#2b7f86', { rough: 0.35, metal: 0.2 }), -10.18, 1.82, zz, { seg: 10 })
      sph(g, 0.085, std('#e88aa0', { rough: 0.8, flat: true }), -10.18, 2.02, zz, { low: true, cast: false, scale: [1, 0.8, 1] })
    }
    cyl(g, 0.2, 0.2, 0.05, gold, -10.18, 1.7, 3.2, { rz: Math.PI / 2, seg: 16, cast: false })
    cyl(g, 0.16, 0.16, 0.06, cream, -10.16, 1.7, 3.2, { rz: Math.PI / 2, seg: 16, cast: false })
    // stacked logs beside hearth
    for (let i = 0; i < 3; i++) cyl(g, 0.06, 0.06, 0.55, std('#4a2d1c', { rough: 0.95 }), -10.45, 0.27 + i * 0.11, 4.52, { rx: Math.PI / 2 - 0.15, seg: 7, cast: false })
    const fireLight = pointLight(g, '#ff9a4d', 15, 6.8, -9.55, 0.95, 3.2, 2)
    return { fireLight, flames: [flame1, flame2] }
  }

  // Sofa (facing north, back towards the south wall)
  {
    const g = new THREE.Group()
    g.position.set(-6.25, 0, 5.52)
    root.add(g)
    box(g, 3.45, 0.36, 0.95, coralDark, 0, 0.35, 0)
    box(g, 3.45, 0.07, 0.98, gold, 0, 0.15, 0, { cast: false })
    // seat cushions
    for (const ox of [-1.1, 0, 1.1]) {
      sph(g, 0.5, coral, ox, 0.6, 0.05, { scale: [1.04, 0.3, 0.86], cast: true })
    }
    // back
    sph(g, 0.5, coralDark, 0, 0.87, -0.4, { scale: [3.4, 1.25, 0.42] })
    for (const ox of [-1.1, 0, 1.1]) sph(g, 0.44, coralLight, ox, 0.86, -0.32, { scale: [1.04, 0.64, 0.5] })
    // arms
    for (const s of [-1, 1]) {
      const arm = sph(g, 0.34, coral, s * 1.66, 0.62, -0.02, { scale: [0.5, 1.15, 1.42] })
      box(g, 0.34, 0.26, 0.92, coralDark, s * 1.68, 0.35, 0, { cast: false })
    }
    // feet
    for (const ox of [-1.5, 1.5]) for (const oz of [-0.32, 0.32]) cyl(g, 0.045, 0.03, 0.16, gold, ox, 0.08, oz, { seg: 8, cast: false })
    // throw pillows
    box(g, 0.48, 0.46, 0.16, teal, -1.15, 0.92, -0.16, { rz: 0.22, rx: 0.15 })
    box(g, 0.44, 0.42, 0.15, cream, 1.16, 0.9, -0.14, { rz: -0.26, rx: 0.15 })
    sph(g, 0.23, gold, 1.08, 0.92, -0.2, { low: true, scale: [0.9, 0.9, 0.4] })
    // folded throw over right arm
    box(g, 0.36, 0.08, 0.7, std('#e1b85e', { rough: 0.9 }), 1.68, 0.98, 0.0, { rx: 0.04 })
  }

  // Coffee table
  {
    const g = new THREE.Group()
    g.position.set(-6.35, 0, 2.62)
    root.add(g)
    const topMat = std('#1a233e', { rough: 0.22, metal: 0.35 })
    sph(g, 0.5, topMat, 0, 0.5, 0, { scale: [2.04, 0.14, 1.02] })
    const rim = torus(g, 0.5, 0.035, gold, 0, 0.5, 0, { rx: Math.PI / 2, scale: [2.04, 1.02, 1], cast: false })
    for (const [ox, oz] of [[-0.78, -0.32], [0.78, -0.32], [-0.78, 0.32], [0.78, 0.32]]) cyl(g, 0.035, 0.026, 0.46, gold, ox, 0.24, oz, { seg: 8 })
    box(g, 1.7, 0.04, 0.7, darkWood, 0, 0.16, 0, { cast: false })
    // tray with champagne + book + flower vase
    box(g, 0.62, 0.035, 0.42, gold, -0.55, 0.56, 0.0, { cast: false })
    createWineGlass(g, -0.68, 0.58, 0.03, 0.95)
    createWineGlass(g, -0.45, 0.58, -0.08, 0.95)
    // book stack
    box(g, 0.5, 0.07, 0.36, std('#142a4d', { rough: 0.7 }), 0.52, 0.59, 0.12, { ry: 0.2 })
    box(g, 0.44, 0.06, 0.32, std('#8c2a3e', { rough: 0.7 }), 0.52, 0.65, 0.12, { ry: -0.12 })
    box(g, 0.4, 0.03, 0.28, cream, 0.52, 0.695, 0.12, { ry: 0.06, cast: false })
    // vase with a rose
    cyl(g, 0.07, 0.1, 0.26, std('#2b7f86', { rough: 0.3, metal: 0.2 }), -0.03, 0.68, -0.02, { seg: 10 })
    cyl(g, 0.016, 0.016, 0.36, std('#2f7d5f', { rough: 0.8 }), -0.01, 0.95, -0.02, { seg: 6, cast: false })
    sph(g, 0.09, std('#ef6d89', { rough: 0.7, flat: true }), 0.0, 1.14, -0.02, { low: true, cast: false })
  }

  // Wingback armchair near the corner
  {
    const g = new THREE.Group()
    g.position.set(-9.23, 0, 0.02)
    root.add(g)
    box(g, 0.86, 0.36, 0.8, coralDark, 0, 0.34, 0.02)
    sph(g, 0.42, coral, 0, 0.58, 0.08, { scale: [1.0, 0.32, 0.9] })
    box(g, 0.86, 0.96, 0.2, coral, 0, 0.88, -0.32, { rx: -0.08 })
    sph(g, 0.4, coralLight, 0, 1.0, -0.22, { scale: [1.0, 0.88, 0.32] })
    for (const s of [-1, 1]) {
      sph(g, 0.32, coral, s * 0.46, 0.66, -0.04, { scale: [0.42, 1.1, 1.35] })
      box(g, 0.2, 0.24, 0.78, coralDark, s * 0.45, 0.35, 0.0, { cast: false })
    }
    for (const [ox, oz] of [[-0.34, -0.28], [0.34, -0.28], [-0.34, 0.3], [0.34, 0.3]]) cyl(g, 0.04, 0.03, 0.16, gold, ox, 0.08, oz, { seg: 8, cast: false })
    box(g, 0.38, 0.36, 0.14, cream, 0.02, 0.86, -0.12, { rx: 0.22, rz: 0.1 })
  }

  // Floor lamp
  {
    const g = new THREE.Group()
    g.position.set(-3.82, 0, 6.32)
    root.add(g)
    cyl(g, 0.2, 0.25, 0.06, gold, 0, 0.03, 0, { seg: 14 })
    cyl(g, 0.03, 0.04, 1.72, gold, 0, 0.9, 0, { seg: 8 })
    cyl(g, 0.19, 0.32, 0.42, std('#ffd695', { rough: 0.55, emissive: '#ffbf66', ei: 1.7, transparent: true, opacity: 0.94 }), 0, 1.92, 0, { seg: 16, open: true, cast: false })
    cyl(g, 0.19, 0.19, 0.02, gold, 0, 1.71, 0, { seg: 14, cast: false })
    cyl(g, 0.2, 0.2, 0.02, gold, 0, 2.13, 0, { seg: 14, cast: false })
    sph(g, 0.08, std('#fff0c4', { rough: 0.2, emissive: '#ffd27a', ei: 2.6 }), 0, 1.95, 0, { low: true, cast: false })
    sprite(g, T.glowWarm, 0, 1.95, 0, 2.4, '#ffc46e', { opacity: 0.5 })
    const light = pointLight(g, '#ffcd8c', 11, 6, 0, 1.85, 0.1, 2)
    return { loungeLampLight: light }
  }
}

/* ─────────────────────────── DINING ─────────────────────── */
function createDiningChair(root, x, z, ry) {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  g.rotation.y = ry
  root.add(g)
  const wood = std('#4a291c', { rough: 0.68 })
  const velvet = std('#b94654', { rough: 0.86 })
  const gold = std('#d7a348', { rough: 0.34, metal: 0.72 })
  box(g, 0.54, 0.11, 0.5, velvet, 0, 0.52, 0.02)
  box(g, 0.58, 0.06, 0.54, wood, 0, 0.45, 0.02, { cast: false })
  for (const [ox, oz] of [[-0.23, -0.2], [0.23, -0.2], [-0.23, 0.22], [0.23, 0.22]]) box(g, 0.05, 0.44, 0.05, wood, ox, 0.22, oz)
  box(g, 0.58, 0.66, 0.08, wood, 0, 0.86, -0.24)
  sph(g, 0.28, velvet, 0, 0.88, -0.19, { scale: [0.92, 1.02, 0.3] })
  box(g, 0.68, 0.07, 0.09, gold, 0, 1.2, -0.24, { cast: false })
  sph(g, 0.055, gold, 0, 1.28, -0.24, { low: true, cast: false })
  for (const ox of [-0.27, 0.27]) sph(g, 0.028, gold, ox, 0.48, -0.255, { low: true, cast: false })
  return g
}

function buildDining(root, M, T) {
  const gold = M.gold
  const darkWood = M.woodDark
  const cream = std('#f7ecd8', { rough: 0.5 })
  const teal = std('#1c5760', { rough: 0.55 })

  // Dining table
  {
    const g = new THREE.Group()
    g.position.set(7.2, 0, 3.15)
    root.add(g)
    box(g, 3.52, 0.12, 1.58, darkWood, 0, 0.83, 0)
    box(g, 3.24, 0.035, 1.28, teal, 0, 0.9, 0, { cast: false })
    box(g, 3.48, 0.05, 1.54, gold, 0, 0.765, 0, { cast: false })
    // apron
    box(g, 3.1, 0.12, 1.2, darkWood, 0, 0.71, 0, { cast: false })
    // pedestals
    for (const ox of [-0.98, 0.98]) {
      box(g, 0.66, 0.12, 0.9, darkWood, ox, 0.06, 0)
      box(g, 0.46, 0.12, 0.7, gold, ox, 0.16, 0, { cast: false })
      cyl(g, 0.14, 0.22, 0.58, darkWood, ox, 0.46, 0, { seg: 10 })
      cyl(g, 0.2, 0.16, 0.06, gold, ox, 0.65, 0, { seg: 10, cast: false })
      sph(g, 0.22, darkWood, ox, 0.52, 0, { low: true, scale: [1, 0.8, 1.2] })
    }
    // gold inlay lines on table top
    for (const oz of [-0.66, 0.66]) box(g, 3.3, 0.02, 0.035, gold, 0, 0.925, oz, { cast: false })

    // plates & settings
    for (const ox of [-1.05, 0, 1.05]) {
      for (const oz of [-0.55, 0.55]) {
        cyl(g, 0.2, 0.22, 0.025, cream, ox, 0.935, oz, { seg: 18, cast: false })
        torus(g, 0.19, 0.014, gold, ox, 0.95, oz, { rx: Math.PI / 2, cast: false, radSeg: 20 })
        cyl(g, 0.13, 0.14, 0.02, std('#fbf4e6', { rough: 0.3 }), ox, 0.95, oz, { seg: 16, cast: false })
        createWineGlass(g, ox + 0.27, 0.93, oz - Math.sign(oz) * 0.1, 0.82)
        // cutlery
        box(g, 0.025, 0.016, 0.24, std('#e8dcc2', { rough: 0.2, metal: 0.85 }), ox - 0.25, 0.935, oz, { cast: false })
        box(g, 0.025, 0.016, 0.22, std('#e8dcc2', { rough: 0.2, metal: 0.85 }), ox + 0.05, 0.935, oz + 0.02, { cast: false })
      }
    }
    // tiered cake (centre-left)
    const cake = new THREE.Group()
    cake.position.set(-0.55, 0.93, 0.02)
    g.add(cake)
    cyl(cake, 0.34, 0.38, 0.045, gold, 0, 0.025, 0, { seg: 20, cast: false })
    cyl(cake, 0.27, 0.3, 0.15, std('#f6e7cf', { rough: 0.7 }), 0, 0.125, 0, { seg: 20 })
    cyl(cake, 0.2, 0.23, 0.13, std('#f2a2b2', { rough: 0.7 }), 0, 0.265, 0, { seg: 20 })
    cyl(cake, 0.13, 0.16, 0.12, std('#f6e7cf', { rough: 0.7 }), 0, 0.39, 0, { seg: 18 })
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      sph(cake, 0.038, std('#b5263f', { rough: 0.35 }), Math.cos(a) * 0.26, 0.2, Math.sin(a) * 0.26, { low: true, cast: false })
    }
    sph(cake, 0.065, std('#c42b47', { rough: 0.35 }), 0, 0.49, 0, { low: true, cast: false })
    // fruit bowl (centre-right)
    const bowl = new THREE.Group()
    bowl.position.set(0.62, 0.93, 0.05)
    g.add(bowl)
    cyl(bowl, 0.27, 0.14, 0.13, std('#d7a348', { rough: 0.35, metal: 0.7 }), 0, 0.065, 0, { seg: 18, open: true, cast: false })
    for (const [ox, oy, oz, c] of [[-0.1, 0.14, 0.05, '#f39a3d'], [0.09, 0.14, -0.06, '#d84b52'], [0.02, 0.18, 0.09, '#8fbf5a'], [0.11, 0.19, 0.07, '#f2c14e'], [-0.03, 0.22, -0.03, '#e0654b']]) {
      sph(bowl, 0.08, std(c, { rough: 0.55 }), ox, oy, oz, { low: true, cast: false })
    }
    // candelabra trio with flames
    createFlambeau(g, 1.25, 0.93, -0.18, 0.92)
    // wine bottle + ice bucket at right end
    cyl(g, 0.07, 0.09, 0.32, std('#1c3327', { rough: 0.2, metal: 0.1 }), 1.58, 1.1, 0.25, { seg: 10 })
    cyl(g, 0.032, 0.06, 0.14, std('#1c3327', { rough: 0.2 }), 1.58, 1.32, 0.25, { seg: 10, cast: false })
    box(g, 0.14, 0.08, 0.1, cream, 1.58, 1.13, 0.25, { cast: false, ry: 0.4 })
  }

  // Chairs (3 north, 3 south) with colliders in config
  for (const x of [6.25, 7.2, 8.15]) {
    createDiningChair(root, x, 4.4, Math.PI)
    createDiningChair(root, x, 1.92, 0)
  }

  // Sideboard against east wall (facing west)
  {
    const g = new THREE.Group()
    g.position.set(10.5, 0, 3.2)
    root.add(g)
    box(g, 0.62, 0.82, 2.56, darkWood, 0, 0.5, 0)
    box(g, 0.68, 0.07, 2.66, std('#25201e', { rough: 0.35 }), 0, 0.94, 0)
    box(g, 0.66, 0.045, 2.6, gold, 0, 0.86, 0, { cast: false })
    for (const oz of [-0.64, 0.64]) {
      box(g, 0.05, 0.6, 1.14, teal, -0.325, 0.48, oz, { cast: false })
      box(g, 0.06, 0.66, 0.06, gold, -0.335, 0.48, oz - 0.59, { cast: false })
      box(g, 0.06, 0.66, 0.06, gold, -0.335, 0.48, oz + 0.59, { cast: false })
      sph(g, 0.045, gold, -0.37, 0.5, oz - 0.25, { low: true, cast: false })
      sph(g, 0.045, gold, -0.37, 0.5, oz + 0.25, { low: true, cast: false })
    }
    for (const [oz, h] of [[-1.0, 0.2], [1.04, 0.2]]) cyl(g, 0.04, 0.05, 0.2, gold, 0, 0.1, oz, { seg: 8 })
    // decanter, bottles, bowl
    cyl(g, 0.08, 0.11, 0.3, std('#2d596b', { rough: 0.12, metal: 0.15, transparent: true, opacity: 0.75 }), -0.05, 1.15, -0.74, { seg: 12, cast: false })
    cyl(g, 0.035, 0.08, 0.12, std('#2d596b', { rough: 0.12, transparent: true, opacity: 0.7 }), -0.05, 1.36, -0.74, { seg: 10, cast: false })
    sph(g, 0.06, gold, -0.05, 1.45, -0.74, { low: true, cast: false })
    for (const [oz, c] of [[0.15, '#304e34'], [0.36, '#5f2433']]) {
      cyl(g, 0.055, 0.07, 0.34, std(c, { rough: 0.15, metal: 0.1 }), -0.05, 1.15, oz, { seg: 10 })
      cyl(g, 0.028, 0.05, 0.14, std(c, { rough: 0.15 }), -0.05, 1.4, oz, { seg: 8, cast: false })
    }
    cyl(g, 0.24, 0.15, 0.14, gold, -0.05, 1.06, 0.9, { seg: 16, open: true, cast: false })
    for (const [oz, c] of [[0.84, '#f2c14e'], [0.98, '#e0625a'], [0.92, '#8fbf5a']]) sph(g, 0.075, std(c, { rough: 0.55 }), -0.05, 1.15, oz, { low: true, cast: false })
    // silver candelabra pair
    createFlambeau(g, -0.05, 0.97, -0.15, 0.85)
  }
}

/* ─────────────────────────── BEDROOM ────────────────────── */
function buildBedroom(root, M, T) {
  const gold = M.gold
  const darkWood = M.woodDark
  const cream = std('#f5ead8', { rough: 0.82 })
  const rose = std('#e795a8', { rough: 0.72 })
  const roseDark = std('#b45b70', { rough: 0.75 })
  const teal = std('#1f6068', { rough: 0.65 })

  // Bed (headboard against the west wall)
  {
    const g = new THREE.Group()
    g.position.set(-9.45, 0, -8.1)
    root.add(g)
    box(g, 2.75, 0.28, 2.3, darkWood, 0, 0.22, 0)
    box(g, 2.5, 0.28, 2.1, cream, 0.04, 0.48, 0)
    // tufted headboard
    box(g, 0.22, 1.35, 2.48, roseDark, -1.25, 1.02, 0)
    sph(g, 0.5, roseDark, -1.23, 1.62, 0, { scale: [0.26, 0.78, 2.4] })
    for (const oz of [-0.95, -0.32, 0.32, 0.95]) {
      sph(g, 0.1, gold, -1.12, 1.2, oz, { low: true, cast: false, scale: [0.5, 1, 1] })
      sph(g, 0.09, rose, -1.1, 1.72, oz, { low: true, cast: false, scale: [0.45, 1, 1] })
    }
    box(g, 0.07, 1.18, 2.54, gold, -1.35, 0.95, 0, { cast: false })
    // rose silk duvet
    const duvet = box(g, 2.05, 0.16, 2.18, rose, 0.34, 0.65, 0)
    duvet.geometry = new THREE.SphereGeometry(0.5, 16, 10)
    duvet.scale.set(4.0, 0.32, 2.12)
    duvet.position.set(0.32, 0.64, 0)
    box(g, 0.62, 0.11, 2.2, std('#e9bd65', { rough: 0.85 }), 0.98, 0.75, 0)
    box(g, 0.52, 0.06, 2.22, roseDark, 0.64, 0.71, 0, { cast: false })
    // pillows
    for (const oz of [-0.56, 0.56]) {
      sph(g, 0.5, cream, -0.92, 0.78, oz, { scale: [0.6, 0.3, 0.95], rot: [0, 0, 0.28] })
      sph(g, 0.38, std('#fff7e9', { rough: 0.8 }), -0.78, 0.9, oz, { scale: [0.5, 0.26, 0.82], rot: [0, 0, 0.36] })
    }
    sph(g, 0.22, std('#d3a84e', { rough: 0.8 }), -0.52, 0.82, 0, { scale: [0.55, 0.95, 0.95] })
    // sleeping white cat curled near the foot
    const cat = new THREE.Group()
    cat.position.set(0.56, 0.76, 0.52)
    g.add(cat)
    const fur = std('#f8f2e8', { rough: 0.9 })
    const furGrey = std('#c8c2bc', { rough: 0.9 })
    sph(cat, 0.25, fur, 0, 0.08, 0, { low: true, scale: [1.2, 0.58, 0.82] })
    sph(cat, 0.14, fur, 0.24, 0.1, 0.08, { low: true, detail: 1 })
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 4), furGrey)
      ear.position.set(0.27, 0.21, 0.08 + s * 0.075)
      ear.rotation.z = -0.15
      cat.add(ear)
    }
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 16, Math.PI * 1.25), furGrey)
    tail.position.set(-0.1, 0.12, 0.12)
    tail.rotation.x = Math.PI / 2
    cat.add(tail)
    box(g, 2.72, 0.08, 2.26, gold, 0, 0.09, 0, { cast: false })
  }

  // Bedside tables + lamp
  for (const [tz, hasLamp] of [[-10.3, true], [-5.62, false]]) {
    const g = new THREE.Group()
    g.position.set(-10.4, 0, tz)
    root.add(g)
    box(g, 0.74, 0.6, 0.72, darkWood, 0, 0.4, 0)
    box(g, 0.8, 0.05, 0.78, gold, 0, 0.73, 0, { cast: false })
    box(g, 0.05, 0.42, 0.54, teal, 0.38, 0.42, 0, { cast: false })
    sph(g, 0.035, gold, 0.41, 0.44, 0, { low: true, cast: false })
    for (const [ox, oz] of [[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]]) cyl(g, 0.03, 0.025, 0.12, gold, ox, 0.06, oz, { seg: 6, cast: false })
    if (hasLamp) {
      cyl(g, 0.13, 0.17, 0.05, gold, 0, 0.78, 0, { seg: 12, cast: false })
      cyl(g, 0.035, 0.06, 0.34, std('#e8d7b8', { rough: 0.35, metal: 0.3 }), 0, 0.96, 0, { seg: 10, cast: false })
      cyl(g, 0.14, 0.25, 0.3, std('#ffcfae', { rough: 0.6, emissive: '#ffab8a', ei: 1.7, transparent: true, opacity: 0.94 }), 0, 1.23, 0, { seg: 16, open: true, cast: false })
      sph(g, 0.07, std('#fff0c4', { rough: 0.2, emissive: '#ffd0a0', ei: 2.2 }), 0, 1.2, 0, { low: true, cast: false })
      sprite(g, T.glowWarm, 0, 1.24, 0, 2.1, '#ffb997', { opacity: 0.46 })
      pointLight(g, '#ffb29b', 10, 6, 0.15, 1.25, 0.1, 2)
    } else {
      // book & hand mirror
      box(g, 0.32, 0.06, 0.24, std('#273c6a', { rough: 0.6 }), 0, 0.79, 0.06, { ry: 0.2 })
      box(g, 0.26, 0.05, 0.2, std('#e8d5c2', { rough: 0.7 }), 0, 0.845, 0.04, { ry: 0.05 })
      cyl(g, 0.11, 0.11, 0.035, gold, 0.02, 0.79, -0.18, { seg: 14, cast: false })
      cyl(g, 0.085, 0.085, 0.04, std('#bfe1ef', { rough: 0.08, metal: 0.8 }), 0.02, 0.8, -0.18, { seg: 14, cast: false })
    }
  }

  // Wardrobe
  {
    const g = new THREE.Group()
    g.position.set(-3.8, 0, -3.4)
    root.add(g)
    box(g, 0.86, 1.82, 2.62, darkWood, 0, 0.95, 0)
    box(g, 0.94, 0.12, 2.72, std('#2c1a13', { rough: 0.6 }), 0, 1.9, 0)
    box(g, 0.95, 0.05, 2.74, gold, 0, 1.83, 0, { cast: false })
    box(g, 0.9, 0.15, 2.68, darkWood, 0, 0.1, 0)
    for (const oz of [-0.66, 0.66]) {
      // doors face west (-x): each door panel at local x=-0.435
      box(g, 0.05, 1.5, 1.2, teal, -0.43, 0.98, oz, { cast: false })
      box(g, 0.06, 1.58, 0.06, gold, -0.44, 0.98, oz - 0.62, { cast: false })
      box(g, 0.06, 1.58, 0.06, gold, -0.44, 0.98, oz + 0.62, { cast: false })
      box(g, 0.06, 0.06, 1.3, gold, -0.44, 1.76, oz, { cast: false })
      box(g, 0.06, 0.06, 1.3, gold, -0.44, 0.24, oz, { cast: false })
      const knob = torus(g, 0.09, 0.024, gold, -0.48, 0.98, oz + (oz < 0 ? 0.45 : -0.45), { ry: Math.PI / 2, cast: false, radSeg: 16 })
    }
    // hat boxes on top
    cyl(g, 0.26, 0.26, 0.16, std('#d76b78', { rough: 0.75 }), -0.02, 2.04, -0.6, { seg: 16 })
    cyl(g, 0.25, 0.25, 0.07, gold, -0.02, 2.12, -0.6, { seg: 16, cast: false })
    cyl(g, 0.2, 0.22, 0.2, cream, -0.02, 2.06, 0.22, { seg: 16 })
  }

  // Vanity against the north wall
  {
    const g = new THREE.Group()
    g.position.set(-4.65, 0, -11.42)
    root.add(g)
    box(g, 1.56, 0.08, 0.66, darkWood, 0, 0.82, 0)
    box(g, 1.62, 0.04, 0.72, gold, 0, 0.87, 0, { cast: false })
    box(g, 1.34, 0.16, 0.5, cream, 0, 0.72, 0, { cast: false })
    for (const [ox, oz] of [[-0.66, -0.24], [0.66, -0.24], [-0.66, 0.24], [0.66, 0.24]]) cyl(g, 0.035, 0.028, 0.78, gold, ox, 0.4, oz, { seg: 8 })
    // oval mirror
    const mirror = new THREE.Group()
    mirror.position.set(0, 1.58, -0.34)
    g.add(mirror)
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.065, 8, 32), gold)
    frame.scale.set(0.86, 1.1, 0.6)
    mirror.add(frame)
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.43, 32), std('#b9dcec', { rough: 0.06, metal: 0.88, emissive: '#3a6a92', ei: 0.5 }))
    glass.scale.set(0.86, 1.1, 1)
    glass.position.z = 0.02
    mirror.add(glass)
    // bulbs around mirror (glam vanity)
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * Math.PI - Math.PI / 2
      const bx = Math.cos(a) * 0.5 * 0.86
      const by = Math.sin(a) * 0.55 * 1.1
      sph(mirror, 0.045, std('#ffe4b0', { rough: 0.25, emissive: '#ffc66b', ei: 2.4 }), bx, by, 0.06, { low: true, detail: 2, cast: false })
    }
    // perfume bottles & jewelry box
    for (const [ox, c, h] of [[-0.44, '#f0a0b5', 0.18], [-0.27, '#e8bd65', 0.14], [-0.1, '#7fd6df', 0.2]]) {
      cyl(g, 0.055, 0.065, h, std(c, { rough: 0.15, metal: 0.3, transparent: true, opacity: 0.85 }), ox, 0.9 + h / 2, 0.05, { seg: 10, cast: false })
      sph(g, 0.04, gold, ox, 0.9 + h + 0.045, 0.05, { low: true, cast: false })
    }
    box(g, 0.3, 0.12, 0.22, std('#a53a53', { rough: 0.5 }), 0.45, 0.94, 0.05, { ry: -0.15 })
    box(g, 0.03, 0.04, 0.06, gold, 0.45, 0.91, 0.17, { cast: false })
    // stool
    cyl(g, 0.24, 0.26, 0.16, std('#e8b3c0', { rough: 0.85 }), 0.05, 0.46, 0.62, { seg: 16 })
    cyl(g, 0.04, 0.06, 0.4, gold, 0.05, 0.22, 0.62, { seg: 8 })
    cyl(g, 0.2, 0.24, 0.05, gold, 0.05, 0.03, 0.62, { seg: 14, cast: false })
  }

  // Floor lamp near wardrobe
  {
    const g = new THREE.Group()
    g.position.set(-3.9, 0, -5.25)
    root.add(g)
    cyl(g, 0.15, 0.2, 0.05, gold, 0, 0.03, 0, { seg: 12 })
    cyl(g, 0.025, 0.035, 1.56, gold, 0, 0.82, 0, { seg: 8 })
    cyl(g, 0.17, 0.28, 0.36, std('#ffd0d8', { rough: 0.6, emissive: '#ff9db2', ei: 1.35, transparent: true, opacity: 0.93 }), 0, 1.7, 0, { seg: 16, open: true, cast: false })
    sph(g, 0.07, std('#fff0c4', { rough: 0.2, emissive: '#ffd0a0', ei: 2.2 }), 0, 1.72, 0, { low: true, cast: false })
    sprite(g, T.glowWarm, 0, 1.72, 0, 2.0, '#ffb0c2', { opacity: 0.4 })
  }
}

/* ─────────────────────────── STUDY ──────────────────────── */
function buildStudy(root, M, T) {
  const gold = M.gold
  const darkWood = M.woodDark
  const cream = std('#f7ecd8', { rough: 0.55 })
  const teal = std('#16434d', { rough: 0.55 })
  const leather = std('#1e5a4f', { rough: 0.55 })

  // Desk
  {
    const g = new THREE.Group()
    g.position.set(7.0, 0, -3.15)
    root.add(g)
    box(g, 3.14, 0.12, 1.32, darkWood, 0, 0.84, 0)
    box(g, 2.76, 0.03, 1.0, leather, 0, 0.915, 0, { cast: false })
    box(g, 3.0, 0.045, 1.22, gold, 0, 0.775, 0, { cast: false })
    for (const ox of [-1.1, 1.1]) {
      box(g, 0.62, 0.72, 1.04, darkWood, ox, 0.42, 0)
      for (const oy of [0.26, 0.5, 0.72]) {
        box(g, 0.56, 0.035, 1.06, gold, ox, oy, 0, { cast: false })
        box(g, 0.54, 0.16, 0.025, std('#4d2c1f', { rough: 0.6 }), ox, oy - 0.1, 0.53, { cast: false })
        sph(g, 0.03, gold, ox, oy - 0.1, 0.555, { low: true, cast: false })
      }
    }
    box(g, 1.55, 0.1, 0.98, darkWood, 0, 0.67, 0, { cast: false })
    // desk blotter + open ledger
    box(g, 0.74, 0.03, 0.46, std('#5e1f2a', { rough: 0.6 }), 0.35, 0.938, 0.14, { ry: 0.06 })
    box(g, 0.64, 0.025, 0.38, std('#fff5e4', { rough: 0.7 }), 0.35, 0.958, 0.14, { ry: 0.06, cast: false })
    for (let i = 0; i < 4; i++) box(g, 0.24, 0.006, 0.014, std('#6f6658', { rough: 0.8 }), 0.23 + (i % 2) * 0.26, 0.974, 0.04 + Math.floor(i / 2) * 0.12, { ry: 0.06, cast: false })
    // quill
    const quill = cyl(g, 0.012, 0.03, 0.42, std('#f3ead9', { rough: 0.7 }), 0.82, 1.08, 0.02, { rz: -0.5, rx: 0.1, seg: 6, cast: false })
    // inkwell
    cyl(g, 0.055, 0.065, 0.09, std('#1a1a24', { rough: 0.2, metal: 0.3 }), 0.9, 0.98, 0.05, { seg: 10, cast: false })
    // banker's lamp
    const lamp = new THREE.Group()
    lamp.position.set(-0.88, 0.93, -0.05)
    g.add(lamp)
    cyl(lamp, 0.18, 0.22, 0.05, gold, 0, 0.025, 0, { seg: 14, cast: false })
    cyl(lamp, 0.028, 0.04, 0.34, gold, 0, 0.21, 0, { seg: 8, cast: false })
    sph(lamp, 0.3, std('#2a8c6e', { rough: 0.25, emissive: '#1b7a5f', ei: 0.9 }), 0, 0.44, 0.03, { scale: [1.1, 0.32, 0.58] })
    cyl(lamp, 0.035, 0.035, 0.5, std('#fff0c4', { rough: 0.2, emissive: '#ffd27a', ei: 2.4 }), 0, 0.32, 0.06, { rz: Math.PI / 2, seg: 8, cast: false })
    sprite(lamp, T.glowCool, 0, 0.38, 0.1, 1.25, '#ffe3a2', { opacity: 0.42 })
    pointLight(lamp, '#ffda9a', 9, 5, 0.25, 0.4, 0.25, 2)
    // stacked books
    for (const [oy, c, ry] of [[0.97, '#2a3b6c', 0.18], [1.03, '#84283a', -0.12], [1.085, '#d0a24a', 0.05]]) {
      box(g, 0.56, 0.06, 0.4, std(c, { rough: 0.7 }), -0.2, oy, -0.28, { ry })
      box(g, 0.5, 0.035, 0.36, cream, -0.2, oy + 0.005, -0.28, { ry, cast: false })
    }
    // brass telephone
    const phone = new THREE.Group()
    phone.position.set(0.8, 0.93, -0.3)
    g.add(phone)
    box(phone, 0.22, 0.1, 0.28, std('#1a1c24', { rough: 0.35, metal: 0.5 }), 0, 0.05, 0)
    new THREE.CapsuleGeometry(0.055, 0.46, 5, 8)
    const handset = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.46, 5, 8), std('#1a1c24', { rough: 0.35, metal: 0.5 }))
    handset.rotation.x = Math.PI / 2
    handset.position.set(0, 0.17, 0)
    handset.castShadow = true
    phone.add(handset)
    for (const oz of [-0.24, 0.24]) sph(phone, 0.08, std('#1a1c24', { rough: 0.35, metal: 0.5 }), 0, 0.13, oz, { low: true, cast: false, scale: [1, 0.7, 0.65] })
    // letter opener
    box(g, 0.34, 0.014, 0.045, gold, 0.05, 0.94, 0.48, { ry: -0.25, cast: false })
  }

  // Desk chair (north of desk, facing south)
  {
    const g = new THREE.Group()
    g.position.set(7.0, 0, -4.32)
    root.add(g)
    box(g, 0.72, 0.12, 0.66, leather, 0, 0.55, 0.02)
    box(g, 0.78, 0.06, 0.72, darkWood, 0, 0.48, 0.02, { cast: false })
    box(g, 0.78, 1.02, 0.13, darkWood, 0, 1.02, -0.31)
    sph(g, 0.38, leather, 0, 1.03, -0.25, { scale: [1.0, 1.16, 0.32] })
    for (const s of [-1, 1]) {
      box(g, 0.08, 0.08, 0.62, darkWood, s * 0.4, 0.85, -0.02)
      cyl(g, 0.045, 0.045, 0.3, darkWood, s * 0.4, 0.68, 0.18, { seg: 8 })
      cyl(g, 0.04, 0.045, 0.4, gold, s * 0.36, 0.22, 0.26, { seg: 8, cast: false })
      cyl(g, 0.04, 0.045, 0.4, gold, s * 0.36, 0.22, -0.26, { seg: 8, cast: false })
    }
    for (let i = 0; i < 4; i++) cyl(g, 0.035, 0.035, 0.07, gold, -0.23 + i * 0.155, 1.55, -0.31, { seg: 6, rz: Math.PI / 2, cast: false })
  }

  // Filled bookshelf on north wall
  {
    const g = new THREE.Group()
    g.position.set(5.9, 0, -11.46)
    root.add(g)
    const W = 4.1, H = 2.22, D = 0.8
    box(g, W, 0.08, D, darkWood, 0, 0.04, 0)
    box(g, W, 0.12, D + 0.08, darkWood, 0, H + 0.04, 0.01)
    box(g, W + 0.1, 0.055, D + 0.12, gold, 0, H + 0.12, 0.01, { cast: false })
    box(g, W, 0.1, D, darkWood, 0, H - 0.04, 0)
    box(g, 0.16, H, D, darkWood, -W / 2 + 0.08, H / 2, 0)
    box(g, 0.16, H, D, darkWood, W / 2 - 0.08, H / 2, 0)
    // back panel
    box(g, W - 0.2, H - 0.2, 0.08, std('#2a1712', { rough: 0.85 }), 0, H / 2, -D / 2 + 0.1, { cast: false })
    // uprights & shelves
    const shelfYs = [0.36, 0.82, 1.28, 1.74]
    for (const ux of [-1.32, -0.44, 0.44, 1.32]) box(g, 0.1, H - 0.16, D - 0.12, darkWood, ux, H / 2 + 0.02, 0.02)
    for (const sy of [0.08, 0.54, 1.0, 1.46, 1.92]) box(g, W - 0.18, 0.07, D - 0.1, darkWood, 0, sy, 0.02)
    // Books (instanced)
    const rng = (() => { let s = 91; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } })()
    const bookGeo = new THREE.BoxGeometry(1, 1, 1)
    const bookMat = std('#ffffff', { rough: 0.78 })
    const books = new THREE.InstancedMesh(bookGeo, bookMat, 140)
    books.castShadow = false
    books.receiveShadow = true
    const dummy = new THREE.Object3D()
    const colors = ['#7a2438', '#1f4e66', '#d2a34c', '#234c3d', '#5f3f8a', '#b64d5f', '#e5d4b5', '#2b3a6e', '#8d5a2e', '#3e7c79', '#9c2d45']
    let bi = 0
    const compartments = [[-1.88, -1.39], [-1.27, -0.51], [-0.37, 0.37], [0.51, 1.27], [1.39, 1.88]]
    for (const sy of [0.12, 0.58, 1.04, 1.5]) {
      for (const [cx1, cx2] of compartments) {
        let x = cx1 + 0.02 + rng() * 0.04
        while (x < cx2 - 0.09 && bi < 140) {
          const bw = 0.07 + rng() * 0.06
          const bh = 0.28 + rng() * 0.11
          const bd = 0.3 + rng() * 0.12
          dummy.position.set(x + bw / 2, sy + 0.035 + bh / 2, -0.05 + rng() * 0.06)
          dummy.rotation.set(0, 0, rng() > 0.9 ? (rng() - 0.5) * 0.25 : 0)
          dummy.scale.set(bw, bh, bd)
          dummy.updateMatrix()
          books.setMatrixAt(bi, dummy.matrix)
          books.setColorAt(bi, new THREE.Color(colors[Math.floor(rng() * colors.length)]))
          bi++
          x += bw + 0.008
        }
      }
    }
    books.count = bi
    books.instanceMatrix.needsUpdate = true
    if (books.instanceColor) books.instanceColor.needsUpdate = true
    g.add(books)
    // brass gallery rail + ladder
    cyl(g, 0.028, 0.028, 0.06, gold, 0, H + 0.16, 0.38, { rz: Math.PI / 2, seg: 6, cast: false })
    const ladderMat = gold
    for (const ox of [-0.3, 0.3]) {
      cylinderBetween(g, new THREE.Vector3(0.45 + ox, 0.06, 0.73), new THREE.Vector3(0.45 + ox, 2.02, 0.46), 0.032, ladderMat, { cast: false, seg: 6 })
    }
    for (let i = 0; i < 6; i++) {
      const t = 0.12 + i * 0.145
      const yy = 0.06 + t * 1.96
      const zz = 0.73 - t * 0.27
      cyl(g, 0.028, 0.028, 0.6, ladderMat, 0.45, yy, zz, { rz: Math.PI / 2, seg: 6, cast: false })
    }
  }

  // Globe on a brass stand (south-east corner)
  {
    const g = new THREE.Group()
    g.position.set(10.15, 0, -4.65)
    root.add(g)
    cyl(g, 0.22, 0.28, 0.06, darkWood, 0, 0.03, 0, { seg: 14 })
    cyl(g, 0.045, 0.06, 0.72, gold, 0, 0.4, 0, { seg: 8 })
    const globeMat = std('#1f6380', { rough: 0.3, metal: 0.15, emissive: '#0f3447', ei: 0.3 })
    const landMat = std('#d9b878', { rough: 0.6, flat: true })
    const globe = new THREE.Group()
    globe.position.y = 1.02
    globe.rotation.z = 0.35
    g.add(globe)
    sph(globe, 0.33, globeMat, 0, 0, 0, { detail: 2, cast: true })
    sph(globe, 0.335, std('#2a7c8b', { rough: 0.45, transparent: true, opacity: 0.25 }), 0, 0, 0, { cast: false })
    for (const [ox, oy, oz, sx, sy, sz] of [[0.12, 0.16, 0.24, 0.16, 0.11, 0.05], [-0.2, 0.03, 0.18, 0.13, 0.18, 0.05], [-0.02, -0.16, 0.27, 0.12, 0.1, 0.04], [0.21, -0.08, -0.16, 0.14, 0.12, 0.05]]) {
      sph(globe, 0.5, landMat, ox, oy, oz, { low: true, detail: 1, scale: [sx, sy, sz], cast: false })
    }
    torus(globe, 0.37, 0.025, gold, 0, 0, 0, { ry: 0.45, rx: Math.PI / 2, cast: false })
    torus(globe, 0.39, 0.03, gold, 0, 0, 0, { ry: 0.1, cast: false, arc: Math.PI * 1.3 })
    // small books at the base
    box(g, 0.42, 0.08, 0.3, std('#732235', { rough: 0.7 }), 0.08, 0.1, 0.26, { ry: 0.25 })
    box(g, 0.36, 0.06, 0.26, std('#d2a34c', { rough: 0.7 }), 0.06, 0.17, 0.25, { ry: 0.08 })
  }

  // ── Star of Ivory: pedestal, diamond & museum lighting ──
  const diamond = { taken: false, group: null, pedestal: null, light: null, x: DIAMOND.x, z: DIAMOND.z, baseY: DIAMOND.y, halos: [] }
  {
    const pg = new THREE.Group()
    pg.position.set(DIAMOND.x, 0, DIAMOND.z)
    root.add(pg)
    diamond.pedestal = pg
    const marble = std('#efe2cd', { rough: 0.42, metal: 0.05 })
    const marbleDark = std('#b9a588', { rough: 0.5 })
    box(pg, 0.82, 0.14, 0.82, M.trimNavy, 0, 0.07, 0)
    box(pg, 0.86, 0.045, 0.86, gold, 0, 0.15, 0, { cast: false })
    box(pg, 0.58, 0.78, 0.58, marble, 0, 0.56, 0)
    for (const s of [-1, 1]) {
      box(pg, 0.035, 0.66, 0.605, marbleDark, s * 0.17, 0.56, 0, { cast: false })
      box(pg, 0.605, 0.035, 0.035, marbleDark, 0, 0.56, s * 0.17, { cast: false })
    }
    box(pg, 0.74, 0.1, 0.74, marble, 0, 1.0, 0)
    box(pg, 0.78, 0.05, 0.78, gold, 0, 1.06, 0, { cast: false })
    box(pg, 0.6, 0.07, 0.6, M.trimTeal, 0, 0.2, 0, { cast: false })
    box(pg, 0.14, 0.16, 0.02, gold, 0, 0.56, 0.3, { cast: false })
    // floor halo ring
    torus(pg, 0.72, 0.028, gold, 0, 0.085, 0, { rx: Math.PI / 2, cast: false })
    torus(pg, 0.6, 0.02, std('#8df6ff', { rough: 0.3, emissive: '#4de3d0', ei: 1.4 }), 0, 0.09, 0, { rx: Math.PI / 2, cast: false })
    // altar candle-style lamps (three small flame-lit pillars at corners? keep simple pair)
    for (const [ox, oz] of [[-0.42, 0.42], [0.42, 0.42]]) {
      // small floor uplights
      cyl(pg, 0.07, 0.09, 0.16, gold, ox, 0.08, oz, { seg: 10, cast: false })
      sph(pg, 0.06, std('#fff0c0', { rough: 0.2, emissive: '#ffe29a', ei: 2.4 }), ox, 0.19, oz, { low: true, cast: false })
    }
    // soft museum beam cone
    const beamMat = new THREE.MeshBasicMaterial({ color: '#8df4ff', transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.0, 24, 1, true), beamMat)
    beam.position.set(0, 2.55, 0)
    beam.castShadow = false
    pg.add(beam)
    box(pg, 0.22, 0.08, 0.22, gold, 0, 3.58, 0, { cast: false })
    cyl(pg, 0.02, 0.02, 1.2, gold, 0, 4.1, 0, { seg: 6, cast: false })

    // floating diamond
    const dg = new THREE.Group()
    dg.position.set(DIAMOND.x, DIAMOND.y, DIAMOND.z)
    root.add(dg)
    diamond.group = dg
    const gemMat = std('#c9fbff', { rough: 0.04, metal: 0.35, emissive: '#4fe7ff', ei: 2.1, flat: true })
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.31, 0), gemMat)
    core.scale.set(1, 1.42, 1)
    core.castShadow = true
    dg.add(core)
    diamond.core = core
    const innerMat = std('#ffffff', { rough: 0.05, metal: 0.1, emissive: '#d8fdff', ei: 3.0, flat: true })
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), innerMat)
    inner.scale.set(1, 1.3, 1)
    dg.add(inner)
    diamond.inner = inner
    // little orbiting glints
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2
      const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), innerMat)
      glint.position.set(Math.cos(a) * 0.46, (i % 2 ? 0.18 : -0.14), Math.sin(a) * 0.46)
      dg.add(glint)
    }
    diamond.halos.push(sprite(dg, T.glowCool, 0, 0, 0, 2.5, '#7ff0ff', { opacity: 0.7 }))
    diamond.halos.push(sprite(dg, sparkleTexture('230,250,255'), 0, 0, 0, 1.0, '#e6ffff', { opacity: 0.9 }))
    diamond.light = pointLight(root, '#5fe7ff', 16, 6, DIAMOND.x, 1.9, DIAMOND.z, 2)
    diamond.tick = (time) => {
      if (diamond.taken) return
      dg.position.y = DIAMOND.y + Math.sin(time * 1.7) * 0.07
      dg.rotation.y = time * 0.9
      dg.rotation.x = Math.sin(time * 0.8) * 0.12
      const pulse = 0.92 + Math.sin(time * 3.1) * 0.08
      diamond.halos[0].scale.setScalar(2.5 * pulse)
      diamond.halos[1].scale.setScalar(1.0 + Math.sin(time * 2.2) * 0.18)
    }
    diamond.take = () => {
      if (diamond.taken) return
      diamond.taken = true
      dg.visible = false
      diamond.light.intensity = 2.5
      diamond.halos.forEach((h) => { h.material.opacity = 0.22 })
    }
    diamond.reset = () => {
      diamond.taken = false
      dg.visible = true
      diamond.light.intensity = 16
      diamond.halos[0].material.opacity = 0.7
      diamond.halos[1].material.opacity = 0.9
    }
  }
  return { diamond }
}

export function buildFurniture(root, M, T) {
  const handles = {}
  Object.assign(handles, buildLounge(root, M, T))
  buildDining(root, M, T)
  buildBedroom(root, M, T)
  Object.assign(handles, buildStudy(root, M, T))
  return handles
}
