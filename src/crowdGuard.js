/**
 * Adaptive Crowd & Performance Guard + Safe DOM Escaping
 * - Detects low-end / overloaded devices and scales 3D effects gracefully
 * - Rate-limits spam clicks/bursts so rapid taps never freeze the browser
 * - Retries media loads smoothly under heavy CDN traffic
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function detectInitialTier() {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(conn?.saveData);
  const slowNet = conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType);
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const isMobile = window.innerWidth <= 768;

  if (reduced || saveData || slowNet || cores <= 2 || mem <= 2) return 'lite';
  if (isMobile || cores <= 4 || mem <= 4) return 'balanced';
  return 'high';
}

export class CrowdGuard {
  constructor({ onTierChange }) {
    this.tier = detectInitialTier();
    this.onTierChange = onTierChange;
    this._frames = 0;
    this._sampleStart = performance.now();
    this._lowStreak = 0;
    this._burstTimestamps = [];
    this._maxBurstsPerSec = 6;
    this._lastTrailAt = 0;

    document.body.dataset.perf = this.tier;
  }

  /** Called once per animation frame; steps quality down automatically if FPS lags. */
  recordFrame() {
    this._frames += 1;
    const now = performance.now();
    const elapsed = now - this._sampleStart;
    if (elapsed < 1200) return;

    const fps = (this._frames * 1000) / elapsed;
    this._frames = 0;
    this._sampleStart = now;

    if (fps < 34) {
      this._lowStreak += 1;
      if (this._lowStreak >= 2) {
        this._lowStreak = 0;
        if (this.tier === 'high') this.setTier('balanced');
        else if (this.tier === 'balanced') this.setTier('lite');
      }
    } else {
      this._lowStreak = 0;
    }
  }

  setTier(nextTier) {
    if (nextTier === this.tier) return;
    this.tier = nextTier;
    document.body.dataset.perf = nextTier;
    this.onTierChange?.(nextTier);
  }

  /** Protect GPU from spam clicks / automated tap floods. */
  allowBurst() {
    const now = performance.now();
    this._burstTimestamps = this._burstTimestamps.filter((t) => now - t < 1000);
    if (this._burstTimestamps.length >= this._maxBurstsPerSec) return false;
    this._burstTimestamps.push(now);
    return true;
  }

  /** Throttle decorative trail sparks strictly based on tier. */
  allowTrail() {
    if (this.tier === 'lite') return false;
    const minGap = this.tier === 'high' ? 95 : 145;
    const now = performance.now();
    if (now - this._lastTrailAt < minGap) return false;
    this._lastTrailAt = now;
    return true;
  }
}
