/**
 * Delicate synthesized sakura music-box / pentatonic wind chime ambience.
 * Completely self-contained (zero external audio files) and softly muted during video.
 */
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66]; // C major pentatonic

export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = false;
    this.ducked = false;
    this.timer = null;
  }

  _ensureCtx() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0;
    this.master.connect(this.ctx.destination);
  }

  setEnabled(on) {
    this.enabled = on;
    if (on) {
      this._ensureCtx();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this._updateGain();
      this._scheduleNext();
    } else {
      clearTimeout(this.timer);
      this._updateGain();
    }
  }

  setDucked(ducked) {
    this.ducked = ducked;
    this._updateGain();
  }

  _updateGain() {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const target = !this.enabled ? 0 : this.ducked ? 0 : 0.11;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(target, now, 0.35);
  }

  _playChime(freq, vol = 0.25, dur = 3.2) {
    if (!this.ctx || !this.master || !this.enabled || this.ducked) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const over = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    over.type = 'triangle';
    over.frequency.setValueAtTime(freq * 2, now);

    const overG = this.ctx.createGain();
    overG.gain.value = 0.12;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(g);
    over.connect(overG);
    overG.connect(g);
    g.connect(this.master);

    osc.start(now);
    over.start(now);
    osc.stop(now + dur + 0.05);
    over.stop(now + dur + 0.05);
  }

  playPop() {
    if (!this.ctx || !this.master || !this.enabled) return;
    this._playChime(PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)], 0.18, 1.1);
  }

  playSparkle() {
    if (!this.ctx || !this.master || !this.enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this._playChime(f, 0.2, 2.2), idx * 90);
    });
  }

  _scheduleNext() {
    clearTimeout(this.timer);
    if (!this.enabled) return;
    const freq = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
    this._playChime(freq, 0.14 + Math.random() * 0.09, 2.8 + Math.random() * 1.4);
    this.timer = setTimeout(() => this._scheduleNext(), 1400 + Math.random() * 1900);
  }
}
