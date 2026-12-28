// Stylised low-poly props and characters, built entirely from primitives.
import * as THREE from '../vendor/three.module.min.js';

const TAU = Math.PI * 2;
const UNIT_SPHERE = new THREE.SphereGeometry(1, 16, 12);
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const RING_GEOS = new Map();

export function mat(color, opts = {}) {
  const { rough = 0.82, metal = 0, emissive = null, emissiveIntensity = 1, ...rest } = opts;
  const params = { color, roughness: rough, metalness: metal, ...rest };
  if (emissive) {
    params.emissive = new THREE.Color(emissive);
    params.emissiveIntensity = emissiveIntensity;
  }
  return new THREE.MeshStandardMaterial(params);
}

export function basicMat(color, opts = {}) {
  return new THREE.MeshBasicMaterial({ color, ...opts });
}

export function ball(material, sx, sy = sx, sz = sx) {
  const m = new THREE.Mesh(UNIT_SPHERE, material);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function box(w, h, d, material) {
  const m = new THREE.Mesh(UNIT_BOX, material);
  m.scale.set(w, h, d);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function cyl(rTop, rBottom, h, material, seg = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function cylinderGeo(rt, rb, h, seg = 12) { return new THREE.CylinderGeometry(rt, rb, h, seg); }

export function place(mesh, x = 0, y = 0, z = 0) { mesh.position.set(x, y, z); return mesh; }

export function ringGeo(radius, tube = 0.03, radial = 6, tubular = 24) {
  const key = `${radius}|${tube}|${radial}|${tubular}`;
  if (!RING_GEOS.has(key)) {
    const g = new THREE.TorusGeometry(radius, tube, radial, tubular);
    g.rotateX(Math.PI / 2);
    RING_GEOS.set(key, g);
  }
  return RING_GEOS.get(key);
}

// Soft-edged rounded box (extruded rounded rectangle with a bevel on every edge).
export function softBox(w, h, d, r, material) {
  const rr = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002);
  const sw = Math.max(0.01, w - rr * 2);
  const sh = Math.max(0.01, h - rr * 2);
  const rd = Math.min(rr * 0.75, sw / 2, sh / 2);
  const x = -sw / 2, y = -sh / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + rd, y);
  shape.lineTo(x + sw - rd, y);
  shape.quadraticCurveTo(x + sw, y, x + sw, y + rd);
  shape.lineTo(x + sw, y + sh - rd);
  shape.quadraticCurveTo(x + sw, y + sh, x + sw - rd, y + sh);
  shape.lineTo(x + rd, y + sh);
  shape.quadraticCurveTo(x, y + sh, x, y + sh - rd);
  shape.lineTo(x, y + rd);
  shape.quadraticCurveTo(x, y, x + rd, y);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - rr * 2), bevelEnabled: true, bevelThickness: rr, bevelSize: rr,
    bevelSegments: 2, curveSegments: 3, steps: 1,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ---------- Canvas helpers ----------
let _glowTex = null;
export function glowTexture() {
  if (_glowTex) return _glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.72)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  _glowTex = new THREE.CanvasTexture(c);
  _glowTex.colorSpace = THREE.SRGBColorSpace;
  return _glowTex;
}

export function glowSprite(color = 0xffd27a, size = 2, opacity = 0.6) {
  const material = new THREE.SpriteMaterial({
    map: glowTexture(), color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  });
  const s = new THREE.Sprite(material);
  s.scale.set(size, size, 1);
  s.userData.glow = true;
  return s;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function makePlaqueTexture(text) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 172;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  roundRect(g, 10, 10, 748, 152, 34);
  g.fillStyle = '#1a1330';
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = '#f2c36b';
  g.stroke();
  roundRect(g, 27, 27, 714, 118, 22);
  g.lineWidth = 2.5;
  g.strokeStyle = 'rgba(246,199,106,0.45)';
  g.stroke();
  g.fillStyle = '#ffe4ac';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '800 68px Fraunces, Georgia, serif';
  const spaced = text.split('').join('\u2009');
  g.fillText(spaced, 384, 90);
  // tiny diamond flourishes
  g.fillStyle = '#ff6e8f';
  for (const x of [64, 704]) {
    g.save(); g.translate(x, 86); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Speech-bubble style world marker ("Zzz", "!", "?").
export function createBubble() {
  const c = document.createElement('canvas');
  c.width = 320; c.height = 220;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false }));
  sprite.scale.set(1.22, 0.84, 1);
  sprite.renderOrder = 20;
  sprite.visible = false;
  let current = '';
  function draw(text) {
    if (text === current) return;
    current = text;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    if (!text) { sprite.visible = false; tex.needsUpdate = true; return; }
    let bg = '#f6ecff', fg = '#4b2f72', border = '#ffffff';
    if (text === '!') { bg = '#ffd166'; fg = '#3d1422'; border = '#fff3cf'; }
    if (text === '?') { bg = '#9bdcff'; fg = '#122a48'; border = '#e2f6ff'; }
    // shadow + bubble
    g.save();
    g.shadowColor = 'rgba(4,3,14,0.45)';
    g.shadowBlur = 16;
    g.shadowOffsetY = 8;
    roundRect(g, 38, 16, 244, 144, 62);
    g.fillStyle = bg; g.fill();
    g.restore();
    g.beginPath();
    g.moveTo(132, 152); g.lineTo(160, 204); g.lineTo(190, 152); g.closePath();
    g.fillStyle = bg; g.fill();
    roundRect(g, 38, 16, 244, 144, 62);
    g.lineWidth = 8; g.strokeStyle = border; g.stroke();
    g.fillStyle = fg;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (text === '!') g.font = '900 120px Fraunces, Georgia, serif';
    else if (text === '?') g.font = '900 106px Fraunces, Georgia, serif';
    else g.font = 'italic 900 84px Fraunces, Georgia, serif';
    g.fillText(text, 160, text === '!' ? 92 : 86);
    tex.needsUpdate = true;
    sprite.visible = true;
  }
  return { sprite, draw };
}

// ==========================================================================
// The heroine: a glamorous cat burglar with a beret, domino mask and feather duster.
// Root origin = ground between her feet. Forward = +Z.
// ==========================================================================
export function createRobber() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const M = {
    skin: mat('#e7b189', { rough: 0.78 }),
    skinWarm: mat('#d29a72', { rough: 0.8 }),
    hair: mat('#19141f', { rough: 0.52 }),
    burgundy: mat('#8a203e', { rough: 0.72 }),
    burgundyDeep: mat('#55142b', { rough: 0.68 }),
    beret: mat('#a32347', { rough: 0.9 }),
    cream: mat('#f7ecdc', { rough: 0.86 }),
    pants: mat('#1a1828', { rough: 0.86 }),
    boot: mat('#2c1920', { rough: 0.55 }),
    mask: mat('#0e0c17', { rough: 0.45 }),
    gold: mat('#f4c558', { metal: 0.7, rough: 0.28, emissive: '#4d3206', emissiveIntensity: 0.35 }),
    lips: mat('#bf2445', { rough: 0.55 }),
    bag: mat('#26424d', { rough: 0.94 }),
    leather: mat('#30202c', { rough: 0.62 }),
    dusterHandle: mat('#2c8c86', { rough: 0.5 }),
    featherA: mat('#fff8ec', { rough: 0.95, emissive: '#4b4133', emissiveIntensity: 0.25 }),
    featherB: mat('#ff9eb5', { rough: 0.9, emissive: '#5a1f2d', emissiveIntensity: 0.3 }),
    featherC: mat('#d8fff6', { rough: 0.9, emissive: '#234d45', emissiveIntensity: 0.25 }),
  };
  const mesh = (geo, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };

  // ---- legs & boots ----
  function makeLeg(side) {
    const g = new THREE.Group();
    g.position.set(side * 0.145, 0.93, 0);
    g.add(mesh(new THREE.CylinderGeometry(0.098, 0.078, 0.68, 12), M.pants, 0, -0.34, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.2, 12), M.boot, 0, -0.64, 0.005));
    g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.065, 12), M.burgundy, 0, -0.55, 0.005));
    const foot = softBox(0.215, 0.17, 0.35, 0.06, M.boot);
    foot.position.set(0, -0.825, 0.075);
    g.add(foot);
    g.add(mesh(cylinderGeo(0.1, 0.1, 0.03, 12), M.leather, 0, -0.65, 0.0));
    return g;
  }
  const legL = makeLeg(-1), legR = makeLeg(1);
  body.add(legL, legR);

  // ---- hips ----
  const hips = mesh(cylinderGeo(0.245, 0.282, 0.24, 16), M.pants, 0, 0.965, 0);
  hips.scale.z = 0.78;
  body.add(hips);

  // ---- torso group (pivots at the waist) ----
  const torso = new THREE.Group();
  torso.position.y = 1.02;
  body.add(torso);

  const shirt = mesh(cylinderGeo(0.218, 0.266, 0.61, 18), M.burgundy, 0, 0.335, 0);
  shirt.scale.z = 0.74;
  torso.add(shirt);

  // Breton stripes follow the shirt's taper.
  const stripes = [[0.172, 0.2545], [0.312, 0.244], [0.452, 0.233]];
  for (const [y, r] of stripes) {
    const s = mesh(ringGeo(r + 0.002, 0.023, 6, 28), M.cream, 0, y, 0);
    s.scale.z = 0.74;
    s.castShadow = false;
    torso.add(s);
  }
  // belt, buckle, collar
  const belt = mesh(ringGeo(0.261, 0.042, 8, 28), M.leather, 0, 0.04, 0);
  belt.scale.z = 0.755;
  torso.add(belt);
  const buckle = softBox(0.115, 0.095, 0.045, 0.018, M.gold);
  buckle.position.set(0, 0.04, 0.2);
  torso.add(buckle);
  const collar = mesh(ringGeo(0.145, 0.048, 8, 24), M.burgundyDeep, 0, 0.645, 0);
  collar.scale.z = 0.8;
  torso.add(collar);

  // Diagonal loot-sack strap across the torso (front and back).
  const strapF = box(0.055, 0.8, 0.03, M.leather);
  strapF.position.set(0.015, 0.34, 0.176); strapF.rotation.z = 0.74;
  const strapB = box(0.055, 0.8, 0.03, M.leather);
  strapB.position.set(0.015, 0.34, -0.178); strapB.rotation.z = -0.74;
  torso.add(strapF, strapB);
  const strapPin = mesh(new THREE.TorusGeometry(0.04, 0.014, 6, 14), M.gold, 0.135, 0.475, 0.19);
  torso.add(strapPin);

  // Swag bag on her back.
  const sack = new THREE.Group();
  sack.position.set(-0.1, 0.05, -0.255);
  sack.rotation.z = 0.14;
  const sackBody = softBox(0.36, 0.42, 0.26, 0.12, M.bag);
  sackBody.position.y = 0.17;
  sack.add(sackBody);
  const sackTie = mesh(ringGeo(0.088, 0.028, 6, 18), M.gold, 0, 0.39, 0);
  sack.add(sackTie);
  const coinA = ball(M.gold, 0.055, 0.04, 0.055); coinA.position.set(-0.07, 0.42, 0.02);
  const coinB = ball(M.gold, 0.048, 0.036, 0.048); coinB.position.set(0.055, 0.425, -0.02);
  const gem = mesh(new THREE.OctahedronGeometry(0.06, 0), mat('#77e3d2', { rough: 0.25, metal: 0.1, emissive: '#1a5a52', emissiveIntensity: 0.7 }), 0.0, 0.43, 0.045);
  sack.add(coinA, coinB, gem);
  torso.add(sack);

  // ---- arms ----
  function makeArm(side) {
    const g = new THREE.Group();
    g.position.set(side * 0.285, 0.575, 0);
    const sleeve = mesh(cylinderGeo(0.076, 0.064, 0.5, 12), M.burgundy, 0, -0.24, 0);
    const cuff = mesh(cylinderGeo(0.079, 0.079, 0.055, 12), M.cream, 0, -0.475, 0);
    const hand = ball(M.skin, 0.068, 0.075, 0.07); hand.position.set(0, -0.565, 0.01);
    g.add(sleeve, cuff, hand);
    return g;
  }
  const armL = makeArm(-1), armR = makeArm(1);
  torso.add(armL, armR);
  armL.rotation.z = -0.16;
  armR.rotation.z = 0.16;
  const ARM_R_BASE_X = -0.66;
  armR.rotation.x = ARM_R_BASE_X;

  // ---- feather duster, held in the right hand ----
  const duster = new THREE.Group();
  duster.position.set(0, -0.57, 0.055);
  const handle = mesh(cylinderGeo(0.019, 0.024, 0.42, 10), M.dusterHandle, 0, 0, 0.2);
  handle.rotation.x = Math.PI / 2;
  const ferrule = mesh(cylinderGeo(0.036, 0.03, 0.07, 10), M.gold, 0, 0, 0.39);
  ferrule.rotation.x = Math.PI / 2;
  duster.add(handle, ferrule);
  function plume(material, sx, sy, sz, x, y, z, rz, rx = 0) {
    const b = ball(material, sx, sy, sz); b.position.set(x, y, z); b.rotation.set(rx, 0, rz); return b;
  }
  duster.add(
    plume(M.featherA, 0.095, 0.075, 0.21, 0, 0, 0.53, 0, 0.08),
    plume(M.featherB, 0.075, 0.055, 0.17, -0.065, 0.03, 0.51, 0.42),
    plume(M.featherC, 0.075, 0.055, 0.17, 0.065, 0.025, 0.52, -0.4),
    plume(M.featherA, 0.06, 0.052, 0.16, 0, 0.06, 0.5, 0.1, -0.35),
    ball(M.gold, 0.045, 0.045, 0.07).translateY(0.0).translateZ(0.66),
  );
  duster.children[duster.children.length - 1].position.set(0, 0.02, 0.69);
  armR.add(duster);

  // ---- head ----
  const head = new THREE.Group();
  head.position.set(0, 0.82, 0.015);
  torso.add(head);

  const face = ball(M.skin, 0.205, 0.228, 0.195); face.position.set(0, 0.0, 0.022); head.add(face);
  const hairBack = ball(M.hair, 0.238, 0.248, 0.225); hairBack.position.set(0, 0.038, -0.055); head.add(hairBack);
  const hairL = ball(M.hair, 0.105, 0.178, 0.152); hairL.position.set(-0.19, -0.03, -0.002);
  const hairR = ball(M.hair, 0.105, 0.178, 0.152); hairR.position.set(0.19, -0.03, -0.002);
  const bangs = ball(M.hair, 0.186, 0.078, 0.11); bangs.position.set(-0.035, 0.138, 0.13); bangs.rotation.z = -0.12;
  head.add(hairL, hairR, bangs);

  // beret
  const beret = ball(M.beret, 0.29, 0.1, 0.24); beret.position.set(0.055, 0.252, 0.005); beret.rotation.z = -0.16; head.add(beret);
  const stem = mesh(cylinderGeo(0.02, 0.024, 0.075, 8), M.beret, 0.086, 0.338, 0.005); stem.rotation.z = -0.25; head.add(stem);
  const beretPin = ball(M.gold, 0.035, 0.035, 0.02); beretPin.position.set(0.125, 0.235, 0.21); head.add(beretPin);

  // domino mask + eyes
  const mask = softBox(0.35, 0.085, 0.075, 0.03, M.mask); mask.position.set(0, 0.035, 0.192); head.add(mask);
  for (const side of [-1, 1]) {
    const white = ball(mat('#fff8ee', { rough: 0.4 }), 0.041, 0.03, 0.022); white.position.set(side * 0.084, 0.037, 0.232); white.castShadow = false; head.add(white);
    const pupil = ball(M.mask, 0.016, 0.02, 0.012); pupil.position.set(side * 0.082 + 0.004, 0.037, 0.253); pupil.castShadow = false; head.add(pupil);
    const glint = ball(mat('#ffffff', { rough: 0.2, emissive: '#ffffff', emissiveIntensity: 0.6 }), 0.007, 0.007, 0.006); glint.position.set(side * 0.082 + 0.012, 0.045, 0.263); glint.castShadow = false; head.add(glint);
  }
  const nose = ball(M.skinWarm, 0.03, 0.036, 0.04); nose.position.set(0, -0.022, 0.242); head.add(nose);
  const lips = ball(M.lips, 0.05, 0.021, 0.028); lips.position.set(0, -0.092, 0.218); head.add(lips);
  for (const side of [-1, 1]) {
    const earring = mesh(new THREE.TorusGeometry(0.036, 0.011, 6, 16), M.gold, side * 0.221, -0.1, 0.02);
    earring.castShadow = false;
    head.add(earring);
  }

  return { root, body, torso, head, armL, armR, legL, legR, duster, sack, ARM_R_BASE_X, mesh };
}

// ==========================================================================
// Dozing residents. Pajama-clad, harmless, and very boopable.
// Root origin = ground; forward = +Z. Scale varies per character.
// ==========================================================================
export function createCitizen(cfg) {
  const root = new THREE.Group();
  const w = cfg.width ?? 1;
  const s = cfg.scale ?? 1;
  root.scale.setScalar(s);
  const body = new THREE.Group();
  root.add(body);

  const M = {
    skin: mat(cfg.skin, { rough: 0.8 }),
    skinWarm: mat(cfg.skinWarm || cfg.skin, { rough: 0.82 }),
    hair: mat(cfg.hairColor, { rough: 0.68 }),
    robe: mat(cfg.robe, { rough: 0.9 }),
    trim: mat(cfg.trim || '#fff1dd', { rough: 0.88 }),
    stripe: mat(cfg.stripe || '#fff1dd', { rough: 0.88 }),
    belt: mat(cfg.belt || '#3a2942', { rough: 0.7 }),
    slipper: mat(cfg.slipper || '#c95e79', { rough: 0.85 }),
    dark: mat('#221823', { rough: 0.5 }),
    lip: mat(cfg.lip || '#a83c52', { rough: 0.65 }),
    glass: mat(cfg.glass || '#d8b25a', { metal: 0.55, rough: 0.32 }),
    accentA: mat(cfg.accentA || '#ff9fb8', { rough: 0.8 }),
    accentB: mat(cfg.accentB || '#a8d8f0', { rough: 0.8 }),
    white: mat('#fff8ee', { rough: 0.45 }),
    cap: mat(cfg.capColor || '#3979a8', { rough: 0.86 }),
    bonnet: mat(cfg.bonnetColor || '#d7a13f', { rough: 0.9 }),
  };
  const mesh = (geo, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const add = (target, m, x, y, z) => { m.position.set(x, y, z); target.add(m); return m; };

  // legs + slippers
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(side * 0.145 * w, 0.9, 0);
    g.add(mesh(cylinderGeo(0.102 * w, 0.092 * w, 0.62, 12), M.robe, 0, -0.31, 0));
    const stripe = mesh(ringGeo(0.097 * w, 0.017, 6, 16), M.stripe, 0, -0.4, 0);
    stripe.castShadow = false;
    g.add(stripe);
    const slip = softBox(0.22 * w, 0.14, 0.34, 0.055, M.slipper);
    slip.position.set(0, -0.84, 0.06);
    g.add(slip);
    g.userData.side = side;
    body.add(g);
    if (side === -1) root.userData.legL = g; else root.userData.legR = g;
  }

  // hips
  const hips = mesh(cylinderGeo(0.25 * w, 0.287 * w, 0.22, 16), M.robe, 0, 0.96, 0);
  hips.scale.z = 0.82;
  body.add(hips);

  // torso group
  const torso = new THREE.Group();
  torso.position.y = 1.0;
  body.add(torso);
  const chest = mesh(cylinderGeo(0.225 * w, 0.288 * w, 0.63, 18), M.robe, 0, 0.3, 0);
  chest.scale.z = 0.82;
  torso.add(chest);
  // stripes / trim rings
  for (const [y, r] of [[0.14, 0.277], [0.3, 0.256], [0.46, 0.235]]) {
    const ring = mesh(ringGeo(r * w + 0.002, 0.022, 6, 28), M.stripe, 0, y, 0);
    ring.scale.z = 0.82; ring.castShadow = false;
    torso.add(ring);
  }
  const robeBelt = mesh(ringGeo(0.285 * w, 0.042, 8, 28), M.belt, 0, 0.055, 0);
  robeBelt.scale.z = 0.82;
  torso.add(robeBelt);
  const beltKnot = ball(M.trim, 0.06, 0.05, 0.045); beltKnot.position.set(0.045, 0.055, 0.228 * w);
  torso.add(beltKnot);
  const collar = mesh(ringGeo(0.14 * w, 0.048, 8, 22), M.trim, 0, 0.635, 0);
  collar.scale.z = 0.82;
  torso.add(collar);
  // buttons
  for (const [y, z] of [[0.2, 0.235], [0.34, 0.207], [0.48, 0.19]]) {
    const btn = ball(M.trim, 0.026, 0.026, 0.02); btn.position.set(0, y, z * w); btn.castShadow = false;
    torso.add(btn);
  }
  // cuffs at wrists & arms
  const arms = [];
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(side * 0.285 * w, 0.56, 0);
    const sleeve = mesh(cylinderGeo(0.08 * w, 0.07 * w, 0.5, 12), M.robe, 0, -0.24, 0);
    const cuff = mesh(cylinderGeo(0.081 * w, 0.081 * w, 0.06, 12), M.trim, 0, -0.47, 0);
    const hand = ball(M.skin, 0.07, 0.075, 0.07); hand.position.set(0, -0.56, 0.01);
    g.add(sleeve, cuff, hand);
    g.rotation.z = side * 0.2;
    torso.add(g);
    arms.push(g);
  }
  root.userData.armL = arms[0]; root.userData.armR = arms[1];

  // ---- head ----
  const head = new THREE.Group();
  head.position.set(0, 0.84, 0.02);
  torso.add(head);
  const hs = cfg.headScale ?? 1;
  head.scale.setScalar(hs);
  const face = ball(M.skin, 0.212, 0.232, 0.2); face.position.set(0, 0, 0.025); head.add(face);
  const nose = ball(M.skinWarm, 0.035, 0.04, 0.045); nose.position.set(0, -0.02, 0.235); head.add(nose);

  const style = cfg.style || 'curlers';

  if (style === 'curlers') {
    // Silver hair with pastel sleep curlers and round spectacles.
    const hairCap = ball(M.hair, 0.246, 0.222, 0.224); hairCap.position.set(0, 0.07, -0.045); head.add(hairCap);
    const bangs = ball(M.hair, 0.185, 0.082, 0.108); bangs.position.set(-0.025, 0.15, 0.135); bangs.rotation.z = -0.1; head.add(bangs);
    const curlers = [
      [0.0, 0.265, 0.02, 0.078, M.accentA], [0.15, 0.225, 0.03, 0.068, M.accentB], [-0.15, 0.225, 0.03, 0.068, M.accentA],
      [0.21, 0.12, 0.08, 0.062, M.accentB], [-0.21, 0.12, 0.08, 0.062, M.accentA],
      [0.14, 0.17, -0.14, 0.07, M.accentA], [-0.14, 0.17, -0.14, 0.07, M.accentB], [0.0, 0.22, -0.15, 0.075, M.accentB],
    ];
    for (const [x, y, z, r, m] of curlers) {
      const c = ball(m, r, r, r); c.position.set(x, y, z); head.add(c);
      const band = mesh(ringGeo(r * 0.96, 0.014, 5, 14), M.trim, x, y, z); band.castShadow = false; band.scale.set(1, 1, 1); head.add(band);
    }
    for (const side of [-1, 1]) {
      const lens = mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 18), M.glass, side * 0.088, 0.035, 0.218); lens.castShadow = false; head.add(lens);
      const eye = ball(M.white, 0.032, 0.026, 0.018); eye.position.set(side * 0.088, 0.035, 0.214); eye.castShadow = false; head.add(eye);
      const pupil = ball(M.dark, 0.014, 0.016, 0.012); pupil.position.set(side * 0.088 + 0.004, 0.035, 0.23); pupil.castShadow = false; head.add(pupil);
    }
    const bridge = box(0.06, 0.016, 0.02, M.glass); bridge.position.set(0, 0.04, 0.22); bridge.castShadow = false; head.add(bridge);
    const mouth = ball(M.lip, 0.046, 0.018, 0.024); mouth.position.set(0, -0.105, 0.212); head.add(mouth);
  } else if (style === 'cap') {
    // Sleepy fellow with a long floppy nightcap and an enviable moustache.
    for (const side of [-1, 1]) {
      const tuft = ball(M.hair, 0.09, 0.12, 0.14); tuft.position.set(side * 0.185, 0.02, -0.02); head.add(tuft);
      const eye = ball(M.white, 0.04, 0.033, 0.02); eye.position.set(side * 0.083, 0.035, 0.208); eye.castShadow = false; head.add(eye);
      const pupil = ball(M.dark, 0.017, 0.02, 0.014); pupil.position.set(side * 0.083 + (cfg.look || 0) * 0.006, 0.032, 0.224); pupil.castShadow = false; head.add(pupil);
      const brow = box(0.1, 0.032, 0.035, M.hair); brow.position.set(side * 0.084, 0.115, 0.195); brow.rotation.z = side * -0.16; head.add(brow);
      const stache = ball(M.hair, 0.1, 0.052, 0.055); stache.position.set(side * 0.072, -0.078, 0.218); stache.rotation.z = side * 0.3; head.add(stache);
    }
    const lowerLip = ball(M.lip, 0.038, 0.016, 0.022); lowerLip.position.set(0, -0.132, 0.2); head.add(lowerLip);
    const capGroup = new THREE.Group();
    capGroup.position.set(0.0, 0.165, -0.015);
    capGroup.rotation.z = -0.72;
    const cone = mesh(new THREE.ConeGeometry(0.185, 0.48, 14), M.cap, 0, 0.19, 0); cone.rotation.y = 0.1; capGroup.add(cone);
    const brim = mesh(new THREE.TorusGeometry(0.178, 0.04, 8, 20), M.trim, 0, -0.04, 0); brim.rotation.x = Math.PI / 2; capGroup.add(brim);
    const pom = ball(M.trim, 0.078, 0.078, 0.078); pom.position.set(0, 0.45, 0); capGroup.add(pom);
    head.add(capGroup);
  } else {
    // Bonnet, round glasses, copper braids.
    const bangs = ball(M.hair, 0.2, 0.1, 0.12); bangs.position.set(0, 0.135, 0.125); head.add(bangs);
    for (const side of [-1, 1]) {
      const braid = ball(M.hair, 0.09, 0.17, 0.1); braid.position.set(side * 0.225, -0.12, 0.0); head.add(braid);
      const tie = mesh(new THREE.TorusGeometry(0.055, 0.02, 6, 14), M.accentA, side * 0.235, -0.25, 0.02); tie.castShadow = false; head.add(tie);
      const lens = mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 18), M.glass, side * 0.09, 0.03, 0.218); lens.castShadow = false; head.add(lens);
      const eye = ball(M.white, 0.036, 0.03, 0.018); eye.position.set(side * 0.09, 0.03, 0.214); eye.castShadow = false; head.add(eye);
      const pupil = ball(M.dark, 0.017, 0.019, 0.012); pupil.position.set(side * 0.09 + 0.004, 0.03, 0.23); pupil.castShadow = false; head.add(pupil);
      const freckle = ball(mat('#c98a60', { rough: 0.8 }), 0.015, 0.011, 0.01); freckle.position.set(side * 0.115, -0.05, 0.203); freckle.castShadow = false; head.add(freckle);
    }
    const bridge = box(0.06, 0.016, 0.02, M.glass); bridge.position.set(0, 0.035, 0.22); bridge.castShadow = false; head.add(bridge);
    const mouth = ball(M.lip, 0.05, 0.022, 0.025); mouth.position.set(0, -0.1, 0.212); head.add(mouth);
    const bonnet = ball(M.bonnet, 0.26, 0.245, 0.215); bonnet.position.set(0, 0.075, -0.085); head.add(bonnet);
    const frill = mesh(new THREE.TorusGeometry(0.2, 0.036, 8, 24), M.trim, 0, 0.025, 0.095); frill.scale.y = 1.12; frill.castShadow = false; head.add(frill);
    const bowL = ball(M.accentA, 0.085, 0.055, 0.04); bowL.position.set(-0.085, 0.3, -0.02); bowL.rotation.z = 0.35; head.add(bowL);
    const bowR = ball(M.accentA, 0.085, 0.055, 0.04); bowR.position.set(0.085, 0.3, -0.02); bowR.rotation.z = -0.35; head.add(bowR);
    const bowKnot = ball(M.trim, 0.04, 0.04, 0.04); bowKnot.position.set(0, 0.3, 0.0); head.add(bowKnot);
  }

  root.userData.torso = torso;
  root.userData.head = head;
  root.userData.body = body;
  return root;
}

// ==========================================================================
// Shiny loot. Returns a group with a bobbing model, a glowing ground ring and halo.
// ==========================================================================
export function createLootModel(kind) {
  const group = new THREE.Group();
  const model = new THREE.Group();
  group.add(model);

  const gold = mat('#ffd067', { metal: 0.78, rough: 0.24, emissive: '#6b4308', emissiveIntensity: 0.5 });
  const goldPale = mat('#ffe6a6', { metal: 0.65, rough: 0.26, emissive: '#6d4b12', emissiveIntensity: 0.45 });
  const silver = mat('#e8effa', { metal: 0.82, rough: 0.2, emissive: '#3a4c66', emissiveIntensity: 0.45 });
  const pearl = mat('#fff3e2', { rough: 0.28, metal: 0.1, emissive: '#5c5044', emissiveIntensity: 0.35 });
  const gemMats = {
    pink: mat('#ff6f95', { rough: 0.18, metal: 0.2, emissive: '#7a1536', emissiveIntensity: 0.85 }),
    red: mat('#ff3d55', { rough: 0.18, metal: 0.2, emissive: '#7a0c1e', emissiveIntensity: 0.9 }),
    green: mat('#4df0b5', { rough: 0.18, metal: 0.2, emissive: '#0d5f47', emissiveIntensity: 0.9 }),
    blue: mat('#9fdcff', { rough: 0.16, metal: 0.25, emissive: '#1a4f7a', emissiveIntensity: 0.9 }),
    cream: mat('#fff4de', { rough: 0.18, metal: 0.1, emissive: '#6c5d47', emissiveIntensity: 0.5 }),
    dark: mat('#2a2035', { rough: 0.5 }),
  };
  const add = (geo, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true;
    model.add(m);
    return m;
  };
  const gem = (material, x, y, z, r, sy = 1.25) => {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), material);
    m.position.set(x, y, z); m.scale.y = sy; m.castShadow = true; model.add(m); return m;
  };
  const torus = (r, tube, material, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 28), material);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = true; model.add(m); return m;
  };
  const ballMesh = (material, x, y, z, r) => {
    const m = ball(material, r, r, r); m.position.set(x, y, z); model.add(m); return m;
  };

  switch (kind) {
    case 'locket': {
      torus(0.19, 0.036, gold, 0, 0.23, 0);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        ballMesh(goldPale, Math.cos(a) * 0.19, 0.23 + Math.sin(a) * 0.19, 0.01, 0.038);
      }
      gem(gemMats.pink, 0, 0.23, 0.025, 0.085);
      // chain trailing off to one side
      for (let i = 0; i < 7; i++) {
        const a = 0.55 + i * 0.38;
        torus(0.042, 0.013, goldPale, 0.2 + Math.cos(a) * 0.28, 0.3 + Math.sin(a) * 0.22, -0.03, i % 2 ? Math.PI / 2 : 0, 0, i % 2 ? 0 : 0.4);
      }
      break;
    }
    case 'pearls': {
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * TAU;
        const r = 0.058 + (i === 0 ? 0.018 : 0);
        ballMesh(pearl, Math.cos(a) * 0.24, 0.085 + (i === 0 ? 0.03 : 0), Math.sin(a) * 0.2, r);
      }
      ballMesh(gemMats.pink, 0, 0.15, 0.215, 0.06);
      ballMesh(gold, 0, 0.07, -0.215, 0.05);
      break;
    }
    case 'watch': {
      add(new THREE.CylinderGeometry(0.2, 0.2, 0.075, 24), gold, 0, 0.06, 0);
      add(new THREE.CylinderGeometry(0.158, 0.158, 0.085, 24), gemMats.cream, 0, 0.062, 0);
      torus(0.195, 0.025, goldPale, 0, 0.095, 0, Math.PI / 2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        const tick = add(UNIT_BOX, gemMats.dark, Math.cos(a) * 0.132, 0.11, Math.sin(a) * 0.132);
        tick.scale.set(0.016, 0.012, i % 3 === 0 ? 0.05 : 0.03); tick.rotation.y = -a;
      }
      add(UNIT_BOX, gemMats.dark, 0.045, 0.118, 0.025).rotation.y = -0.8; // hour hand (approx)
      add(UNIT_BOX, gemMats.dark, -0.02, 0.12, 0.075).rotation.y = 0.9; // minute hand
      const h1 = model.children[model.children.length - 2]; h1.scale.set(0.022, 0.012, 0.13);
      const h2 = model.children[model.children.length - 1]; h2.scale.set(0.018, 0.014, 0.16);
      ballMesh(gold, 0, 0.13, 0, 0.03);
      add(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 10), gold, 0.225, 0.065, 0, 1, 1, 1).rotation.z = Math.PI / 2;
      for (let i = 0; i < 5; i++) torus(0.04, 0.014, goldPale, 0.3 + i * 0.07, 0.028, Math.sin(i * 1.3) * 0.05, Math.PI / 2, 0, i % 2 ? 0.8 : 0.2);
      break;
    }
    case 'brooch': {
      const holder = new THREE.Group();
      holder.position.set(0, 0.24, 0);
      holder.rotation.x = -0.32;
      model.add(holder);
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.038, 8, 28), gold); holder.add(ring1);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        const b = ball(goldPale, 0.04, 0.04, 0.035); b.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.18, 0.01); holder.add(b);
      }
      const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), gemMats.red); g.scale.set(1, 1.15, 0.7); holder.add(g);
      for (let i = 0; i < 3; i++) {
        const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), gemMats.cream); d.position.set(-0.13 + i * 0.13, -0.28, 0); holder.add(d);
      }
      break;
    }
    case 'ring': {
      const holder = new THREE.Group();
      holder.position.set(0, 0.23, 0);
      holder.rotation.x = -0.28;
      model.add(holder);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 30), gold); holder.add(band);
      const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), gemMats.green); g.position.set(0, 0.22, 0.01); g.scale.set(1.1, 1.2, 0.85); holder.add(g);
      for (const side of [-1, 1]) {
        const c = ball(gemMats.blue, 0.045, 0.045, 0.04); c.position.set(side * 0.12, 0.15, 0.035); holder.add(c);
      }
      break;
    }
    case 'tiara': {
      const holder = new THREE.Group();
      holder.position.set(0, 0.19, 0);
      holder.rotation.x = -0.18;
      model.add(holder);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.035, 8, 30, Math.PI), silver); holder.add(arc);
      const arc2 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.026, 8, 24, Math.PI), silver); arc2.position.y = 0.0; holder.add(arc2);
      const band = box(0.52, 0.06, 0.09, silver); band.position.y = 0.0; holder.add(band);
      const gemAngles = [0.28, 0.72, 1.15, Math.PI / 2, Math.PI - 1.15, Math.PI - 0.72, Math.PI - 0.28];
      gemAngles.forEach((a, i) => {
        const m = i === 3 ? gemMats.blue : (i % 2 === 0 ? gemMats.cream : gemMats.blue);
        const g = new THREE.Mesh(new THREE.OctahedronGeometry(i === 3 ? 0.085 : 0.05, 0), m);
        g.position.set(Math.cos(a) * 0.245, Math.sin(a) * 0.245 + 0.02, 0.015);
        g.scale.set(1, 1.2, 0.8);
        holder.add(g);
      });
      for (const side of [-1, 1]) ballMesh(gemMats.blue, side * 0.3, 0.195, 0.01, 0.045);
      break;
    }
    default: {
      gem(gemMats.blue, 0, 0.2, 0, 0.15);
    }
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.37, 40),
    new THREE.MeshBasicMaterial({ color: 0xffd06a, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  group.add(ring);

  const halo = glowSprite(0xffcf72, 1.45, 0.5);
  halo.position.set(0, 0.32, 0);
  group.add(halo);

  group.userData = { model, ring, halo };
  return group;
}

// ==========================================================================
// The getaway van: a chunky retro camper with luggage on top and warm headlights.
// Forward = -X, camera-facing side = +Z.
// ==========================================================================
export function createVan() {
  const root = new THREE.Group();
  const teal = mat('#226773', { rough: 0.5, metal: 0.25 });
  const tealDark = mat('#164750', { rough: 0.55, metal: 0.2 });
  const cream = mat('#ffe9c9', { rough: 0.55 });
  const gold = mat('#f2bd5c', { metal: 0.55, rough: 0.3, emissive: '#3d2605', emissiveIntensity: 0.25 });
  const glass = mat('#1a2c4d', { rough: 0.15, metal: 0.55, emissive: '#16294d', emissiveIntensity: 0.55 });
  const glassLight = mat('#a8d7ff', { rough: 0.1, metal: 0.3, emissive: '#3c6da8', emissiveIntensity: 0.4 });
  const tire = mat('#121119', { rough: 0.92 });
  const chrome = mat('#d7ddeb', { rough: 0.2, metal: 0.85 });
  const burgundy = mat('#7f213d', { rough: 0.75 });
  const lamp = mat('#fff1c4', { rough: 0.3, emissive: '#ffd889', emissiveIntensity: 2.2 });

  // lower body + upper cabin
  const lower = softBox(4.7, 1.2, 1.96, 0.24, teal); lower.position.set(0, 1.15, 0); root.add(lower);
  const upper = softBox(4.25, 1.02, 1.88, 0.26, teal); upper.position.set(0.12, 2.05, 0); root.add(upper);
  const roof = softBox(4.0, 0.16, 1.8, 0.07, cream); roof.position.set(0.14, 2.6, 0); root.add(roof);

  // cream belly band + gold coach line
  const band = softBox(4.74, 0.28, 1.98, 0.11, cream); band.position.set(0, 1.18, 0); root.add(band);
  const stripe = box(4.78, 0.075, 1.99, gold); stripe.position.set(0, 1.38, 0); root.add(stripe);

  // windows on camera side (+Z) and front/rear
  const winPositions = [-1.28, -0.15, 0.98, 1.76];
  const winWidths = [0.92, 0.96, 0.96, 0.5];
  winPositions.forEach((x, i) => {
    const w = winWidths[i];
    for (const side of [1, -1]) {
      const win = softBox(w, 0.58, 0.05, 0.08, glass); win.position.set(x, 2.08, side * 0.943); root.add(win);
      const glare = box(w * 0.34, 0.055, 0.02, glassLight); glare.position.set(x - w * 0.16, 2.24, side * 0.972); glare.rotation.z = -0.25; glare.castShadow = false; root.add(glare);
      const frame = softBox(w + 0.08, 0.66, 0.035, 0.1, cream); frame.position.set(x, 2.08, side * 0.925); root.add(frame);
      root.remove(frame); root.add(frame); // draw order irrelevant; kept for clarity
    }
  });
  // re-add windows above frames by shifting slightly outward to avoid z-fighting
  for (let i = root.children.length - 1; i >= 0; i--) {
    const c = root.children[i];
    if (c.material === glass) c.position.z += Math.sign(c.position.z) * 0.014;
    if (c.material === glassLight) c.position.z += Math.sign(c.position.z) * 0.014;
  }
  // windshield & rear window
  const shieldFrame = softBox(0.1, 0.78, 1.62, 0.12, cream); shieldFrame.position.set(-2.1, 2.08, 0); shieldFrame.rotation.z = 0.16; root.add(shieldFrame);
  const shield = softBox(0.055, 0.62, 1.44, 0.1, glass); shield.position.set(-2.165, 2.08, 0); shield.rotation.z = 0.16; root.add(shield);
  const rearFrame = softBox(0.08, 0.66, 1.42, 0.1, cream); rearFrame.position.set(2.21, 2.08, 0); root.add(rearFrame);
  const rearGlass = softBox(0.045, 0.52, 1.26, 0.08, glass); rearGlass.position.set(2.245, 2.08, 0); root.add(rearGlass);

  // split front bumper + V nose
  const nose = softBox(0.34, 0.72, 1.86, 0.15, cream); nose.position.set(-2.28, 1.37, 0); root.add(nose);
  const vStripe = box(0.05, 0.54, 0.11, gold); vStripe.position.set(-2.45, 1.48, 0.45); vStripe.rotation.x = 0.55; root.add(vStripe);
  const vStripe2 = box(0.05, 0.54, 0.11, gold); vStripe2.position.set(-2.45, 1.48, -0.45); vStripe2.rotation.x = -0.55; root.add(vStripe2);
  const bumperF = softBox(0.26, 0.17, 2.06, 0.06, chrome); bumperF.position.set(-2.5, 0.72, 0); root.add(bumperF);
  const bumperR = softBox(0.24, 0.17, 2.06, 0.06, chrome); bumperR.position.set(2.46, 0.72, 0); root.add(bumperR);
  const plate = softBox(0.04, 0.25, 0.68, 0.05, cream); plate.position.set(-2.62, 0.78, 0); root.add(plate);
  const plateText = box(0.02, 0.11, 0.46, burgundy); plateText.position.set(-2.645, 0.78, 0); root.add(plateText);

  // headlights, tail lights, side mirrors
  for (const side of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 18), lamp);
    hl.rotation.z = Math.PI / 2; hl.position.set(-2.42, 1.42, side * 0.63); root.add(hl);
    const hlRim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.03, 8, 20), chrome); hlRim.rotation.y = Math.PI / 2; hlRim.position.set(-2.465, 1.42, side * 0.63); root.add(hlRim);
    const glow = glowSprite(0xffd789, 1.25, 0.55); glow.position.set(-2.55, 1.42, side * 0.63); root.add(glow);
    const tl = ball(mat('#ff4b64', { rough: 0.3, emissive: '#ff2146', emissiveIntensity: 1.6 }), 0.06, 0.09, 0.11); tl.position.set(2.38, 1.5, side * 0.68); root.add(tl);
    const mirror = box(0.08, 0.2, 0.24, tealDark); mirror.position.set(-1.92, 1.92, side * 1.08); root.add(mirror);
  }

  // wheels (near side + far side)
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 20);
  const hubGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.3, 16);
  for (const x of [-1.46, 1.38]) {
    for (const side of [-1, 1]) {
      const tireM = new THREE.Mesh(wheelGeo, tire); tireM.rotation.x = Math.PI / 2; tireM.position.set(x, 0.46, side * 0.93); tireM.castShadow = true; root.add(tireM);
      const hub = new THREE.Mesh(hubGeo, cream); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.46, side * 0.955); root.add(hub);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 12), gold); cap.rotation.x = Math.PI / 2; cap.position.set(x, 0.46, side * 0.965); root.add(cap);
      const fender = softBox(1.05, 0.15, 0.11, 0.05, tealDark); fender.position.set(x, 0.9, side * 0.985); root.add(fender);
    }
  }

  // roof rack with luggage and a rolled rug
  for (const side of [-0.66, 0.66]) {
    const rail = box(2.9, 0.06, 0.06, chrome); rail.position.set(0.1, 2.78, side); root.add(rail);
    for (const x of [-1.1, 0.2, 1.5]) {
      const foot = box(0.07, 0.17, 0.07, chrome); foot.position.set(x, 2.69, side); root.add(foot);
    }
  }
  const caseBig = softBox(1.15, 0.42, 0.72, 0.1, burgundy); caseBig.position.set(0.12, 3.02, 0); root.add(caseBig);
  const caseStrapA = box(0.08, 0.45, 0.76, gold); caseStrapA.position.set(-0.2, 3.02, 0); root.add(caseStrapA);
  const caseStrapB = box(0.08, 0.45, 0.76, gold); caseStrapB.position.set(0.42, 3.02, 0); root.add(caseStrapB);
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.52, 14), cream); rug.rotation.z = Math.PI / 2; rug.rotation.y = 0.2; rug.position.set(1.42, 2.98, 0.05); rug.castShadow = true; root.add(rug);
  for (const dx of [-0.24, 0.02, 0.28]) {
    const stripeRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.03, 6, 16), dx === 0.02 ? gold : tealDark); stripeRing.rotation.y = Math.PI / 2; stripeRing.position.set(1.42 + dx, 2.98, 0.05 + dx * 0.2); root.add(stripeRing);
  }

  // "VELVET" side wordmark
  const c = document.createElement('canvas'); c.width = 640; c.height = 150;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 640, 150);
  g.font = 'italic 900 112px Fraunces, Georgia, serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffe8c2';
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 6; g.shadowOffsetY = 4;
  g.fillText('Velvet', 320, 80);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.35), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  sign.position.set(0.45, 1.18, 0.997); root.add(sign);

  // soft contact shadow
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.9, 32), new THREE.MeshBasicMaterial({ color: 0x050610, transparent: true, opacity: 0.42, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, 0.085, 0); shadow.scale.set(1, 0.5, 1); root.add(shadow);

  return root;
}
