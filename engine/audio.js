/**
 * =========================================================================
 * 《超級勸學》Web Audio API 程序化古風音效引擎
 * =========================================================================
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) this.ctx = new Ctx();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) {}
  }

  playTone(f1, f2, dur, type = 'sine', vol = 0.14, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now);
      if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) {}
  }

  playNoise(dur = 0.12, vol = 0.1, hp = 800) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const sz = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, sz, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < sz; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'highpass';
      flt.frequency.value = hp;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.ctx.destination);
      src.start(now);
    } catch (e) {}
  }

  jump() { this.playTone(270, 540, 0.12, 'triangle', 0.14); }
  doubleJump() { this.playTone(410, 700, 0.11, 'sine', 0.14); this.playTone(600, 920, 0.12, 'triangle', 0.12, 0.05); }
  pickup() { this.playTone(523, 659, 0.09, 'sine', 0.13); this.playTone(784, 880, 0.12, 'triangle', 0.11, 0.06); }
  dexSelect() { this.playTone(620, 760, 0.06, 'sine', 0.08); }
  splash() { this.playNoise(0.22, 0.12, 550); this.playTone(300, 620, 0.2, 'sine', 0.12); this.playTone(620, 960, 0.25, 'triangle', 0.1, 0.11); }
  freeze() { this.playTone(980, 1480, 0.14, 'sine', 0.11); this.playTone(1318, 1975, 0.2, 'triangle', 0.1, 0.07); }
  fireTransform() { this.playNoise(0.28, 0.14, 300); this.playTone(180, 440, 0.26, 'sawtooth', 0.08); this.playTone(440, 660, 0.25, 'triangle', 0.12, 0.14); }
  wheelDash() { this.playTone(240, 140, 0.16, 'sawtooth', 0.09); }
  smash() { this.playNoise(0.2, 0.22, 180); this.playTone(140, 50, 0.22, 'square', 0.12); }
  inkSnap() { this.playTone(640, 180, 0.09, 'sawtooth', 0.15); this.playNoise(0.08, 0.16, 1500); this.playTone(523, 784, 0.16, 'triangle', 0.11, 0.08); }
  grindSpark() { this.playNoise(0.06, 0.07, 2600); this.playTone(1150 + Math.random() * 500, 900, 0.05, 'sawtooth', 0.04); }
  slash() { this.playNoise(0.11, 0.14, 1800); this.playTone(880, 260, 0.12, 'triangle', 0.12); }
  bump() { this.playTone(170, 110, 0.12, 'square', 0.1); }
  slip() { [587, 740, 880, 1175].forEach((n, i) => this.playTone(n, n, 0.18, 'triangle', 0.13, i * 0.06)); }
  unlock() { [587.3, 659.3, 784.0, 880.0, 1174.7].forEach((n, i) => this.playTone(n, n * 1.005, 0.28, 'triangle', 0.12, i * 0.065)); }
  victory() { [523, 659, 784, 1046, 880, 1046].forEach((n, i) => this.playTone(n, n, 0.3, 'triangle', 0.14, i * 0.1)); }
  crabSnap() {
    this.playNoise(0.04, 0.14, 2400);
    this.playTone(980, 320, 0.045, 'square', 0.08, 0);
    setTimeout(() => {
      this.playNoise(0.04, 0.13, 2600);
      this.playTone(1120, 360, 0.045, 'square', 0.08, 0);
    }, 85);
  }
  junziFinale() {
    this.playNoise(0.28, 0.16, 420);
    this.playTone(130.8, 65.4, 0.45, 'triangle', 0.16, 0);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => this.playTone(n, n * 1.006, 0.42, 'triangle', 0.13, 0.08 + i * 0.075));
  }
}

const sfx = new SoundEngine();
