import * as THREE from 'three'
import { clamp, damp } from './config.js'

const GEO = {
  sphere: new THREE.SphereGeometry(1, 16, 12),
  sphereLow: new THREE.SphereGeometry(1, 10, 8),
  arm: new THREE.CapsuleGeometry(0.075, 0.36, 5, 10),
  leg: new THREE.CapsuleGeometry(0.112, 0.46, 5, 10),
  torso: new THREE.CapsuleGeometry(0.24, 0.34, 6, 14),
  hand: new THREE.SphereGeometry(0.086, 10, 8),
  eyeWhite: new THREE.SphereGeometry(0.038, 10, 8),
  pupil: new THREE.SphereGeometry(0.022, 8, 8),
  brow: new THREE.BoxGeometry(0.075, 0.016, 0.018),
  nose: new THREE.SphereGeometry(0.032, 8, 8),
  lips: new THREE.SphereGeometry(0.05, 10, 8),
  belt: new THREE.TorusGeometry(0.225, 0.036, 8, 26),
  ringSmall: new THREE.TorusGeometry(0.06, 0.011, 6, 20),
  neckRing: new THREE.TorusGeometry(0.13, 0.028, 8, 22),
  cylinderLeg: new THREE.CylinderGeometry(0.12, 0.105, 0.3, 12),
}

function std(color, { rough = 0.72, metal = 0.04, emissive, ei = 0, flat = false } = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: rough,
    metalness: metal,
    emissive: emissive ?? '#000000',
    emissiveIntensity: ei,
    flatShading: flat,
  })
}

function add(parent, geo, material, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(geo, material)
  m.position.set(x, y, z)
  if (opts.scale) m.scale.set(...opts.scale)
  if (opts.rot) m.rotation.set(...opts.rot)
  m.castShadow = opts.cast !== false
  m.receiveShadow = opts.receive === true
  parent.add(m)
  return m
}

function makeMatCache(baseColor) {
  const cache = new Map()
  return (color, opts = {}) => {
    const key = color + JSON.stringify(opts)
    if (!cache.has(key)) cache.set(key, std(color, opts))
    return cache.get(key)
  }
}

function createArm(parent, side, sleeveColor, handColor, mat, shoulderY, opts = {}) {
  const pivot = new THREE.Group()
  pivot.position.set(side * 0.315, shoulderY, 0)
  parent.add(pivot)
  add(pivot, GEO.arm, mat(sleeveColor, { rough: opts.rough ?? 0.78 }), 0, -0.285, 0, { scale: [1, 1, 0.92] })
  // cuff & hand
  if (opts.cuff) {
    const cuff = add(pivot, GEO.ringSmall, mat(opts.cuff, { rough: 0.5 }), 0, -0.515, 0, { rot: [Math.PI / 2, 0, 0], cast: false })
    cuff.scale.set(1.2, 1.2, 1.5)
  }
  add(pivot, GEO.hand, mat(handColor, { rough: opts.handRough ?? 0.62 }), 0, -0.6, 0.01, { scale: [0.95, 0.95, 0.95] })
  return pivot
}

/**
 * Builds a stylised, toy-like caper character facing +Z.
 */
export function createCharacter(spec) {
  const role = spec.role || 'resident'
  const dress = spec.dress || 'suit'
  const c = spec.colors || {}
  const skin = c.skin || '#e8b890'
  const hair = c.hair || '#2a1b14'
  const outfit = c.outfit || '#1c4d8a'
  const outfitDark = c.outfitDark || '#152642'
  const accent = c.accent || '#f2c46a'
  const shoes = c.shoes || '#231821'
  const lips = c.lips || '#a63948'
  const eye = c.eye || '#20140f'
  const glove = c.glove || (role === 'player' ? '#131a30' : skin)
  const mat = makeMatCache()

  const group = new THREE.Group()
  group.name = spec.name || role
  const rig = new THREE.Group()
  rig.scale.setScalar(0.92)
  group.add(rig)

  const isGown = dress === 'gown'
  const isDress = dress === 'gown' || dress === 'dress'
  const pantsColor = role === 'player' ? '#131c3a' : dress === 'uniform' ? '#1a2748' : dress === 'dress' ? skin : outfitDark
  const legColors = { pants: pantsColor, shoe: shoes, dress: isDress }

  // ── Legs ─────────────────────────────────────────────
  function makeLeg(side) {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.135, 0.88, 0)
    rig.add(pivot)
    if (dress === 'gown') {
      // mostly hidden under the gown; still present so she can stride
      add(pivot, GEO.leg, mat(pantsColor), 0, -0.33, 0, { scale: [0.85, 1, 0.9] })
    } else if (isDress) {
      add(pivot, GEO.leg, mat(pantsColor, { rough: 0.65 }), 0, -0.33, 0, { scale: [0.82, 1, 0.86] })
    } else {
      add(pivot, GEO.leg, mat(pantsColor, { rough: 0.8 }), 0, -0.33, 0, { scale: [1, 1, 0.94] })
    }
    add(pivot, GEO.cylinderLeg, mat(role === 'player' ? '#1a2038' : shoes, { rough: 0.55 }), 0, -0.72, 0.005)
    add(pivot, GEO.sphereLow, mat(shoes, { rough: 0.5 }), 0, -0.798, 0.085, { scale: [0.125, 0.095, 0.215] })
    return pivot
  }
  const legL = makeLeg(-1)
  const legR = makeLeg(1)

  // ── Hips ─────────────────────────────────────────────
  if (!isGown) {
    add(rig, GEO.sphere, mat(dress === 'dress' ? outfit : pantsColor, { rough: 0.75 }), 0, 0.94, 0, { scale: [0.285, 0.19, 0.22] })
  }

  // ── Upper body ───────────────────────────────────────
  const upper = new THREE.Group()
  upper.position.set(0, 1.0, 0)
  rig.add(upper)

  const torsoMatOpts = { rough: role === 'player' ? 0.58 : 0.78 }
  add(upper, GEO.torso, mat(outfit, torsoMatOpts), 0, 0.26, 0, { scale: [1, 1, 0.78] })
  // shoulders
  const shoulderColor = isGown || dress === 'dress' ? skin : outfit
  add(upper, GEO.sphere, mat(shoulderColor), -0.22, 0.47, 0, { scale: [0.135, 0.115, 0.12] })
  add(upper, GEO.sphere, mat(shoulderColor), 0.22, 0.47, 0, { scale: [0.135, 0.115, 0.12] })

  // belt / waist detail
  if (dress !== 'gown') {
    const beltMat = role === 'player' ? '#0b1022' : dress === 'uniform' ? '#0b1228' : '#2a1a14'
    const belt = add(upper, GEO.belt, mat(beltMat, { rough: 0.45, metal: 0.2 }), 0, 0.02, 0, { cast: false })
    belt.rotation.x = Math.PI / 2
    belt.scale.set(1, 0.8, 1)
    const buckleColor = role === 'guard' ? '#d8b25a' : accent
    add(upper, new THREE.BoxGeometry(0.085, 0.075, 0.035), mat(buckleColor, { metal: 0.65, rough: 0.3 }), 0, 0.02, 0.192, { cast: false })
  }

  // Dress skirt
  if (isGown) {
    const skirtGeo = new THREE.CylinderGeometry(0.225, 0.46, 0.92, 18, 1, false)
    const skirt = add(upper, skirtGeo, mat(outfit, { rough: 0.8 }), 0, -0.43, 0, { scale: [1, 1, 0.82] })
    // hem & waist sash
    const hem = add(upper, new THREE.CylinderGeometry(0.455, 0.475, 0.1, 18, 1, true), mat(outfitDark, { rough: 0.8 }), 0, -0.84, 0, { scale: [1, 1, 0.82] })
    const sash = add(upper, new THREE.TorusGeometry(0.225, 0.035, 8, 24), mat(accent, { metal: 0.5, rough: 0.4 }), 0, -0.02, 0, { cast: false })
    sash.rotation.x = Math.PI / 2
    sash.scale.set(1, 0.82, 1)
    // front slit accent
    add(upper, new THREE.BoxGeometry(0.035, 0.62, 0.02), mat(accent, { metal: 0.5, rough: 0.4 }), 0.12, -0.48, 0.33, { rot: [0.18, 0, 0.08], cast: false })
    c._skirt = skirt
  } else if (dress === 'dress') {
    add(upper, new THREE.CylinderGeometry(0.225, 0.365, 0.52, 18, 1, false), mat(outfit, { rough: 0.82 }), 0, -0.21, 0, { scale: [1, 1, 0.82] })
    add(upper, new THREE.CylinderGeometry(0.35, 0.37, 0.07, 18, 1, true), mat(outfitDark, { rough: 0.82 }), 0, -0.445, 0, { scale: [1, 1, 0.82] })
    add(upper, new THREE.TorusGeometry(0.228, 0.03, 8, 24), mat(accent, { metal: 0.55, rough: 0.35 }), 0, 0.01, 0, { cast: false }).rotation.x = Math.PI / 2
  }

  // Suit lapels, shirt & buttons
  if (dress === 'suit' || dress === 'uniform' || dress === 'catsuit') {
    if (dress === 'suit' || dress === 'uniform') {
      const shirtColor = dress === 'uniform' ? '#c7d2e6' : '#f8ecd4'
      add(upper, new THREE.ConeGeometry(0.1, 0.26, 3), mat(shirtColor), 0, 0.36, 0.176, { rot: [Math.PI, 0, 0], scale: [1, 1, 0.3], cast: false })
      add(upper, new THREE.BoxGeometry(0.05, 0.3, 0.028), mat(outfitDark), -0.085, 0.34, 0.192, { rot: [0, 0, -0.26], cast: false })
      add(upper, new THREE.BoxGeometry(0.05, 0.3, 0.028), mat(outfitDark), 0.085, 0.34, 0.192, { rot: [0, 0, 0.26], cast: false })
      if (dress === 'suit') {
        for (let i = 0; i < 3; i++) add(upper, new THREE.SphereGeometry(0.017, 8, 6), mat(accent, { metal: 0.6, rough: 0.3 }), 0, 0.2 - i * 0.085, 0.196 - i * 0.002, { cast: false })
      } else {
        add(upper, new THREE.BoxGeometry(0.09, 0.06, 0.02), mat(accent, { metal: 0.7, rough: 0.3 }), -0.13, 0.36, 0.185, { cast: false, rot: [0, 0, 0.2] })
        add(upper, new THREE.BoxGeometry(0.09, 0.06, 0.02), mat(accent, { metal: 0.7, rough: 0.3 }), 0.13, 0.36, 0.185, { cast: false, rot: [0, 0, -0.2] })
      }
    } else {
      // catsuit zip & harness detail
      add(upper, new THREE.BoxGeometry(0.025, 0.38, 0.02), mat(accent, { metal: 0.7, rough: 0.3 }), 0, 0.3, 0.188, { cast: false })
      add(upper, new THREE.BoxGeometry(0.045, 0.02, 0.025), mat(accent, { metal: 0.7, rough: 0.3 }), 0, 0.44, 0.195, { cast: false })
      // belt pouches
      add(upper, new THREE.BoxGeometry(0.12, 0.13, 0.09), mat('#4d2c1c', { rough: 0.7 }), 0.22, 0.0, 0.06, { rot: [0, 0.25, 0.05], cast: false })
      add(upper, new THREE.SphereGeometry(0.028, 8, 6), mat(accent, { metal: 0.7, rough: 0.3 }), 0.22, 0.04, 0.11, { cast: false })
    }
  }

  // Arms
  const armSleeve = isDress ? skin : outfit
  const armL = createArm(upper, -1, armSleeve, glove, mat, 0.44, { cuff: role === 'player' ? accent : undefined, rough: isDress ? 0.62 : 0.78 })
  const armR = createArm(upper, 1, armSleeve, glove, mat, 0.44, { cuff: role === 'player' ? accent : undefined, rough: isDress ? 0.62 : 0.78 })

  // Loot sack on the player's back
  let sack = null
  let sackGem = null
  if (role === 'player') {
    sack = new THREE.Group()
    sack.position.set(0, 0.16, -0.255)
    upper.add(sack)
    add(sack, GEO.sphere, mat('#b99c6d', { rough: 1 }), 0, 0.06, -0.01, { scale: [0.24, 0.29, 0.2] })
    add(sack, GEO.sphere, mat('#9f8359', { rough: 1 }), 0.1, -0.07, -0.03, { scale: [0.14, 0.15, 0.13] })
    add(sack, new THREE.TorusGeometry(0.075, 0.022, 6, 16), mat('#7a5c38', { rough: 0.9 }), 0, 0.27, -0.01, { rot: [Math.PI / 2, 0, 0], cast: false })
    add(sack, new THREE.SphereGeometry(0.045, 8, 6), mat('#6b4f30', { rough: 0.9 }), 0, 0.31, -0.01, { scale: [1, 0.6, 1], cast: false })
    add(sack, new THREE.BoxGeometry(0.085, 0.085, 0.02), mat('#8b6d45', { rough: 1 }), -0.07, 0.05, -0.19, { cast: false })
    add(sack, new THREE.BoxGeometry(0.07, 0.07, 0.02), mat('#8b6d45', { rough: 1 }), 0.06, -0.07, -0.185, { cast: false })
    sack.scale.setScalar(0.58)
    // gem peeks out once the Star is lifted
    const gemGeo = new THREE.OctahedronGeometry(0.105, 0)
    sackGem = add(sack, gemGeo, std('#8df6ff', { rough: 0.08, metal: 0.3, emissive: '#4de3ff', ei: 2.2, flat: true }), 0, 0.36, 0.02, { scale: [1, 1.35, 1], cast: false })
    sackGem.visible = false
  }

  // Neck
  add(upper, new THREE.CylinderGeometry(0.07, 0.08, 0.12, 12), mat(skin, { rough: 0.62 }), 0, 0.53, 0.01, { cast: false })

  // Scarf for the player
  if (role === 'player') {
    const scarf = add(upper, GEO.neckRing, mat('#a52f49', { rough: 0.85 }), 0, 0.5, 0.015, { cast: false })
    scarf.rotation.x = Math.PI / 2
    scarf.scale.set(1.05, 0.9, 1.05)
    // trailing tails at the back-left so they read from the camera
    const tail1 = add(upper, new THREE.CapsuleGeometry(0.045, 0.26, 4, 8), mat('#a52f49', { rough: 0.85 }), -0.2, 0.38, -0.16, { rot: [0.5, 0, 0.35], cast: false })
    tail1.scale.set(1, 1, 0.5)
    const tail2 = add(upper, new THREE.CapsuleGeometry(0.04, 0.2, 4, 8), mat('#8a223a', { rough: 0.85 }), -0.27, 0.3, -0.17, { rot: [0.7, 0, 0.6], cast: false })
    tail2.scale.set(1, 1, 0.5)
  }

  // Necklaces / bowties
  if (dress === 'gown') {
    const pearls = add(upper, GEO.neckRing, mat('#fff4df', { rough: 0.25, metal: 0.2 }), 0, 0.51, 0.025, { cast: false })
    pearls.scale.set(1.07, 0.85, 1.02)
    add(upper, new THREE.SphereGeometry(0.036, 8, 6), mat(accent, { metal: 0.7, rough: 0.25 }), 0, 0.4, 0.195, { cast: false })
  }
  if (dress === 'dress') {
    add(upper, GEO.neckRing, mat('#fff4df', { rough: 0.25, metal: 0.2 }), 0, 0.51, 0.03, { cast: false }).scale.set(1.02, 0.8, 1)
    add(upper, new THREE.SphereGeometry(0.045, 8, 6), mat(accent, { metal: 0.6, rough: 0.25 }), 0, 0.38, 0.195, { cast: false, scale: [1, 1.25, 0.5] })
  }
  if (spec.extras?.includes('bowtie')) {
    const bow = new THREE.Group()
    bow.position.set(0, 0.515, 0.185)
    upper.add(bow)
    add(bow, new THREE.ConeGeometry(0.068, 0.12, 4), mat(dress === 'uniform' ? '#0a1024' : '#1a1220', { rough: 0.6 }), -0.07, 0, 0, { rot: [0, 0, Math.PI / 2], cast: false })
    add(bow, new THREE.ConeGeometry(0.068, 0.12, 4), mat(dress === 'uniform' ? '#0a1024' : '#1a1220', { rough: 0.6 }), 0.07, 0, 0, { rot: [0, 0, -Math.PI / 2], cast: false })
    add(bow, new THREE.SphereGeometry(0.038, 8, 6), mat(accent, { metal: 0.5, rough: 0.35 }), 0, 0, 0, { cast: false })
  }

  // ── Head ─────────────────────────────────────────────
  const head = new THREE.Group()
  head.position.set(0, 0.56, 0.015)
  upper.add(head)
  // head centre local y=0.22
  const HY = 0.22
  add(head, GEO.sphere, mat(skin, { rough: 0.58 }), 0, HY, 0, { scale: [0.95, 1.05, 0.94] })
  // ears
  add(head, GEO.sphereLow, mat(skin, { rough: 0.6 }), -0.205, HY - 0.01, 0.0, { scale: [0.045, 0.065, 0.04], cast: false })
  add(head, GEO.sphereLow, mat(skin, { rough: 0.6 }), 0.205, HY - 0.01, 0.0, { scale: [0.045, 0.065, 0.04], cast: false })

  // Hair backing cap (shifted back so the face stays clear)
  const hairMat = mat(hair, { rough: 0.68 })
  add(head, GEO.sphere, hairMat, 0, HY + 0.035, -0.05, { scale: [1.0, 1.03, 0.98] })
  // fringe / bangs
  add(head, GEO.sphere, hairMat, 0, HY + 0.14, 0.115, { scale: [0.2, 0.085, 0.1], cast: false })

  const extras = spec.extras || []
  const hairStyle = spec.hairStyle || (role === 'player' ? 'ponytail' : extras.includes('waves') ? 'waves' : role === 'guard' ? 'cap' : 'short')

  if (hairStyle === 'short') {
    add(head, GEO.sphere, hairMat, -0.17, HY + 0.02, -0.02, { scale: [0.07, 0.14, 0.13], cast: false })
    add(head, GEO.sphere, hairMat, 0.17, HY + 0.02, -0.02, { scale: [0.07, 0.14, 0.13], cast: false })
  } else if (hairStyle === 'updo') {
    add(head, GEO.sphere, hairMat, 0, HY + 0.27, -0.09, { scale: [0.15, 0.13, 0.15] })
    add(head, GEO.sphere, hairMat, 0, HY + 0.22, -0.02, { scale: [0.14, 0.09, 0.14] })
    add(head, GEO.sphere, hairMat, -0.17, HY + 0.03, -0.01, { scale: [0.07, 0.15, 0.14], cast: false })
    add(head, GEO.sphere, hairMat, 0.17, HY + 0.03, -0.01, { scale: [0.07, 0.15, 0.14], cast: false })
    // pearl earrings
    add(head, GEO.sphereLow, mat('#fff4df', { rough: 0.2, metal: 0.25 }), -0.225, HY - 0.1, 0.0, { scale: [0.04, 0.04, 0.04], cast: false })
    add(head, GEO.sphereLow, mat('#fff4df', { rough: 0.2, metal: 0.25 }), 0.225, HY - 0.1, 0.0, { scale: [0.04, 0.04, 0.04], cast: false })
  } else if (hairStyle === 'waves') {
    add(head, GEO.sphere, hairMat, -0.205, HY - 0.03, -0.03, { scale: [0.085, 0.2, 0.12], cast: false })
    add(head, GEO.sphere, hairMat, 0.205, HY - 0.03, -0.03, { scale: [0.085, 0.2, 0.12], cast: false })
    add(head, GEO.sphere, hairMat, -0.225, HY - 0.19, -0.04, { scale: [0.075, 0.11, 0.09], cast: false })
    add(head, GEO.sphere, hairMat, 0.225, HY - 0.19, -0.04, { scale: [0.075, 0.11, 0.09], cast: false })
    add(head, GEO.sphere, hairMat, 0, HY - 0.08, -0.17, { scale: [0.2, 0.22, 0.12] })
  } else if (hairStyle === 'ponytail') {
    // swept statement fringe
    add(head, GEO.sphere, hairMat, -0.12, HY + 0.13, 0.125, { scale: [0.14, 0.075, 0.085], rot: [0, 0, -0.3], cast: false })
    add(head, GEO.sphere, hairMat, 0.17, HY + 0.03, -0.03, { scale: [0.07, 0.14, 0.12], cast: false })
    // high pony
    add(head, GEO.sphere, hairMat, 0, HY + 0.22, -0.14, { scale: [0.105, 0.1, 0.11] })
    add(head, GEO.sphere, hairMat, 0, HY + 0.08, -0.27, { scale: [0.1, 0.15, 0.105] })
    add(head, GEO.sphere, hairMat, 0, HY - 0.11, -0.3, { scale: [0.085, 0.14, 0.09] })
    add(head, GEO.sphere, hairMat, 0, HY - 0.27, -0.26, { scale: [0.06, 0.1, 0.065] })
    // tie
    add(head, new THREE.TorusGeometry(0.07, 0.025, 6, 16), mat('#a52f49', { rough: 0.7 }), 0, HY + 0.19, -0.19, { rot: [1.0, 0, 0], cast: false })
    // tilted beret
    const beret = add(head, GEO.sphere, mat('#3b1f32', { rough: 0.85 }), 0.03, HY + 0.3, -0.01, { scale: [0.26, 0.095, 0.25] })
    beret.rotation.z = -0.17
    add(head, GEO.sphereLow, mat(accent, { metal: 0.7, rough: 0.3 }), 0.04, HY + 0.385, 0.0, { scale: [0.035, 0.035, 0.035], cast: false })
  }

  // Guard cap
  if (role === 'guard' || hairStyle === 'cap') {
    add(head, new THREE.CylinderGeometry(0.205, 0.225, 0.15, 16), mat('#14213f', { rough: 0.75 }), 0, HY + 0.27, -0.01, { scale: [1, 1, 0.98] })
    add(head, GEO.sphere, mat('#0d1730', { rough: 0.7 }), 0, HY + 0.35, -0.01, { scale: [0.21, 0.055, 0.2] })
    add(head, new THREE.BoxGeometry(0.3, 0.035, 0.19), mat('#0b1228', { rough: 0.5 }), 0, HY + 0.205, 0.19, { rot: [0.12, 0, 0] })
    add(head, new THREE.BoxGeometry(0.24, 0.022, 0.03), mat(accent, { metal: 0.7, rough: 0.3 }), 0, HY + 0.235, 0.206, { rot: [0.12, 0, 0], cast: false })
    // badge
    const badge = add(head, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 6), mat(accent, { metal: 0.8, rough: 0.25 }), 0, HY + 0.29, 0.205, { rot: [Math.PI / 2, 0, 0], cast: false })
    badge.scale.set(1, 1, 1)
  }

  // Beret for Marcel
  if (extras.includes('beret')) {
    const b = add(head, GEO.sphere, mat('#1d1730', { rough: 0.85 }), -0.03, HY + 0.28, -0.02, { scale: [0.265, 0.09, 0.255] })
    b.rotation.z = 0.15
    add(head, new THREE.CylinderGeometry(0.022, 0.022, 0.07, 8), mat('#1d1730'), 0, HY + 0.36, -0.02, { rot: [0, 0, 0.15], cast: false })
  }

  // Tiara for Gigi
  if (extras.includes('tiara')) {
    const tiara = new THREE.Group()
    tiara.position.set(0, HY + 0.2, 0.07)
    head.add(tiara)
    add(tiara, new THREE.TorusGeometry(0.14, 0.018, 6, 20, Math.PI), mat(accent, { metal: 0.8, rough: 0.2, emissive: '#f2c46a', ei: 0.25 }), 0, 0, 0, { rot: [0.25, 0, 0], cast: false })
    for (const [tx, ty, th] of [[-0.09, 0.075, 0.085], [0, 0.11, 0.13], [0.09, 0.075, 0.085]]) {
      add(tiara, new THREE.ConeGeometry(0.032, th, 6), mat(accent, { metal: 0.8, rough: 0.2, emissive: '#f2c46a', ei: 0.25 }), tx, ty, 0.065, { cast: false })
      add(tiara, GEO.sphereLow, mat('#ff8aa2', { rough: 0.15, metal: 0.2, emissive: '#ff4d78', ei: 0.5 }), tx, ty - 0.012, 0.085, { scale: [0.025, 0.025, 0.02], cast: false })
    }
  }

  // Eyebrows
  add(head, GEO.brow, mat(hair, { rough: 0.7 }), -0.078, HY + 0.105, 0.19, { rot: [0, 0, -0.12], cast: false })
  add(head, GEO.brow, mat(hair, { rough: 0.7 }), 0.078, HY + 0.105, 0.19, { rot: [0, 0, 0.12], cast: false })

  // Domino mask for the player (before eyes)
  const eyeZ = role === 'player' ? 0.008 : 0
  if (role === 'player') {
    for (const s of [-1, 1]) {
      add(head, GEO.sphere, mat('#0d1428', { rough: 0.35 }), s * 0.082, HY + 0.045, 0.185, { scale: [0.084, 0.06, 0.022], rot: [0, 0, s * -0.14], cast: false })
    }
    add(head, new THREE.BoxGeometry(0.085, 0.022, 0.026), mat('#0d1428', { rough: 0.35 }), 0, HY + 0.058, 0.198, { cast: false })
  }

  // Eyes
  const eyeWhiteMat = mat('#fff8ea', { rough: 0.3 })
  const pupilMat = mat(eye, { rough: 0.2 })
  for (const s of [-1, 1]) {
    add(head, GEO.eyeWhite, eyeWhiteMat, s * 0.078, HY + 0.048, 0.194 + eyeZ, { scale: [1, 1.05, 0.5], cast: false })
    add(head, GEO.pupil, pupilMat, s * 0.078, HY + 0.046, 0.211 + eyeZ, { scale: [1, 1.16, 0.42], cast: false })
    // lashes
    if (isDress || role === 'player') {
      add(head, new THREE.BoxGeometry(0.065, 0.012, 0.014), mat('#141019', { rough: 0.4 }), s * 0.08, HY + 0.085, 0.203 + eyeZ, { rot: [0, 0, s * -0.18], cast: false })
    }
  }

  // Guard shades
  if (role === 'guard') {
    for (const s of [-1, 1]) add(head, new THREE.BoxGeometry(0.135, 0.07, 0.045), mat('#090e1c', { rough: 0.2, metal: 0.35 }), s * 0.082, HY + 0.052, 0.205, { cast: false })
    add(head, new THREE.BoxGeometry(0.055, 0.02, 0.03), mat(accent, { metal: 0.7, rough: 0.3 }), 0, HY + 0.065, 0.214, { cast: false })
  }

  // Glasses
  if (extras.includes('glasses')) {
    for (const s of [-1, 1]) add(head, GEO.ringSmall, mat(accent, { metal: 0.8, rough: 0.25 }), s * 0.078, HY + 0.048, 0.214, { cast: false })
    add(head, new THREE.BoxGeometry(0.045, 0.014, 0.014), mat(accent, { metal: 0.8, rough: 0.25 }), 0, HY + 0.052, 0.216, { cast: false })
  }
  if (extras.includes('monocle')) {
    const mono = add(head, new THREE.TorusGeometry(0.065, 0.014, 6, 20), mat(accent, { metal: 0.85, rough: 0.2 }), 0.08, HY + 0.048, 0.217, { cast: false })
    mono.scale.set(1, 1, 1)
    // chain
    const chain = add(head, new THREE.CylinderGeometry(0.007, 0.007, 0.22, 6), mat(accent, { metal: 0.85, rough: 0.2 }), 0.17, HY - 0.08, 0.205, { rot: [0, 0, -0.42], cast: false })
    chain.scale.set(1, 1, 1)
  }

  // Nose & lips
  const noseShade = '#' + new THREE.Color(skin).offsetHSL(0, 0.03, -0.055).getHexString()
  add(head, GEO.nose, mat(noseShade, { rough: 0.62 }), 0, HY + 0.005, 0.208, { cast: false })
  add(head, GEO.lips, mat(lips, { rough: 0.45 }), 0, HY - 0.072, 0.195, { scale: [1.05, 0.34, 0.34], cast: false })
  add(head, GEO.lips, mat(lips, { rough: 0.45 }), 0, HY - 0.088, 0.194, { scale: [0.8, 0.26, 0.3], cast: false })

  // Moustache & goatee
  if (extras.includes('moustache')) {
    const mc = mat(hair, { rough: 0.7 })
    add(head, GEO.sphere, mc, -0.048, HY - 0.035, 0.21, { scale: [0.075, 0.032, 0.038], rot: [0, 0, 0.3], cast: false })
    add(head, GEO.sphere, mc, 0.048, HY - 0.035, 0.21, { scale: [0.075, 0.032, 0.038], rot: [0, 0, -0.3], cast: false })
  }
  if (extras.includes('goatee')) {
    add(head, new THREE.ConeGeometry(0.05, 0.11, 8), mat(hair, { rough: 0.7 }), 0, HY - 0.18, 0.17, { rot: [Math.PI, 0, 0], scale: [1, 1, 0.6], cast: false })
  }

  // Subtle sparkle ring above targets when booped (hidden until then)
  let tranceFx = null
  if (role === 'resident') {
    tranceFx = new THREE.Group()
    tranceFx.position.set(0, 2.24, 0)
    tranceFx.visible = false
    group.add(tranceFx)
  }

  group.traverse((o) => {
    if (o.isMesh) {
      o.frustumCulled = true
    }
  })

  return {
    group,
    rig,
    parts: { legL, legR, upper, armL, armR, head, sack, sackGem, tranceFx },
    spec,
    role,
    dress,
    hairStyle,
    phase: Math.random() * Math.PI * 2,
    time: Math.random() * 6,
    boopTimer: 0,
    trance: false,
    _tranceFx: tranceFx,
  }
}

/**
 * Animate a character in place. Movement of the root is handled by the caller.
 * opts: { speed, sneaking, chase, trance, victory }
 */
export function animateCharacter(c, dt, opts = {}) {
  const { speed = 0, sneaking = false, chase = false } = opts
  const trance = opts.trance ?? c.trance
  const p = c.parts
  c.time += dt
  const t = c.time
  const k = 16

  // boop arm punch timer
  let boop = 0
  if (c.boopTimer > 0) {
    c.boopTimer = Math.max(0, c.boopTimer - dt)
    const prog = 1 - c.boopTimer / 0.4
    boop = Math.pow(Math.sin(clamp(prog, 0, 1) * Math.PI), 0.65)
  }

  if (trance) {
    const wob = Math.sin(t * 2.3)
    p.legL.rotation.x = damp(p.legL.rotation.x, 0, 10, dt)
    p.legR.rotation.x = damp(p.legR.rotation.x, 0, 10, dt)
    p.rig.position.y = damp(p.rig.position.y, wob * 0.018, 10, dt)
    p.rig.rotation.z = wob * 0.055
    p.upper.rotation.x = damp(p.upper.rotation.x, -0.04 + wob * 0.035, 8, dt)
    p.upper.rotation.z = damp(p.upper.rotation.z, Math.sin(t * 2.3 + 0.7) * 0.1, 8, dt)
    p.upper.rotation.y = damp(p.upper.rotation.y, 0, 8, dt)
    // hands clasped to cheeks, swooning
    p.armL.rotation.x = damp(p.armL.rotation.x, -2.15, 10, dt)
    p.armL.rotation.z = damp(p.armL.rotation.z, 0.62, 10, dt)
    p.armR.rotation.x = damp(p.armR.rotation.x, -2.15, 10, dt)
    p.armR.rotation.z = damp(p.armR.rotation.z, -0.62, 10, dt)
    p.head.rotation.x = damp(p.head.rotation.x, -0.1 + wob * 0.04, 8, dt)
    p.head.rotation.z = damp(p.head.rotation.z, 0.2 + wob * 0.07, 8, dt)
    p.head.rotation.y = damp(p.head.rotation.y, wob * 0.16, 8, dt)
    return
  }

  // reset trance posture
  p.head.rotation.z = damp(p.head.rotation.z, 0, 10, dt)
  p.head.rotation.x = damp(p.head.rotation.x, sneaking ? 0.08 : 0, 10, dt)
  p.armL.rotation.z = damp(p.armL.rotation.z, 0.05, 12, dt)
  p.armR.rotation.z = damp(p.armR.rotation.z, -0.05, 12, dt)
  p.rig.rotation.z = damp(p.rig.rotation.z, 0, 10, dt)

  const moving = speed > 0.08
  const gait = c.role === 'guard' ? 4.2 : 3.7
  if (moving) c.phase += dt * (gait + speed * 1.55)

  const swingAmp = moving
    ? Math.min(1, 0.45 + speed * 0.22) * (sneaking ? 0.42 : c.dress === 'gown' ? 0.26 : 0.62)
    : 0
  const sw = moving ? Math.sin(c.phase) * swingAmp : 0
  const bob = moving ? Math.abs(Math.sin(c.phase)) * (sneaking ? 0.018 : 0.038) : Math.sin(t * 1.9) * 0.012

  p.legL.rotation.x = damp(p.legL.rotation.x, sw, k, dt)
  p.legR.rotation.x = damp(p.legR.rotation.x, -sw, k, dt)

  const guardReady = c.role === 'guard' ? 0.42 + (chase ? 0.3 : 0) : 0
  let targetAL = moving ? -sw * (c.dress === 'gown' ? 0.55 : 0.9) : Math.sin(t * 1.7) * 0.055
  let targetAR = moving ? sw * (c.dress === 'gown' ? 0.55 : 0.9) : -Math.sin(t * 1.7 + 0.4) * 0.055
  if (c.role === 'guard') {
    targetAL = moving ? -sw * 0.7 : Math.sin(t * 1.7) * 0.05
    targetAR = (-guardReady + (moving ? sw * 0.28 : 0)) - 0.1
    if (chase) targetAL = moving ? -sw * 1.15 : -0.9
  }
  if (boop > 0) {
    targetAR = -boop * 2.05
    targetAL = -boop * 0.55
  }
  p.armL.rotation.x = damp(p.armL.rotation.x, targetAL, k, dt)
  p.armR.rotation.x = damp(p.armR.rotation.x, targetAR, k * 1.15, dt)

  p.rig.position.y = damp(p.rig.position.y, sneaking ? -0.105 : bob, 14, dt)
  const lean = sneaking ? 0.2 : chase ? 0.17 : moving && speed > 3.4 ? 0.08 : 0
  p.upper.rotation.x = damp(p.upper.rotation.x, lean + boop * 0.13, 12, dt)
  p.upper.rotation.z = damp(p.upper.rotation.z, moving ? Math.sin(c.phase) * 0.028 : 0, 10, dt)
  p.upper.rotation.y = damp(p.upper.rotation.y, boop * -0.24, 14, dt)

  // idle head scan for guards; gentle for others
  const headTargetY = !moving ? Math.sin(t * (c.role === 'guard' ? 0.9 : 0.55) + c.phase) * (c.role === 'guard' ? 0.32 : 0.14) : Math.sin(t * 1.5) * 0.03
  p.head.rotation.y = damp(p.head.rotation.y, headTargetY, 5, dt)
}

export function setTranceFx(char, visible) {
  const fx = char.parts.tranceFx
  if (!fx) return
  fx.visible = visible
}

export function spawnTranceHeartsFx(fx, THREEref, hearts = []) {
  // Convenience helper used by the game: fx spins using its own userData
  fx.userData.spin = (fx.userData.spin || 0) + 0.02
}

export function updateSackAppearance(char, lootCount, hasDiamond) {
  const { sack, sackGem } = char.parts
  if (!sack) return
  const target = 0.58 + lootCount * 0.1 + (hasDiamond ? 0.1 : 0)
  sack.scale.setScalar(target)
  if (sackGem) sackGem.visible = hasDiamond
}
