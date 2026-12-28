// Procedural Web Audio: a sneaky little jazz loop and all the boops, dings and alarms.
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

const MUSIC_BARS = [
  { bass: [38, 41, 45, 48], mel: { 2: 69, 6: 74, 10: 72, 13: 69 } }, // Dm
  { bass: [34, 38, 41, 45], mel: { 0: 65, 4: 70, 8: 74, 11: 72, 14: 70 } }, // Bb
  { bass: [31, 34, 38, 41], mel: { 2: 67, 6: 70, 8: 74, 12: 79 } }, // Gm
  { bass: [33, 37, 40, 45], mel: { 0: 64, 4: 69, 6: 73, 10: 76, 14: 73 } }, // A7
];

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.musicOn = false;
    this.timer = null;
    this.musicStep = 0;
    this.nextStepTime = 0;
    this.bpm = 102;
    this.musicLevel = 0.55;
  }

  ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    this.master.connect(comp);
    comp.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicLevel;
    this.musicGain.connect(this.master);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.82;
    this.sfxGain.connect(this.master);
    // 2 seconds of white noise for hats, brushes and swishes.
    const len = Math.floor(this.ctx.sampleRate * 2);
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return this.ctx;
  }

  resume() { if (this.ensure() && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); }

  setMuted(muted) {
    this.muted = muted;
    if (this.ctx) this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.03);
    document.body.classList.toggle('is-muted', muted);
    document.querySelectorAll('.sound-btn').forEach((btn) => {
      btn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
      btn.setAttribute('aria-pressed', String(muted));
    });
  }

  toggleMute() { this.resume(); this.setMuted(!this.muted); return this.muted; }

  startMusic() {
    if (!this.ensure()) return;
    this.resume();
    if (this.musicOn) { this._levelMusic(this.musicLevel); return; }
    this.musicOn = true;
    this.musicStep = 0;
    this.nextStepTime = this.ctx.currentTime + 0.12;
    this.timer = setInterval(() => this._scheduler(), 32);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  _levelMusic(level, tc = 0.25) {
    this.musicLevel = level;
    if (this.musicGain && this.ctx) this.musicGain.gain.setTargetAtTime(level, this.ctx.currentTime, tc);
  }

  setDucked(ducked) { if (this.musicOn) this._levelMusic(ducked ? 0.18 : 0.55); }

  _scheduler() {
    if (!this.musicOn || !this.ctx) return;
    const stepDur = 60 / this.bpm / 4;
    while (this.nextStepTime < this.ctx.currentTime + 0.14) {
      this._scheduleStep(this.musicStep, this.nextStepTime);
      this.musicStep = (this.musicStep + 1) % 64;
      this.nextStepTime += stepDur;
    }
  }

  _scheduleStep(step, t) {
    const bar = Math.floor(step / 16);
    const s = step % 16;
    const barData = MUSIC_BARS[bar];
    const stepDur = 60 / this.bpm / 4;

    // Walking upright bass on each quarter note.
    if (s % 4 === 0) {
      const note = barData.bass[s / 4];
      this._musicTone({ freq: midi(note), type: 'triangle', dur: 0.48, gain: 0.25, when: t, filter: 420, attack: 0.012 });
      this._musicTone({ freq: midi(note), type: 'sine', dur: 0.4, gain: 0.18, when: t, attack: 0.01 });
    }
    if (s === 14) {
      const next = MUSIC_BARS[(bar + 1) % 4].bass[0];
      this._musicTone({ freq: midi(next - 2), type: 'triangle', dur: 0.16, gain: 0.09, when: t, filter: 500 });
    }
    // Vibraphone-ish melody.
    const mel = barData.mel[s];
    if (mel != null) {
      this._musicTone({ freq: midi(mel), type: 'sine', dur: 0.72, gain: 0.115, when: t, vibrato: 4.2, vibDepth: 3.2, attack: 0.008 });
      this._musicTone({ freq: midi(mel + 12), type: 'triangle', dur: 0.3, gain: 0.032, when: t, attack: 0.004 });
    }
    // Brushed hat on eighths, soft snare brush on 2 & 4.
    if (s % 2 === 0) {
      this._noise({ when: t, dur: 0.045, gain: s % 4 === 2 ? 0.032 : 0.02, type: 'highpass', freq: 6800, q: 0.7, bus: this.musicGain });
    }
    if (s === 4 || s === 12) {
      this._noise({ when: t, dur: 0.12, gain: 0.055, type: 'bandpass', freq: 1900, q: 0.8, bus: this.musicGain });
    }
    if (s === 15 && bar === 3) {
      this._musicTone({ freq: midi(81), type: 'sine', dur: 0.25, gain: 0.05, when: t + stepDur * 0.5 });
    }
  }

  _musicTone(opts) { this._tone({ ...opts, bus: this.musicGain }); }

  _tone({ freq, endFreq = null, type = 'sine', dur = 0.2, gain = 0.15, when = 0, attack = 0.006, filter = null, filterEnd = null, vibrato = 0, vibDepth = 0, bus = null }) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = (typeof when === 'number' && when > ctx.currentTime ? when : ctx.currentTime + when);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    if (vibrato) {
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = vibrato;
      depth.gain.value = vibDepth;
      lfo.connect(depth).connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + dur + 0.08);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(attack, dur * 0.4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(filter, t);
      if (filterEnd) f.frequency.exponentialRampToValueAtTime(filterEnd, t + dur);
      f.Q.value = 1.1;
      node.connect(f);
      node = f;
    }
    node.connect(g).connect(bus || this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.08);
  }

  _noise({ when = 0, dur = 0.1, gain = 0.08, type = 'highpass', freq = 2000, freqEnd = null, q = 0.8, attack = 0.004, bus = null }) {
    if (!this.ctx || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const t = (typeof when === 'number' && when > ctx.currentTime ? when : ctx.currentTime + when);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(attack, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(bus || this.sfxGain);
    src.start(t, Math.random() * 1.2, dur + 0.05);
  }

  // ---------- Sound effects ----------
  click() {
    this.resume();
    this._tone({ freq: 640, endFreq: 420, type: 'triangle', dur: 0.07, gain: 0.12 });
  }
  step(sneak = false) {
    this._noise({ dur: sneak ? 0.045 : 0.07, gain: sneak ? 0.022 : 0.04, type: 'lowpass', freq: sneak ? 340 : 520, q: 0.6 });
  }
  lockTick() {
    this._tone({ freq: 1040, endFreq: 900, type: 'square', dur: 0.035, gain: 0.045 });
    this._noise({ dur: 0.025, gain: 0.03, type: 'highpass', freq: 3200 });
  }
  unlock() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    [72, 76, 79, 84].forEach((n, i) => this._tone({ freq: midi(n + 12), type: 'triangle', dur: 0.26, gain: 0.11, when: t + i * 0.055 }));
    this._tone({ freq: 150, endFreq: 80, type: 'sine', dur: 0.14, gain: 0.22 });
    this._noise({ dur: 0.16, gain: 0.05, type: 'bandpass', freq: 900, q: 0.8 });
  }
  pickup() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    [88, 93, 98, 105].forEach((n, i) => this._tone({ freq: midi(n), type: 'sine', dur: 0.32, gain: 0.105, when: t + i * 0.05, vibrato: 6, vibDepth: 2 }));
    [76, 81, 86].forEach((n) => this._tone({ freq: midi(n), type: 'triangle', dur: 0.18, gain: 0.07, when: t }));
  }
  boop() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    this._tone({ freq: 280, endFreq: 760, type: 'sine', dur: 0.13, gain: 0.26, when: t });
    this._tone({ freq: 980, endFreq: 1350, type: 'triangle', dur: 0.1, gain: 0.16, when: t + 0.11 });
    this._noise({ dur: 0.16, gain: 0.06, type: 'bandpass', freq: 1300, freqEnd: 3800, q: 1.2, when: t + 0.02 });
    this._tone({ freq: 520, endFreq: 660, type: 'sine', dur: 0.12, gain: 0.1, when: t + 0.25 });
  }
  giggle() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    [0, 0.09, 0.18].forEach((d, i) => this._tone({ freq: 520 + i * 55, endFreq: 680 + i * 70, type: 'triangle', dur: 0.09, gain: 0.06, when: t + d }));
  }
  swish() {
    this._noise({ dur: 0.15, gain: 0.06, type: 'bandpass', freq: 900, freqEnd: 2600, q: 1.4 });
  }
  wake() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    this._noise({ dur: 0.18, gain: 0.08, type: 'bandpass', freq: 500, q: 0.7 });
    this._tone({ freq: 300, endFreq: 430, type: 'triangle', dur: 0.16, gain: 0.12, when: t + 0.04 });
  }
  alert() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    this._tone({ freq: 660, endFreq: 660, type: 'triangle', dur: 0.13, gain: 0.2, when: t });
    this._tone({ freq: 880, endFreq: 880, type: 'triangle', dur: 0.24, gain: 0.22, when: t + 0.13 });
    this._tone({ freq: 330, endFreq: 330, type: 'square', dur: 0.3, gain: 0.045, when: t });
    this._tone({ freq: 440, endFreq: 440, type: 'square', dur: 0.3, gain: 0.045, when: t + 0.13 });
  }
  hmm() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    this._tone({ freq: 430, endFreq: 350, type: 'triangle', dur: 0.24, gain: 0.11, when: t });
    this._tone({ freq: 350, endFreq: 280, type: 'triangle', dur: 0.34, gain: 0.09, when: t + 0.22 });
  }
  calm() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    [67, 64, 60].forEach((n, i) => this._tone({ freq: midi(n), type: 'sine', dur: 0.4, gain: 0.055, when: t + i * 0.14 }));
  }
  error() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    this._tone({ freq: 190, endFreq: 150, type: 'square', dur: 0.12, gain: 0.07, when: t });
    this._tone({ freq: 190, endFreq: 150, type: 'square', dur: 0.12, gain: 0.07, when: t + 0.14 });
  }
  win() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    [62, 66, 69, 74, 78, 81, 86].forEach((n, i) => {
      this._tone({ freq: midi(n), type: 'triangle', dur: 0.55, gain: 0.12, when: t + i * 0.085, vibrato: 5, vibDepth: 3 });
      this._tone({ freq: midi(n + 12), type: 'sine', dur: 0.32, gain: 0.05, when: t + i * 0.085 });
    });
    [50, 57, 62].forEach((n) => this._tone({ freq: midi(n), type: 'triangle', dur: 0.9, gain: 0.12, when: t + 0.6, filter: 700 }));
    this._noise({ dur: 0.5, gain: 0.045, type: 'highpass', freq: 5200, when: t + 0.3 });
  }
  fail() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    this._tone({ freq: 70, endFreq: 42, type: 'sine', dur: 0.5, gain: 0.34, when: t });
    this._noise({ dur: 0.3, gain: 0.12, type: 'lowpass', freq: 800, freqEnd: 180, when: t + 0.02 });
    [68, 64, 61, 56].forEach((n, i) => this._tone({ freq: midi(n), type: 'triangle', dur: 0.32, gain: 0.14, when: t + 0.22 + i * 0.17, filterEnd: 500 }));
    this._tone({ freq: 440, endFreq: 110, type: 'sawtooth', dur: 0.5, gain: 0.04, when: t + 0.75, filter: 900 });
  }
}
