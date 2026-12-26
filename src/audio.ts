import type { Sound } from './types';

/** Every sound is synthesized. Nothing is loaded from disk or network. */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private last = new Map<Sound, number>();
  private musicTimer: number | null = null;
  private nextBeat = 0;
  private beat = 0;
  muted = false;
  music = true;

  /** Call from a user gesture. */
  unlock() {
    if (!this.ctx) {
      const ctx = new AudioContext();
      this.ctx = ctx;
      const comp = ctx.createDynamicsCompressor();
      comp.connect(ctx.destination);
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.55;
      this.master.connect(comp);
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = this.music ? 0.16 : 0;
      this.musicBus.connect(this.master);
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.noise = buf;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.55, this.ctx.currentTime, 0.02);
  }

  setMusic(on: boolean) {
    this.music = on;
    if (this.ctx && this.musicBus) this.musicBus.gain.setTargetAtTime(on ? 0.16 : 0, this.ctx.currentTime, 0.05);
  }

  private tone(freq: number, at: number, dur: number, vol: number, type: OscillatorType = 'sine', slide = 0, bus?: AudioNode) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus ?? this.master);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  private hiss(at: number, dur: number, vol: number, freq: number, q = 1, slide = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.noise) return;
    const t = ctx.currentTime + at;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (slide) f.frequency.exponentialRampToValueAtTime(Math.max(60, freq + slide), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.03);
  }

  play(name: Sound) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const gap = name === 'beep' ? 0.07 : name === 'pa' ? 1.2 : name === 'mop' ? 0.28 : 0.09;
    if (now - (this.last.get(name) ?? -9) < gap) return;
    this.last.set(name, now);
    switch (name) {
      case 'pa':
        this.tone(784, 0, 0.9, 0.2);
        this.tone(1568, 0, 0.5, 0.04);
        this.tone(622, 0.42, 1.3, 0.2);
        this.tone(1244, 0.42, 0.7, 0.04);
        break;
      case 'beep': this.tone(1760 + Math.random() * 60, 0, 0.06, 0.05, 'square'); break;
      case 'chaching':
        this.hiss(0, 0.07, 0.16, 3200, 2);
        this.tone(1318, 0.05, 0.35, 0.12, 'triangle');
        this.tone(1976, 0.12, 0.6, 0.14, 'triangle');
        this.tone(2637, 0.12, 0.45, 0.05);
        break;
      case 'splash':
        this.hiss(0, 0.5, 0.4, 1800, 0.7, -1500);
        [0.08, 0.17, 0.29].forEach((d, i) => this.tone(420 + i * 160, d, 0.09, 0.1, 'sine', 380));
        break;
      case 'mop':
        this.hiss(0, 0.17, 0.13, 900, 1.4, 900);
        this.hiss(0.19, 0.17, 0.11, 1700, 1.4, -800);
        break;
      case 'carts':
        for (let i = 0; i < 6; i++) {
          this.hiss(i * 0.055 + Math.random() * 0.02, 0.05, 0.16, 2400 + Math.random() * 2600, 6);
          this.tone(900 + Math.random() * 1300, i * 0.055, 0.05, 0.03, 'square');
        }
        break;
      case 'alert':
        [0, 0.16, 0.32].forEach((d) => this.tone(988, d, 0.12, 0.13, 'triangle'));
        this.tone(1319, 0.32, 0.22, 0.09, 'triangle');
        break;
      case 'shiftStart':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.12, 0.6, 0.15, 'triangle'));
        for (let i = 0; i < 8; i++) this.tone(2093, 0.55 + i * 0.045, 0.09, 0.05);
        break;
      case 'shiftEnd':
        for (let i = 0; i < 16; i++) this.tone(i % 2 ? 1480 : 1245, i * 0.045, 0.09, 0.07, 'triangle');
        [784, 659, 523].forEach((f, i) => this.tone(f, 0.85 + i * 0.19, 0.6, 0.14, 'triangle'));
        break;
      case 'fanfare':
        [523, 659, 784, 1047, 784, 1047].forEach((f, i) => {
          this.tone(f, [0, 0.1, 0.2, 0.3, 0.45, 0.55][i], i > 3 ? 0.6 : 0.16, 0.12, 'sawtooth');
          this.tone(f * 1.5, [0, 0.1, 0.2, 0.3, 0.45, 0.55][i], 0.2, 0.04, 'triangle');
        });
        break;
      case 'click': this.tone(620, 0, 0.05, 0.08, 'triangle', 260); break;
      case 'pop': this.tone(340, 0, 0.11, 0.13, 'sine', 620); break;
      case 'ready':
        this.tone(880, 0, 0.14, 0.11, 'triangle');
        this.tone(1175, 0.11, 0.14, 0.11, 'triangle');
        this.tone(1760, 0.22, 0.4, 0.11, 'triangle');
        break;
      case 'bad':
        this.tone(233, 0, 0.25, 0.13, 'sawtooth', -50);
        this.tone(175, 0.22, 0.45, 0.13, 'sawtooth', -60);
        break;
      case 'truck':
        this.hiss(0, 0.7, 0.24, 260, 0.8, -120);
        [0.25, 0.75, 1.25].forEach((d) => this.tone(1046, d, 0.25, 0.05, 'square'));
        break;
      case 'honk':
        this.tone(392, 0, 0.14, 0.06, 'sawtooth');
        this.tone(494, 0, 0.14, 0.06, 'sawtooth');
        break;
      case 'levelup': [784, 988, 1319].forEach((f, i) => this.tone(f, i * 0.07, 0.28, 0.1, 'triangle')); break;
    }
  }

  /** Soft bossa-ish elevator loop, because of course a supermarket has one. */
  startMusic() {
    if (this.musicTimer !== null || !this.ctx) return;
    this.nextBeat = this.ctx.currentTime + 0.1;
    const chords = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [293.7, 349.2, 440, 523.3], [196, 246.9, 349.2, 440]];
    const tune = [784, 0, 659, 0, 587, 659, 0, 0, 523, 0, 659, 0, 440, 0, 0, 494, 698, 0, 659, 587, 0, 523, 0, 0, 494, 0, 587, 0, 392, 0, 0, 0];
    this.musicTimer = window.setInterval(() => {
      const ctx = this.ctx;
      if (!ctx || !this.musicBus) return;
      if (this.nextBeat < ctx.currentTime) this.nextBeat = ctx.currentTime + 0.05;
      while (this.nextBeat < ctx.currentTime + 0.3) {
        const at = this.nextBeat - ctx.currentTime;
        const chord = chords[Math.floor(this.beat / 8) % 4];
        const s = this.beat % 8;
        if (s === 0 || s === 3 || s === 6) chord.forEach((f) => this.tone(f, at, 0.34, 0.09, 'triangle', 0, this.musicBus!));
        if (s === 0 || s === 5) this.tone(chord[0] / 2, at, 0.42, 0.3, 'sine', 0, this.musicBus);
        const note = tune[this.beat % 32];
        if (note && Math.floor(this.beat / 32) % 2 === 0) this.tone(note, at, 0.36, 0.13, 'sine', 0, this.musicBus);
        this.beat++;
        this.nextBeat += 0.21;
      }
    }, 100);
  }

  stopMusic() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}

export const audio = new AudioEngine();
