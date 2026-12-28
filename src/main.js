// Velvet Heist — main gameplay orchestration.
// Third-person stealth caper: pick locks, swipe treasures, boop dozing
// neighbors with a feather duster, outrun the suspicion meter, and reach the van.
import * as THREE from '../vendor/three.module.min.js';
import { buildWorld, WORLD_BOUNDS } from './world.js';
import { createRobber } from './models.js';
import { GameAudio } from './audio.js';

// ==========================================================================
// DOM references
// ==========================================================================
const $ = (id) => document.getElementById(id);
const dom = {
  canvas: $('game-canvas'),
  loading: $('loading-screen'),
  title: $('title-screen'),
  hud: $('hud'),
  pause: $('pause-screen'),
  win: $('win-screen'),
  fail: $('fail-screen'),
  startBtn: $('start-btn'),
  howBtn: $('how-btn'),
  resumeBtn: $('resume-btn'),
  restartBtn: $('restart-btn'),
  quitBtn: $('quit-btn'),
  againBtn: $('again-btn'),
  winTitleBtn: $('win-title-btn'),
  retryBtn: $('retry-btn'),
  failTitleBtn: $('fail-title-btn'),
  hudPause: $('hud-pause'),
  soundBtns: document.querySelectorAll('.sound-btn'),
  timer: $('hud-timer'),
  heatCard: $('heat-card'),
  heatFill: $('heat-fill'),
  heatState: $('heat-state'),
  heatVignette: $('heat-vignette'),
  objWrap: document.querySelector('.hud-objectives'),
  lootPips: $('loot-pips'),
  boopPips: $('boop-pips'),
  lootCount: $('loot-count'),
  boopCount: $('boop-count'),
  objLoot: $('obj-loot'),
  objBoop: $('obj-boop'),
  objReady: $('obj-ready'),
  ePrompt: $('e-prompt'),
  eKey: $('e-key'),
  eTitle: $('e-title'),
  eSub: $('e-sub'),
  eProgress: $('e-progress'),
  eProgressFill: $('e-progress-fill'),
  fPrompt: $('f-prompt'),
  fTitle: $('f-title'),
  fSub: $('f-sub'),
  toasts: $('toast-layer'),
  floats: $('float-layer'),
  minimap: $('minimap'),
  joystick: $('joystick'),
  joyKnob: $('joystick-knob'),
  joyHint: document.querySelector('.joystick-hint'),
  touchInteract: $('touch-interact'),
  touchBoop: $('touch-boop'),
  winGrade: $('win-grade'),
  winGradeName: $('win-grade-name'),
  winLine: $('win-line'),
  winLoot: $('win-loot'),
  winBoop: $('win-boop'),
  winTime: $('win-time'),
  winValue: $('win-value'),
  confetti: $('confetti'),
  failTitle: $('fail-title'),
  failLine: $('fail-line'),
  failLoot: $('fail-loot'),
  failBoop: $('fail-boop'),
  failTime: $('fail-time'),
};

// ==========================================================================
// Constants & small helpers
// ==========================================================================
const REQUIRED_LOOT = 3;
const REQUIRED_BOOPS = 2;
const TOTAL_LOOT = 6;
const TOTAL_BOOPS = 3;
const PLAYER_SPEED = 4.55;
const SNEAK_SPEED = 2.15;
const PLAYER_RADIUS = 0.34;
const LOCKPICK_TIME = 1.35;
const DOOR_RADIUS = 1.8;
const PICKUP_RADIUS = 2.05;
const BOOP_RADIUS = 2.05;
const EXIT_RADIUS = 3.0;
const BOOP_ANIM_TIME = 0.5;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const angleDelta = (target, current) => Math.atan2(Math.sin(target - current), Math.cos(target - current));
const formatTime = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();

// ==========================================================================
// Renderer, scene, camera, world
// ==========================================================================
const canvas = dom.canvas;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  const p = dom.loading.querySelector('p');
  if (p) p.textContent = 'Velvet Heist needs WebGL. Try enabling hardware acceleration and reload.';
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#080b22');
const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 420);

const world = buildWorld(scene);
const robber = createRobber();
scene.add(robber.root);

// ==========================================================================
// Game state
// ==========================================================================
const audio = new GameAudio();
const G = {
  state: 'loading',
  t: 0,          // ambient clock (always runs)
  time: 0,       // run timer (only while playing)
  runId: 0,
  lastTimerSec: -1,
  player: {
    x: 0, z: 10.9, yaw: Math.PI, targetYaw: Math.PI, moving: false, sneaking: false,
    speed: 0, phase: 0, stepTimer: 0, noiseTimer: 0,
  },
  cam: {
    yaw: 0, pitch: 0.46, dist: 9.8, shake: 0,
    pos: new THREE.Vector3(-6, 8, 20), look: new THREE.Vector3(2, 1.8, -0.5),
  },
  keys: new Set(),
  joy: { x: 0, y: 0, active: false, pointerId: null },
  touch: { interactId: null, boopId: null },
  drag: { id: null, x: 0, y: 0 },
  eHeld: false, ePressTime: 0, eConsumed: false,
  lock: { house: null, progress: 0, tick: 0 },
  interact: null, boopTarget: null,
  lootCount: 0, boops: 0, value: 0, heat: 0, maxHeat: 0, ready: false,
  unseenTime: 99, lastSeenBy: null, lastAlertT: -99, wasSpotted: false,
  boopAnim: 0,
  hints: { firstDoor: false, lockHint: false, firstBoop: false },
};
let lastHeatState = '';

// ==========================================================================
// UI helpers: toasts, floating words, projection
// ==========================================================================
function project(x, y, z) {
  _v2.set(x, y, z).project(camera);
  return {
    x: (_v2.x * 0.5 + 0.5) * window.innerWidth,
    y: (-_v2.y * 0.5 + 0.5) * window.innerHeight,
    behind: _v2.z > 1 || _v2.z < -1,
  };
}

function spawnFloat(text, x, y, z, cls = '') {
  const p = project(x, y, z);
  if (p.behind) return;
  const el = document.createElement('div');
  el.className = 'float-word' + (cls ? ` ${cls}` : '');
  el.textContent = text;
  el.style.left = `${clamp(p.x, 30, window.innerWidth - 30)}px`;
  el.style.top = `${clamp(p.y, 70, window.innerHeight - 110)}px`;
  dom.floats.appendChild(el);
  setTimeout(() => el.remove(), 1280);
}

function showToast(text, cls = '', duration = 3400) {
  while (dom.toasts.children.length >= 3) dom.toasts.firstElementChild.remove();
  const el = document.createElement('div');
  el.className = 'toast' + (cls ? ` ${cls}` : '');
  el.textContent = text;
  dom.toasts.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 380);
  }, duration);
}

function later(ms, fn) {
  const id = G.runId;
  setTimeout(() => { if (id === G.runId) fn(); }, ms);
}

function burstConfetti() {
  dom.confetti.innerHTML = '';
  const colors = ['#f6c76a', '#ff5f82', '#7fe3cf', '#fff4e2', '#bcb1e8', '#ffb1c1'];
  for (let i = 0; i < 84; i++) {
    const el = document.createElement('i');
    el.style.setProperty('--x', `${Math.random() * 100}%`);
    el.style.setProperty('--w', `${6 + Math.random() * 7}px`);
    el.style.setProperty('--h', `${9 + Math.random() * 12}px`);
    el.style.setProperty('--r', Math.random() < 0.5 ? '2px' : '50%');
    el.style.setProperty('--c', colors[i % colors.length]);
    el.style.setProperty('--d', `${2.6 + Math.random() * 2.4}s`);
    el.style.setProperty('--delay', `${Math.random() * 0.9}s`);
    el.style.setProperty('--drift', `${(Math.random() - 0.5) * 280}px`);
    el.style.setProperty('--spin', `${(Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720)}deg`);
    dom.confetti.appendChild(el);
  }
}

// ==========================================================================
// HUD
// ==========================================================================
function refreshObjectives(announce) {
  const lootShown = Math.min(G.lootCount, REQUIRED_LOOT);
  const boopShown = Math.min(G.boops, REQUIRED_BOOPS);
  Array.from(dom.lootPips.children).forEach((pip, i) => pip.classList.toggle('filled', i < lootShown));
  Array.from(dom.boopPips.children).forEach((pip, i) => pip.classList.toggle('filled', i < boopShown));
  dom.lootCount.textContent = `${lootShown}/${REQUIRED_LOOT}`;
  dom.boopCount.textContent = `${boopShown}/${REQUIRED_BOOPS}`;
  dom.objLoot.classList.toggle('done', G.lootCount >= REQUIRED_LOOT);
  dom.objBoop.classList.toggle('done', G.boops >= REQUIRED_BOOPS);
  const ready = G.lootCount >= REQUIRED_LOOT && G.boops >= REQUIRED_BOOPS;
  dom.objWrap.classList.toggle('ready', ready);
  world.exit.ready = ready;
  if (ready && !G.ready) {
    G.ready = true;
    if (announce) onGetawayReady();
  } else if (!ready) {
    G.ready = false;
  }
}

function onGetawayReady() {
  audio.unlock();
  showToast('Haul complete! The getaway van is waiting at the east end of the street.', 'gold', 4800);
}

function updateHeatHud() {
  const h = clamp(G.heat, 0, 100);
  dom.heatFill.style.transform = `scaleX(${(h / 100).toFixed(3)})`;
  let label = 'Unseen';
  if (h >= 78) label = 'Busted!';
  else if (h >= 42) label = 'Spotted!';
  else if (h >= 6) label = 'Suspicious';
  const hot = h >= 42;
  const warm = h >= 6 && !hot;
  dom.heatCard.classList.toggle('hot', hot);
  dom.heatCard.classList.toggle('warm', warm);
  if (label !== lastHeatState) {
    lastHeatState = label;
    dom.heatState.textContent = label;
  }
  dom.heatVignette.style.opacity = String(clamp((h - 25) / 70, 0, 0.95).toFixed(2));
}

// ==========================================================================
// State transitions
// ==========================================================================
function setState(next) {
  G.state = next;
  document.body.dataset.state = next;
  dom.title.classList.toggle('is-hidden', next !== 'title');
  dom.hud.classList.toggle('is-hidden', !(next === 'playing' || next === 'paused'));
  dom.pause.classList.toggle('is-hidden', next !== 'paused');
  dom.win.classList.toggle('is-hidden', next !== 'win');
  dom.fail.classList.toggle('is-hidden', next !== 'fail');
  if (next !== 'playing') {
    releaseAllInputs();
    hidePrompts();
  }
  document.body.classList.remove('is-dragging');
}

function hidePrompts() {
  dom.ePrompt.classList.add('is-hidden');
  dom.fPrompt.classList.add('is-hidden');
  dom.ePrompt.classList.remove('show-progress');
  document.body.classList.remove('can-boop', 'can-interact');
}

// ==========================================================================
// Audio toggle
// ==========================================================================
try {
  if (localStorage.getItem('velvet-muted') === '1') audio.setMuted(true);
} catch { /* storage unavailable */ }

function toggleSound() {
  const muted = audio.toggleMute();
  try { localStorage.setItem('velvet-muted', muted ? '1' : '0'); } catch { /* ignore */ }
  if (!muted) audio.click();
}

// ==========================================================================
// Resets
// ==========================================================================
function resetRobberPose() {
  robber.body.position.set(0, 0, 0);
  robber.torso.rotation.set(0, 0, 0);
  robber.head.rotation.set(0, 0, 0);
  robber.legL.rotation.set(0, 0, 0);
  robber.legR.rotation.set(0, 0, 0);
  robber.armL.rotation.set(0, 0, -0.16);
  robber.armR.rotation.set(robber.ARM_R_BASE_X, 0, 0.16);
}

function resetCitizenPose(r) {
  const u = r.mesh.userData;
  u.body.position.set(0, 0, 0);
  u.body.rotation.set(0, 0, 0);
  u.torso.rotation.set(0, 0, 0);
  u.head.rotation.set(0, 0, 0);
  if (u.legL) u.legL.rotation.set(0, 0, 0);
  if (u.legR) u.legR.rotation.set(0, 0, 0);
  u.armL.rotation.set(0, 0, -0.2);
  u.armR.rotation.set(0, 0, 0.2);
}

function resetResident(r) {
  const lying = r.house.lyingPos;
  r.booped = false;
  r.state = 'sleeping';
  r.path = []; r.pathIndex = 0; r.repathT = 0; r.pathTarget = null;
  r.wakeT = 0; r.wakeDur = 1; r.wakeCause = null; r.searchTimer = 0;
  r.lastSeen = null; r.lastSeenT = -99; r.sweepT = 0; r.lookSet = false; r.lookBaseYaw = 0;
  r.phase = Math.random() * 6; r.yaw = 0; r.wantYaw = 0; r.sees = false;
  r.pos.x = lying.x; r.pos.z = lying.z;
  r.endPos = { x: r.house.standPos.x, z: r.house.standPos.z };
  r.startPos = { x: lying.x, y: 0.97, z: lying.z };
  resetCitizenPose(r);
  r.mesh.position.set(lying.x, 0.97, lying.z);
  r.mesh.rotation.set(-Math.PI / 2, 0, 0);
  r.bubble.draw('Zzz');
  r.bubble.visible = true;
  r.bubble.position.set(lying.x, 1.94, lying.z - 0.95);
}

function resetRun() {
  G.runId++;
  G.time = 0; G.lastTimerSec = -1;
  G.lootCount = 0; G.boops = 0; G.value = 0; G.heat = 0; G.maxHeat = 0;
  G.ready = false; G.unseenTime = 99; G.lastSeenBy = null; G.lastAlertT = -99; G.wasSpotted = false;
  G.boopAnim = 0;
  G.hints = { firstDoor: false, lockHint: false, firstBoop: false };
  G.interact = null; G.boopTarget = null;
  releaseAllInputs();

  const p = G.player;
  p.x = 0; p.z = 10.9; p.yaw = Math.PI; p.targetYaw = Math.PI;
  p.moving = false; p.sneaking = false; p.speed = 0; p.phase = 0; p.stepTimer = 0; p.noiseTimer = 0;
  robber.root.position.set(p.x, 0, p.z);
  robber.root.rotation.y = p.yaw;
  resetRobberPose();

  G.cam.yaw = 0; G.cam.pitch = 0.46; G.cam.dist = 9.8; G.cam.shake = 0;
  G.cam.pos.set(p.x, 7.5, p.z + 16);
  G.cam.look.set(p.x, 1.4, p.z - 2);

  for (const house of world.houses) {
    const d = house.door;
    d.open = false; d.openAnim = 0; d.pivot.rotation.y = 0;
    d.padlock.visible = true; d.collider.active = true;
  }
  world.rebuildNav();

  for (const item of world.lootItems) {
    item.collected = false;
    item.group.visible = true;
    item.group.position.set(item.x, item.y + 0.05, item.z);
    item.group.scale.setScalar(1);
  }
  for (const r of world.residents) resetResident(r);

  lastHeatState = '';
  dom.toasts.innerHTML = '';
  dom.floats.innerHTML = '';
  dom.confetti.innerHTML = '';
  dom.timer.textContent = '00:00';
  dom.heatVignette.style.opacity = '0';
  dom.eProgressFill.style.transform = 'scaleX(0)';
  hidePrompts();
  refreshObjectives(false);
  updateHeatHud();
}

// ==========================================================================
// Game flow
// ==========================================================================
function startGame() {
  audio.resume();
  resetRun();
  setState('playing');
  audio.startMusic();
  audio.setDucked(false);
  later(650, () => {
    if (G.state === 'playing') showToast('Three treasures, two boops — then reach the van at the east end of the street.', 'info', 4600);
  });
  later(5600, () => {
    if (G.state === 'playing' && G.lootCount === 0 && G.boops === 0) {
      showToast('Tip: tiptoe (Shift, or a gentle joystick tilt). Heavy footsteps wake sleepers.', 'info', 4600);
    }
  });
}

function goTitle() {
  resetRun();
  setState('title');
  audio.stopMusic();
  audio.setDucked(false);
  dom.title.classList.remove('how-open');
  dom.howBtn.setAttribute('aria-expanded', 'false');
  dom.howBtn.textContent = 'How to play';
}

function pauseGame() {
  if (G.state !== 'playing') return;
  setState('paused');
  audio.setDucked(true);
}

function resumeGame() {
  if (G.state !== 'paused') return;
  setState('playing');
  audio.setDucked(false);
  audio.resume();
}

function computeGrade() {
  const t = G.time, l = G.lootCount, b = G.boops;
  if (l >= TOTAL_LOOT && b >= TOTAL_BOOPS && t <= 240) {
    return { grade: 'S', name: 'Neighborhood Legend', line: 'Every last shiny lifted, all three neighbors booped, and not a soul saw a thing. They will whisper about the Velvet Ghost for years.' };
  }
  if (l >= 5 && b >= 3) {
    return { grade: 'A', name: 'Cul-de-Sac Phantom', line: 'A near-perfect sweep of Willow Court. The extra trinkets and boops were pure velvet.' };
  }
  if (l >= 4 && b >= 2) {
    return { grade: 'A', name: 'Smooth Operator', line: 'In, out, and one bonus trinket richer. The neighbors only found warm pillows and ruffled feathers.' };
  }
  if (t <= 150 && G.maxHeat < 50) {
    return { grade: 'A', name: 'Silent Shadow', line: 'Three treasures, two boops, and barely a ripple in the suspicion meter. Surgical.' };
  }
  if (t <= 260) {
    return { grade: 'B', name: 'Clean Getaway', line: 'The haul is complete and nobody can pin a thing on you. A tidy night’s work.' };
  }
  return { grade: 'C', name: 'Close Call', line: 'You got everything on the list and made it to the van — eventually. The neighbors nearly had you.' };
}

function winGame() {
  if (G.state !== 'playing') return;
  const g = computeGrade();
  dom.winGrade.textContent = g.grade;
  dom.winGradeName.textContent = g.name;
  dom.winLine.textContent = g.line;
  dom.winLoot.textContent = `${G.lootCount}/${TOTAL_LOOT}`;
  dom.winBoop.textContent = `${G.boops}/${TOTAL_BOOPS}`;
  dom.winTime.textContent = formatTime(G.time);
  dom.winValue.textContent = `$${G.value}`;
  burstConfetti();
  setState('win');
  audio.stopMusic();
  audio.setDucked(false);
  audio.win();
}

function failGame(seer) {
  if (G.state !== 'playing') return;
  dom.failLoot.textContent = `${G.lootCount}/${TOTAL_LOOT}`;
  dom.failBoop.textContent = `${G.boops}/${TOTAL_BOOPS}`;
  dom.failTime.textContent = formatTime(G.time);
  dom.failTitle.textContent = 'Busted!';
  dom.failLine.textContent = seer
    ? `${seer.name} spotted you red-handed and called the neighborhood watch.`
    : 'The neighborhood watch caught up with you.';
  setState('fail');
  audio.stopMusic();
  audio.setDucked(false);
  audio.fail();
}

// ==========================================================================
// Input helpers
// ==========================================================================
function pressInteract() {
  if (G.state !== 'playing' || G.eHeld) return;
  G.eHeld = true; G.ePressTime = G.time; G.eConsumed = false;
  audio.resume();
}

function cancelInteract() {
  G.eHeld = false; G.eConsumed = false;
}

function releaseInteract() {
  if (!G.eHeld) return;
  const wasTap = !G.eConsumed && (G.time - G.ePressTime) < 0.45;
  G.eHeld = false;
  if (wasTap && G.state === 'playing') tapInteract();
  G.eConsumed = false;
}

function resetTouchState() {
  G.joy.x = 0; G.joy.y = 0; G.joy.active = false; G.joy.pointerId = null;
  if (dom.joyKnob) dom.joyKnob.style.transform = 'translate(0px, 0px)';
  if (dom.joyHint) dom.joyHint.textContent = 'Move';
  dom.touchInteract.classList.remove('is-down');
  dom.touchBoop.classList.remove('is-down');
  G.touch.interactId = null;
  G.touch.boopId = null;
}

function endDrag(e) {
  if (e && e.pointerId !== undefined && G.drag.id !== e.pointerId) return;
  G.drag.id = null;
  document.body.classList.remove('is-dragging');
}

function releaseAllInputs() {
  if (G.keys) G.keys.clear();
  G.eHeld = false; G.eConsumed = false;
  G.lock.house = null; G.lock.progress = 0; G.lock.tick = 0;
  resetTouchState();
  endDrag();
}

// ==========================================================================
// Event listeners
// ==========================================================================
const MOVE_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') {
    if (!e.repeat) toggleSound();
    e.preventDefault();
    return;
  }
  if (e.code === 'Escape') {
    if (e.repeat) return;
    if (G.state === 'playing') pauseGame();
    else if (G.state === 'paused') resumeGame();
    e.preventDefault();
    return;
  }
  if (G.state === 'title' && (e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') {
    e.preventDefault();
    startGame();
    return;
  }
  if (G.state !== 'playing') return;
  if (MOVE_CODES.has(e.code) || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    G.keys.add(e.code);
    e.preventDefault();
  } else if (e.code === 'KeyE') {
    if (!e.repeat) pressInteract();
    e.preventDefault();
  } else if (e.code === 'KeyF') {
    if (!e.repeat) tryBoop();
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  if (MOVE_CODES.has(e.code) || e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.keys.delete(e.code);
  if (e.code === 'KeyE') releaseInteract();
});

window.addEventListener('blur', () => {
  G.keys.clear();
  if (G.eHeld) cancelInteract();
  resetJoystick();
  endDrag();
});

// ---- pointer drag to orbit, wheel to zoom ----
canvas.addEventListener('pointerdown', (e) => {
  if (G.state !== 'playing') return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  G.drag.id = e.pointerId; G.drag.x = e.clientX; G.drag.y = e.clientY;
  try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  document.body.classList.add('is-dragging');
});
canvas.addEventListener('pointermove', (e) => {
  if (G.drag.id !== e.pointerId || G.state !== 'playing') return;
  const dx = e.clientX - G.drag.x, dy = e.clientY - G.drag.y;
  G.drag.x = e.clientX; G.drag.y = e.clientY;
  G.cam.yaw = wrapAngle(G.cam.yaw - dx * 0.0052);
  G.cam.pitch = clamp(G.cam.pitch + dy * 0.0036, 0.14, 1.02);
});
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('lostpointercapture', endDrag);
canvas.addEventListener('wheel', (e) => {
  if (G.state !== 'playing') return;
  e.preventDefault();
  G.cam.dist = clamp(G.cam.dist + Math.sign(e.deltaY) * 0.85, 5.6, 15.5);
}, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ---- joystick ----
function resetJoystick() {
  G.joy.x = 0; G.joy.y = 0; G.joy.active = false; G.joy.pointerId = null;
  if (dom.joyKnob) dom.joyKnob.style.transform = 'translate(0px, 0px)';
  if (dom.joyHint) dom.joyHint.textContent = 'Move';
}

function updateJoystick(e) {
  const rect = dom.joystick.getBoundingClientRect();
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const max = rect.width * 0.34;
  const len = Math.hypot(dx, dy);
  if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max; }
  G.joy.x = dx / max; G.joy.y = dy / max; G.joy.active = true;
  dom.joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  const mag = Math.hypot(G.joy.x, G.joy.y);
  dom.joyHint.textContent = mag >= 0.15 && mag < 0.66 ? 'Tiptoe' : 'Move';
}

dom.joystick.addEventListener('pointerdown', (e) => {
  if (G.state !== 'playing') return;
  e.preventDefault();
  G.joy.pointerId = e.pointerId;
  try { dom.joystick.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  updateJoystick(e);
});
dom.joystick.addEventListener('pointermove', (e) => {
  if (e.pointerId !== G.joy.pointerId) return;
  e.preventDefault();
  updateJoystick(e);
});
const endJoystick = (e) => {
  if (e.pointerId !== G.joy.pointerId) return;
  resetJoystick();
};
dom.joystick.addEventListener('pointerup', endJoystick);
dom.joystick.addEventListener('pointercancel', endJoystick);
dom.joystick.addEventListener('lostpointercapture', (e) => { if (e.pointerId === G.joy.pointerId) resetJoystick(); });

// ---- touch action buttons ----
dom.touchInteract.addEventListener('pointerdown', (e) => {
  if (G.state !== 'playing') return;
  e.preventDefault();
  G.touch.interactId = e.pointerId;
  try { dom.touchInteract.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  dom.touchInteract.classList.add('is-down');
  pressInteract();
});
const endTouchInteract = (e) => {
  if (e.pointerId !== G.touch.interactId) return;
  G.touch.interactId = null;
  dom.touchInteract.classList.remove('is-down');
  releaseInteract();
};
dom.touchInteract.addEventListener('pointerup', endTouchInteract);
dom.touchInteract.addEventListener('pointercancel', (e) => {
  if (e.pointerId !== G.touch.interactId) return;
  G.touch.interactId = null;
  dom.touchInteract.classList.remove('is-down');
  cancelInteract();
});

dom.touchBoop.addEventListener('pointerdown', (e) => {
  if (G.state !== 'playing') return;
  e.preventDefault();
  G.touch.boopId = e.pointerId;
  try { dom.touchBoop.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  dom.touchBoop.classList.add('is-down');
  tryBoop();
});
const endTouchBoop = (e) => {
  if (e.pointerId !== G.touch.boopId) return;
  G.touch.boopId = null;
  dom.touchBoop.classList.remove('is-down');
};
dom.touchBoop.addEventListener('pointerup', endTouchBoop);
dom.touchBoop.addEventListener('pointercancel', endTouchBoop);

// Touch-capable devices get the on-screen stick and buttons.
const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
if (coarsePointer || (navigator.maxTouchPoints > 0 && !(window.matchMedia && window.matchMedia('(hover: hover)').matches))) {
  document.body.classList.add('is-touch');
}
window.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') document.body.classList.add('is-touch');
}, { capture: true, passive: true });

// ---- UI buttons ----
dom.startBtn.addEventListener('click', () => startGame());
dom.howBtn.addEventListener('click', () => {
  audio.resume(); audio.click();
  const open = dom.title.classList.toggle('how-open');
  dom.howBtn.setAttribute('aria-expanded', String(open));
  dom.howBtn.textContent = open ? 'Hide how to play' : 'How to play';
});
dom.soundBtns.forEach((btn) => btn.addEventListener('click', (e) => { e.stopPropagation(); toggleSound(); }));
dom.hudPause.addEventListener('click', () => pauseGame());
dom.resumeBtn.addEventListener('click', () => { audio.click(); resumeGame(); });
dom.restartBtn.addEventListener('click', () => { audio.click(); startGame(); });
dom.quitBtn.addEventListener('click', () => { audio.click(); goTitle(); });
dom.againBtn.addEventListener('click', () => { audio.click(); startGame(); });
dom.winTitleBtn.addEventListener('click', () => { audio.click(); goTitle(); });
dom.retryBtn.addEventListener('click', () => { audio.click(); startGame(); });
dom.failTitleBtn.addEventListener('click', () => { audio.click(); goTitle(); });

document.addEventListener('visibilitychange', () => {
  if (document.hidden && G.state === 'playing') pauseGame();
});

// ==========================================================================
// Collision & sight helpers
// ==========================================================================
function blockedAt(x, z, r) {
  if (x < WORLD_BOUNDS.minX + r || x > WORLD_BOUNDS.maxX - r || z < WORLD_BOUNDS.minZ + r || z > WORLD_BOUNDS.maxZ - r) return true;
  const cols = world.colliders;
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    if (c.active === false) continue;
    if (x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) return true;
  }
  return false;
}

function segmentIntersectsRect(ax, az, bx, bz, rect) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dz = bz - az;
  const p = [-dx, dx, -dz, dz];
  const q = [ax - rect.minX, rect.maxX - ax, az - rect.minZ, rect.maxZ - az];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
      else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
  }
  return t1 >= t0;
}

function sightBlocked(ax, az, bx, bz) {
  const blocks = world.sightBlockers;
  for (let i = 0; i < blocks.length; i++) {
    if (segmentIntersectsRect(ax, az, bx, bz, blocks[i])) return true;
  }
  return false;
}

function pointInSightBlocker(x, z, pad) {
  const blocks = world.sightBlockers;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad) return true;
  }
  return false;
}

function sleeperTorso(r) {
  const hp = r.house.lyingPos;
  return { x: hp.x, z: hp.z - 1.15 };
}

// ==========================================================================
// Player
// ==========================================================================
function movePlayer(dx, dz) {
  const p = G.player;
  let movedX = false, movedZ = false;
  const nx = p.x + dx;
  if (!blockedAt(nx, p.z, PLAYER_RADIUS)) { p.x = nx; movedX = Math.abs(dx) > 1e-5; }
  const nz = p.z + dz;
  if (!blockedAt(p.x, nz, PLAYER_RADIUS)) { p.z = nz; movedZ = Math.abs(dz) > 1e-5; }
  return { moved: movedX || movedZ };
}

function animateRobber(dt) {
  const p = G.player;
  const walk = p.moving;
  const phaseSpeed = p.sneaking ? 7.4 : 9.8;
  if (walk) p.phase += dt * phaseSpeed;
  const swing = walk ? (p.sneaking ? 0.48 : 0.78) : 0;
  const k = 1 - Math.exp(-dt * 12);
  const legTarget = Math.sin(p.phase) * swing;
  robber.legL.rotation.x += (legTarget - robber.legL.rotation.x) * k;
  robber.legR.rotation.x += (-legTarget - robber.legR.rotation.x) * k;
  robber.armL.rotation.x += (-legTarget * 0.75 - robber.armL.rotation.x) * k;
  robber.armL.rotation.z = -0.16;
  robber.armR.rotation.z = 0.16;

  let bodyY = walk ? Math.abs(Math.sin(p.phase)) * 0.045 : Math.sin(G.t * 2.1) * 0.012;
  if (p.sneaking) bodyY -= 0.085;
  robber.body.position.y += (bodyY - robber.body.position.y) * k;

  const lean = p.sneaking ? 0.17 : (walk ? 0.05 : 0);
  robber.torso.rotation.x += (lean - robber.torso.rotation.x) * k;

  let armRX = robber.ARM_R_BASE_X + Math.sin(p.phase) * swing * 0.3;
  if (G.boopAnim > 0) {
    G.boopAnim = Math.max(0, G.boopAnim - dt);
    const s = Math.sin((1 - G.boopAnim / BOOP_ANIM_TIME) * Math.PI);
    armRX -= s * 0.95;
    robber.torso.rotation.x += s * 0.16;
    robber.body.position.y += s * 0.05;
  }
  robber.armR.rotation.x += (armRX - robber.armR.rotation.x) * (G.boopAnim > 0 ? 0.62 : k);
  robber.head.rotation.y = Math.sin(G.t * 0.7) * 0.05;
  robber.head.rotation.x = p.sneaking ? -0.05 : 0;
}

function updatePlayer(dt) {
  const p = G.player;
  let f = 0, s = 0;
  if (G.keys.has('KeyW') || G.keys.has('ArrowUp')) f += 1;
  if (G.keys.has('KeyS') || G.keys.has('ArrowDown')) f -= 1;
  if (G.keys.has('KeyD') || G.keys.has('ArrowRight')) s += 1;
  if (G.keys.has('KeyA') || G.keys.has('ArrowLeft')) s -= 1;

  const joyMag = Math.hypot(G.joy.x, G.joy.y);
  const usingJoy = G.joy.active && joyMag > 0.15;
  let sneaking = G.keys.has('ShiftLeft') || G.keys.has('ShiftRight');
  if (usingJoy) {
    f += -G.joy.y;
    s += G.joy.x;
    const l = Math.hypot(f, s);
    if (l > 1) { f /= l; s /= l; }
    if (joyMag < 0.66) sneaking = true;
  }
  const len = Math.hypot(f, s);
  const moving = len > 0.12;
  if (len > 1) { f /= len; s /= len; }

  const yaw = G.cam.yaw;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  let dx = fx * f + rx * s, dz = fz * f + rz * s;
  const mag = Math.hypot(dx, dz);
  const speed = sneaking ? SNEAK_SPEED : PLAYER_SPEED;

  if (moving && mag > 0.001) {
    dx /= mag; dz /= mag;
    const analog = usingJoy ? clamp(joyMag, 0.55, 1) : 1;
    const step = speed * analog * dt;
    const res = movePlayer(dx * step, dz * step);
    p.moving = res.moved;
    p.targetYaw = Math.atan2(dx, dz);
  } else {
    p.moving = false;
  }
  p.yaw = wrapAngle(p.yaw + angleDelta(p.targetYaw, p.yaw) * (1 - Math.exp(-dt * 12)));
  p.sneaking = sneaking;
  p.speed = p.moving ? speed : 0;

  robber.root.position.set(p.x, 0, p.z);
  robber.root.rotation.y = p.yaw;
  animateRobber(dt);

  // Footsteps + heavy-footed noise.
  if (p.moving) {
    p.stepTimer -= dt * (sneaking ? 0.72 : 1.0);
    if (p.stepTimer <= 0) { p.stepTimer = 0.31; audio.step(sneaking); }
    p.noiseTimer -= dt;
  } else if (p.noiseTimer < 0.15) {
    p.noiseTimer = 0.15;
  }
  if (p.moving && !sneaking && p.noiseTimer <= 0) {
    p.noiseTimer = 0.42;
    for (const r of world.residents) {
      if (r.state !== 'sleeping') continue;
      const anchor = sleeperTorso(r);
      if (Math.hypot(p.x - anchor.x, p.z - anchor.z) < 3.45) {
        wakeResident(r, 'noise');
        audio.wake();
        showToast(`${r.name} stirred — you're being too loud!`, 'danger');
      }
    }
  }
}

// ==========================================================================
// Doors, loot, boops, escape
// ==========================================================================
function openDoor(house) {
  const d = house.door;
  if (d.open) return;
  d.open = true;
  d.openAnim = 0;
  d.collider.active = false;
  d.padlock.visible = false;
  world.rebuildNav();
  audio.unlock();
  spawnFloat('Unlocked!', d.trigger.x, 2.05, d.trigger.z, 'blue');
  showToast(`${house.def.name} House is open. Tiptoe in — Shift, or a gentle joystick tilt.`, 'info', 4400);
  G.cam.shake = Math.max(G.cam.shake, 0.06);
}

function updateLockpick(dt) {
  const inter = G.interact;
  const onDoor = inter && inter.kind === 'door' && inter.house;
  if (G.eHeld && !G.eConsumed && onDoor) {
    if (G.lock.house !== inter.house) G.lock = { house: inter.house, progress: 0, tick: 0 };
    const L = G.lock;
    L.progress = Math.min(1, L.progress + dt / LOCKPICK_TIME);
    L.tick -= dt;
    if (L.tick <= 0) { audio.lockTick(); L.tick = 0.13; }
    G.cam.shake = Math.max(G.cam.shake, 0.025);
    if (L.progress >= 1) {
      G.eConsumed = true;
      const house = inter.house;
      G.lock = { house: null, progress: 0, tick: 0 };
      openDoor(house);
    }
  } else if (G.lock.house) {
    G.lock.progress = Math.max(0, G.lock.progress - dt * 2.4);
    if (G.lock.progress <= 0) G.lock = { house: null, progress: 0, tick: 0 };
  }
}

function tapInteract() {
  const inter = G.interact;
  if (!inter) return;
  if (inter.kind === 'loot') collectLoot(inter.item);
  else if (inter.kind === 'exit') tryEscape();
  else if (inter.kind === 'door') {
    audio.lockTick();
    if (!G.hints.lockHint) {
      G.hints.lockHint = true;
      showToast('Hold E (or the gold Act button) to work the lock.', 'info', 3200);
    }
  }
}

function collectLoot(item) {
  if (!item || item.collected || G.state !== 'playing') return;
  item.collected = true;
  item.group.visible = false;
  G.lootCount += 1;
  G.value += item.value;
  spawnFloat(`+$${item.value}`, item.x, item.y + 0.65, item.z);
  audio.pickup();
  G.cam.shake = Math.max(G.cam.shake, 0.08);
  if (G.lootCount <= REQUIRED_LOOT) {
    showToast(`${item.name} lifted from ${item.room}. (${G.lootCount}/${REQUIRED_LOOT} treasures)`, 'gold');
  } else {
    showToast(`Bonus swag! ${item.name} (+$${item.value})`, 'gold');
  }
  refreshObjectives(true);
}

function tryBoop() {
  if (G.state !== 'playing') return;
  if (G.boopTarget) {
    doBoop(G.boopTarget);
  } else {
    audio.resume();
    audio.swish();
  }
}

function doBoop(r) {
  if (G.state !== 'playing' || !r || r.state !== 'sleeping' || r.booped) return;
  r.booped = true;
  G.boops += 1;
  G.boopAnim = BOOP_ANIM_TIME;
  const lying = r.house.lyingPos;
  spawnFloat('BOOP!', lying.x, 1.55, lying.z - 1.0, 'pink');
  audio.boop();
  later(190, () => audio.giggle());
  G.cam.shake = Math.max(G.cam.shake, 0.12);
  wakeResident(r, 'boop');
  showToast(`Boop! ${r.name} is wide awake and hopping mad.`, 'boop', 3200);
  refreshObjectives(true);
  if (G.boops === 1) {
    later(1700, () => {
      if (G.state === 'playing') showToast('Run! Break line of sight so the suspicion meter can cool.', 'info', 4200);
    });
  }
}

function tryEscape() {
  const exit = world.exit;
  if (!exit.ready) {
    audio.error();
    const nl = Math.max(0, REQUIRED_LOOT - G.lootCount);
    const nb = Math.max(0, REQUIRED_BOOPS - G.boops);
    const parts = [];
    if (nl) parts.push(`${nl} more treasure${nl > 1 ? 's' : ''}`);
    if (nb) parts.push(`${nb} more boop${nb > 1 ? 's' : ''}`);
    showToast(`Not yet — you still need ${parts.join(' and ')}.`, 'danger');
    return;
  }
  winGame();
}

// ==========================================================================
// Resident AI
// ==========================================================================
const RES = {
  WAKE_BOOP: 1.05, WAKE_NOISE: 0.9, DOZE: 0.85,
  CHASE_SPEED: 2.35, SEARCH_SPEED: 2.05, RETURN_SPEED: 2.1,
};

function wakeResident(r, cause) {
  if (r.state !== 'sleeping') return;
  r.state = 'waking';
  r.wakeCause = cause;
  r.wakeT = 0;
  r.wakeDur = cause === 'boop' ? RES.WAKE_BOOP : RES.WAKE_NOISE;
  r.searchTimer = 4.6;
  r.lastSeen = { x: G.player.x, z: G.player.z };
  r.lastSeenT = G.time;
  r.pos.x = r.house.lyingPos.x; r.pos.z = r.house.lyingPos.z;
  r.startPos = { x: r.house.lyingPos.x, y: 0.97, z: r.house.lyingPos.z };
  r.endPos = { x: r.house.standPos.x, z: r.house.standPos.z };
  r.targetYawWake = Math.atan2(G.player.x - r.endPos.x, G.player.z - r.endPos.z);
  r.fromYaw = 0;
  r.path = []; r.pathIndex = 0; r.repathT = 0; r.pathTarget = null;
  r.lookSet = false; r.sweepT = 0;
  r.bubble.draw(cause === 'boop' ? '!' : '?');
}

function residentSees(r) {
  if (r.state !== 'chase' && r.state !== 'search' && r.state !== 'returning') return false;
  const p = G.player;
  const dx = p.x - r.pos.x, dz = p.z - r.pos.z;
  const dist = Math.hypot(dx, dz);
  let maxDist = p.sneaking ? 4.6 : 6.0;
  if (r.state === 'returning') maxDist *= 0.8;
  if (dist > maxDist) return false;
  if (dist > (p.sneaking ? 1.0 : 1.45)) {
    const diff = angleDelta(Math.atan2(dx, dz), r.yaw);
    const cone = p.sneaking ? 0.9 : 1.12;
    if (Math.abs(diff) > cone) return false;
  }
  return !sightBlocked(r.pos.x, r.pos.z, p.x, p.z);
}

function updatePerception(dt) {
  let seer = null, seerDist = Infinity;
  for (const r of world.residents) {
    const canSee = residentSees(r);
    r.sees = canSee;
    if (canSee) {
      r.lastSeen = { x: G.player.x, z: G.player.z };
      r.lastSeenT = G.time;
      r.searchTimer = 4.2;
      if (r.state !== 'chase') {
        r.state = 'chase';
        r.path = []; r.pathIndex = 0; r.repathT = 0; r.pathTarget = null;
        r.bubble.draw('!');
      }
      const d = Math.hypot(G.player.x - r.pos.x, G.player.z - r.pos.z);
      if (d < seerDist) { seerDist = d; seer = r; }
    } else if (r.state === 'chase' && G.time - r.lastSeenT > 1.5) {
      r.state = 'search';
      r.searchTimer = 4.2;
      r.sweepT = 0; r.lookSet = false; r.lookBaseYaw = r.yaw;
      r.path = []; r.pathIndex = 0; r.repathT = 0; r.pathTarget = null;
      r.bubble.draw('?');
    }
  }

  if (seer) {
    const closeness = 1 - clamp((seerDist - 1.2) / 5.4, 0, 1);
    const rate = 9 + closeness * 11;
    G.heat = Math.min(100, G.heat + rate * dt);
    G.maxHeat = Math.max(G.maxHeat, G.heat);
    G.unseenTime = 0;
    G.lastSeenBy = seer;
    if (G.heat > 25) G.wasSpotted = true;
    if (G.time - G.lastAlertT > 2.8) {
      G.lastAlertT = G.time;
      audio.alert();
      G.cam.shake = Math.max(G.cam.shake, 0.24);
      showToast(`${seer.name} spotted you! Break line of sight!`, 'danger');
    }
  } else {
    G.unseenTime += dt;
    if (G.unseenTime > 0.5) G.heat = Math.max(0, G.heat - 22 * dt);
    if (G.heat <= 0.5 && G.wasSpotted) {
      G.wasSpotted = false;
      audio.calm();
      showToast('You slipped out of sight. Phew.', 'info', 2600);
    }
  }
}

function stepResident(r, tx, tz, speed, dt, isChase, arriveEps) {
  r.repathT -= dt;
  const targetMoved = !r.pathTarget || Math.hypot(r.pathTarget.x - tx, r.pathTarget.z - tz) > (isChase ? 0.7 : 0.5);
  if (r.repathT <= 0 || !r.path || !r.path.length || targetMoved) {
    r.path = world.nav.findPath(r.pos.x, r.pos.z, tx, tz);
    r.pathIndex = 0;
    r.pathTarget = { x: tx, z: tz };
    r.repathT = isChase ? 0.22 : 0.35;
  }
  let target = null;
  while (r.path && r.pathIndex < r.path.length) {
    const wp = r.path[r.pathIndex];
    const dw = Math.hypot(wp.x - r.pos.x, wp.z - r.pos.z);
    const last = r.pathIndex === r.path.length - 1;
    if (dw < (last ? arriveEps : 0.24)) { r.pathIndex++; continue; }
    target = wp;
    break;
  }
  if (!target) return false;
  const dx = target.x - r.pos.x, dz = target.z - r.pos.z;
  const d = Math.hypot(dx, dz);
  if (d < 1e-4) return false;
  const step = Math.min(d, speed * dt);
  r.pos.x += (dx / d) * step;
  r.pos.z += (dz / d) * step;
  r.wantYaw = Math.atan2(dx, dz);
  return true;
}

function beginReturn(r) {
  r.state = 'returning';
  r.path = []; r.pathIndex = 0; r.repathT = 0; r.pathTarget = null;
  r.endPos = { x: r.house.standPos.x, z: r.house.standPos.z };
  r.startPos = { x: r.house.lyingPos.x, y: 0.97, z: r.house.lyingPos.z };
  r.bubble.draw('');
}

function beginDoze(r) {
  r.state = 'dozing';
  r.wakeT = 0;
  resetCitizenPose(r);
  r.mesh.rotation.set(0, r.yaw, 0);
  r.bubble.draw('Zzz');
}

function animateCitizenWalk(r, moving, dt) {
  const u = r.mesh.userData;
  const k = 1 - Math.exp(-dt * 12);
  const s = moving ? Math.sin(r.phase) : 0;
  const amp = r.state === 'chase' ? 0.7 : 0.5;
  u.legL.rotation.x += (s * amp - u.legL.rotation.x) * k;
  u.legR.rotation.x += (-s * amp - u.legR.rotation.x) * k;
  u.armL.rotation.x += (-s * amp * 0.8 - u.armL.rotation.x) * k;
  u.armR.rotation.x += (s * amp * 0.8 - u.armR.rotation.x) * k;
  u.body.position.y += ((moving ? Math.abs(Math.sin(r.phase)) * 0.045 : Math.sin(G.t * 1.8 + r.phase) * 0.01) - u.body.position.y) * k;
  u.torso.rotation.x += ((r.state === 'chase' && moving ? 0.12 : 0) - u.torso.rotation.x) * k;
  u.head.rotation.y = moving ? 0 : Math.sin(G.t * 1.3 + r.phase) * 0.25;
}

function updateResident(r, dt, idx) {
  const mesh = r.mesh, u = mesh.userData;
  const lying = r.house.lyingPos;

  if (r.state === 'sleeping') {
    mesh.position.set(lying.x, 0.97 + Math.sin(G.t * 1.5 + idx * 2) * 0.012, lying.z);
    mesh.rotation.set(-Math.PI / 2, 0, 0);
    r.bubble.draw('Zzz');
    r.bubble.position.set(lying.x, 1.92 + Math.sin(G.t * 2 + idx) * 0.06, lying.z - 0.95);
    return;
  }

  if (r.state === 'waking') {
    r.wakeT += dt;
    const k = clamp(r.wakeT / r.wakeDur, 0, 1);
    const e = k * k * (3 - 2 * k);
    const hop = Math.sin(Math.min(1, k * 1.12) * Math.PI) * 0.28;
    mesh.position.set(lerp(r.startPos.x, r.endPos.x, e), lerp(r.startPos.y, 0, e) + hop, lerp(r.startPos.z, r.endPos.z, e));
    mesh.rotation.set(lerp(-Math.PI / 2, 0, e), lerp(r.fromYaw, r.targetYawWake, e), 0);
    const flail = Math.sin(e * Math.PI) * 0.7;
    u.armL.rotation.x = -flail; u.armR.rotation.x = -flail;
    r.pos.x = mesh.position.x; r.pos.z = mesh.position.z;
    r.yaw = lerp(r.fromYaw, r.targetYawWake, e);
    r.bubble.position.set(mesh.position.x, 2.2 + hop, mesh.position.z);
    if (k >= 1) {
      mesh.position.set(r.endPos.x, 0, r.endPos.z);
      mesh.rotation.set(0, r.yaw, 0);
      r.pos.x = r.endPos.x; r.pos.z = r.endPos.z;
      r.wantYaw = r.yaw;
      r.state = 'search';
      r.searchTimer = 4.6;
      r.sweepT = 0; r.lookSet = false; r.repathT = 0; r.path = []; r.pathIndex = 0; r.pathTarget = null;
      resetCitizenPose(r);
      r.bubble.draw('?');
    }
    return;
  }

  if (r.state === 'dozing') {
    r.wakeT += dt;
    const k = clamp(r.wakeT / RES.DOZE, 0, 1);
    const e = k * k * (3 - 2 * k);
    mesh.position.set(lerp(r.endPos.x, r.startPos.x, e), lerp(0, r.startPos.y, e), lerp(r.endPos.z, r.startPos.z, e));
    mesh.rotation.set(lerp(0, -Math.PI / 2, e), lerp(r.yaw, 0, e), 0);
    r.bubble.position.set(mesh.position.x, 2.0, mesh.position.z);
    if (k >= 1) {
      r.state = 'sleeping';
      r.yaw = 0; r.wantYaw = 0;
      r.pos.x = r.startPos.x; r.pos.z = r.startPos.z;
      resetCitizenPose(r);
      r.bubble.draw('Zzz');
    }
    return;
  }

  // Active states: chase, search, returning
  let moving = false;
  if (r.state === 'chase') {
    moving = stepResident(r, G.player.x, G.player.z, RES.CHASE_SPEED, dt, true, 0.15);
    if (!moving) r.wantYaw = Math.atan2(G.player.x - r.pos.x, G.player.z - r.pos.z);
    r.searchTimer = 4.2;
    r.bubble.draw('!');
  } else if (r.state === 'search') {
    r.searchTimer -= dt;
    r.bubble.draw('?');
    const target = r.lastSeen || r.endPos;
    const dT = Math.hypot(target.x - r.pos.x, target.z - r.pos.z);
    if (dT > 0.6) {
      moving = stepResident(r, target.x, target.z, RES.SEARCH_SPEED, dt, false, 0.5);
    }
    if (!moving) {
      if (!r.lookSet) { r.lookSet = true; r.lookBaseYaw = r.yaw; r.sweepT = 0; }
      r.sweepT += dt;
      r.wantYaw = r.lookBaseYaw + Math.sin(r.sweepT * 2.0) * 1.25;
    } else {
      r.lookSet = false;
    }
    if (r.searchTimer <= 0) beginReturn(r);
  } else if (r.state === 'returning') {
    const tx = r.house.standPos.x, tz = r.house.standPos.z;
    const d = Math.hypot(tx - r.pos.x, tz - r.pos.z);
    if (d < 0.45) {
      beginDoze(r);
      return;
    }
    moving = stepResident(r, tx, tz, RES.RETURN_SPEED, dt, false, 0.35);
    r.bubble.draw('');
  }

  if (moving) r.phase += dt * (r.state === 'chase' ? 11 : 8.5);
  r.yaw = wrapAngle(r.yaw + angleDelta(r.wantYaw, r.yaw) * (1 - Math.exp(-dt * 10)));
  mesh.position.set(r.pos.x, 0, r.pos.z);
  mesh.rotation.set(0, r.yaw, 0);
  animateCitizenWalk(r, moving, dt);
  r.bubble.position.set(r.pos.x, 2.14, r.pos.z);
}

function updateResidents(dt) {
  for (let i = 0; i < world.residents.length; i++) updateResident(world.residents[i], dt, i);
}

// ==========================================================================
// Interactions & prompts
// ==========================================================================
function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function updateInteractions() {
  const p = G.player;
  let best = null, bestScore = Infinity;

  for (const house of world.houses) {
    const d = house.door;
    if (d.open) continue;
    const dist = Math.hypot(p.x - d.trigger.x, p.z - d.trigger.z);
    if (dist < DOOR_RADIUS) {
      const score = dist / DOOR_RADIUS;
      if (score < bestScore) { bestScore = score; best = { kind: 'door', house, dist }; }
    }
  }
  for (const item of world.lootItems) {
    if (item.collected) continue;
    const dist = Math.hypot(p.x - item.x, p.z - item.z);
    if (dist >= PICKUP_RADIUS) continue;
    if (sightBlocked(p.x, p.z, item.x, item.z)) continue;
    const score = dist / PICKUP_RADIUS + 0.12;
    if (score < bestScore) { bestScore = score; best = { kind: 'loot', item, dist }; }
  }
  const ex = world.exit;
  const exDist = Math.hypot(p.x - ex.x, p.z - ex.z);
  if (exDist < EXIT_RADIUS && p.z > 9.2) {
    const score = exDist / EXIT_RADIUS + 0.2;
    if (score < bestScore) { bestScore = score; best = { kind: 'exit', dist: exDist }; }
  }
  G.interact = best;

  let boop = null, boopDist = Infinity;
  for (const r of world.residents) {
    if (r.state !== 'sleeping' || r.booped) continue;
    const house = r.house;
    const inside = Math.abs(p.x - house.hx) < 5.25 && p.z < -3.35 && p.z > -7.3;
    if (!inside) continue;
    const bp = house.boopPos;
    const dist = Math.hypot(p.x - bp.x, p.z - bp.z);
    if (dist >= BOOP_RADIUS || dist >= boopDist) continue;
    if (sightBlocked(p.x, p.z, bp.x, bp.z)) continue;
    boop = r; boopDist = dist;
  }
  G.boopTarget = boop;

  updatePromptDom();
}

function updatePromptDom() {
  const e = G.interact;
  const b = G.boopTarget;

  if (e) {
    let title = '', sub = '', progress = -1, disabled = false;
    if (e.kind === 'door') {
      title = `Pick the ${e.house.def.name} lock`;
      sub = 'Hold to pick the lock';
      progress = G.lock.house === e.house ? G.lock.progress : 0;
    } else if (e.kind === 'loot') {
      title = `Swag ${e.item.name}`;
      sub = `Tap E · +$${e.item.value}`;
    } else if (e.kind === 'exit') {
      const ready = world.exit.ready;
      title = ready ? 'Hop in the getaway van' : 'Getaway van · not ready';
      if (ready) {
        sub = 'Tap E to vanish into the night';
      } else {
        const nl = Math.max(0, REQUIRED_LOOT - G.lootCount);
        const nb = Math.max(0, REQUIRED_BOOPS - G.boops);
        const parts = [];
        if (nl) parts.push(`${nl} treasure${nl > 1 ? 's' : ''}`);
        if (nb) parts.push(`${nb} boop${nb > 1 ? 's' : ''}`);
        sub = `Still need ${parts.join(' & ')}`;
      }
      disabled = !ready;
    }
    setText(dom.eKey, 'E');
    setText(dom.eTitle, title);
    setText(dom.eSub, sub);
    dom.ePrompt.classList.remove('is-hidden');
    dom.ePrompt.classList.toggle('disabled', disabled);
    dom.ePrompt.classList.toggle('show-progress', progress >= 0);
    if (progress >= 0) dom.eProgressFill.style.transform = `scaleX(${clamp(progress, 0, 1).toFixed(3)})`;
  } else {
    dom.ePrompt.classList.add('is-hidden');
    dom.ePrompt.classList.remove('show-progress');
  }

  if (b) {
    setText(dom.fTitle, `Boop ${b.name}`);
    setText(dom.fSub, `Feather-duster mischief · ${b.title}`);
    dom.fPrompt.classList.remove('is-hidden');
  } else {
    dom.fPrompt.classList.add('is-hidden');
  }
  document.body.classList.toggle('can-boop', !!b);
  document.body.classList.toggle('can-interact', !!e);
}

// ==========================================================================
// Ambient world animation
// ==========================================================================
function updateAmbient(dt) {
  const t = G.t;

  // Getaway van marker: gold and breathing until the haul is complete, then
  // bright mint with a faster pulse to pull the eye east.
  const ex = world.exit;
  const ready = !!ex.ready;
  const pulse = 0.5 + 0.5 * Math.sin(t * (ready ? 4.4 : 2.2));
  if (ex.ring) {
    ex.ring.material.opacity = (ready ? 0.5 : 0.22) + pulse * (ready ? 0.4 : 0.18);
    const sc = (ready ? 1.05 : 0.92) + pulse * (ready ? 0.16 : 0.08);
    ex.ring.scale.set(sc, sc, 1);
    ex.ring.material.color.setHex(ready ? 0x7fe3cf : 0xf6c76a);
  }
  if (ex.marker) {
    ex.marker.position.y = 2.85 + Math.sin(t * 2.4) * 0.16;
    ex.marker.rotation.y = t * 1.6;
    ex.markerMat.color.setHex(ready ? 0x8ff5df : 0xffd77a);
  }
  if (ex.glow) {
    const gs = (ready ? 3.1 : 2.2) + pulse * 0.6;
    ex.glow.scale.set(gs, gs, 1);
    ex.glow.material.opacity = (ready ? 0.45 : 0.22) + pulse * (ready ? 0.35 : 0.16);
    ex.glow.material.color.setHex(ready ? 0x7fe3cf : 0xf6c76a);
  }

  // Uncollected treasures bob, spin slowly and shimmer their halo.
  for (const item of world.lootItems) {
    if (item.collected) continue;
    const g = item.group, u = g.userData;
    g.position.y = item.y + 0.05 + Math.sin(t * 2.1 + item.phase) * 0.035;
    if (u) {
      if (u.model) u.model.rotation.y += dt * 0.7;
      if (u.ring) {
        const s = 1 + Math.sin(t * 2.8 + item.phase) * 0.12;
        u.ring.scale.set(s, s, 1);
        u.ring.material.opacity = 0.35 + 0.25 * (0.5 + 0.5 * Math.sin(t * 3 + item.phase));
      }
      if (u.halo) u.halo.material.opacity = 0.32 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.4 + item.phase));
    }
  }

  // Front doors swing smoothly on their hinges.
  for (const house of world.houses) {
    const d = house.door;
    const target = d.open ? 1 : 0;
    if (d.openAnim !== target) {
      d.openAnim += (target - d.openAnim) * (1 - Math.exp(-dt * 7));
      if (Math.abs(target - d.openAnim) < 0.001) d.openAnim = target;
    }
    const e = d.openAnim * d.openAnim * (3 - 2 * d.openAnim);
    d.pivot.rotation.y = e * 1.72;
  }
}

// ==========================================================================
// Camera
// ==========================================================================
const _camDesired = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _camFocus = new THREE.Vector3();

function updateGameCamera(dt) {
  const p = G.player, c = G.cam;
  _camFocus.set(p.x, 1.45 - (p.sneaking ? 0.08 : 0), p.z);
  const lookAhead = p.moving ? 0.6 : 0;
  _camLook.set(p.x + Math.sin(p.yaw) * lookAhead, 1.35, p.z + Math.cos(p.yaw) * lookAhead);

  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  _camDesired.set(
    _camFocus.x + Math.sin(c.yaw) * cp * c.dist,
    _camFocus.y + sp * c.dist,
    _camFocus.z + Math.cos(c.yaw) * cp * c.dist,
  );
  _camDesired.x = clamp(_camDesired.x, WORLD_BOUNDS.minX - 4, WORLD_BOUNDS.maxX + 4);
  _camDesired.z = clamp(_camDesired.z, WORLD_BOUNDS.minZ - 5, WORLD_BOUNDS.maxZ + 11);
  _camDesired.y = Math.max(_camDesired.y, 1.15);

  const kp = 1 - Math.exp(-dt * 7.5);
  const kl = 1 - Math.exp(-dt * 10);
  c.pos.lerp(_camDesired, kp);
  c.look.lerp(_camLook, kl);

  c.shake *= Math.exp(-dt * 5.2);
  if (c.shake < 0.0008) c.shake = 0;
  const sh = c.shake;
  camera.position.set(
    c.pos.x + (Math.sin(G.t * 71.3) + Math.sin(G.t * 113.7) * 0.4) * sh,
    c.pos.y + Math.cos(G.t * 83.1) * sh * 0.75,
    c.pos.z + Math.cos(G.t * 59.7) * sh * 0.6,
  );
  camera.lookAt(c.look);

  const targetFov = 46 + (p.moving && !p.sneaking ? 1.4 : 0) + clamp(G.heat, 0, 100) * 0.012;
  const kf = 1 - Math.exp(-dt * 4.5);
  const nextFov = camera.fov + (targetFov - camera.fov) * kf;
  if (Math.abs(nextFov - camera.fov) > 0.002) {
    camera.fov = nextFov;
    camera.updateProjectionMatrix();
  }
}

function updateTitleCamera(dt) {
  const t = G.t;
  const yaw = 0.05 + Math.sin(t * 0.085) * 0.15;
  const pitch = 0.345 + Math.sin(t * 0.06 + 1.2) * 0.018;
  const r = 25.0;
  // Aim left of the central house so the lit homes sit in the right-hand
  // two thirds of the frame, clear of the title panel on wide screens.
  const lx = -3.3, ly = 1.6, lz = -0.6;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  G.cam.pos.set(lx + Math.sin(yaw) * cp * r, ly + sp * r, lz + Math.cos(yaw) * cp * r);
  G.cam.look.set(lx, ly, lz);
  camera.position.copy(G.cam.pos);
  camera.lookAt(G.cam.look);
  const targetFov = 40;
  const nextFov = camera.fov + (targetFov - camera.fov) * (1 - Math.exp(-dt * 3));
  if (Math.abs(nextFov - camera.fov) > 0.002) {
    camera.fov = nextFov;
    camera.updateProjectionMatrix();
  }
}

// ==========================================================================
// Minimap
// ==========================================================================
const mm = {
  canvas: dom.minimap,
  ctx: dom.minimap ? dom.minimap.getContext('2d') : null,
  w: 440, h: 252, pad: 7,
};
const MM_SX = (mm.w - mm.pad * 2) / (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX);
const MM_SZ = (mm.h - mm.pad * 2) / (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ);
const mmx = (x) => mm.pad + (x - WORLD_BOUNDS.minX) * MM_SX;
const mmz = (z) => mm.pad + (z - WORLD_BOUNDS.minZ) * MM_SZ;

function hexA(hex, a) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function residentMapColor(r) {
  if (r.state === 'chase') return '#ff5f82';
  if (r.state === 'search') return '#ffb45e';
  if (r.state === 'waking') return '#ffd166';
  if (r.state === 'returning') return '#7fe3cf';
  if (r.state === 'dozing') return '#8fd0ff';
  return r.booped ? '#8089ab' : '#b9a8ff';
}

function drawMinimap() {
  const ctx = mm.ctx;
  if (!ctx || mm.canvas.offsetParent === null) return;
  const t = G.t;
  const W = mm.w, H = mm.h;

  ctx.clearRect(0, 0, W, H);

  // Lawns & lots
  ctx.fillStyle = '#12262d';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0e1f28';
  ctx.fillRect(0, 0, W, mmz(WORLD_BOUNDS.minZ + 4.6));

  // Sidewalk band, then the street.
  const walkY0 = mmz(4.85), walkY1 = mmz(8.55);
  ctx.fillStyle = '#2b304d';
  ctx.fillRect(0, walkY0, W, walkY1 - walkY0);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 28; i++) ctx.fillRect((i * 17) % W, walkY0, 1.5, walkY1 - walkY0);

  const roadY0 = mmz(8.55), roadY1 = H;
  ctx.fillStyle = '#191d35';
  ctx.fillRect(0, roadY0, W, roadY1 - roadY0);
  ctx.fillStyle = '#6b7198';
  ctx.fillRect(0, roadY0, W, 1.5);
  // Center line dashes
  const laneY = mmz(14.05);
  ctx.strokeStyle = 'rgba(231,195,108,0.62)';
  ctx.lineWidth = 2;
  ctx.setLineDash([11, 9]);
  ctx.beginPath();
  ctx.moveTo(0, laneY);
  ctx.lineTo(W, laneY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Lawn borders along the street.
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  ctx.strokeRect(mm.pad * 0.5, mm.pad * 0.5, W - mm.pad, H - mm.pad);

  // Houses (cutaway floor plans).
  for (const house of world.houses) {
    const def = house.def;
    const x0 = mmx(house.hx - 5.5), x1 = mmx(house.hx + 5.5);
    const z0 = mmz(house.frontZ - 7.45), z1 = mmz(house.frontZ + 0.15);
    const w = x1 - x0, h = z1 - z0;

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    roundRectPath(ctx, x0 + 2, z0 + 3, w, h, 4);
    ctx.fill();

    ctx.fillStyle = 'rgba(13,14,34,0.92)';
    roundRectPath(ctx, x0, z0, w, h, 4);
    ctx.fill();

    ctx.save();
    roundRectPath(ctx, x0 + 1.5, z0 + 1.5, w - 3, h - 3, 3);
    ctx.clip();
    ctx.fillStyle = hexA(def.interior, 0.2);
    ctx.fillRect(x0, z0, w, h);

    // Interior walls: bedroom divider + partition with a doorway gap.
    ctx.fillStyle = 'rgba(255,244,226,0.17)';
    const vx = mmx(house.hx + house.mirror * 0.72);
    const vz0 = mmz(house.frontZ - 7.3), vz1 = mmz(house.frontZ - 3.77);
    ctx.fillRect(vx - 0.9, vz0, 1.8, vz1 - vz0);
    const pz = mmz(house.frontZ - 3.77);
    for (const [a, b] of [[0.72, 1.75], [3.62, 5.36]]) {
      const gx0 = mmx(house.hx + house.mirror * a);
      const gx1 = mmx(house.hx + house.mirror * b);
      ctx.fillRect(Math.min(gx0, gx1), pz - 0.9, Math.abs(gx1 - gx0), 1.8);
    }
    ctx.restore();

    // Footprint outline
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = hexA(def.trim, 0.62);
    roundRectPath(ctx, x0, z0, w, h, 4);
    ctx.stroke();

    // Front door: amber bar when locked, glowing mint when open.
    const dz = mmz(house.frontZ + 0.15);
    const dx0 = mmx(house.hx - 0.7), dx1 = mmx(house.hx + 0.7);
    if (house.door.open) {
      ctx.fillStyle = '#7fe3cf';
      ctx.fillRect(dx0, dz - 2, dx1 - dx0, 4);
    } else {
      ctx.fillStyle = '#ffcf6a';
      ctx.fillRect(dx0, dz - 1.6, dx1 - dx0, 3.2);
    }
  }

  // Getaway van
  const vx = mmx(24.15), vz = mmz(13.5);
  const vw = 5.2 * MM_SX, vh = 2.3 * MM_SZ;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRectPath(ctx, vx - vw / 2 + 1.5, vz - vh / 2 + 2, vw, vh, 4);
  ctx.fill();
  ctx.fillStyle = '#e8b75f';
  roundRectPath(ctx, vx - vw / 2, vz - vh / 2, vw, vh, 4);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#fff1cf';
  ctx.stroke();
  ctx.fillStyle = 'rgba(20,22,46,0.7)';
  ctx.fillRect(vx - vw * 0.32, vz - vh * 0.32, vw * 0.2, vh * 0.64);

  // Exit beacon ring
  const ex = world.exit;
  const exX = mmx(ex.x), exZ = mmz(ex.z);
  const ep = 0.5 + 0.5 * Math.sin(t * (ex.ready ? 4.4 : 2.4));
  ctx.beginPath();
  ctx.arc(exX, exZ, 7.5 + ep * 5, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = ex.ready ? `rgba(127,227,207,${0.9 - ep * 0.5})` : `rgba(246,199,106,${0.5 - ep * 0.22})`;
  ctx.stroke();

  // Uncollected treasure pips
  for (const item of world.lootItems) {
    if (item.collected) continue;
    const x = mmx(item.x), y = mmz(item.z);
    const s = 7.6 + Math.sin(t * 3.2 + item.phase) * 1.3;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.shadowColor = 'rgba(255,207,106,0.95)';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#ffd77a';
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.restore();
  }

  // Residents
  for (const r of world.residents) {
    const x = mmx(r.pos.x), y = mmz(r.pos.z);
    const col = residentMapColor(r);
    if (r.state === 'chase') {
      const q = 0.5 + 0.5 * Math.sin(t * 9);
      ctx.beginPath();
      ctx.arc(x, y, 8 + q * 6, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgba(255,95,130,${0.25 + q * 0.45})`;
      ctx.stroke();
    }
    if (r.state !== 'sleeping' && r.state !== 'dozing') {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(r.yaw) * 10, y + Math.cos(r.yaw) * 10);
      ctx.lineWidth = 2;
      ctx.strokeStyle = hexA(col, 0.8);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#0b0c1e';
    ctx.stroke();
  }

  // Player arrow
  const p = G.player;
  const px = mmx(p.x), py = mmz(p.z);
  const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  const sx = -fz, sz = fx;
  if (G.ready) {
    ctx.beginPath();
    ctx.arc(px, py, 11 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(127,227,207,0.55)';
    ctx.stroke();
  }
  ctx.save();
  ctx.shadowColor = 'rgba(255,95,130,0.95)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(px + fx * 10, py + fz * 10);
  ctx.lineTo(px - fx * 5.5 + sx * 6, py - fz * 5.5 + sz * 6);
  ctx.lineTo(px - fx * 2.4, py - fz * 2.4);
  ctx.lineTo(px - fx * 5.5 - sx * 6, py - fz * 5.5 - sz * 6);
  ctx.closePath();
  ctx.fillStyle = '#ff6a8c';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#fff4e6';
  ctx.stroke();
  ctx.restore();
}

// ==========================================================================
// Main loop & boot
// ==========================================================================
function updatePlaying(dt) {
  G.time += dt;
  const sec = Math.floor(G.time);
  if (sec !== G.lastTimerSec) {
    G.lastTimerSec = sec;
    dom.timer.textContent = formatTime(G.time);
  }

  updatePlayer(dt);
  updateLockpick(dt);
  updateResidents(dt);
  updatePerception(dt);
  updateInteractions();
  updateHeatHud();
  updateGameCamera(dt);
  drawMinimap();

  if (G.heat >= 100) failGame(G.lastSeenBy);
}

let lastFrame = performance.now();

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastFrame) / 1000;
  lastFrame = now;
  if (!(dt > 0)) dt = 0;
  if (dt > 0.1) dt = 0.1;

  G.t += dt;
  updateAmbient(dt);

  if (G.state === 'playing') {
    updatePlaying(dt);
  } else if (G.state === 'title') {
    updateTitleCamera(dt);
  }

  renderer.render(scene, camera);
}

function handleResize() {
  const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(handleResize, 60));

let booted = false;
function finishBoot() {
  if (booted) return;
  booted = true;
  handleResize();
  resetRun();
  setState('title');
  updateTitleCamera(0.016);
  renderer.render(scene, camera);
  lastFrame = performance.now();
  setTimeout(() => dom.loading.classList.add('done'), 180);
}

// Small introspection hook for automated checks and curious tinkerers.
window.__velvet = {
  world,
  snapshot() {
    return {
      state: G.state,
      time: G.time,
      x: G.player.x, z: G.player.z, yaw: G.player.yaw, sneaking: G.player.sneaking,
      camYaw: G.cam.yaw,
      loot: G.lootCount, boops: G.boops, value: G.value, heat: G.heat, maxHeat: G.maxHeat,
      ready: G.ready, heatState: lastHeatState,
      interact: G.interact ? { kind: G.interact.kind, name: G.interact.item ? G.interact.item.name : (G.interact.house ? G.interact.house.def.name : 'exit') } : null,
      boopTarget: G.boopTarget ? G.boopTarget.name : null,
      lock: { house: G.lock.house ? G.lock.house.def.name : null, progress: G.lock.progress },
      doors: world.houses.map((h) => ({ name: h.def.name, open: h.door.open })),
      residents: world.residents.map((r) => ({ name: r.name, state: r.state, booped: r.booped, x: r.pos.x, z: r.pos.z, sees: !!r.sees, searchTimer: r.searchTimer })),
      lootItems: world.lootItems.map((l) => ({ name: l.name, x: l.x, z: l.z, collected: l.collected })),
    };
  },
};

handleResize();
updateTitleCamera(0.016);
requestAnimationFrame(frame);

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => setTimeout(finishBoot, 320));
  setTimeout(finishBoot, 1600);
} else {
  setTimeout(finishBoot, 420);
}


