// ─────────────────────────────────────────────────────────────
//  BOOP! A Midnight Heist — level layout, cast & mission data
//  Axes: +x = east (screen right-ish), +z = south (toward camera)
// ─────────────────────────────────────────────────────────────

export const PALETTE = {
  ink: '#070b1e',
  navy: '#101a3d',
  navyDeep: '#0b1230',
  cream: '#f8ecd4',
  ivory: '#e7d3b1',
  ivoryLight: '#f1e2c8',
  gold: '#f2c46a',
  goldDeep: '#c9913a',
  rose: '#ff5c7a',
  burgundy: '#7c2338',
  coral: '#d4575f',
  teal: '#2c8b90',
  tealDeep: '#164e5a',
  emerald: '#2f8f6b',
  violet: '#6f5ac8',
  wood: '#6a3d26',
  woodDark: '#3d2318',
}

export const ESTATE = {
  minX: -21.25,
  maxX: 21.25,
  minZ: -22.8,
  maxZ: 25.3,
  gateZ: 15.2,
  doorZ: 7.0,
  house: { x1: -11.15, x2: 11.15, z1: -12.15, z2: 7.15 },
}

// Break-in door
export const DOOR = {
  x: 0,
  z: 7.0,
  width: 2.5,
  interact: { x: 0, z: 7.0, y: 0.9 },
  marker: { x: 0, y: 4.05, z: 7.35 },
}

// Static walls: rect footprints + visual height + finish
// kind: 'outer' (ivory stucco) | 'low' (cutaway facade) | 'partition' (interior)
export const WALLS = [
  // Outer shell
  { id: 'north', x1: -11.15, z1: -12.15, x2: 11.15, z2: -11.85, h: 2.95, kind: 'outer', cap: 'gold', sight: true },
  { id: 'west', x1: -11.15, z1: -11.85, x2: -10.85, z2: 6.85, h: 2.35, kind: 'outer', cap: 'gold', sight: true },
  { id: 'eastLow', x1: 10.85, z1: -11.85, x2: 11.15, z2: 6.85, h: 1.22, kind: 'low', cap: 'teal', sight: true },
  { id: 'southL', x1: -11.15, z1: 6.85, x2: -1.25, z2: 7.15, h: 1.2, kind: 'low', cap: 'teal', sight: true },
  { id: 'southR', x1: 1.25, z1: 6.85, x2: 11.15, z2: 7.15, h: 1.2, kind: 'low', cap: 'teal', sight: true },

  // Partitions x = -3.2 (lounge / hall / bedroom side)
  { id: 'pW1', x1: -3.32, z1: -1.1, x2: -3.08, z2: 1.4, h: 1.45, kind: 'partition', cap: 'navy', sight: true },
  { id: 'pW2', x1: -3.32, z1: 3.6, x2: -3.08, z2: 7.15, h: 1.45, kind: 'partition', cap: 'navy', sight: true },
  { id: 'pW3', x1: -3.32, z1: -6.1, x2: -3.08, z2: -1.1, h: 1.45, kind: 'partition', cap: 'navy', sight: true },
  { id: 'pW4', x1: -3.32, z1: -12.15, x2: -3.08, z2: -8.3, h: 1.45, kind: 'partition', cap: 'navy', sight: true },

  // Partitions x = +3.2 (dining / hall / study side)
  { id: 'pE1', x1: 3.08, z1: -1.1, x2: 3.32, z2: 1.4, h: 1.45, kind: 'partition', cap: 'navy', sight: true },
  { id: 'pE2', x1: 3.08, z1: 3.6, x2: 3.32, z2: 7.15, h: 1.45, kind: 'partition', cap: 'navy', sight: true },
  { id: 'pE3', x1: 3.08, z1: -6.1, x2: 3.32, z2: -1.1, h: 1.45, kind: 'partition', cap: 'navy', sight: true },
  { id: 'pE4', x1: 3.08, z1: -12.15, x2: 3.32, z2: -8.3, h: 1.45, kind: 'partition', cap: 'navy', sight: true },

  // Cross walls at z = -1 (lounge | bedroom, dining | study)
  { id: 'pN1', x1: -11.15, z1: -1.12, x2: -3.08, z2: -0.88, h: 1.45, kind: 'partition', cap: 'navy', sight: true },
  { id: 'pN2', x1: 3.08, z1: -1.12, x2: 11.15, z2: -0.88, h: 1.45, kind: 'partition', cap: 'navy', sight: true },
]

// Front hedge segments + gate pillars. These also block sight/movement.
export const HEDGE_WALLS = [
  { id: 'frontHedgeL', x1: -21.6, z1: 14.78, x2: -3.02, z2: 15.58, h: 1.5 },
  { id: 'frontHedgeR', x1: 3.02, z1: 14.78, x2: 21.6, z2: 15.58, h: 1.5 },
]

// Residents — your five boop targets
export const RESIDENTS = [
  {
    id: 'celeste',
    name: 'Celeste',
    room: 'Lounge',
    title: 'Retired opera diva',
    trinket: 'Emerald Earrings',
    value: 4200,
    dress: 'gown',
    colors: { outfit: '#1c7d63', outfitDark: '#0f4e40', hair: '#e6e1d3', skin: '#f0c6a0', lips: '#b22b46', accent: '#f2c46a', shoes: '#e9d8b8', eye: '#2b1b12' },
    path: [[-8.4, 1.45], [-4.85, 1.55], [-4.75, 4.05], [-8.2, 4.15]],
    speed: 0.82,
    wait: [1.6, 2.8],
    startIndex: 1,
  },
  {
    id: 'pierre',
    name: 'Pierre',
    room: 'Dining Room',
    title: 'Restaurant critic',
    trinket: 'Vintage Gold Watch',
    value: 3100,
    dress: 'suit',
    colors: { outfit: '#c9983f', outfitDark: '#8e6828', hair: '#2a1b14', skin: '#dba57a', lips: '#8f4036', accent: '#f7ead0', shoes: '#3a2418', eye: '#24140d' },
    path: [[4.62, 5.02], [9.68, 5.02], [9.68, 0.82], [4.62, 0.82]],
    speed: 0.78,
    wait: [1.4, 2.6],
    startIndex: 2,
    extras: ['moustache', 'bowtie'],
  },
  {
    id: 'marcel',
    name: 'Marcel',
    room: 'Gallery Hall',
    title: 'Avant-garde sculptor',
    trinket: 'Rare Sapphire Brooch',
    value: 5500,
    dress: 'suit',
    colors: { outfit: '#6547a8', outfitDark: '#45307a', hair: '#3b2c33', skin: '#c98c62', lips: '#7c3a3d', accent: '#f2c46a', shoes: '#26202e', eye: '#1c1218' },
    path: [[-1.85, -1.9], [-1.85, -9.15], [1.85, -9.15], [1.85, -1.9]],
    speed: 0.76,
    wait: [1.8, 3.0],
    startIndex: 0,
    extras: ['beret', 'glasses', 'goatee'],
  },
  {
    id: 'gigi',
    name: 'Gigi',
    room: 'Bedroom',
    title: 'Champagne heiress',
    trinket: 'Pearl Tiara',
    value: 6800,
    dress: 'dress',
    colors: { outfit: '#f08b9e', outfitDark: '#b75569', hair: '#f0cf7b', skin: '#f6d2b4', lips: '#cf355a', accent: '#fff5e2', shoes: '#fff0dd', eye: '#3a6a8d' },
    path: [[-4.95, -3.45], [-4.95, -9.6], [-7.0, -10.15], [-7.0, -5.55], [-5.6, -5.1]],
    speed: 0.84,
    wait: [1.2, 2.4],
    startIndex: 2,
    extras: ['tiara', 'waves'],
  },
  {
    id: 'basil',
    name: 'Basil',
    room: 'Study',
    title: 'Art collector & host',
    trinket: 'Signed Cufflinks',
    value: 4900,
    dress: 'suit',
    colors: { outfit: '#70273d', outfitDark: '#471626', hair: '#c8c4bd', skin: '#e3b28c', lips: '#8c4a45', accent: '#f8ead0', shoes: '#231821', eye: '#2a1d17' },
    path: [[4.7, -1.72], [9.78, -1.72], [9.78, -6.05], [4.7, -6.05]],
    speed: 0.72,
    wait: [1.7, 2.9],
    startIndex: 3,
    extras: ['moustache', 'monocle', 'bowtie'],
  },
]

export const TRINKETS_TOTAL = RESIDENTS.reduce((sum, r) => sum + r.value, 0)
export const DIAMOND_VALUE = 50000

// Security guards — patrol routes, searchlights
export const GUARDS = [
  {
    id: 'rocco',
    name: 'Rocco',
    zone: 'Front Yard',
    path: [[0, 13.85], [2.72, 12.75], [2.72, 10.3], [-2.72, 10.3], [-2.72, 12.75]],
    startIndex: 2,
    speed: 1.5,
  },
  {
    id: 'nadia',
    name: 'Nadia',
    zone: 'Grand Hall',
    path: [[0, 5.3], [0, 0.15], [1.82, -1.5], [1.82, -9.35], [-1.82, -9.35], [-1.82, -1.5], [0, 0.15]],
    startIndex: 0,
    speed: 1.42,
  },
  {
    id: 'bruno',
    name: 'Bruno',
    zone: 'Study',
    path: [[4.72, -5.65], [9.66, -5.65], [9.66, -8.35], [5.35, -8.35]],
    startIndex: 0,
    speed: 1.38,
  },
]

export const GUARD_TUNING = {
  visionRange: 7.2,
  halfAngle: 0.5, // radians (~28.6°)
  sneakFactor: 0.55,
  hiddenFactor: 0.28,
  chaseSpeed: 3.55,
  investigateSpeed: 2.2,
  returnSpeed: 1.75,
  catchRadius: 0.95,
  meterFillMin: 0.7,
  meterFillMax: 2.3,
  meterDecay: 0.34,
}

// Bushes you can duck into (passable, not colliders)
export const HIDING_SPOTS = [
  { id: 'bushE', x: 6.6, z: 12.2, r: 1.28, label: 'East hedge' },
  { id: 'bushW', x: -11.2, z: 12.85, r: 1.3, label: 'West hedge' },
  { id: 'bushNE', x: 10.4, z: 10.25, r: 1.18, label: 'Corner hedge' },
  { id: 'bushSE', x: 16.3, z: 13.55, r: 1.18, label: 'Street hedge' },
]

// Star of Ivory
export const DIAMOND = {
  x: 9.4,
  z: -10.1,
  y: 1.62,
  markerY: 2.5,
  value: DIAMOND_VALUE,
  holdTime: 1.15,
}

// Getaway van (Fleur)
export const VAN = {
  x: 7.45,
  z: 20.8,
  interactX: 7.45,
  interactZ: 20.4,
  radius: 3.25,
  markerY: 2.75,
}

export const PLAYER_START = { x: 0.2, z: 16.5, yaw: -2.64 }

// Hiding/nav metadata for room labels
export const ROOM_ZONES = [
  { id: 'front', label: 'FRONT WALK', x1: -22, z1: 15.2, x2: 22, z2: 26 },
  { id: 'yard', label: 'FRONT GARDEN', x1: -21.5, z1: -22.8, x2: 21.5, z2: 15.2, excludeHouse: true },
  { id: 'lounge', label: 'LOUNGE', x1: -10.85, z1: -0.9, x2: -3.2, z2: 6.85 },
  { id: 'dining', label: 'DINING ROOM', x1: 3.2, z1: -0.9, x2: 10.85, z2: 6.85 },
  { id: 'bedroom', label: 'BEDROOM', x1: -10.85, z1: -11.85, x2: -3.2, z2: -0.9 },
  { id: 'study', label: 'STUDY', x1: 3.2, z1: -11.85, x2: 10.85, z2: -0.9 },
  { id: 'hall', label: 'GRAND HALL', x1: -3.2, z1: -11.85, x2: 3.2, z2: 6.85 },
]

// Every rectangular collider that is not a wall (furniture, vehicles, props, bounds)
export const PROP_COLLIDERS = [
  // World bounds
  { id: 'boundW', x1: -24, z1: -26, x2: -21.3, z2: 27 },
  { id: 'boundE', x1: 21.3, z1: -26, x2: 24, z2: 27 },
  { id: 'boundN', x1: -24, z1: -25.2, x2: 24, z2: -22.82 },
  { id: 'boundS', x1: -24, z1: 25.32, x2: 24, z2: 28 },

  // Gate pillars
  { id: 'gateL', x1: -3.08, z1: 14.9, x2: -2.42, z2: 15.56 },
  { id: 'gateR', x1: 2.42, z1: 14.9, x2: 3.08, z2: 15.56 },

  // Front yard
  { id: 'fountain', x1: -8.2, z1: 9.4, x2: -5.0, z2: 12.4 },
  { id: 'gardenFountain', x1: -17.35, z1: 3.25, x2: -15.25, z2: 5.35 },
  { id: 'topiaryL', x1: -4.18, z1: 8.02, x2: -3.42, z2: 8.78 },
  { id: 'topiaryR', x1: 3.42, z1: 8.02, x2: 4.18, z2: 8.78 },
  { id: 'bollard1', x1: -2.42, z1: 13.42, x2: -2.08, z2: 13.76 },
  { id: 'bollard2', x1: 2.08, z1: 13.42, x2: 2.42, z2: 13.76 },
  { id: 'bollard3', x1: -2.42, z1: 9.3, x2: -2.08, z2: 9.64 },
  { id: 'bollard4', x1: 2.08, z1: 9.3, x2: 2.42, z2: 9.64 },

  // Pool water + street
  { id: 'pool', x1: 13.1, z1: -0.3, x2: 19.4, z2: 5.9 },
  { id: 'van', x1: 5.0, z1: 19.62, x2: 9.9, z2: 21.98 },
  { id: 'parkedCar', x1: -15.4, z1: 19.6, x2: -11.1, z2: 21.4 },
  { id: 'lamppost1', x1: -8.78, z1: 16.42, x2: -8.22, z2: 16.98 },
  { id: 'lamppost2', x1: 13.22, z1: 16.42, x2: 13.78, z2: 16.98 },

  // Lounge
  { id: 'fireplace', x1: -10.88, z1: 2.02, x2: -10.08, z2: 4.38 },
  { id: 'sofa', x1: -8.1, z1: 4.9, x2: -4.4, z2: 6.22 },
  { id: 'coffeeTable', x1: -7.42, z1: 2.08, x2: -5.28, z2: 3.16 },
  { id: 'armchair', x1: -10.12, z1: -0.55, x2: -8.34, z2: 0.58 },
  { id: 'loungeLamp', x1: -4.08, z1: 6.06, x2: -3.56, z2: 6.58 },

  // Dining
  { id: 'diningTable', x1: 5.4, z1: 2.3, x2: 9.0, z2: 4.0 },
  { id: 'chairS1', x1: 5.94, z1: 4.08, x2: 6.56, z2: 4.64 },
  { id: 'chairS2', x1: 6.89, z1: 4.08, x2: 7.51, z2: 4.64 },
  { id: 'chairS3', x1: 7.84, z1: 4.08, x2: 8.46, z2: 4.64 },
  { id: 'chairN1', x1: 5.94, z1: 1.66, x2: 6.56, z2: 2.22 },
  { id: 'chairN2', x1: 6.89, z1: 1.66, x2: 7.51, z2: 2.22 },
  { id: 'chairN3', x1: 7.84, z1: 1.66, x2: 8.46, z2: 2.22 },
  { id: 'sideboard', x1: 10.14, z1: 1.82, x2: 10.88, z2: 4.58 },

  // Bedroom
  { id: 'bed', x1: -10.88, z1: -9.25, x2: -8.02, z2: -6.95 },
  { id: 'bedsideN', x1: -10.88, z1: -10.72, x2: -9.98, z2: -9.92 },
  { id: 'bedsideS', x1: -10.88, z1: -6.0, x2: -9.98, z2: -5.2 },
  { id: 'wardrobe', x1: -4.25, z1: -4.75, x2: -3.3, z2: -2.05 },
  { id: 'vanity', x1: -5.5, z1: -11.9, x2: -3.85, z2: -11.02 },

  // Study
  { id: 'desk', x1: 5.42, z1: -3.84, x2: 8.58, z2: -2.46 },
  { id: 'deskChair', x1: 6.52, z1: -4.86, x2: 7.48, z2: -3.84 },
  { id: 'bookshelf', x1: 3.84, z1: -11.9, x2: 7.94, z2: -11.02 },
  { id: 'pedestal', x1: 9.02, z1: -10.48, x2: 9.78, z2: -9.72 },
  { id: 'globe', x1: 9.82, z1: -4.98, x2: 10.48, z2: -4.32 },

  // Hall / foyer
  { id: 'console', x1: 2.7, z1: 4.38, x2: 3.08, z2: 5.62 },
  { id: 'palmL', x1: -3.1, z1: -0.1, x2: -2.52, z2: 0.5 },
  { id: 'palmR', x1: 2.52, z1: -0.1, x2: 3.1, z2: 0.5 },
  { id: 'statue', x1: -0.62, z1: -11.16, x2: 0.62, z2: -9.94 },

  // Left garden bench
  { id: 'gardenBench', x1: -18.8, z1: 0.62, x2: -16.4, z2: 1.3 },
]

// helper: which room label is at a given position?
export function zoneAt(x, z) {
  for (const zone of ROOM_ZONES) {
    if (x >= zone.x1 && x <= zone.x2 && z >= zone.z1 && z <= zone.z2) {
      if (zone.excludeHouse && x > -11.3 && x < 11.3 && z > -12.3 && z < 7.4) continue
      return zone.label
    }
  }
  return 'THE GROUNDS'
}

export function circleHitsRect(x, z, r, rect) {
  const nx = Math.max(rect.x1, Math.min(x, rect.x2))
  const nz = Math.max(rect.z1, Math.min(z, rect.z2))
  const dx = x - nx
  const dz = z - nz
  return dx * dx + dz * dz < r * r
}

export function resolveCircleRects(pos, r, colliders) {
  // Push a circle {x,z} out of active rectangle colliders; a couple of passes handles corners.
  for (let pass = 0; pass < 2; pass++) {
    for (const rect of colliders) {
      if (rect.active === false) continue
      if (pos.x < rect.x1 - r || pos.x > rect.x2 + r || pos.z < rect.z1 - r || pos.z > rect.z2 + r) continue
      const nx = Math.max(rect.x1, Math.min(pos.x, rect.x2))
      const nz = Math.max(rect.z1, Math.min(pos.z, rect.z2))
      let dx = pos.x - nx
      let dz = pos.z - nz
      const d2 = dx * dx + dz * dz
      if (d2 >= r * r) continue
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2)
        const push = r - d
        pos.x += (dx / d) * push
        pos.z += (dz / d) * push
      } else {
        // Center is inside the rect: push out through the nearest side
        const left = pos.x - rect.x1
        const right = rect.x2 - pos.x
        const top = pos.z - rect.z1
        const bottom = rect.z2 - pos.z
        const m = Math.min(left, right, top, bottom)
        if (m === left) pos.x = rect.x1 - r
        else if (m === right) pos.x = rect.x2 + r
        else if (m === top) pos.z = rect.z1 - r
        else pos.z = rect.z2 + r
      }
    }
  }
  return pos
}

// 2D segment vs rect (for line-of-sight)
export function segmentBlocked(x1, z1, x2, z2, rects) {
  const dx = x2 - x1
  const dz = z2 - z1
  for (const rect of rects) {
    if (rect.active === false || rect.sight === false) continue
    // slightly inflate so grazing walls still block
    const minX = rect.x1 - 0.02
    const maxX = rect.x2 + 0.02
    const minZ = rect.z1 - 0.02
    const maxZ = rect.z2 + 0.02
    let tmin = 0
    let tmax = 1
    if (Math.abs(dx) < 1e-9) {
      if (x1 < minX || x1 > maxX) continue
    } else {
      let t1 = (minX - x1) / dx
      let t2 = (maxX - x1) / dx
      if (t1 > t2) [t1, t2] = [t2, t1]
      tmin = Math.max(tmin, t1)
      tmax = Math.min(tmax, t2)
      if (tmin > tmax) continue
    }
    if (Math.abs(dz) < 1e-9) {
      if (z1 < minZ || z1 > maxZ) continue
    } else {
      let t1 = (minZ - z1) / dz
      let t2 = (maxZ - z1) / dz
      if (t1 > t2) [t1, t2] = [t2, t1]
      tmin = Math.max(tmin, t1)
      tmax = Math.min(tmax, t2)
      if (tmin > tmax) continue
    }
    return true
  }
  return false
}

export function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

export function dampAngle(current, target, lambda, dt) {
  let diff = target - current
  while (diff > Math.PI) diff -= Math.PI * 2
  while (diff < -Math.PI) diff += Math.PI * 2
  return current + diff * (1 - Math.exp(-lambda * dt))
}

export function formatMoney(n) {
  return '$' + Math.round(n).toLocaleString('en-US')
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds))
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v))
}
