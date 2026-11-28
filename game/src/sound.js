// sound.js — every sound is synthesized with WebAudio. No audio files.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.stepT = 0;
    this.nextNote = undefined;
    this.step = 0;
    this.nextBeat = 0;
  }
  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  noise(dur, vol, low) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = low || 1200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.1, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f).connect(g).connect(this.ctx.destination);
    src.start(t0);
  }
  // A two-bar plucky loop (banjo-style, C major pentatonic) plus a low
  // heartbeat while the farmer is within 15 m behind. Called every frame
  // while playing; silent until the audio context is unlocked.
  musicTick(G) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (this.nextNote === undefined) { this.nextNote = now + 0.1; this.step = 0; this.nextBeat = now + 0.1; }
    // If the scheduler fell far behind (paused, muted, or the tab was
    // in the background), jump to the current beat instead of playing
    // the whole backlog at once as one loud chirp.
    if (now - this.nextNote > 0.5) { this.nextNote = now + 0.1; this.nextBeat = now + 0.1; }
    const notes = [523, 659, 784, 659, 587, 784, 880, 784, 659, 587, 523, 587, 659, 523, 0, 0];
    while (this.nextNote <= now + 0.05) {
      const n = notes[this.step % notes.length];
      if (n) this.tone(n, 0.16, 'triangle', 0.05);
      if (this.step % 4 === 0) this.tone(131, 0.2, 'sine', 0.06);
      this.step += 1;
      this.nextNote += 0.22;
    }
    if ((G.farmer.mode === 'chase' || G.farmer.mode === 'guard') && G.gap >= 0 && G.gap < 15) {
      if (this.nextBeat <= now) { this.tone(70, 0.12, 'sine', 0.14, 45); this.nextBeat = now + 0.6; }
    }
  }
  click() { this.tone(660, 0.06, 'square', 0.06); }
  jump() { this.tone(280, 0.16, 'sine', 0.1, 620); }
  land() { this.noise(0.08, 0.08, 500); }
  // A dash reads as speed now: a longer wind whoosh plus a rising
  // whistle, on top of the two fading ghost copies in the draw pass.
  dash() { this.noise(0.3, 0.16, 3000); this.tone(300, 0.25, 'sine', 0.08, 900); }
  pickup() { this.tone(880, 0.09, 'sine', 0.1); this.tone(1320, 0.12, 'sine', 0.08); }
  feather() { this.tone(523, 0.1, 'triangle', 0.12); this.tone(784, 0.1, 'triangle', 0.12); this.tone(1046, 0.16, 'triangle', 0.1); }
  pie() { this.tone(392, 0.12, 'triangle', 0.11, 780); }
  gobble() {
    if (!this.ctx || this.muted) return;
    [520, 430, 380, 300].forEach((f, i) => setTimeout(() => this.tone(f, 0.07, 'square', 0.07), i * 70));
  }
  alarm() { this.tone(196, 0.28, 'sawtooth', 0.1, 392); }
  hit() { this.noise(0.2, 0.16, 900); this.tone(140, 0.22, 'sawtooth', 0.12, 70); }
  knife() { this.tone(1800, 0.12, 'sine', 0.05, 300); }
  splash() { this.noise(0.25, 0.1, 700); }
  hide() { this.tone(330, 0.14, 'sine', 0.07, 220); }
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.11), i * 130)); }
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.26, 'sawtooth', 0.08), i * 150)); }
}
