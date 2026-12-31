import './styles.css';
import { CONFIG } from './config.js';
import { SakuraScene } from './sakuraScene.js';
import { AmbientAudio } from './ambientAudio.js';
import { CrowdGuard, escapeHtml } from './crowdGuard.js';

const SAKURA_SVG = `
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="url(#sakuraGrad)" stroke="rgba(255,255,255,0.72)" stroke-width="0.9">
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z"/>
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z" transform="rotate(72 32 32)"/>
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z" transform="rotate(144 32 32)"/>
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z" transform="rotate(216 32 32)"/>
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z" transform="rotate(288 32 32)"/>
    </g>
    <circle cx="32" cy="32" r="4.4" fill="#ffe4f2"/>
    <defs>
      <radialGradient id="sakuraGrad" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#fff8fc"/>
        <stop offset="52%" stop-color="#ffb6c1"/>
        <stop offset="100%" stop-color="#ff1493"/>
      </radialGradient>
    </defs>
  </svg>
`;

const ICONS = {
  sparkle: `<svg class="cta-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.1 6.4L20.5 10l-6.4 2.1L12 18.5l-2.1-6.4L3.5 10l6.4-1.6L12 2zm7 12l.9 2.6L22.5 18l-2.6.9L19 21.5l-.9-2.6L15.5 18l2.6-1.4L19 14z"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 001.52.85l10.6-6.86a1 1 0 000-1.7L9.52 4.29A1 1 0 008 5.14z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7V5zm6.5 0H17v14h-3.5V5z"/></svg>`,
  volOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="M15.54 8.46a5 5 0 010 7.07"/><path d="M19.07 4.93a10 10 0 010 14.14"/></svg>`,
  volOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  heart: `<svg class="cta-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
};

/** Styled DeepPink × LightPink headline markup while keeping exact question words. */
function styleQuestionText(id, fallback) {
  if (id === 'happy') {
    return `<span class="q-small">Are you</span> <span class="q-big">happy</span> <span class="q-small">with me</span><br/><span class="q-small">this year?</span>`;
  }
  if (id === 'love') {
    return `<span class="q-small">Do you</span> <span class="q-big">really love</span> <span class="q-small">me?</span>`;
  }
  return fallback;
}

/** Gently highlight poetic key phrases in DeepPink/LightPink inside the finale note. */
function styleNoteParagraph(text, idx) {
  if (idx === 0) {
    return text
      .replace('softest, brightest part', '<span class="accent-deep">softest, brightest part</span>')
      .replace('memory worth keeping', '<span class="accent-light">memory worth keeping</span>');
  }
  if (idx === 1) {
    return text
      .replace('feels like home', '<span class="accent-light">feels like home</span>')
      .replace('easiest and most wonderful thing', '<span class="accent-deep">easiest and most wonderful thing</span>');
  }
  if (idx === 2) {
    return text
      .replace('cherry blossoms blooming', '<span class="accent-deep">cherry blossoms blooming</span>')
      .replace('choosing each other', '<span class="accent-light">choosing each other</span>');
  }
  if (idx === 3) {
    return text
      .replace('favorite place in the whole world', '<span class="accent-deep">favorite place in the whole world</span>')
      .replace('right beside you', '<span class="accent-light">right beside you</span>');
  }
  return text;
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function attachGlassTilt(el, maxTilt = 6) {
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;
  let rafId = 0;
  let lastE = null;
  const apply = () => {
    rafId = 0;
    if (!lastE) return;
    const rect = el.getBoundingClientRect();
    const px = (lastE.clientX - rect.left) / rect.width;
    const py = (lastE.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    const rx = (0.5 - py) * maxTilt;
    const ry = (px - 0.5) * maxTilt;
    el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };
  const onMove = (e) => {
    lastE = e;
    if (!rafId) rafId = requestAnimationFrame(apply);
  };
  const onLeave = () => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    lastE = null;
    el.style.transform = '';
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '20%');
  };
  el.addEventListener('pointermove', onMove, { passive: true });
  el.addEventListener('pointerleave', onLeave);
}

/** Subtle 60fps magnetic cursor attraction for standout hero buttons. */
function attachMagneticPull(el, strength = 0.18) {
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;
  let rafId = 0;
  let tx = 0;
  let ty = 0;
  const apply = () => {
    rafId = 0;
    el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
  };
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    tx = (e.clientX - (r.left + r.width / 2)) * strength;
    ty = (e.clientY - (r.top + r.height / 2)) * strength;
    if (!rafId) rafId = requestAnimationFrame(apply);
  }, { passive: true });
  el.addEventListener('pointerleave', () => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    el.style.transform = '';
  });
}

/** Native progressive `<video>` preloader cache (never corrupts HTTP range cache!). */
const videoPool = new Map();
function getOrWarmVideo(src, loadMode = 'metadata') {
  if (!src) return null;
  let v = videoPool.get(src);
  if (!v) {
    v = document.createElement('video');
    v.src = src;
    v.playsInline = true;
    v.preload = loadMode;
    v.setAttribute('controlsList', 'nodownload');
    v.setAttribute('disableRemotePlayback', '');
    v.addEventListener('contextmenu', (e) => e.preventDefault());
    videoPool.set(src, v);
  } else if (loadMode === 'auto' && v.preload !== 'auto') {
    v.preload = 'auto';
  }
  return v;
}

function attachButtonRipple(root = document) {
  root.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest?.('.liquid-btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 0.72;
    const r = document.createElement('span');
    r.className = 'btn-ripple';
    r.style.width = `${size}px`;
    r.style.height = `${size}px`;
    r.style.left = `${e.clientX - rect.left}px`;
    r.style.top = `${e.clientY - rect.top}px`;
    btn.appendChild(r);
    setTimeout(() => r.remove(), 660);
  });
}

function spawnMicroPuffs(x, y, count = 6, glyphs = ['✦', '❀', '✿', '♡']) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'tap-puff';
    el.textContent = glyphs[i % glyphs.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
    const dist = 36 + Math.random() * 68;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.fontSize = `${12 + Math.random() * 10}px`;
    el.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
    el.style.setProperty('--dy', `${(Math.sin(angle) * dist - 36).toFixed(1)}px`);
    el.style.setProperty('--sc', (0.78 + Math.random() * 0.65).toFixed(2));
    el.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 280)}deg`);
    el.style.setProperty('--dur', `${(0.82 + Math.random() * 0.48).toFixed(2)}s`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }
}

function getSafeViewport() {
  const vv = window.visualViewport;
  if (vv) {
    return { left: vv.offsetLeft, top: vv.offsetTop, width: vv.width, height: vv.height };
  }
  return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
}

class SakuraExperience {
  constructor() {
    this.app = document.getElementById('app');
    this.crowdGuard = new CrowdGuard({
      onTierChange: (tier) => this.scene?.setQualityTier(tier),
    });
    this.scene = new SakuraScene(document.getElementById('sakura-canvas'), {
      initialTier: this.crowdGuard.tier,
      onFrame: () => this.crowdGuard.recordFrame(),
    });
    this.audio = new AmbientAudio();
    this.bloomEl = document.getElementById('transition-bloom');
    this.themeLayers = Array.from(document.querySelectorAll('[data-theme-layer]'));

    this.state = {
      screen: 'intro',
      questionIndex: 0,
      noClicks: 0,
      noGone: false,
      audioOn: false,
    };

    this.floatingNoBtn = null;
    this.noLastPos = null;
    this.currentStageEl = null;

    this._onViewportChange = () => this._clampFloatingNo();
    window.addEventListener('resize', this._onViewportChange);
    window.addEventListener('orientationchange', this._onViewportChange);
    window.visualViewport?.addEventListener('resize', this._onViewportChange);

    attachButtonRipple(document);

    // Lightweight, GPU-safe cursor trail (throttled & auto-disabled on lite devices)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.addEventListener(
        'pointermove',
        (e) => {
          if (this.state.screen === 'video' || !this.crowdGuard.allowTrail()) return;
          const dot = document.createElement('span');
          dot.className = 'cursor-spark';
          dot.style.left = `${e.clientX}px`;
          dot.style.top = `${e.clientY}px`;
          document.body.appendChild(dot);
          setTimeout(() => dot.remove(), 620);
        },
        { passive: true }
      );
    }

    // Tap anywhere on empty backdrop for 3D blossom burst (rate-limited for stability)
    document.addEventListener('pointerdown', (e) => {
      if (this.state.screen === 'video') return;
      if (e.target.closest?.('button, .liquid-card, .sound-pill, video')) return;
      if (!this.crowdGuard.allowBurst()) return;
      this.scene.triggerBurst(
        e.clientX / Math.max(1, window.innerWidth),
        e.clientY / Math.max(1, window.innerHeight),
        24,
        0.9,
        'sakura'
      );
      if (this.crowdGuard.tier !== 'lite') {
        spawnMicroPuffs(e.clientX, e.clientY, 4, ['❀', '✦', '♡']);
      }
      if (this.state.audioOn) this.audio.playPop();
    });

    this._renderSoundPill();
    this._showIntro();
    this._runLoader();
    this._scheduleVideoWarmup();
  }

  /** Fullscreen botanical blossom video loader (autoplay guaranteed, no Skip, no timer). */
  _runLoader() {
    const loader = document.getElementById('app-loader');
    const video = document.getElementById('loader-video');
    const bar = document.getElementById('loader-bar-fill');
    if (!loader) return;

    const FALLBACK_DURATION = 10.05;
    const startMs = performance.now();
    let dismissed = false;
    let rafId = 0;

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      cancelAnimationFrame(rafId);
      if (bar) bar.style.transform = 'scaleX(1) translateZ(0)';
      loader.classList.add('is-done');
      setTimeout(() => {
        if (video) {
          video.pause();
          video.removeAttribute('src');
          video.load();
        }
        loader.remove();
      }, 900);
    };

    const tick = () => {
      if (dismissed) return;
      const wallElapsed = (performance.now() - startMs) / 1000;
      const dur = video && Number.isFinite(video.duration) && video.duration > 1 ? video.duration : FALLBACK_DURATION;
      const vidElapsed = video && Number.isFinite(video.currentTime) && video.currentTime > 0 ? video.currentTime : 0;
      const pct = Math.min(1, vidElapsed > 0 ? vidElapsed / dur : wallElapsed / dur);
      if (bar) bar.style.transform = `scaleX(${pct.toFixed(4)}) translateZ(0)`;

      if (vidElapsed >= dur - 0.08 || wallElapsed >= 11.8) {
        dismiss();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    if (video) {
      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;
      const tryPlay = () => {
        if (!dismissed && video.paused) {
          video.muted = true;
          video.play().catch(() => {});
        }
      };
      tryPlay();
      video.addEventListener('canplay', tryPlay, { once: true });
      video.addEventListener('ended', dismiss, { once: true });
      // Gentle unlock fallback if a strict browser pauses autoplay before first interaction
      window.addEventListener('pointerdown', tryPlay, { once: true, passive: true });
    }

    rafId = requestAnimationFrame(tick);
  }

  /** Warm up video metadata cleanly during idle time so buttons start fast with zero mid-play stalls. */
  _scheduleVideoWarmup() {
    const conn = navigator.connection;
    if (conn?.saveData || ['slow-2g', '2g'].includes(conn?.effectiveType)) return;
    const list = [
      CONFIG.singleVideo.src,
      CONFIG.video.src,
      CONFIG.sadVideo.src,
      CONFIG.feelSadVideo.src,
    ];
    const start = () => list.forEach((src, i) => setTimeout(() => getOrWarmVideo(src, 'metadata'), i * 320));
    if ('requestIdleCallback' in window) {
      requestIdleCallback(start, { timeout: 1800 });
    } else {
      setTimeout(start, 700);
    }
  }

  /** Pause ALL inactive background theme videos so only 1 video ever decodes at a time! */
  _setThemeBackdrop(mood) {
    document.body.dataset.theme = mood;
    const pauseAllBackgrounds = mood === 'video';
    this.themeLayers.forEach((layer) => {
      const isMatch = !pauseAllBackgrounds && layer.dataset.themeLayer === mood;
      layer.classList.toggle('is-active', isMatch || (pauseAllBackgrounds && layer.dataset.themeLayer === 'intro'));
      layer.querySelectorAll('video').forEach((v) => {
        if (isMatch) {
          v.muted = true;
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    });

    if (this.bloomEl && this.currentStageEl && this.crowdGuard.tier !== 'lite') {
      this.bloomEl.classList.remove('is-flashing');
      void this.bloomEl.offsetWidth;
      this.bloomEl.classList.add('is-flashing');
    }
  }

  _clampFloatingNo() {
    if (!this.floatingNoBtn) return;
    const vp = getSafeViewport();
    const rect = this.floatingNoBtn.getBoundingClientRect();
    const pad = 14;
    const topSafe = Math.max(vp.top + 68, (this.soundPill?.getBoundingClientRect().bottom || 54) + 12);
    const maxX = Math.max(vp.left + pad, vp.left + vp.width - rect.width - pad);
    const maxY = Math.max(topSafe, vp.top + vp.height - rect.height - pad);
    const x = Math.min(maxX, Math.max(vp.left + pad, rect.left));
    const y = Math.min(maxY, Math.max(topSafe, rect.top));
    this.floatingNoBtn.style.left = `${Math.round(x)}px`;
    this.floatingNoBtn.style.top = `${Math.round(y)}px`;
    this.noLastPos = { x, y };
  }

  _renderSoundPill() {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'sound-pill';
    pill.setAttribute('aria-label', 'Toggle ambient chimes');
    pill.innerHTML = `${ICONS.music}<span class="sound-bars"><span></span><span></span><span></span></span><span>Chimes</span>`;
    pill.addEventListener('click', () => {
      this.state.audioOn = !this.state.audioOn;
      this.audio.setEnabled(this.state.audioOn);
      pill.classList.toggle('active', this.state.audioOn);
      if (this.state.audioOn && this.state.screen !== 'video') this.audio.playSparkle();
    });
    document.body.appendChild(pill);
    this.soundPill = pill;
  }

  _cleanupFloatingNo() {
    if (this.floatingNoBtn) {
      this.floatingNoBtn.remove();
      this.floatingNoBtn = null;
    }
    this.noLastPos = null;
  }

  _swapStage(nextEl, mood, leaveDelay = 340) {
    this._cleanupFloatingNo();
    this._setThemeBackdrop(mood);
    this.scene.setMood(mood);

    const prev = this.currentStageEl;
    this.app.appendChild(nextEl);

    if (prev) {
      prev.classList.add('is-leaving');
      prev.classList.remove('is-active');
      setTimeout(() => prev.remove(), Math.max(leaveDelay, 420));
    }

    void nextEl.offsetWidth;
    requestAnimationFrame(() => nextEl.classList.add('is-active'));
    this.currentStageEl = nextEl;
  }

  /* ---------------------- STAGE 1: INTRO (3rd Video Theme) ---------------------- */
  _showIntro() {
    this.state.screen = 'intro';
    this.audio.setDucked(false);

    const stage = document.createElement('section');
    stage.className = 'stage';
    stage.innerHTML = `
      <div class="intro-content">
        <div class="sakura-emblem">${SAKURA_SVG}</div>
        <p class="eyebrow glass-pill-badge">${CONFIG.intro.eyebrow}</p>
        <h1 class="hero-title">
          <span class="hero-title-small">Under the</span>
          <span class="hero-title-big">Blossoms</span>
        </h1>
        <p class="hero-subtitle">
          Before this year fades away, I saved a <span class="accent-deep">quiet moment</span> under <span class="accent-light">falling sakura</span> — just for us.
        </p>
        <div class="intro-cta-group">
          <div class="cta-wrap">
            <button type="button" class="liquid-btn cta-hero" id="surprise-btn">
              ${ICONS.sparkle}
              <span>${CONFIG.intro.ctaLabel}</span>
            </button>
          </div>
          <div class="sad-btn-row">
            <button type="button" class="liquid-btn btn-sad" id="sad-btn">
              <span class="btn-jewel">${ICONS.heart}</span>
              <span>${escapeHtml(CONFIG.intro.sadCtaLabel)}</span>
            </button>
            <button type="button" class="liquid-btn btn-sad" id="feel-sad-btn">
              <span class="btn-jewel">${ICONS.sparkle}</span>
              <span>${escapeHtml(CONFIG.intro.feelSadCtaLabel)}</span>
            </button>
          </div>
          <button type="button" class="liquid-btn btn-single" id="single-btn">
            <span class="star-ornament" aria-hidden="true">✦</span>
            <span>${escapeHtml(CONFIG.intro.singleCtaLabel)}</span>
            <span class="star-ornament" aria-hidden="true">✦</span>
          </button>
        </div>
      </div>
    `;

    attachMagneticPull(stage.querySelector('.cta-wrap'), 0.16);
    attachMagneticPull(stage.querySelector('#sad-btn'), 0.12);
    attachMagneticPull(stage.querySelector('#feel-sad-btn'), 0.12);
    attachMagneticPull(stage.querySelector('#single-btn'), 0.14);

    const bindWarm = (el, src) => {
      const promote = () => getOrWarmVideo(src, 'auto');
      el.addEventListener('pointerenter', promote, { once: true, passive: true });
      el.addEventListener('touchstart', promote, { once: true, passive: true });
    };
    bindWarm(stage.querySelector('#surprise-btn'), CONFIG.video.src);
    bindWarm(stage.querySelector('#sad-btn'), CONFIG.sadVideo.src);
    bindWarm(stage.querySelector('#feel-sad-btn'), CONFIG.feelSadVideo.src);
    bindWarm(stage.querySelector('#single-btn'), CONFIG.singleVideo.src);

    stage.querySelector('#surprise-btn').addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      spawnMicroPuffs(cx, cy, 8, ['❀', '✦', '♡']);
      this.scene.triggerBurst(cx / window.innerWidth, cy / window.innerHeight, 44, 1.15, 'celebrate');
      this.audio.playSparkle();
      this._showVideo();
    });

    stage.querySelector('#sad-btn').addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      spawnMicroPuffs(cx, cy, 6, ['♡', '❀', '✦']);
      this.scene.triggerBurst(cx / window.innerWidth, cy / window.innerHeight, 36, 1.1, 'sakura');
      this.audio.playSparkle();
      this._showSadVideo();
    });

    stage.querySelector('#feel-sad-btn').addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      spawnMicroPuffs(cx, cy, 6, ['✦', '❀', '♡']);
      this.scene.triggerBurst(cx / window.innerWidth, cy / window.innerHeight, 36, 1.1, 'celebrate');
      this.audio.playSparkle();
      this._showFeelSadVideo();
    });

    stage.querySelector('#single-btn').addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      spawnMicroPuffs(cx, cy, 6, ['✦', '❀', '✿']);
      this.scene.triggerBurst(cx / window.innerWidth, cy / window.innerHeight, 36, 1.1, 'poof');
      this.audio.playSparkle();
      this._showSingleVideo();
    });

    this._swapStage(stage, 'intro');
  }

  /* ---------------------- STAGE 2: SLIDE-UP VIDEOS ---------------------- */
  _showVideo() {
    this._openVideoPlayer({
      src: CONFIG.video.src,
      title: CONFIG.video.title,
      actionLabel: `${CONFIG.video.skipLabel} →`,
      isPortrait: false,
      onComplete: () => {
        this.scene.triggerBurst(0.5, 0.5, 72, 1.3, 'celebrate');
        this._showQuestion(0);
      },
    });
  }

  _showSadVideo() {
    this._openVideoPlayer({
      src: CONFIG.sadVideo.src,
      title: CONFIG.sadVideo.title,
      actionLabel: `← ${CONFIG.sadVideo.backLabel}`,
      isPortrait: true,
      onComplete: () => {
        this.scene.triggerBurst(0.5, 0.5, 52, 1.15, 'sakura');
        this._showIntro();
      },
    });
  }

  _showFeelSadVideo() {
    this._openVideoPlayer({
      src: CONFIG.feelSadVideo.src,
      title: CONFIG.feelSadVideo.title,
      actionLabel: `← ${CONFIG.feelSadVideo.backLabel}`,
      isPortrait: true,
      onComplete: () => {
        this.scene.triggerBurst(0.5, 0.5, 58, 1.2, 'celebrate');
        this._showIntro();
      },
    });
  }

  _showSingleVideo() {
    this._openVideoPlayer({
      src: CONFIG.singleVideo.src,
      title: CONFIG.singleVideo.title,
      actionLabel: `← ${CONFIG.singleVideo.backLabel}`,
      isPortrait: false,
      onComplete: () => {
        this.scene.triggerBurst(0.5, 0.5, 40, 1.1, 'sakura');
        this._showIntro();
      },
    });
  }

  _openVideoPlayer({ src, title, actionLabel, isPortrait, onComplete }) {
    this.state.screen = 'video';
    this.audio.setDucked(true);

    const stage = document.createElement('section');
    stage.className = 'stage video-stage';
    stage.innerHTML = `
      <div class="liquid-card video-shell ${isPortrait ? 'video-shell--portrait' : ''}">
        <div class="video-header">
          <div class="video-title">
            <span style="width:22px;height:22px;display:inline-flex">${SAKURA_SVG}</span>
            <span>${escapeHtml(title)}</span>
          </div>
          <button type="button" class="liquid-btn btn-subtle" id="skip-video-btn">
            ${escapeHtml(actionLabel)}
          </button>
        </div>
        <div class="video-frame" id="video-frame">
          <div class="video-loading-ring" id="video-loading-ring"><span>Loading video…</span></div>
          <div class="video-retry-banner" id="video-retry-banner" hidden>
            <span>High traffic right now — retrying video…</span>
            <button type="button" class="liquid-btn btn-subtle" id="video-retry-btn">Retry</button>
          </div>
        </div>
        <div class="video-controls">
          <button type="button" class="ctrl-icon-btn" id="play-toggle" aria-label="Play or pause">${ICONS.pause}</button>
          <button type="button" class="ctrl-icon-btn" id="mute-toggle" aria-label="Mute or unmute">${ICONS.volOn}</button>
          <div class="progress-track" id="progress-track" role="slider" aria-label="Video progress">
            <div class="progress-fill" id="progress-fill"></div>
          </div>
          <span class="time-label" id="time-label">0:00 / 0:00</span>
        </div>
      </div>
    `;

    const videoFrame = stage.querySelector('#video-frame');
    const loadingRing = stage.querySelector('#video-loading-ring');
    const retryBanner = stage.querySelector('#video-retry-banner');
    const retryBtn = stage.querySelector('#video-retry-btn');
    const playToggle = stage.querySelector('#play-toggle');
    const muteToggle = stage.querySelector('#mute-toggle');
    const progressTrack = stage.querySelector('#progress-track');
    const progressFill = stage.querySelector('#progress-fill');
    const timeLabel = stage.querySelector('#time-label');
    const skipBtn = stage.querySelector('#skip-video-btn');

    // Reuse the warmed native <video> element so playback starts instantly & never stalls at 512 KB
    const video = getOrWarmVideo(src, 'auto');
    video.id = 'surprise-video';
    video.currentTime = 0;
    videoFrame.insertBefore(video, loadingRing);

    const ac = new AbortController();
    const { signal } = ac;
    let waitTimer = 0;
    const hideLoader = () => {
      clearTimeout(waitTimer);
      waitTimer = 0;
      loadingRing.hidden = true;
      retryBanner.hidden = true;
    };
    if (video.readyState >= 3) hideLoader();

    video.addEventListener('playing', hideLoader, { signal });
    video.addEventListener('canplay', hideLoader, { signal });
    video.addEventListener('waiting', () => {
      if (!retryBanner.hidden || waitTimer) return;
      waitTimer = setTimeout(() => {
        waitTimer = 0;
        if (video.isConnected && video.readyState < 3 && !video.paused) {
          loadingRing.hidden = false;
        }
      }, 650);
    }, { signal });

    // Resilient exponential-backoff retry for high-traffic crowd spikes
    let retries = 0;
    const retryLoad = () => {
      hideLoader();
      if (retries >= 3) {
        retryBanner.hidden = false;
        return;
      }
      retries += 1;
      retryBanner.hidden = false;
      setTimeout(() => {
        if (!video.isConnected) return;
        video.load();
        video.play().catch(() => {});
      }, retries * 900);
    };
    video.addEventListener('error', retryLoad, { signal });
    retryBtn.addEventListener('click', () => {
      retries = 0;
      retryBanner.hidden = true;
      loadingRing.hidden = false;
      video.load();
      video.play().catch(() => {});
    }, { signal });

    let advanced = false;
    const finishVideo = () => {
      if (advanced) return;
      advanced = true;
      clearTimeout(waitTimer);
      video.pause();
      ac.abort();
      this.audio.setDucked(false);
      onComplete();
    };

    const syncButtons = () => {
      playToggle.innerHTML = video.paused ? ICONS.play : ICONS.pause;
      muteToggle.innerHTML = video.muted ? ICONS.volOff : ICONS.volOn;
    };

    if (video.duration) timeLabel.textContent = `0:00 / ${formatTime(video.duration)}`;
    video.addEventListener('loadedmetadata', () => {
      timeLabel.textContent = `0:00 / ${formatTime(video.duration)}`;
    }, { signal });
    video.addEventListener('timeupdate', () => {
      if (!video.duration) return;
      progressFill.style.width = `${(video.currentTime / video.duration) * 100}%`;
      timeLabel.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
    }, { signal });
    video.addEventListener('play', syncButtons, { signal });
    video.addEventListener('pause', syncButtons, { signal });
    video.addEventListener('volumechange', syncButtons, { signal });
    video.addEventListener('ended', finishVideo, { signal });

    playToggle.addEventListener('click', () => (video.paused ? video.play().catch(() => {}) : video.pause()), { signal });
    muteToggle.addEventListener('click', () => { video.muted = !video.muted; }, { signal });
    progressTrack.addEventListener('click', (e) => {
      if (!video.duration) return;
      const rect = progressTrack.getBoundingClientRect();
      video.currentTime = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) * video.duration;
    }, { signal });
    skipBtn.addEventListener('click', finishVideo, { signal });

    this._swapStage(stage, 'video', 280);

    // Kick off playback immediately inside the click gesture
    video.muted = false;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    }
  }

  /* ---------------------- STAGE 3: QUESTIONS (2nd Video Theme) ---------------------- */
  _showQuestion(index) {
    this.state.screen = 'question';
    this.state.questionIndex = index;
    this.state.noClicks = 0;
    this.state.noGone = false;

    const q = CONFIG.questions[index];
    const maxNo = CONFIG.maxNoClicks;
    const dotsHtml = CONFIG.questions
      .map((_, i) => `<span class="step-dot ${i < index ? 'is-done' : i === index ? 'is-current' : ''}"></span>`)
      .join('');
    const pipsHtml = Array.from({ length: maxNo }).map(() => `<span class="escape-pip"></span>`).join('');

    const stage = document.createElement('section');
    stage.className = 'stage';
    stage.innerHTML = `
      <div class="liquid-card question-card" id="question-card">
        <div class="step-dots" aria-label="Question ${index + 1} of ${CONFIG.questions.length}">${dotsHtml}</div>
        <p class="eyebrow glass-pill-badge">${q.eyebrow}</p>
        <h2 class="question-title">${styleQuestionText(q.id, q.text)}</h2>
        <p class="question-sub" id="question-sub">${q.subtext}</p>
        <div class="escape-meter" id="escape-meter">
          <span id="escape-label">0 / ${maxNo}</span>
          <span class="escape-pips" id="escape-pips">${pipsHtml}</span>
        </div>
        <div class="btn-row" id="btn-row">
          <button type="button" class="liquid-btn btn-yes" id="yes-btn">
            ${ICONS.heart}
            <span>${q.yesLabel}</span>
          </button>
          <span class="no-placeholder" id="no-placeholder"></span>
          <button type="button" class="liquid-btn btn-no" id="no-btn">
            <span>${q.noLabel}</span>
          </button>
        </div>
      </div>
    `;

    const card = stage.querySelector('#question-card');
    const sub = stage.querySelector('#question-sub');
    const meter = stage.querySelector('#escape-meter');
    const escapeLabel = stage.querySelector('#escape-label');
    const pips = stage.querySelectorAll('.escape-pip');
    const yesBtn = stage.querySelector('#yes-btn');
    const noBtn = stage.querySelector('#no-btn');
    const noPlaceholder = stage.querySelector('#no-placeholder');

    attachGlassTilt(card, 7);

    const pickSafeRandomPosition = (btnW, btnH) => {
      const vp = getSafeViewport();
      const pad = vp.width < 480 ? 14 : 20;
      const pillBottom = this.soundPill?.getBoundingClientRect().bottom || 56;
      const topSafe = Math.max(vp.top + pad, pillBottom + 14);
      const yesRect = yesBtn.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();

      const minX = vp.left + pad;
      const maxX = Math.max(minX, vp.left + vp.width - btnW - pad);
      const minY = topSafe;
      const maxY = Math.max(minY, vp.top + vp.height - btnH - pad);

      const overlaps = (x, y, r, buffer = 20) =>
        !(x + btnW + buffer < r.left || x - buffer > r.right || y + btnH + buffer < r.top || y - buffer > r.bottom);

      let chosen = { x: minX, y: maxY };
      for (let attempt = 0; attempt < 70; attempt++) {
        const x = minX + Math.random() * (maxX - minX);
        const y = minY + Math.random() * (maxY - minY);
        if (overlaps(x, y, yesRect, 22)) continue;
        if (attempt < 40 && overlaps(x, y, cardRect, vp.width < 480 ? -10 : -4)) continue;
        if (this.noLastPos && Math.hypot(x - this.noLastPos.x, y - this.noLastPos.y) < Math.min(vp.width, vp.height) * 0.24) continue;
        chosen = { x, y };
        break;
      }
      if (overlaps(chosen.x, chosen.y, yesRect, 10)) {
        chosen = {
          x: yesRect.left > vp.left + vp.width / 2 ? minX : maxX,
          y: yesRect.top > vp.top + vp.height / 2 ? minY : maxY,
        };
      }
      return chosen;
    };

    const handleNoClick = () => {
      if (this.state.noGone) return;
      this.state.noClicks += 1;
      const n = this.state.noClicks;
      const rect = noBtn.getBoundingClientRect();
      const cx = (rect.left + rect.width / 2) / window.innerWidth;
      const cy = (rect.top + rect.height / 2) / window.innerHeight;

      meter.classList.add('is-visible');
      escapeLabel.textContent = `${n} / ${maxNo}`;
      pips.forEach((pip, i) => pip.classList.toggle('filled', i < n));
      yesBtn.style.transform = `scale(${Math.min(1.24, 1 + n * 0.024).toFixed(3)})`;

      if (n >= maxNo) {
        this.state.noGone = true;
        spawnMicroPuffs(rect.left + rect.width / 2, rect.top + rect.height / 2, 12, ['❀', '✦', '♡', '✿']);
        this.scene.triggerBurst(cx, cy, 96, 1.5, 'celebrate');
        this.audio.playSparkle();

        noBtn.classList.add('no-vanish');
        sub.textContent = q.finalHint;
        sub.classList.remove('tease-pop');
        void sub.offsetWidth;
        sub.classList.add('tease-pop');

        setTimeout(() => {
          noBtn.remove();
          this.floatingNoBtn = null;
          noPlaceholder.classList.remove('is-active');
          yesBtn.style.transform = '';
          yesBtn.classList.add('only-left');
        }, 200);
        return;
      }

      spawnMicroPuffs(rect.left + rect.width / 2, rect.top + rect.height / 2, 6, ['❀', '✦', '✿']);
      this.scene.triggerBurst(cx, cy, 38, 1.0, 'poof');
      this.audio.playPop();

      sub.textContent = q.teases[(n - 1) % q.teases.length];
      sub.classList.remove('tease-pop');
      void sub.offsetWidth;
      sub.classList.add('tease-pop');

      noBtn.classList.remove('no-appear');
      noBtn.classList.add('no-vanish');

      setTimeout(() => {
        if (this.state.noGone || this.state.screen !== 'question' || this.state.questionIndex !== index) return;
        if (!noBtn.classList.contains('is-floating')) {
          noPlaceholder.classList.add('is-active');
          document.body.appendChild(noBtn);
          noBtn.classList.add('is-floating');
          this.floatingNoBtn = noBtn;
        }
        const nextPos = pickSafeRandomPosition(rect.width || 122, rect.height || 52);
        this.noLastPos = nextPos;
        noBtn.style.left = `${Math.round(nextPos.x)}px`;
        noBtn.style.top = `${Math.round(nextPos.y)}px`;
        noBtn.classList.remove('no-vanish');
        void noBtn.offsetWidth;
        noBtn.classList.add('no-appear');
      }, 170);
    };

    const handleYesClick = (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      spawnMicroPuffs(cx, cy, 12, ['♡', '❀', '✦', '✿']);
      this.scene.triggerBurst(cx / window.innerWidth, cy / window.innerHeight, 78, 1.4, 'celebrate');
      this.audio.playSparkle();
      this._cleanupFloatingNo();
      if (index + 1 < CONFIG.questions.length) this._showQuestion(index + 1);
      else this._showNote();
    };

    noBtn.addEventListener('click', handleNoClick);
    yesBtn.addEventListener('click', handleYesClick);

    this._swapStage(stage, 'questions');
  }

  /* ---------------------- STAGE 4: NOTE FINALE (1st Video Theme — Queen & King) ---------------------- */
  _showNote() {
    this.state.screen = 'note';

    const paragraphsHtml = CONFIG.note.paragraphs
      .map((p, i) => `<p class="note-paragraph">${styleNoteParagraph(p, i)}</p>`)
      .join('');

    const stage = document.createElement('section');
    stage.className = 'stage note-stage';
    stage.innerHTML = `
      <article class="liquid-card note-card" id="note-card">
        <div class="note-corner top-right">${SAKURA_SVG}</div>
        <div class="note-corner bottom-left">${SAKURA_SVG}</div>
        <p class="eyebrow glass-pill-badge note-eyebrow">${CONFIG.note.eyebrow}</p>
        <h2 class="note-title">${CONFIG.note.title}</h2>
        <div class="note-star-divider" aria-hidden="true"><span></span><b>✦</b><span></span></div>
        <div class="note-body">${paragraphsHtml}</div>
        <div class="note-sign" id="note-sign">
          <p class="note-closing">${CONFIG.note.closing}</p>
          <p class="note-signature">With all my heart <span class="em-plain">❤️</span></p>
        </div>
        <div class="note-actions" id="note-actions">
          <button type="button" class="liquid-btn btn-subtle" id="rewatch-btn">
            ${ICONS.play}
            <span>${CONFIG.note.rewatchLabel}</span>
          </button>
          <button type="button" class="liquid-btn btn-yes" id="replay-btn">
            ${ICONS.sparkle}
            <span>${CONFIG.note.replayLabel}</span>
          </button>
        </div>
      </article>
    `;

    attachGlassTilt(stage.querySelector('#note-card'), 5);

    stage.querySelector('#rewatch-btn').addEventListener('click', () => this._showVideo());
    stage.querySelector('#replay-btn').addEventListener('click', () => {
      this.scene.triggerBurst(0.5, 0.5, 64, 1.25, 'celebrate');
      this._showIntro();
    });

    this._swapStage(stage, 'note');

    // Grand celebratory sakura & starlight fountains flanking the Queen & King
    setTimeout(() => {
      this.scene.triggerBurst(0.24, 0.34, 54, 1.3, 'celebrate');
      spawnMicroPuffs(window.innerWidth * 0.24, window.innerHeight * 0.34, 8, ['♡', '✦', '❀']);
    }, 220);
    setTimeout(() => {
      this.scene.triggerBurst(0.76, 0.34, 54, 1.3, 'celebrate');
      spawnMicroPuffs(window.innerWidth * 0.76, window.innerHeight * 0.34, 8, ['♡', '✦', '✿']);
    }, 540);

    const paras = stage.querySelectorAll('.note-paragraph');
    paras.forEach((el, i) => setTimeout(() => el.classList.add('revealed'), 420 + i * 420));
    const signDelay = 420 + paras.length * 420 + 220;
    setTimeout(() => stage.querySelector('#note-sign')?.classList.add('revealed'), signDelay);
    setTimeout(() => stage.querySelector('#note-actions')?.classList.add('revealed'), signDelay + 340);
  }
}

new SakuraExperience();
