// Builds Willow Court: a moonlit cul-de-sac of open-front dollhouse homes, plus
// colliders, sight blockers, loot, residents and the pathfinding grid.
import * as THREE from '../vendor/three.module.min.js';
import {
  mat, ball, cyl, box, softBox, place, glowSprite, makePlaqueTexture,
  createLootModel, createVan, createCitizen, createBubble, cylinderGeo,
} from './models.js';

export const WORLD_BOUNDS = { minX: -27.0, maxX: 27.1, minZ: -12.1, maxZ: 18.85 };
export const FRONT_Z = 0.2;
export const HOUSE_DEPTH = 7.5;
export const HOUSE_HALF = 5.5;

const TAU = Math.PI * 2;
const UNIT_SPHERE = new THREE.SphereGeometry(1, 16, 12);

// ---------- House & resident definitions ----------
const HOUSE_DEFS = [
  {
    id: 'rosewood', name: 'Rosewood', plaque: 'ROSEWOOD', hx: -14.5, mirror: 1,
    exterior: '#8f3e59', exteriorDark: '#692b43', trim: '#ffe4cb', interior: '#efd3c3', interiorAccent: '#d5a39c',
    floor: '#7a5340', floorLine: '#5b3a2c', tileA: '#e9d8c2', tileB: '#b06a68',
    door: '#2e6b70', doorTrim: '#ffe4cb', wood: '#7a4e36', woodDark: '#543322',
    sofa: '#c65f76', sofaDark: '#9a3e56', cushion: '#f5c56d', blanket: '#b64a67', blanketTrim: '#ffe2d1',
    rug: ['#78283f', '#e8b86a', '#2e7977'], flower: ['#ff7a9c', '#ffd36e', '#ffb6c7'], leaf: '#3d8b6f',
    lawn: '#1d3d3c', cabinet: '#2f7573', kitchenWall: '#6fc2b6',
    resident: {
      name: 'Mabel', skin: '#f0c29f', skinWarm: '#dc9e7d', hairColor: '#d4d7e4', robe: '#8868ad',
      stripe: '#f7e9cc', trim: '#fff1dd', belt: '#573b75', slipper: '#ff9eb5', lip: '#b43b5c',
      accentA: '#ffb1c8', accentB: '#a9d9f2', glass: '#e6b95c', style: 'curlers', scale: 0.95, width: 1.06,
      title: 'the retired librarian',
    },
    loot: [
      { id: 'locket', name: 'Rose Gold Locket', kind: 'locket', value: 150, lx: -3.2, lz: -1.55, ly: 0.72, room: 'the coffee table' },
      { id: 'pearls', name: 'Pearl Strand', kind: 'pearls', value: 200, lx: 1.27, lz: -5.35, ly: 1.19, room: 'the bedroom dresser' },
    ],
  },
  {
    id: 'marigold', name: 'Marigold', plaque: 'MARIGOLD', hx: 0, mirror: -1,
    exterior: '#d39a3c', exteriorDark: '#a36f26', trim: '#fff0cf', interior: '#24395e', interiorAccent: '#1b2e4f',
    floor: '#c49f6e', floorLine: '#9f7c50', tileA: '#f0e0c4', tileB: '#2f5d78',
    door: '#1f4f5e', doorTrim: '#fff0cf', wood: '#a9794e', woodDark: '#714b2c',
    sofa: '#3a7d8b', sofaDark: '#285c68', cushion: '#f4c15b', blanket: '#d68d35', blanketTrim: '#fff0cf',
    rug: ['#1d425b', '#e8c16e', '#c8664f'], flower: ['#ffd15c', '#ff9f5a', '#fff0b0'], leaf: '#3e8d71',
    lawn: '#1f3f3b', cabinet: '#e8d5b5', kitchenWall: '#3a6b8a',
    resident: {
      name: 'Theo', skin: '#d9a077', skinWarm: '#c08660', hairColor: '#5c3a2a', robe: '#2d7f86',
      stripe: '#f6e2bb', trim: '#fff1dd', belt: '#163d4a', slipper: '#8b5a3c', lip: '#8d4c42',
      capColor: '#315e9e', accentA: '#ffcf7a', accentB: '#9ad7ef', glass: '#e6b95c', style: 'cap', scale: 1.06, width: 1.13,
      title: 'the enthusiastic gardener',
    },
    loot: [
      { id: 'watch', name: 'Golden Pocket Watch', kind: 'watch', value: 175, lx: 4.96, lz: -2.35, ly: 1.1, room: 'the kitchen counter' },
      { id: 'brooch', name: 'Ruby Brooch', kind: 'brooch', value: 225, lx: 1.27, lz: -5.35, ly: 1.19, room: 'the bedroom dresser' },
    ],
  },
  {
    id: 'juniper', name: 'Juniper', plaque: 'JUNIPER', hx: 14.5, mirror: 1,
    exterior: '#2f796b', exteriorDark: '#20594f', trim: '#ffeed6', interior: '#eadcc8', interiorAccent: '#d3bea6',
    floor: '#6e5c4f', floorLine: '#57463b', tileA: '#eadbc4', tileB: '#4d7c79',
    door: '#4a2b50', doorTrim: '#ffeed6', wood: '#6b4d3c', woodDark: '#473125',
    sofa: '#7a4b8f', sofaDark: '#5a3270', cushion: '#f0b968', blanket: '#3c8e82', blanketTrim: '#ffe2d0',
    rug: ['#3c6a66', '#f0cb8a', '#8e3d63'], flower: ['#a78bfa', '#8fe3d0', '#ffd36e'], leaf: '#36836f',
    lawn: '#1c3a42', cabinet: '#7b4b8c', kitchenWall: '#d8b25e',
    resident: {
      name: 'Juniper', skin: '#9a6244', skinWarm: '#7c4b31', hairColor: '#d5673a', robe: '#d6a037',
      stripe: '#fff0cf', trim: '#fff1dd', belt: '#6a3c77', slipper: '#9d6ad1', lip: '#8f3147',
      accentA: '#ff8fae', accentB: '#7cc6e8', bonnetColor: '#7e4aa0', glass: '#eac56b', style: 'bonnet', scale: 0.99, width: 1.0,
      title: 'the night-owl potter',
    },
    loot: [
      { id: 'ring', name: 'Emerald Ring', kind: 'ring', value: 190, lx: -3.2, lz: -1.55, ly: 0.72, room: 'the coffee table' },
      { id: 'tiara', name: 'Moonstone Tiara', kind: 'tiara', value: 260, lx: 1.27, lz: -5.35, ly: 1.19, room: 'the bedroom dresser' },
    ],
  },
];

const RESIDENT_LOCAL = {
  bedCenter: { x: 4.24, z: -5.72 },
  lying: { x: 4.24, z: -4.95, y: 0.8 },
  stand: { x: 2.34, z: -5.25 },
  boop: { x: 3.94, z: -5.5 },
};

// ---------- Material & texture helpers ----------
const matCache = new Map();
function wmat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) matCache.set(key, mat(color, opts));
  return matCache.get(key);
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function woodFloorTexture(base, line) {
  const tex = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const shade = r % 2 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.035)';
      g.fillStyle = shade; g.fillRect(0, r * rh, w, rh);
      g.strokeStyle = line; g.lineWidth = 3; g.globalAlpha = 0.75;
      g.beginPath(); g.moveTo(0, r * rh); g.lineTo(w, r * rh); g.stroke();
      const offset = (r % 2) * 150 + (r % 3) * 36;
      for (let x = offset; x < w; x += 260) {
        g.beginPath(); g.moveTo(x, r * rh); g.lineTo(x, (r + 1) * rh); g.stroke();
      }
      g.globalAlpha = 0.14; g.strokeStyle = '#fff3df'; g.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) {
        const yy = r * rh + 9 + k * (rh / 4.6);
        g.beginPath(); g.moveTo((k * 97 + r * 43) % w, yy); g.bezierCurveTo(w * 0.35, yy + 4, w * 0.65, yy - 4, w, yy + 2); g.stroke();
      }
      g.globalAlpha = 1;
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1.8);
  return tex;
}

function checkerTexture(a, b) {
  const tex = canvasTexture(256, 256, (g, w, h) => {
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? a : b;
      g.fillRect(x * s, y * s, s, s);
    }
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 2;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1.7);
  return tex;
}

function artTexture(def, variant) {
  return canvasTexture(256, 320, (g, w, h) => {
    g.fillStyle = def.cream; g.fillRect(0, 0, w, h);
    const pal = [def.sofa, def.cushion, def.rug[2], def.blanket, def.kitchenWall, def.lawn];
    if (variant === 0) {
      g.fillStyle = pal[2]; g.fillRect(24, 24, w - 48, h - 48);
      g.fillStyle = pal[0]; g.beginPath(); g.arc(128, 150, 68, 0, Math.PI * 2); g.fill();
      g.fillStyle = pal[1]; g.beginPath(); g.arc(156, 132, 44, 0, Math.PI * 2); g.fill();
      g.fillStyle = def.cream; g.fillRect(40, 214, 176, 10); g.fillRect(40, 238, 120, 8);
    } else if (variant === 1) {
      g.fillStyle = pal[1]; g.fillRect(0, 0, w, h * 0.55);
      g.fillStyle = pal[0]; g.beginPath(); g.moveTo(0, h * 0.58); g.quadraticCurveTo(80, 118, 160, 182); g.quadraticCurveTo(210, 220, 256, 190); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
      g.fillStyle = pal[3]; g.beginPath(); g.arc(182, 76, 30, 0, Math.PI * 2); g.fill();
      g.strokeStyle = def.cream; g.lineWidth = 7; g.strokeRect(14, 14, w - 28, h - 28);
    } else {
      for (let i = 0; i < 7; i++) {
        g.fillStyle = pal[i % pal.length];
        g.beginPath(); g.ellipse(60 + (i % 3) * 68, 72 + i * 34, 40, 55, i * 0.6, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 0.78;
      }
      g.globalAlpha = 1; g.strokeStyle = def.cream; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
    }
  });
}

function tvTexture() {
  return canvasTexture(384, 216, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1a2a5c'); sky.addColorStop(0.6, '#56307b'); sky.addColorStop(1, '#c25b7a');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(300, 52, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#14152e';
    const bs = [[12, 108, 46, 108], [62, 132, 38, 84], [104, 96, 54, 120], [164, 140, 34, 76], [202, 112, 58, 104], [264, 150, 40, 66], [308, 100, 64, 116]];
    for (const [x, y, ww, hh] of bs) g.fillRect(x, y, ww, hh);
    g.fillStyle = '#ffd77a';
    for (let i = 0; i < 38; i++) g.fillRect(20 + ((i * 47) % 350), 130 + ((i * 29) % 78), 5, 6);
    g.fillStyle = 'rgba(255,255,255,0.07)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(140, 0); g.lineTo(40, h); g.lineTo(0, h); g.fill();
  });
}

function windowTexture() {
  return canvasTexture(192, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0e1b4a'); gr.addColorStop(0.55, '#2a3374'); gr.addColorStop(1, '#5e3f7d');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(255,244,220,${0.35 + (i % 3) * 0.2})`; g.fillRect((i * 37) % w, (i * 23) % 70, 2, 2); }
    g.fillStyle = '#ffe7a6'; g.beginPath(); g.arc(146, 34, 15, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,231,166,0.2)'; g.beginPath(); g.arc(146, 34, 27, 0, Math.PI * 2); g.fill();
  });
}

// ==========================================================================
// Pathfinding grid (0.4m cells, 8-way A* with path smoothing)
// ==========================================================================
class NavGrid {
  constructor(colliders) {
    this.cell = 0.4;
    this.originX = -27.6;
    this.originZ = -12.8;
    this.cols = 138;
    this.rows = 80;
    this.radius = 0.34;
    this.colliders = colliders;
    this.grid = new Uint8Array(this.cols * this.rows);
    this.rebuild();
  }
  idx(ix, iz) { return iz * this.cols + ix; }
  inBounds(ix, iz) { return ix >= 0 && iz >= 0 && ix < this.cols && iz < this.rows; }
  rebuild() {
    const { cols, rows, cell, originX, originZ, radius } = this;
    const active = this.colliders.filter((c) => c.active !== false);
    const pad = 0.38;
    for (let iz = 0; iz < rows; iz++) {
      for (let ix = 0; ix < cols; ix++) {
        const x = originX + (ix + 0.5) * cell;
        const z = originZ + (iz + 0.5) * cell;
        let blocked = x < WORLD_BOUNDS.minX + pad || x > WORLD_BOUNDS.maxX - pad || z < WORLD_BOUNDS.minZ + pad || z > WORLD_BOUNDS.maxZ - pad;
        if (!blocked) {
          for (let i = 0; i < active.length; i++) {
            const c = active[i];
            if (x > c.minX - radius && x < c.maxX + radius && z > c.minZ - radius && z < c.maxZ + radius) { blocked = true; break; }
          }
        }
        this.grid[iz * cols + ix] = blocked ? 1 : 0;
      }
    }
  }
  cellOf(x, z) {
    return {
      ix: Math.min(this.cols - 1, Math.max(0, Math.floor((x - this.originX) / this.cell))),
      iz: Math.min(this.rows - 1, Math.max(0, Math.floor((z - this.originZ) / this.cell))),
    };
  }
  freeCell(ix, iz) { return this.inBounds(ix, iz) && this.grid[this.idx(ix, iz)] === 0; }
  centerOf(ix, iz) { return { x: this.originX + (ix + 0.5) * this.cell, z: this.originZ + (iz + 0.5) * this.cell }; }
  freeAt(x, z) { const { ix, iz } = this.cellOf(x, z); return this.freeCell(ix, iz); }
  nearestOpen(ix, iz) {
    if (this.freeCell(ix, iz)) return { ix, iz, exact: true };
    for (let r = 1; r <= 9; r++) {
      let best = null, bestD = Infinity;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const nx = ix + dx, nz = iz + dz;
        if (this.freeCell(nx, nz)) {
          const d = dx * dx + dz * dz;
          if (d < bestD) { bestD = d; best = { ix: nx, iz: nz, exact: false }; }
        }
      }
      if (best) return best;
    }
    return null;
  }
  lineClear(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.14));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (!this.freeAt(ax + dx * t, az + dz * t)) return false;
    }
    return true;
  }
  findPath(sx, sz, tx, tz) {
    const startC = this.cellOf(sx, sz), goalC = this.cellOf(tx, tz);
    const start = this.nearestOpen(startC.ix, startC.iz);
    const goal = this.nearestOpen(goalC.ix, goalC.iz);
    if (!start || !goal) return [];
    if (start.ix === goal.ix && start.iz === goal.iz) {
      return (start.exact && goal.exact) ? [{ x: tx, z: tz }] : [this.centerOf(goal.ix, goal.iz)];
    }
    const cols = this.cols, rows = this.rows;
    const total = cols * rows;
    const gScore = new Float32Array(total).fill(Infinity);
    const came = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const heapF = [], heapI = [];
    const push = (f, i) => {
      let k = heapF.length; heapF.push(f); heapI.push(i);
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (heapF[p] <= heapF[k]) break;
        [heapF[p], heapF[k]] = [heapF[k], heapF[p]]; [heapI[p], heapI[k]] = [heapI[k], heapI[p]];
        k = p;
      }
    };
    const pop = () => {
      const topI = heapI[0];
      const lastF = heapF.pop(), lastI = heapI.pop();
      if (heapF.length) {
        heapF[0] = lastF; heapI[0] = lastI;
        let k = 0;
        for (;;) {
          const l = k * 2 + 1, r = l + 1; let m = k;
          if (l < heapF.length && heapF[l] < heapF[m]) m = l;
          if (r < heapF.length && heapF[r] < heapF[m]) m = r;
          if (m === k) break;
          [heapF[m], heapF[k]] = [heapF[k], heapF[m]]; [heapI[m], heapI[k]] = [heapI[k], heapI[m]];
          k = m;
        }
      }
      return topI;
    };
    const h = (ix, iz) => {
      const dx = Math.abs(ix - goal.ix), dz = Math.abs(iz - goal.iz);
      return (dx + dz) + (Math.SQRT2 - 2) * Math.min(dx, dz);
    };
    const sIdx = this.idx(start.ix, start.iz), gIdx = this.idx(goal.ix, goal.iz);
    gScore[sIdx] = 0;
    push(h(start.ix, start.iz), sIdx);
    let found = false;
    while (heapI.length) {
      const cur = pop();
      if (closed[cur]) continue;
      closed[cur] = 1;
      if (cur === gIdx) { found = true; break; }
      const cx = cur % cols, cz = (cur / cols) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = cx + dx, nz = cz + dz;
        if (!this.freeCell(nx, nz)) continue;
        if (dx && dz && (!this.freeCell(cx + dx, cz) || !this.freeCell(cx, cz + dz))) continue;
        const ni = this.idx(nx, nz);
        if (closed[ni]) continue;
        const step = dx && dz ? Math.SQRT2 : 1;
        const ng = gScore[cur] + step;
        if (ng < gScore[ni]) {
          gScore[ni] = ng; came[ni] = cur;
          push(ng + h(nx, nz), ni);
        }
      }
    }
    if (!found) return [];
    const rev = [];
    for (let cur = gIdx; cur !== -1; cur = came[cur]) rev.push(cur);
    rev.reverse();
    let pts = rev.map((i) => this.centerOf(i % cols, (i / cols) | 0));
    // Optionally use the exact start/target points when they are safely walkable.
    if (this.freeAt(sx, sz)) pts[0] = { x: sx, z: sz }; else pts.unshift({ x: sx, z: sz });
    if (goal.exact) {
      // Check the target's cell is open; we still line-test below.
      if (pts.length > 1 && !this.lineClear(pts[pts.length - 2].x, pts[pts.length - 2].z, tx, tz)) {
        // leave cell-center goal
      } else pts[pts.length - 1] = { x: tx, z: tz };
    }
    // Greedy string-pulling.
    const out = [];
    let i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !this.lineClear(pts[i].x, pts[i].z, pts[j].x, pts[j].z)) j--;
      out.push(pts[j]);
      i = j;
    }
    return out;
  }
}

// ==========================================================================
// World assembly
// ==========================================================================
const BULB_GEO = new THREE.SphereGeometry(0.078, 10, 8);
const BULB_COLORS = [0xffd98a, 0xff8fa8, 0x8fe9d8, 0xffe9b8];

function makeTree(scale = 1, tint = 0, shadow = true) {
  const g = new THREE.Group();
  const leafPalette = ['#1b4a45', '#245a50', '#1a3f4d', '#2c6458', '#215250'];
  const leafCol = leafPalette[tint % leafPalette.length];
  const trunk = cyl(0.22, 0.34, 2.3, wmat('#3d2d2d', { rough: 0.95 }), 9);
  trunk.position.y = 1.15; trunk.castShadow = shadow; g.add(trunk);
  // little root flare + a branch
  const flare = cyl(0.34, 0.46, 0.34, wmat('#352727', { rough: 0.95 }), 9); flare.position.y = 0.17; g.add(flare);
  const branch = cyl(0.09, 0.13, 1.2, wmat('#3d2d2d', { rough: 0.95 }), 7); branch.position.set(0.4, 2.35, 0.05); branch.rotation.z = -0.6; g.add(branch);
  const blobs = [
    [0, 3.45, 0, 1.45, 1.2, 1.35, leafCol],
    [-0.95, 3.0, 0.25, 1.02, 0.88, 0.98, leafCol],
    [0.95, 3.15, -0.15, 1.06, 0.9, 1.0, leafPalette[(tint + 1) % 5]],
    [0.22, 4.25, 0.18, 0.98, 0.86, 0.95, leafPalette[(tint + 3) % 5]],
    [-0.3, 3.25, 0.82, 0.92, 0.8, 0.9, leafPalette[(tint + 2) % 5]],
    [0.35, 3.25, -0.82, 0.95, 0.82, 0.9, leafPalette[(tint + 4) % 5]],
  ];
  for (const [x, y, z, sx, sy, sz, col] of blobs) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), wmat(col, { rough: 0.94, flatShading: true }));
    b.position.set(x, y, z); b.scale.set(sx, sy, sz);
    b.rotation.set(tint * 0.3, y, z * 0.2);
    b.castShadow = shadow; b.receiveShadow = true;
    g.add(b);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeBush(scale = 1, tint = 0) {
  const g = new THREE.Group();
  const palette = ['#1e5148', '#27604f', '#1b4755', '#2e6a59'];
  const blobs = [[0, 0.45, 0, 0.72, 0.58, 0.66], [-0.55, 0.36, 0.1, 0.5, 0.42, 0.5], [0.52, 0.4, -0.08, 0.56, 0.46, 0.52]];
  blobs.forEach(([x, y, z, sx, sy, sz], i) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), wmat(palette[(tint + i) % 4], { rough: 0.95, flatShading: true }));
    b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.castShadow = true; b.receiveShadow = true;
    g.add(b);
  });
  g.scale.setScalar(scale);
  return g;
}

function makeStreetLamp() {
  const g = new THREE.Group();
  const iron = wmat('#1a1c2f', { rough: 0.55, metal: 0.45 });
  const base = cyl(0.24, 0.34, 0.55, iron, 10); base.position.y = 0.275; g.add(base);
  const collar = cyl(0.17, 0.22, 0.16, iron, 10); collar.position.y = 0.62; g.add(collar);
  const pole = cyl(0.075, 0.11, 3.5, iron, 10); pole.position.y = 2.3; g.add(pole);
  const curl = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.055, 7, 18, Math.PI * 0.85), iron);
  curl.position.set(0.0, 4.06, 0); curl.rotation.z = Math.PI * 0.08; g.add(curl);
  // lantern hangs from a short arm
  const arm = cyl(0.055, 0.06, 0.8, iron, 8); arm.rotation.z = Math.PI / 2; arm.position.set(0.32, 4.28, 0); g.add(arm);
  const cap = cyl(0.06, 0.27, 0.2, iron, 8); cap.position.set(0.72, 4.24, 0); g.add(cap);
  const glass = cyl(0.21, 0.15, 0.42, wmat('#ffe2a6', { rough: 0.3, emissive: '#ffbe63', emissiveIntensity: 1.8 }), 8); glass.position.set(0.72, 3.94, 0); g.add(glass);
  const bottom = cyl(0.14, 0.05, 0.1, iron, 8); bottom.position.set(0.72, 3.69, 0); g.add(bottom);
  const bulb = ball(wmat('#fff3cf', { emissive: '#ffe1a0', emissiveIntensity: 2.6 }), 0.13, 0.15, 0.13); bulb.position.set(0.72, 3.94, 0); bulb.castShadow = false; g.add(bulb);
  const glow = glowSprite(0xffce7a, 3.4, 0.55); glow.position.set(0.72, 3.92, 0.05); g.add(glow);
  const glow2 = glowSprite(0xffe3af, 1.15, 0.8); glow2.position.set(0.72, 3.94, 0.08); g.add(glow2);
  return g;
}

function makeLanternGlowTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, '#fff7e0'); gr.addColorStop(0.45, '#f7e5bd'); gr.addColorStop(0.8, '#c7b38c'); gr.addColorStop(1, '#928369');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(124,104,82,0.25)';
    for (const [x, y, r] of [[78, 92, 26], [170, 74, 16], [154, 158, 32], [90, 182, 14]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  });
}

export function buildWorld(scene) {
  const world = {
    houses: [], residents: [], lootItems: [], colliders: [], sightBlockers: [],
    exit: { x: 24.1, z: 11.2, radius: 2.1, ready: false },
    bounds: WORLD_BOUNDS, acolytes: [],
  };
  const { colliders, sightBlockers } = world;

  scene.fog = new THREE.FogExp2(0x111634, 0.0072);

  // ---------- Sky dome, stars, moon ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      cTop: { value: new THREE.Color('#040716') }, cMid: { value: new THREE.Color('#141843') },
      cHorizon: { value: new THREE.Color('#5a2f64') }, cGlow: { value: new THREE.Color('#c05675') },
    },
    vertexShader: 'varying vec3 vDir; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vDir = normalize(wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cHorizon; uniform vec3 cGlow; varying vec3 vDir; void main(){ float h = clamp(vDir.y, -1.0, 1.0); vec3 col = mix(cHorizon, cMid, smoothstep(0.0, 0.26, h)); col = mix(col, cTop, smoothstep(0.2, 0.78, h)); float band = exp(-pow((h - 0.03) * 9.0, 2.0)); col = mix(col, cGlow, band * 0.34); if (h < 0.0) col = mix(cHorizon, cMid * 0.4, smoothstep(0.0, -0.3, h)); gl_FragColor = vec4(col, 1.0); }',
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 20), skyMat);
  sky.renderOrder = -20;
  scene.add(sky);

  const starGeo = new THREE.BufferGeometry();
  const starCount = 460;
  const sPos = new Float32Array(starCount * 3), sCol = new Float32Array(starCount * 3);
  const cA = new THREE.Color('#fff4dc'), cB = new THREE.Color('#a8c8ff'), cC = new THREE.Color('#ffd0df');
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.08 + Math.random() * 0.92);
    const r = 150 + Math.random() * 10;
    sPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    sPos[i * 3 + 1] = Math.cos(phi) * r;
    sPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    const c = Math.random() < 0.7 ? cA : Math.random() < 0.6 ? cB : cC;
    const b = 0.55 + Math.random() * 0.45;
    sCol[i * 3] = c.r * b; sCol[i * 3 + 1] = c.g * b; sCol[i * 3 + 2] = c.b * b;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const starMat = new THREE.PointsMaterial({ size: 1.35, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, fog: false });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  // Moon with halo
  const moonPos = new THREE.Vector3(34, 29, -82);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5.0, 28, 20), new THREE.MeshBasicMaterial({ map: makeLanternGlowTexture(), color: 0xfff3d4, fog: false }));
  moon.position.copy(moonPos); scene.add(moon);
  const moonHalo = glowSprite(0xffdfae, 36, 0.42); moonHalo.position.copy(moonPos).add(new THREE.Vector3(0, 0, 1)); moonHalo.material.fog = false; scene.add(moonHalo);
  const moonHalo2 = glowSprite(0xfff1cc, 15, 0.55); moonHalo2.position.copy(moonPos).add(new THREE.Vector3(0, 0, 1.5)); moonHalo2.material.fog = false; scene.add(moonHalo2);

  // ---------- Lighting ----------
  scene.add(new THREE.HemisphereLight(0x7686e8, 0x1c1436, 1.15));
  const moonLight = new THREE.DirectionalLight(0xb8c8ff, 2.0);
  moonLight.position.set(-16, 26, 14);
  moonLight.target.position.set(0, 0, -1);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  moonLight.shadow.camera.left = -32; moonLight.shadow.camera.right = 32;
  moonLight.shadow.camera.top = 28; moonLight.shadow.camera.bottom = -24;
  moonLight.shadow.camera.near = 2; moonLight.shadow.camera.far = 70;
  moonLight.shadow.bias = -0.0007;
  moonLight.shadow.normalBias = 0.03;
  scene.add(moonLight, moonLight.target);
  world.moonLight = moonLight;
  // A gentle warm rim from the opposite side keeps faces from going flat.
  const fill = new THREE.DirectionalLight(0xffb47a, 0.38);
  fill.position.set(14, 12, 18);
  scene.add(fill);

  // ---------- Far skyline ----------
  const skyline = new THREE.Group();
  const farMatA = new THREE.MeshBasicMaterial({ color: 0x121833, fog: true });
  const farMatB = new THREE.MeshBasicMaterial({ color: 0x0d1229, fog: true });
  const winMatA = new THREE.MeshBasicMaterial({ color: 0xffd68d, fog: true });
  const winMatB = new THREE.MeshBasicMaterial({ color: 0xff9fb5, fog: true });
  const farHouses = [[-42, 7, 7, 8], [-31, 9, 8, 6], [-19, 10, 6, 9], [-7, 8, 9, 7], [6, 11, 6, 8], [19, 8, 8, 7], [31, 10, 7, 9], [42, 7, 7, 6]];
  farHouses.forEach(([x, w, d, h], i) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), i % 2 ? farMatA : farMatB);
    body.position.set(x, h / 2 - 0.5, -27 - (i % 3) * 2.2); skyline.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 3.4, 4), i % 2 ? farMatB : farMatA);
    roof.rotation.y = Math.PI / 4; roof.position.set(x, h + 1.1, body.position.z); skyline.add(roof);
    for (let k = 0; k < 4; k++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.05), (i + k) % 3 === 0 ? winMatB : winMatA);
      win.position.set(x - w * 0.3 + (k % 2) * w * 0.55, 1.8 + Math.floor(k / 2) * 2.3, body.position.z + d / 2 + 0.03);
      win.material.fog = true;
      skyline.add(win);
    }
  });
  scene.add(skyline);

  // ---------- Ground, street, sidewalk ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 130), wmat('#152d33', { rough: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.05, -10); ground.receiveShadow = true; scene.add(ground);

  const street = new THREE.Mesh(new THREE.PlaneGeometry(64, 11.3), wmat('#1b2037', { rough: 0.93 }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0.016, 14.12); street.receiveShadow = true; scene.add(street);
  // faint wheel-track sheen
  for (const zz of [11.2, 12.55, 15.65, 17.0]) {
    const track = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.5), new THREE.MeshBasicMaterial({ color: 0x2a3152, transparent: true, opacity: 0.34, depthWrite: false }));
    track.rotation.x = -Math.PI / 2; track.position.set(0, 0.022, zz); scene.add(track);
  }
  const dashMat = wmat('#e7c36c', { rough: 0.75 });
  for (let x = -29; x <= 29; x += 3.7) {
    const dash = box(1.75, 0.022, 0.14, dashMat); dash.position.set(x, 0.035, 14.05); dash.castShadow = false; scene.add(dash);
  }
  for (const zz of [9.25, 18.85]) {
    const edge = box(60, 0.02, 0.08, wmat('#646a92', { rough: 0.8 })); edge.position.set(0, 0.032, zz); edge.castShadow = false; scene.add(edge);
  }

  // sidewalk
  const sidewalkMat = wmat('#4a4d70', { rough: 0.92 });
  const sidewalk = box(61, 0.16, 3.62, sidewalkMat); sidewalk.position.set(0, 0.04, 6.69); sidewalk.receiveShadow = true; scene.add(sidewalk);
  const curb = box(61, 0.22, 0.2, wmat('#6c6f98', { rough: 0.86 })); curb.position.set(0, 0.07, 8.58); curb.receiveShadow = true; scene.add(curb);
  const curbTop = box(61, 0.06, 0.32, wmat('#8b8eb4', { rough: 0.86 })); curbTop.position.set(0, 0.19, 8.55); scene.add(curbTop);
  const jointMat = wmat('#343754', { rough: 0.92 });
  for (let x = -29; x <= 29; x += 2.42) {
    const joint = box(0.045, 0.012, 3.45, jointMat); joint.position.set(x, 0.125, 6.72); joint.castShadow = false; scene.add(joint);
  }
  const walkLine = box(59, 0.012, 0.05, jointMat); walkLine.position.set(0, 0.125, 6.72); walkLine.castShadow = false; scene.add(walkLine);

  // back boundary hedge behind houses
  for (let i = 0; i < 17; i++) {
    const x = -25 + i * 3.15 + Math.sin(i * 2.1) * 0.35;
    const bush = makeBush(1.5 + (i % 3) * 0.24, i);
    bush.position.set(x, 0, -12.85 - (i % 2) * 0.45);
    scene.add(bush);
  }

  // ---------- Yard lawns & stepping stones ----------
  HOUSE_DEFS.forEach((def, i) => {
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(11.25, 4.55), wmat(def.lawn, { rough: 0.97 }));
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(def.hx, 0.008, 2.72); lawn.receiveShadow = true; scene.add(lawn);
    for (let s = 0; s < 4; s++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(11.1, 0.34), new THREE.MeshBasicMaterial({ color: 0x4f9184, transparent: true, opacity: 0.075, depthWrite: false }));
      stripe.rotation.x = -Math.PI / 2; stripe.position.set(def.hx, 0.013, 1.15 + s * 1.02); scene.add(stripe);
    }
    // stepping stones from the gate to the front door
    for (let k = 0; k < 8; k++) {
      const z = 4.3 - k * 0.5;
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.055, 8), wmat(k % 2 ? '#8b87a9' : '#7f7c9f', { rough: 0.88 }));
      stone.position.set(def.hx + Math.sin(k * 1.7 + i) * 0.1, 0.035, z);
      stone.rotation.y = k * 0.5; stone.receiveShadow = true; stone.castShadow = false; scene.add(stone);
    }
    // door mat
    const matMesh = softBox(1.45, 0.045, 0.62, 0.02, wmat(def.blanket, { rough: 1 }));
    matMesh.position.set(def.hx, 0.03, FRONT_Z + 0.62); matMesh.castShadow = false; scene.add(matMesh);
  });

  // ========================================================================
  // Houses
  // ========================================================================
  for (let hi = 0; hi < HOUSE_DEFS.length; hi++) {
    const def = HOUSE_DEFS[hi];
    if (!def.cream) def.cream = def.trim;
    const hx = def.hx, mirror = def.mirror, frontZ = FRONT_Z;
    const mapP = (lx, lz) => ({ x: hx + mirror * lx, z: frontZ + lz });
    const mapR = (x0, x1, z0, z1) => {
      const a = hx + mirror * x0, b = hx + mirror * x1, za = frontZ + z0, zb = frontZ + z1;
      return { minX: Math.min(a, b), maxX: Math.max(a, b), minZ: Math.min(za, zb), maxZ: Math.max(za, zb) };
    };
    const addColliderRect = (x0, x1, z0, z1, extra = {}) => {
      const r = mapR(x0, x1, z0, z1); const c = { ...r, active: true, ...extra }; colliders.push(c); return c;
    };
    const addSightRect = (x0, x1, z0, z1) => sightBlockers.push(mapR(x0, x1, z0, z1));
    const G = new THREE.Group();
    G.position.set(hx, 0, frontZ); G.scale.x = mirror;
    scene.add(G);
    const M = (color, opts) => wmat(color, opts);
    const addBox = (parent, w, h, d, material, x, y, z, ry = 0, rx = 0, rz = 0) => {
      const m = box(w, h, d, material); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m;
    };
    const wallBox = (x0, x1, z0, z1, y0, y1, material, { collide = false, sight = false, parent = G } = {}) => {
      const m = addBox(parent, x1 - x0, y1 - y0, z1 - z0, material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      if (collide) addColliderRect(x0, x1, z0, z1);
      if (sight) addSightRect(x0, x1, z0, z1);
      return m;
    };
    const addPointLight = (lx, ly, lz, color, intensity, distance) => {
      const p = mapP(lx, lz);
      const l = new THREE.PointLight(color, intensity, distance, 2);
      l.position.set(p.x, ly, p.z); scene.add(l); return l;
    };
    const addGlowLocal = (lx, ly, lz, color, size, opacity, parent = G) => {
      const s = glowSprite(color, size, opacity); s.position.set(lx, ly, lz); parent.add(s); return s;
    };

    const extMat = M(def.exterior, { rough: 0.86 });
    const extDark = M(def.exteriorDark, { rough: 0.86 });
    const trimMat = M(def.trim, { rough: 0.82 });
    const intMat = M(def.interior, { rough: 0.94 });
    const intAccent = M(def.interiorAccent, { rough: 0.94 });
    const woodMat = M(def.wood, { rough: 0.82 });
    const woodDark = M(def.woodDark, { rough: 0.86 });
    const creamMat = M(def.cream, { rough: 0.88 });

    // ---- shell ----
    addBox(G, 11.35, 0.2, 7.82, extDark, 0, 0.085, -3.7);
    const floorMat = new THREE.MeshStandardMaterial({ map: woodFloorTexture(def.floor, def.floorLine), roughness: 0.86, metalness: 0.02 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10.85, 7.4), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.172, -3.72); floor.receiveShadow = true; G.add(floor);
    // kitchen tile in the front-right corner
    const tileMat = new THREE.MeshStandardMaterial({ map: checkerTexture(def.tileA, def.tileB), roughness: 0.8 });
    const tiles = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 3.25), tileMat);
    tiles.rotation.x = -Math.PI / 2; tiles.position.set(3.13, 0.179, -1.88); tiles.receiveShadow = true; G.add(tiles);

    // outer walls (full height on three sides, open-cutaway facade at the front)
    wallBox(-5.52, 5.52, -7.56, -7.28, 0.1, 2.65, extMat, { collide: true, sight: true });
    wallBox(-5.62, -5.36, -7.5, 0.1, 0.1, 2.65, extMat, { collide: true, sight: true });
    wallBox(5.36, 5.62, -7.5, 0.1, 0.1, 2.65, extMat, { collide: true, sight: true });
    // low front wall (collides, but doesn't block sight — camera can see the rooms)
    wallBox(-5.5, -0.68, -0.02, 0.22, 0.1, 0.72, extMat, { collide: true });
    wallBox(0.68, 5.5, -0.02, 0.22, 0.1, 0.72, extMat, { collide: true });
    addBox(G, 4.82, 0.075, 0.32, trimMat, -3.09, 0.752, 0.1);
    addBox(G, 4.82, 0.075, 0.32, trimMat, 3.09, 0.752, 0.1);
    // corner pillars + festival beam
    addBox(G, 0.48, 2.8, 0.5, trimMat, -5.36, 1.5, 0.12);
    addBox(G, 0.48, 2.8, 0.5, trimMat, 5.36, 1.5, 0.12);
    addBox(G, 0.62, 0.2, 0.62, woodMat, -5.36, 0.28, 0.12);
    addBox(G, 0.62, 0.2, 0.62, woodMat, 5.36, 0.28, 0.12);
    addBox(G, 0.62, 0.16, 0.62, woodMat, -5.36, 2.86, 0.12);
    addBox(G, 0.62, 0.16, 0.62, woodMat, 5.36, 2.86, 0.12);
    addBox(G, 11.7, 0.34, 0.46, trimMat, 0, 3.0, 0.15);
    addBox(G, 11.5, 0.07, 0.52, woodMat, 0, 3.21, 0.15);
    addBox(G, 11.35, 0.07, 0.34, woodMat, 0, 2.8, 0.15);
    // wall caps
    addBox(G, 11.45, 0.12, 0.48, trimMat, 0, 2.7, -7.42);
    addBox(G, 0.48, 0.12, 7.85, trimMat, -5.49, 2.7, -3.7);
    addBox(G, 0.48, 0.12, 7.85, trimMat, 5.49, 2.7, -3.7);
    // interior linings
    wallBox(-5.32, 5.32, -7.292, -7.26, 0.18, 2.6, intMat);
    wallBox(-5.365, -5.33, -7.26, 0.05, 0.18, 2.6, intMat);
    wallBox(5.33, 5.365, -7.26, 0.05, 0.18, 2.6, intMat);
    wallBox(-5.28, -0.72, -0.055, -0.025, 0.18, 0.7, intMat);
    wallBox(0.72, 5.28, -0.055, -0.025, 0.18, 0.7, intMat);
    // baseboards
    addBox(G, 10.6, 0.16, 0.06, trimMat, 0, 0.27, -7.24);
    addBox(G, 0.06, 0.16, 7.2, trimMat, -5.3, 0.27, -3.68);
    addBox(G, 0.06, 0.16, 7.2, trimMat, 5.3, 0.27, -3.68);

    // bedroom partitions (doorway gap x 1.75..3.62 at z -3.86..-3.68)
    wallBox(0.72, 0.9, -7.28, -3.72, 0.18, 2.42, intAccent, { collide: true, sight: true });
    wallBox(0.72, 1.75, -3.86, -3.68, 0.18, 2.42, intAccent, { collide: true, sight: true });
    wallBox(3.62, 5.36, -3.86, -3.68, 0.18, 2.42, intAccent, { collide: true, sight: true });
    // partition caps + doorway trim
    addBox(G, 0.26, 0.06, 3.66, woodMat, 0.81, 2.45, -5.5);
    addBox(G, 1.09, 0.06, 0.26, woodMat, 1.235, 2.45, -3.77);
    addBox(G, 1.82, 0.06, 0.26, woodMat, 4.49, 2.45, -3.77);
    addBox(G, 0.09, 2.3, 0.3, trimMat, 1.78, 1.33, -3.77);
    addBox(G, 0.09, 2.3, 0.3, trimMat, 3.59, 1.33, -3.77);
    addBox(G, 1.9, 0.12, 0.3, trimMat, 2.685, 2.44, -3.77);

    // front door opening trim (overlaps wall ends, doesn't narrow the opening)
    addBox(G, 0.17, 2.25, 0.34, trimMat, -0.76, 1.3, 0.11);
    addBox(G, 0.17, 2.25, 0.34, trimMat, 0.76, 1.3, 0.11);
    addBox(G, 1.69, 0.18, 0.36, trimMat, 0, 2.45, 0.11);

    // ---- front door ----
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.68, 0, 0.085);
    G.add(doorPivot);
    const doorMesh = softBox(1.36, 2.12, 0.11, 0.045, M(def.door, { rough: 0.62 }));
    doorMesh.position.set(0.68, 1.23, 0); doorPivot.add(doorMesh);
    const doorInset = addBox(doorPivot, 0.88, 0.46, 0.035, M(def.door, { rough: 0.56 }), 0.68, 0.62, 0.062);
    const doorInset2 = addBox(doorPivot, 0.88, 0.38, 0.035, M(def.door, { rough: 0.56 }), 0.68, 1.12, 0.062);
    const doorGlassFrame = addBox(doorPivot, 0.58, 0.54, 0.035, trimMat, 0.68, 1.78, 0.058);
    const doorGlass = ball(M('#ffd68a', { rough: 0.4, emissive: '#ffb35a', emissiveIntensity: 0.65 }), 0.23, 0.23, 0.025); doorGlass.position.set(0.68, 1.78, 0.08); doorGlass.castShadow = false; doorPivot.add(doorGlass);
    const knob = ball(M('#f4c558', { metal: 0.7, rough: 0.28, emissive: '#4b3006', emissiveIntensity: 0.35 }), 0.062, 0.062, 0.055); knob.position.set(1.16, 1.1, 0.1); doorPivot.add(knob);
    const padlock = new THREE.Group();
    padlock.position.set(1.12, 0.9, 0.14);
    const lockBody = softBox(0.2, 0.18, 0.08, 0.035, M('#f2bf58', { metal: 0.65, rough: 0.3, emissive: '#523305', emissiveIntensity: 0.35 })); padlock.add(lockBody);
    const lockShackle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.022, 6, 16, Math.PI), M('#dfe3f0', { metal: 0.8, rough: 0.2 })); lockShackle.position.y = 0.085; padlock.add(lockShackle);
    const keyhole = ball(M('#2a1c14'), 0.022, 0.03, 0.018); keyhole.position.set(0, -0.015, 0.045); padlock.add(keyhole);
    doorPivot.add(padlock);
    const doorCollider = addColliderRect(-0.7, 0.7, -0.04, 0.22);

    // ---- facade decoration ----
    const wire = addBox(G, 9.3, 0.025, 0.025, M('#2a2030'), 0, 2.72, 0.42);
    for (let i = 0; i < 13; i++) {
      const lx = -4.55 + i * 0.76;
      const sag = Math.abs(Math.sin(i * 1.35)) * 0.085;
      const bulbMat = new THREE.MeshBasicMaterial({ color: BULB_COLORS[i % BULB_COLORS.length] });
      const bulb = new THREE.Mesh(BULB_GEO, bulbMat);
      bulb.position.set(lx, 2.7 - sag, 0.43); G.add(bulb);
      if (i % 2 === 0) addGlowLocal(lx, 2.7 - sag, 0.46, BULB_COLORS[i % BULB_COLORS.length], 0.52, 0.45);
    }
    // sconces on the pillars
    for (const side of [-1, 1]) {
      const sx = side * 5.36;
      addBox(G, 0.13, 0.13, 0.24, woodDark, sx, 1.96, 0.45);
      const lampGlass = ball(M('#ffe1a3', { rough: 0.35, emissive: '#ffbe63', emissiveIntensity: 1.5 }), 0.12, 0.15, 0.12); lampGlass.position.set(sx, 1.92, 0.6); G.add(lampGlass);
      addGlowLocal(sx, 1.92, 0.66, 0xffce7a, 1.35, 0.55);
    }
    // window box planters on the front wall
    for (const side of [-1, 1]) {
      const cx = side * 3.25;
      addBox(G, 1.72, 0.22, 0.3, woodDark, cx, 0.86, 0.36);
      const foliage = softBox(1.58, 0.2, 0.28, 0.08, M(def.leaf, { rough: 0.94 })); foliage.position.set(cx, 1.0, 0.36); G.add(foliage);
      for (let f = 0; f < 7; f++) {
        const fm = new THREE.MeshBasicMaterial({ color: def.flower[f % def.flower.length] });
        const fb = new THREE.Mesh(UNIT_SPHERE, fm); fb.scale.setScalar(0.075 + (f % 3) * 0.012);
        fb.position.set(cx - 0.66 + f * 0.22, 1.11 + Math.sin(f * 2.4) * 0.035, 0.42 + (f % 2) * 0.1);
        G.add(fb);
      }
      // two window frames painted just above the low wall
      addBox(G, 1.55, 0.12, 0.14, trimMat, cx, 1.45, 0.18);
      addBox(G, 1.55, 0.12, 0.14, trimMat, cx, 2.3, 0.18);
      addBox(G, 0.12, 0.95, 0.14, trimMat, cx - 0.74, 1.875, 0.18);
      addBox(G, 0.12, 0.95, 0.14, trimMat, cx + 0.74, 1.875, 0.18);
      addBox(G, 0.08, 0.82, 0.1, trimMat, cx, 1.875, 0.18);
      addBox(G, 1.42, 0.08, 0.1, trimMat, cx, 1.875, 0.18);
      // soft blue glass panes inside the frame
      const paneMat = M('#32457c', { rough: 0.25, metal: 0.2, transparent: true, opacity: 0.42, emissive: '#1a2b5e', emissiveIntensity: 0.55 });
      addBox(G, 0.62, 0.8, 0.03, paneMat, cx - 0.34, 1.875, 0.19);
      addBox(G, 0.62, 0.8, 0.03, paneMat, cx + 0.34, 1.875, 0.19);
      addBox(G, 1.48, 0.07, 0.3, trimMat, cx, 1.32, 0.26);
    }
    // plaque above the beam
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 0.53), new THREE.MeshBasicMaterial({ map: makePlaqueTexture(def.plaque), transparent: true }));
    plaque.position.set(hx, 3.0, frontZ + 0.42); plaque.renderOrder = 3; scene.add(plaque);
    // warm interior wash lights
    const lightLiving = addPointLight(-2.5, 2.15, -2.9, 0xffc58a, 22, 9.5);
    const lightBedroom = addPointLight(2.15, 1.7, -6.55, 0xffbf80, 10, 5.8);
    const house = {
      id: def.id, def, hx, frontZ, mirror, group: G, index: hi, center: { x: hx, z: frontZ - 3.75 },
      door: { pivot: doorPivot, padlock, collider: doorCollider, trigger: mapP(0, 0.85), open: false, progress: 0 },
      lights: [lightLiving, lightBedroom], mapP, mapR,
    };
    world.houses.push(house);

    // ---------- living room ----------
    // layered rug
    const rug = new THREE.Group(); rug.position.set(-3.12, 0, -2.2); G.add(rug);
    let rm = softBox(3.75, 0.035, 2.55, 0.03, M(def.rug[0], { rough: 0.98 })); rm.position.y = 0.195; rug.add(rm);
    rm = softBox(3.3, 0.03, 2.1, 0.03, M(def.rug[1], { rough: 0.98 })); rm.position.y = 0.217; rug.add(rm);
    rm = softBox(2.45, 0.03, 1.4, 0.03, M(def.rug[2], { rough: 0.98 })); rm.position.y = 0.237; rug.add(rm);
    for (const sx of [-1, 1]) { const tassel = softBox(0.14, 0.025, 2.35, 0.02, creamMat); tassel.position.set(sx * 1.94, 0.192, 0); rug.add(tassel); }

    // sofa (faces the camera)
    const sofa = new THREE.Group(); sofa.position.set(-3.3, 0, -2.98); G.add(sofa);
    const sofaDark = M(def.sofaDark, { rough: 0.93 }), sofaMain = M(def.sofa, { rough: 0.93 });
    let part = softBox(2.82, 0.4, 0.98, 0.13, sofaDark); part.position.set(0, 0.45, 0); sofa.add(part);
    part = softBox(2.82, 0.86, 0.28, 0.12, sofaDark); part.position.set(0, 0.93, -0.36); sofa.add(part);
    for (const sx of [-0.57, 0.57]) {
      let c = softBox(1.1, 0.22, 0.74, 0.09, sofaMain); c.position.set(sx, 0.72, 0.06); sofa.add(c);
      c = softBox(1.06, 0.54, 0.2, 0.09, sofaMain); c.position.set(sx, 0.98, -0.2); c.rotation.x = -0.1; sofa.add(c);
    }
    for (const sx of [-1.4, 1.4]) { const arm = softBox(0.27, 0.61, 0.98, 0.1, sofaMain); arm.position.set(sx, 0.72, 0); sofa.add(arm); }
    const pillowA = softBox(0.44, 0.44, 0.17, 0.08, M(def.cushion, { rough: 0.93 })); pillowA.position.set(-0.86, 0.94, -0.02); pillowA.rotation.z = 0.2; sofa.add(pillowA);
    const pillowB = softBox(0.42, 0.42, 0.17, 0.08, M(def.rug[2], { rough: 0.93 })); pillowB.position.set(0.88, 0.94, -0.02); pillowB.rotation.z = -0.22; sofa.add(pillowB);
    for (const [lx, lz] of [[-1.25, -0.34], [1.25, -0.34], [-1.25, 0.34], [1.25, 0.34]]) { const leg = cyl(0.06, 0.045, 0.14, woodDark, 8); leg.position.set(lx, 0.23, lz); sofa.add(leg); }
    addColliderRect(-4.8, -1.8, -3.62, -2.4);

    // coffee table
    const table = new THREE.Group(); table.position.set(-3.2, 0, -1.52); G.add(table);
    part = softBox(1.56, 0.09, 0.86, 0.05, woodMat); part.position.set(0, 0.635, 0); table.add(part);
    part = box(1.3, 0.045, 0.62, woodDark); part.position.set(0, 0.32, 0); table.add(part);
    for (const [lx, lz] of [[-0.64, -0.3], [0.64, -0.3], [-0.64, 0.3], [0.64, 0.3]]) { const leg = cyl(0.05, 0.038, 0.42, woodDark, 8); leg.position.set(lx, 0.38, lz); table.add(leg); }
    addColliderRect(-4.02, -2.38, -2.0, -1.04);
    // a little book + mug on the table (clear of the loot spot)
    part = softBox(0.34, 0.05, 0.24, 0.02, M(def.rug[2], { rough: 0.85 })); part.position.set(-3.68, 0.705, -1.36); part.rotation.y = 0.25; table.add(part);
    part = cyl(0.065, 0.055, 0.14, creamMat, 10); part.position.set(-2.66, 0.75, -1.68); table.add(part);

    // TV console + night-sky television
    const consoleBody = softBox(2.64, 0.52, 0.46, 0.06, woodMat); consoleBody.position.set(-3.3, 0.46, -7.03); G.add(consoleBody);
    const consoleTop = box(2.72, 0.055, 0.52, woodDark); consoleTop.position.set(-3.3, 0.745, -7.03); G.add(consoleTop);
    for (const sx of [-0.7, 0.7]) {
      const drawer = softBox(1.16, 0.26, 0.035, 0.025, M(def.woodDark, { rough: 0.78 })); drawer.position.set(-3.3 + sx, 0.47, -6.79); G.add(drawer);
      const knob = ball(M('#f2bf58', { metal: 0.65, rough: 0.3 }), 0.04, 0.04, 0.03); knob.position.set(-3.3 + sx, 0.47, -6.765); G.add(knob);
    }
    const tvBody = softBox(1.86, 0.98, 0.09, 0.045, M('#121425', { rough: 0.35, metal: 0.25 })); tvBody.position.set(-3.3, 1.38, -7.1); G.add(tvBody);
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.84), new THREE.MeshBasicMaterial({ map: tvTexture() }));
    tvScreen.position.set(-3.3, 1.38, -7.048); G.add(tvScreen);
    addBox(G, 0.5, 0.05, 0.22, M('#121425', { rough: 0.4 }), -3.3, 0.795, -7.03);
    addColliderRect(-4.7, -1.9, -7.32, -6.78);

    // bookshelf against the left wall
    addBox(G, 0.38, 1.84, 1.56, woodDark, -5.17, 1.09, -5.35);
    const bookPalette = [def.sofa, def.cushion, def.rug[2], def.blanket, def.kitchenWall, def.cream, def.leaf, def.rug[1]];
    for (let row = 0; row < 4; row++) {
      const shelfY = 0.43 + row * 0.4;
      addBox(G, 0.36, 0.055, 1.56, woodMat, -4.955, shelfY, -5.35);
      const baseY = shelfY + 0.028;
      for (let bi = 0; bi < 5; bi++) {
        const bh = 0.24 + ((bi * 7 + row * 5 + hi * 3) % 5) * 0.028;
        const book = box(0.26, bh, 0.095, M(bookPalette[(bi * 2 + row + hi) % bookPalette.length], { rough: 0.88 }));
        book.position.set(-4.93, baseY + bh / 2, -5.95 + bi * 0.245 + (bi % 2) * 0.025);
        book.rotation.x = bi === 3 && row === 1 ? 0.18 : 0; G.add(book);
      }
    }
    addColliderRect(-5.36, -4.78, -6.2, -4.5);

    // floor lamp
    const lampBase = cyl(0.2, 0.24, 0.05, M('#2a2030', { rough: 0.55, metal: 0.3 }), 14); lampBase.position.set(-4.95, 0.2, -4.14); G.add(lampBase);
    const lampPole = cyl(0.026, 0.032, 1.72, M('#2a2030', { rough: 0.5, metal: 0.35 }), 8); lampPole.position.set(-4.95, 1.07, -4.14); G.add(lampPole);
    const shadeMat = M('#ffe2a8', { rough: 0.62, emissive: '#ffb65b', emissiveIntensity: 1.15, side: THREE.DoubleSide });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.31, 0.38, 18, 1, true), shadeMat); shade.position.set(-4.95, 2.02, -4.14); G.add(shade);
    const lampBulb = ball(M('#fff1ca', { emissive: '#ffd58a', emissiveIntensity: 2.2 }), 0.11, 0.11, 0.11); lampBulb.position.set(-4.95, 1.98, -4.14); G.add(lampBulb);
    addGlowLocal(-4.95, 2.02, -4.08, 0xffc87a, 2.2, 0.48);
    addColliderRect(-5.24, -4.66, -4.44, -3.84);

    // potted plant by the front-left corner
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 14), M('#b25b48', { rough: 0.86 })); pot.position.set(-4.97, 0.37, -0.72); pot.castShadow = true; G.add(pot);
    const soil = cyl(0.215, 0.215, 0.04, M('#2d2020', { rough: 1 }), 14); soil.position.set(-4.97, 0.58, -0.72); G.add(soil);
    const leafMatA = M(def.leaf, { rough: 0.9, flatShading: true }), leafMatB = M('#57a886', { rough: 0.9, flatShading: true });
    const leafSpecs = [[0.0, 1.05, 0.02, 0.1, 0.42, 0.08, 0.1, 0.0], [0.17, 0.98, 0.0, 0.09, 0.36, 0.07, 0.0, 0.65], [-0.18, 0.96, 0.02, 0.09, 0.36, 0.07, 0.0, -0.65], [0.06, 1.18, -0.14, 0.09, 0.34, 0.07, -0.55, 0.2], [-0.08, 1.13, 0.15, 0.09, 0.34, 0.07, 0.55, -0.2], [0.15, 1.2, 0.1, 0.08, 0.3, 0.065, 0.35, 0.55]];
    leafSpecs.forEach(([lx, ly, lz, sx, sy, sz, rx, rz], i) => {
      const leaf = ball(i % 2 ? leafMatB : leafMatA, sx, sy, sz); leaf.position.set(-4.97 + lx, ly, -0.72 + lz); leaf.rotation.set(rx, 0, rz); G.add(leaf);
    });
    addColliderRect(-5.22, -4.72, -0.98, -0.46);

    // armchair near the kitchen
    const chairG = new THREE.Group(); chairG.position.set(3.88, 0, -1.14); G.add(chairG);
    part = softBox(1.02, 0.4, 0.96, 0.13, sofaDark); part.position.set(0, 0.44, 0); chairG.add(part);
    part = softBox(0.78, 0.2, 0.72, 0.09, sofaMain); part.position.set(0, 0.7, 0.05); chairG.add(part);
    part = softBox(1.02, 0.62, 0.25, 0.1, sofaMain); part.position.set(0, 0.91, -0.35); chairG.add(part);
    for (const sx of [-0.44, 0.44]) { const arm = softBox(0.21, 0.5, 0.88, 0.09, sofaDark); arm.position.set(sx, 0.68, 0); chairG.add(arm); }
    const cushion = softBox(0.42, 0.42, 0.15, 0.07, M(def.cushion, { rough: 0.93 })); cushion.position.set(0, 0.95, -0.16); cushion.rotation.z = 0.12; chairG.add(cushion);
    for (const [lx, lz] of [[-0.38, -0.34], [0.38, -0.34], [-0.38, 0.34], [0.38, 0.34]]) { const leg = cyl(0.05, 0.04, 0.14, woodDark, 8); leg.position.set(lx, 0.24, lz); chairG.add(leg); }
    addColliderRect(3.28, 4.48, -1.72, -0.64);

    // kitchen counter along the right wall
    const cabinetMat = M(def.cabinet, { rough: 0.7 });
    const counterBase = softBox(0.74, 0.82, 2.74, 0.045, cabinetMat); counterBase.position.set(4.97, 0.58, -1.95); G.add(counterBase);
    const counterTop = softBox(0.88, 0.075, 2.88, 0.03, M('#f2e6d7', { rough: 0.42 })); counterTop.position.set(4.92, 1.04, -1.95); G.add(counterTop);
    for (let d = 0; d < 4; d++) {
      const dz = -2.98 + d * 0.68;
      addBox(G, 0.03, 0.62, 0.58, M(def.cabinet, { rough: 0.62 }), 4.59, 0.58, dz);
      const knob = ball(M('#f2bf58', { metal: 0.65, rough: 0.3 }), 0.032, 0.032, 0.032); knob.position.set(4.565, 0.62, dz + 0.2); G.add(knob);
    }
    // sink + faucet
    part = softBox(0.46, 0.03, 0.6, 0.05, M('#242b3d', { rough: 0.35, metal: 0.35 })); part.position.set(4.92, 1.085, -1.0); G.add(part);
    part = cyl(0.028, 0.034, 0.34, M('#cdd5e4', { rough: 0.25, metal: 0.8 }), 8); part.position.set(5.17, 1.25, -1.0); G.add(part);
    part = cyl(0.026, 0.026, 0.3, M('#cdd5e4', { rough: 0.25, metal: 0.8 }), 8); part.rotation.z = Math.PI / 2; part.position.set(5.04, 1.41, -1.0); G.add(part);
    // floating shelf + jars above the counter
    addBox(G, 0.3, 0.055, 1.95, woodMat, 5.18, 1.95, -1.95);
    const jarCols = [def.cushion, def.blanket, def.leaf, '#e9d8c2', '#b57b9e'];
    for (let j = 0; j < 5; j++) {
      const jz = -2.7 + j * 0.38;
      const jar = cyl(0.09, 0.1, 0.22 + (j % 2) * 0.06, M(jarCols[(j + hi) % jarCols.length], { rough: 0.35, metal: j % 3 === 0 ? 0.25 : 0 }), 12);
      jar.position.set(5.16, 2.02 + (j % 2) * 0.03, jz); G.add(jar);
      const lid = cyl(0.095, 0.095, 0.03, woodDark, 12); lid.position.set(5.16, 2.15 + (j % 2) * 0.06, jz); G.add(lid);
    }
    // fruit bowl on the counter near the front
    part = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.12, 16, 1, true), creamMat); part.position.set(4.9, 1.14, -0.72); G.add(part);
    [[0.08, 1.2, -0.76, '#ff8b5c'], [-0.08, 1.21, -0.7, '#ffd05b'], [0.0, 1.22, -0.66, '#e6544f']].forEach(([dx, fy, fz, col]) => { const fruit = ball(M(col, { rough: 0.65 }), 0.085, 0.085, 0.085); fruit.position.set(4.9 + dx, fy, fz); G.add(fruit); });
    addColliderRect(4.5, 5.36, -3.42, -0.46);

    // gallery wall + clock + wall art
    const addArt = (lx, ly, lz, aw, ah, variant, ry = 0) => {
      const grp = new THREE.Group(); grp.position.set(lx, ly, lz); grp.rotation.y = ry; G.add(grp);
      const frame = box(aw + 0.1, ah + 0.1, 0.055, woodDark); frame.position.z = -0.018; grp.add(frame);
      const inner = box(aw + 0.035, ah + 0.035, 0.035, trimMat); inner.position.z = 0.006; grp.add(inner);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(aw, ah), new THREE.MeshBasicMaterial({ map: artTexture(def, variant) }));
      pic.position.z = 0.028; grp.add(pic);
    };
    addArt(-3.8, 2.33, -7.235, 0.4, 0.48, 0);
    addArt(-3.3, 2.34, -7.235, 0.5, 0.58, 2);
    addArt(-2.8, 2.33, -7.235, 0.4, 0.48, 1);
    addArt(-5.3, 2.1, -2.72, 0.66, 0.56, 1, Math.PI / 2);
    const clockG = new THREE.Group(); clockG.position.set(4.34, 2.03, -3.64); G.add(clockG);
    const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 26), woodDark); clockBody.rotation.x = Math.PI / 2; clockG.add(clockBody);
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.075, 26), creamMat); clockFace.rotation.x = Math.PI / 2; clockFace.position.z = 0.012; clockG.add(clockFace);
    const hand1 = box(0.028, 0.16, 0.02, M('#2a2030')); hand1.position.set(0.045, 0.055, 0.063); hand1.rotation.z = -0.7; clockG.add(hand1);
    const hand2 = box(0.022, 0.2, 0.02, M('#2a2030')); hand2.position.set(-0.05, 0.06, 0.068); hand2.rotation.z = 0.55; clockG.add(hand2);
    for (let t = 0; t < 12; t++) { const tick = ball(M('#6b5340'), 0.014, 0.014, 0.012); tick.position.set(Math.cos(t * TAU / 12) * 0.195, Math.sin(t * TAU / 12) * 0.195, 0.064); tick.castShadow = false; clockG.add(tick); }

    // ---------- bedroom ----------
    // bed (tucked toward the right wall to leave a clear path from the doorway)
    const bedC = { x: 4.24, z: -6.0 };
    addBox(G, 1.97, 0.32, 2.56, woodDark, bedC.x, 0.33, bedC.z);
    addBox(G, 0.14, 0.34, 2.5, woodMat, 3.30, 0.43, bedC.z);
    addBox(G, 0.14, 0.34, 2.5, woodMat, 5.18, 0.43, bedC.z);
    const headboard = softBox(2.12, 0.98, 0.16, 0.06, woodMat); headboard.position.set(bedC.x, 0.86, -7.2); G.add(headboard);
    part = softBox(1.8, 0.42, 0.08, 0.04, M(def.blanket, { rough: 0.94 })); part.position.set(bedC.x, 0.92, -7.11); G.add(part);
    for (const hx0 of [3.31, 5.17]) { const finial = ball(woodDark, 0.11, 0.11, 0.11); finial.position.set(hx0, 1.4, -7.2); G.add(finial); }
    const footboard = softBox(2.04, 0.46, 0.14, 0.06, woodMat); footboard.position.set(bedC.x, 0.46, -4.69); G.add(footboard);
    const mattress = softBox(1.84, 0.27, 2.45, 0.1, creamMat); mattress.position.set(bedC.x, 0.585, bedC.z); G.add(mattress);
    const sheet = softBox(1.86, 0.07, 2.2, 0.03, M('#fff7eb', { rough: 0.92 })); sheet.position.set(bedC.x, 0.705, bedC.z - 0.04); G.add(sheet);
    const pillow = softBox(1.12, 0.16, 0.5, 0.075, M('#fff9ef', { rough: 0.94 })); pillow.position.set(bedC.x, 0.79, -6.84); pillow.rotation.x = 0.05; G.add(pillow);
    const blanket = softBox(1.92, 0.2, 1.38, 0.09, M(def.blanket, { rough: 0.97 })); blanket.position.set(bedC.x, 0.78, -5.42); G.add(blanket);
    const fold = softBox(1.96, 0.12, 0.22, 0.045, M(def.blanketTrim, { rough: 0.94 })); fold.position.set(bedC.x, 0.83, -6.09); G.add(fold);
    for (const bz of [-5.86, -5.58, -5.3]) { const bstripe = softBox(1.9, 0.014, 0.055, 0.012, M(def.blanketTrim, { rough: 0.95 })); bstripe.position.set(bedC.x, 0.886, bz); bstripe.castShadow = false; G.add(bstripe); }
    addColliderRect(3.20, 5.28, -7.32, -4.62);

    // nightstand + lamp
    const ns = softBox(0.76, 0.55, 0.56, 0.05, woodMat); ns.position.set(2.22, 0.46, -6.98); G.add(ns);
    part = softBox(0.82, 0.055, 0.62, 0.025, woodDark); part.position.set(2.22, 0.765, -6.98); G.add(part);
    part = softBox(0.58, 0.2, 0.03, 0.025, M(def.woodDark, { rough: 0.78 })); part.position.set(2.22, 0.54, -6.69); G.add(part);
    const nsKnob = ball(M('#f2bf58', { metal: 0.65, rough: 0.3 }), 0.036, 0.036, 0.03); nsKnob.position.set(2.22, 0.54, -6.665); G.add(nsKnob);
    const bBase = cyl(0.12, 0.14, 0.04, M('#2a2030', { rough: 0.5, metal: 0.3 }), 12); bBase.position.set(2.22, 0.815, -6.98); G.add(bBase);
    const bStem = cyl(0.025, 0.03, 0.32, M('#2a2030', { rough: 0.5, metal: 0.35 }), 8); bStem.position.set(2.22, 0.99, -6.98); G.add(bStem);
    const bShade = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 0.28, 16, 1, true), M('#ffe0a4', { rough: 0.62, emissive: '#ffb35a', emissiveIntensity: 1.25, side: THREE.DoubleSide })); bShade.position.set(2.22, 1.25, -6.98); G.add(bShade);
    const bBulb = ball(M('#fff2cf', { emissive: '#ffd489', emissiveIntensity: 2.2 }), 0.085, 0.085, 0.085); bBulb.position.set(2.22, 1.23, -6.98); G.add(bBulb);
    addGlowLocal(2.22, 1.25, -6.92, 0xffc87a, 1.55, 0.45);
    part = softBox(0.28, 0.06, 0.2, 0.02, M(def.rug[2], { rough: 0.85 })); part.position.set(2.05, 0.825, -6.92); part.rotation.y = 0.2; G.add(part);
    addColliderRect(1.82, 2.62, -7.3, -6.66);

    // dresser (holds the bedroom treasure)
    const dresser = softBox(0.58, 0.92, 1.52, 0.05, woodMat); dresser.position.set(1.28, 0.63, -5.38); G.add(dresser);
    part = softBox(0.66, 0.06, 1.6, 0.03, woodDark); part.position.set(1.28, 1.125, -5.38); G.add(part);
    for (let d = 0; d < 3; d++) {
      const dy = 0.38 + d * 0.29;
      part = softBox(0.035, 0.23, 1.36, 0.025, M(def.woodDark, { rough: 0.78 })); part.position.set(1.58, dy, -5.38); G.add(part);
      for (const dz of [-5.88, -4.88]) { const k = ball(M('#f2bf58', { metal: 0.65, rough: 0.3 }), 0.036, 0.036, 0.036); k.position.set(1.605, dy, dz); G.add(k); }
    }
    // little perfume bottles at the front of the dresser top
    const pf1 = cyl(0.045, 0.055, 0.13, M('#ff9fba', { rough: 0.25, emissive: '#5c1f33', emissiveIntensity: 0.3 }), 10); pf1.position.set(1.26, 1.225, -4.74); G.add(pf1);
    const pfCap = ball(M('#f4c558', { metal: 0.65, rough: 0.3 }), 0.035, 0.035, 0.035); pfCap.position.set(1.26, 1.31, -4.74); G.add(pfCap);
    const pf2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), M('#8fe3d0', { rough: 0.2, metal: 0.15, emissive: '#1d5a50', emissiveIntensity: 0.6 })); pf2.scale.y = 1.2; pf2.position.set(1.28, 1.24, -4.92); G.add(pf2);
    addColliderRect(0.9, 1.62, -6.22, -4.52);

    // night window above the headboard
    addBox(G, 1.72, 1.08, 0.06, trimMat, 4.24, 2.02, -7.24);
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.86), new THREE.MeshBasicMaterial({ map: windowTexture() })); winPane.position.set(4.24, 2.02, -7.2); G.add(winPane);
    addBox(G, 0.055, 0.86, 0.045, trimMat, 4.24, 2.02, -7.17);
    addBox(G, 1.5, 0.055, 0.045, trimMat, 4.24, 2.02, -7.17);
    for (const side of [-1, 1]) {
      const curtain = softBox(0.25, 1.0, 0.07, 0.04, M(def.blanket, { rough: 0.94 })); curtain.position.set(4.24 + side * 0.98, 2.02, -7.14); G.add(curtain);
    }
    addBox(G, 2.06, 0.055, 0.055, woodDark, 4.24, 2.57, -7.13);
    for (const side of [-1, 1]) { const fin = ball(woodDark, 0.06, 0.06, 0.06); fin.position.set(4.24 + side * 1.06, 2.57, -7.13); G.add(fin); }
    addArt(0.925, 2.02, -5.72, 0.46, 0.54, 2, Math.PI / 2);

    // resident + bed anchors (world coordinates)
    house.bedCenter = mapP(RESIDENT_LOCAL.bedCenter.x, RESIDENT_LOCAL.bedCenter.z);
    house.boopPos = mapP(RESIDENT_LOCAL.boop.x, RESIDENT_LOCAL.boop.z);
    house.standPos = mapP(RESIDENT_LOCAL.stand.x, RESIDENT_LOCAL.stand.z);
    const lp = mapP(RESIDENT_LOCAL.lying.x, RESIDENT_LOCAL.lying.z);
    house.lyingPos = { x: lp.x, y: RESIDENT_LOCAL.lying.y, z: lp.z };
  }

  // ========================================================================
  // Street dressing: lamps, trees, bushes and mailbox clusters
  // ========================================================================
  const lampZ = 8.92;
  for (const lx of [-20.6, -7.1, 7.1, 20.6]) {
    const lamp = makeStreetLamp();
    lamp.position.set(lx, 0.12, lampZ);
    lamp.rotation.y = -Math.PI / 2;
    scene.add(lamp);
    // Only the outer two lamps carry a real light; the inner ones read through glows.
    if (Math.abs(lx) > 15) {
      const pl = new THREE.PointLight(0xffc87a, 15, 13, 2);
      pl.position.set(lx, 4.05, lampZ + 0.74);
      scene.add(pl);
    }
    colliders.push({ minX: lx - 0.26, maxX: lx + 0.26, minZ: lampZ - 0.26, maxZ: lampZ + 0.26, active: true });
  }

  const treeSpecs = [
    [-24.4, -9.7, 1.16, 0], [-8.2, -10.3, 0.98, 1], [8.1, -10.4, 1.06, 2], [24.6, -9.6, 1.2, 3],
    [-24.7, 1.2, 0.92, 2], [24.8, 1.4, 1.0, 4], [-23.6, 6.0, 0.74, 1], [23.9, 5.7, 0.78, 3],
  ];
  for (const [tx, tz, ts, tint] of treeSpecs) {
    const tree = makeTree(ts, tint);
    tree.position.set(tx, 0, tz);
    tree.rotation.y = tint * 0.9 + tx;
    scene.add(tree);
    colliders.push({ minX: tx - 0.38, maxX: tx + 0.38, minZ: tz - 0.38, maxZ: tz + 0.38, active: true });
  }

  const bushSpecs = [
    [-20.25, 3.6, 0.96, 0], [-20.55, 2.3, 0.8, 1], [20.2, 3.7, 0.92, 2], [20.5, 2.2, 0.78, 3],
    [-6.35, 4.15, 0.86, 1], [6.35, 4.1, 0.88, 2], [-8.3, 3.2, 0.7, 3], [8.3, 3.15, 0.72, 0],
    [-21.1, 9.2, 0.8, 2], [21.2, 9.25, 0.8, 1], [-16.9, 4.35, 0.62, 0], [16.9, 4.35, 0.62, 3],
  ];
  for (const [bx, bz, bs, tint] of bushSpecs) {
    const bush = makeBush(bs, tint);
    bush.position.set(bx, 0.02, bz);
    bush.rotation.y = tint + bx;
    scene.add(bush);
  }

  // ========================================================================
  // Getaway van + exit marker
  // ========================================================================
  const van = createVan();
  van.position.set(24.15, 0.03, 13.5);
  van.rotation.y = Math.PI;
  scene.add(van);
  world.van = van;
  colliders.push({ minX: 21.55, maxX: 26.75, minZ: 12.32, maxZ: 14.68, active: true });

  const exitRing = new THREE.Mesh(
    new THREE.RingGeometry(1.3, 1.58, 48),
    new THREE.MeshBasicMaterial({ color: 0xf6c76a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  exitRing.rotation.x = -Math.PI / 2;
  exitRing.position.set(world.exit.x, 0.07, world.exit.z);
  scene.add(exitRing);
  const exitMarkerMat = new THREE.MeshBasicMaterial({ color: 0xffd77a, fog: false });
  const exitMarker = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), exitMarkerMat);
  exitMarker.rotation.x = Math.PI;
  exitMarker.position.set(world.exit.x, 2.85, world.exit.z);
  scene.add(exitMarker);
  const exitGlow = glowSprite(0xf6c76a, 2.6, 0.42);
  exitGlow.position.set(world.exit.x, 1.5, world.exit.z);
  scene.add(exitGlow);
  Object.assign(world.exit, { ring: exitRing, marker: exitMarker, markerMat: exitMarkerMat, glow: exitGlow });

  // ========================================================================
  // Residents + loot (issued after all colliders exist)
  // ========================================================================
  for (const house of world.houses) {
    const cfg = house.def.resident;
    const mesh = createCitizen(cfg);
    mesh.position.set(house.lyingPos.x, 0.97, house.lyingPos.z);
    mesh.rotation.set(-Math.PI / 2, 0, 0);
    scene.add(mesh);
    const bubble = createBubble();
    scene.add(bubble.sprite);
    bubble.sprite.draw = bubble.draw;
    world.residents.push({
      id: house.def.id, house, cfg, name: cfg.name, title: cfg.title, mesh, bubble: bubble.sprite,
      pos: { x: house.lyingPos.x, z: house.lyingPos.z }, yaw: 0, state: 'sleeping', booped: false,
    });

    for (const L of house.def.loot) {
      const p = house.mapP(L.lx, L.lz);
      const group = createLootModel(L.kind);
      group.position.set(p.x, L.ly + 0.045, p.z);
      group.rotation.y = (L.kind === 'watch' || L.kind === 'brooch') ? 0.5 : 0.2;
      scene.add(group);
      world.lootItems.push({
        ...L, house, group, x: p.x, y: L.ly, z: p.z, collected: false,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  // ========================================================================
  // Navigation grid for residents (built last so every collider is registered)
  // ========================================================================
  world.nav = new NavGrid(colliders);
  world.rebuildNav = () => world.nav.rebuild();

  return world;
}
