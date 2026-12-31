import './styles.css';
import { CONFIG } from './config.js';
import { SakuraScene } from './sakuraScene.js';
import { AmbientAudio } from './ambientAudio.js';

const SAKURA_SVG = `
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="url(#sakuraGrad)" stroke="rgba(255,255,255,0.65)" stroke-width="0.9">
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z"/>
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z" transform="rotate(72 32 32)"/>
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z" transform="rotate(144 32 32)"/>
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z" transform="rotate(216 32 32)"/>
      <path d="M32 30 C24 20 20 10 27 6 C29.5 4.8 31 8 32 10 C33 8 34.5 4.8 37 6 C44 10 40 20 32 30Z" transform="rotate(288 32 32)"/>
    </g>
    <circle cx="32" cy="32" r="4.2" fill="#ffe8be"/>
    <defs>
      <radialGradient id="sakuraGrad" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#fff8fb"/>
        <stop offset="65%" stop-color="#ffc2da"/>
        <stop offset="100%" stop-color="#ff8fb8"/>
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

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Add subtle 3D tilt + cursor-tracking liquid specular glow on desktop/pointer devices. */
function attachGlassTilt(el, maxTilt = 7) {
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
    return;
  }
  const onMove = (e) => {
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    const rx = (0.5 - py) * maxTilt;
    const ry = (px - 0.5) * maxTilt;
    el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };
  const onLeave = () => {
    el.style.transform = '';
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '20%');
  };
  el.addEventListener('pointermove', onMove, { passive: true });
  el.addEventListener('pointerleave', onLeave);
}

/** Spawn soft radial ripple inside any liquid glass button on click/tap. */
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

/** Spawn delicate floating sparkle/blossom puffs rising from any screen point. */
function spawnMicroPuffs(x, y, count = 6, glyphs = ['✦', '❀', '✿', '♡']) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'tap-puff';
    el.textContent = glyphs[i % glyphs.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
    const dist = 36 + Math.random() * 62;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 34;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.fontSize = `${11 + Math.random() * 9}px`;
    el.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    el.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    el.style.setProperty('--sc', (0.75 + Math.random() * 0.6).toFixed(2));
    el.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 260)}deg`);
    el.style.setProperty('--dur', `${(0.8 + Math.random() * 0.45).toFixed(2)}s`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1350);
  }
}

/** Return the visible viewport box (handles mobile browser chrome / URL bars cleanly). */
function getSafeViewport() {
  const vv = window.visualViewport;
  if (vv) {
    return {
      left: vv.offsetLeft,
      top: vv.offsetTop,
      width: vv.width,
      height: vv.height,
    };
  }
  return {
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

class SakuraExperience {
  constructor() {
    this.app = document.getElementById('app');
    this.scene = new SakuraScene(document.getElementById('sakura-canvas'));
    this.audio = new AmbientAudio();

    this.state = {
      screen: 'intro', // 'intro' | 'video' | 'question' | 'note'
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

    // Interactive button ripples & tap-anywhere 3D blossom bursts on open sky/pond
    attachButtonRipple(document);
    document.addEventListener('pointerdown', (e) => {
      if (this.state.screen === 'video') return;
      if (e.target.closest?.('button, .liquid-card, .sound-pill, video')) return;
      const sx = e.clientX / Math.max(1, window.innerWidth);
      const sy = e.clientY / Math.max(1, window.innerHeight);
      this.scene.triggerBurst(sx, sy, 26, 0.85, 'sakura');
      spawnMicroPuffs(e.clientX, e.clientY, 5, ['❀', '✦', '✿']);
      if (this.state.audioOn) {
        this.audio.playPop();
      }
    });

    this._renderSoundPill();
    this._showIntro();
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
      if (this.state.audioOn && this.state.screen !== 'video') {
        this.audio.playSparkle();
      }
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

  async _swapStage(nextEl, mood, leaveDelay = 360) {
    this._cleanupFloatingNo();
    this.scene.setMood(mood);

    const prev = this.currentStageEl;
    this.app.appendChild(nextEl);

    if (prev) {
      prev.classList.add('is-leaving');
      prev.classList.remove('is-active');
      setTimeout(() => prev.remove(), Math.max(leaveDelay, 460));
    }

    // Force layout flush so CSS transitions always trigger reliably
    void nextEl.offsetWidth;
    requestAnimationFrame(() => {
      nextEl.classList.add('is-active');
    });
    this.currentStageEl = nextEl;
  }

  /* ---------------------- STAGE 1: INTRO ---------------------- */
  _showIntro() {
    this.state.screen = 'intro';
    this.audio.setDucked(false);

    const stage = document.createElement('section');
    stage.className = 'stage';
    stage.innerHTML = `
      <div class="intro-content">
        <div class="sakura-emblem">${SAKURA_SVG}</div>
        <p class="eyebrow">${CONFIG.intro.eyebrow}</p>
        <h1 class="hero-title">${CONFIG.intro.title}</h1>
        <p class="hero-subtitle">${CONFIG.intro.subtitle}</p>
        <div class="cta-wrap">
          <button type="button" class="liquid-btn cta-hero" id="surprise-btn">
            ${ICONS.sparkle}
            <span>${CONFIG.intro.ctaLabel}</span>
          </button>
        </div>
      </div>
    `;

    const btn = stage.querySelector('#surprise-btn');
    btn.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      spawnMicroPuffs(cx, cy, 9, ['❀', '✦', '♡', '✿']);
      this.scene.triggerBurst(
        cx / window.innerWidth,
        cy / window.innerHeight,
        55,
        1.15,
        'celebrate'
      );
      this.audio.playSparkle();
      this._showVideo();
    });

    this._swapStage(stage, 'intro');
  }

  /* ---------------------- STAGE 2: SLIDE-UP VIDEO ---------------------- */
  _showVideo() {
    this.state.screen = 'video';
    this.audio.setDucked(true);

    const stage = document.createElement('section');
    stage.className = 'stage video-stage';
    stage.innerHTML = `
      <div class="liquid-card video-shell">
        <div class="video-header">
          <div class="video-title">
            <span style="width:22px;height:22px;display:inline-flex">${SAKURA_SVG}</span>
            <span>${CONFIG.video.title}</span>
          </div>
          <button type="button" class="liquid-btn btn-subtle" id="skip-video-btn">
            ${CONFIG.video.skipLabel} →
          </button>
        </div>
        <div class="video-frame">
          <video
            id="surprise-video"
            src="${CONFIG.video.src}"
            playsinline
            preload="auto"
          ></video>
        </div>
        <div class="video-controls">
          <button type="button" class="ctrl-icon-btn" id="play-toggle" aria-label="Play or pause">
            ${ICONS.pause}
          </button>
          <button type="button" class="ctrl-icon-btn" id="mute-toggle" aria-label="Mute or unmute">
            ${ICONS.volOn}
          </button>
          <div class="progress-track" id="progress-track" role="slider" aria-label="Video progress">
            <div class="progress-fill" id="progress-fill"></div>
          </div>
          <span class="time-label" id="time-label">0:00 / 0:00</span>
        </div>
      </div>
    `;

    const video = stage.querySelector('#surprise-video');
    const playToggle = stage.querySelector('#play-toggle');
    const muteToggle = stage.querySelector('#mute-toggle');
    const progressTrack = stage.querySelector('#progress-track');
    const progressFill = stage.querySelector('#progress-fill');
    const timeLabel = stage.querySelector('#time-label');
    const skipBtn = stage.querySelector('#skip-video-btn');

    let advanced = false;
    const finishVideo = () => {
      if (advanced) return;
      advanced = true;
      video.pause();
      this.audio.setDucked(false);
      this.scene.triggerBurst(0.5, 0.5, 64, 1.25, 'sakura');
      this._showQuestion(0);
    };

    const syncButtons = () => {
      playToggle.innerHTML = video.paused ? ICONS.play : ICONS.pause;
      muteToggle.innerHTML = video.muted ? ICONS.volOff : ICONS.volOn;
    };

    video.addEventListener('loadedmetadata', () => {
      timeLabel.textContent = `0:00 / ${formatTime(video.duration)}`;
    });

    video.addEventListener('timeupdate', () => {
      if (!video.duration) return;
      const pct = (video.currentTime / video.duration) * 100;
      progressFill.style.width = `${pct}%`;
      timeLabel.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
    });

    video.addEventListener('play', syncButtons);
    video.addEventListener('pause', syncButtons);
    video.addEventListener('volumechange', syncButtons);
    video.addEventListener('ended', finishVideo);

    playToggle.addEventListener('click', () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    });

    muteToggle.addEventListener('click', () => {
      video.muted = !video.muted;
    });

    progressTrack.addEventListener('click', (e) => {
      if (!video.duration) return;
      const rect = progressTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      video.currentTime = ratio * video.duration;
    });

    skipBtn.addEventListener('click', finishVideo);

    this._swapStage(stage, 'video', 450);

    // Trigger playback right after slide-up starts (preserves user gesture)
    video.muted = false;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback if browser enforces muted autoplay
        video.muted = true;
        video.play().catch(() => {});
      });
    }
  }

  /* ---------------------- STAGE 3: TROLL QUESTIONS ---------------------- */
  _showQuestion(index) {
    this.state.screen = 'question';
    this.state.questionIndex = index;
    this.state.noClicks = 0;
    this.state.noGone = false;

    const q = CONFIG.questions[index];
    const maxNo = CONFIG.maxNoClicks;

    const dotsHtml = CONFIG.questions
      .map(
        (_, i) =>
          `<span class="step-dot ${i < index ? 'is-done' : i === index ? 'is-current' : ''}"></span>`
      )
      .join('');

    const pipsHtml = Array.from({ length: maxNo })
      .map(() => `<span class="escape-pip"></span>`)
      .join('');

    const stage = document.createElement('section');
    stage.className = 'stage';
    stage.innerHTML = `
      <div class="liquid-card question-card" id="question-card">
        <div class="step-dots" aria-label="Question ${index + 1} of ${CONFIG.questions.length}">
          ${dotsHtml}
        </div>
        <p class="eyebrow">${q.eyebrow}</p>
        <h2 class="question-title">${q.text}</h2>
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

    attachGlassTilt(card, 6.5);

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
        !(
          x + btnW + buffer < r.left ||
          x - buffer > r.right ||
          y + btnH + buffer < r.top ||
          y - buffer > r.bottom
        );

      let chosen = { x: minX, y: maxY };
      for (let attempt = 0; attempt < 70; attempt++) {
        const x = minX + Math.random() * (maxX - minX);
        const y = minY + Math.random() * (maxY - minY);

        if (overlaps(x, y, yesRect, 22)) continue;
        // Prefer staying clear of the question card text on wider screens; allow closer edge spots on compact phones
        if (attempt < 40 && overlaps(x, y, cardRect, vp.width < 480 ? -10 : -4)) continue;
        // Ensure a visible jump from the previous spot
        if (this.noLastPos) {
          const dist = Math.hypot(x - this.noLastPos.x, y - this.noLastPos.y);
          if (dist < Math.min(vp.width, vp.height) * 0.24) continue;
        }
        chosen = { x, y };
        break;
      }

      // Guaranteed fallback clear of the Yes button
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

      // Update escape meter & cute tease text
      meter.classList.add('is-visible');
      escapeLabel.textContent = `${n} / ${maxNo}`;
      pips.forEach((pip, i) => pip.classList.toggle('filled', i < n));

      // Subtly encourage clicking Yes as No keeps escaping
      const yesScale = Math.min(1.24, 1 + n * 0.024);
      yesBtn.style.transform = `scale(${yesScale.toFixed(3)})`;

      if (n >= maxNo) {
        // 10th click: dissolve No button completely into sakura petals!
        this.state.noGone = true;
        spawnMicroPuffs(rect.left + rect.width / 2, rect.top + rect.height / 2, 10, ['❀', '✦', '♡']);
        this.scene.triggerBurst(cx, cy, 88, 1.45, 'celebrate');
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
        }, 210);
        return;
      }

      // Clicks 1..9: vanish, burst petals, teleport somewhere else, pop back in!
      spawnMicroPuffs(rect.left + rect.width / 2, rect.top + rect.height / 2, 5, ['❀', '✦', '✿']);
      this.scene.triggerBurst(cx, cy, 34, 0.95, 'poof');
      this.audio.playPop();

      const tease = q.teases[(n - 1) % q.teases.length];
      sub.textContent = tease;
      sub.classList.remove('tease-pop');
      void sub.offsetWidth;
      sub.classList.add('tease-pop');

      noBtn.classList.remove('no-appear');
      noBtn.classList.add('no-vanish');

      // Detach to document.body once so it can freely jump across the entire viewport
      setTimeout(() => {
        if (this.state.noGone || this.state.screen !== 'question' || this.state.questionIndex !== index) {
          return;
        }
        if (!noBtn.classList.contains('is-floating')) {
          noPlaceholder.classList.add('is-active');
          document.body.appendChild(noBtn);
          noBtn.classList.add('is-floating');
          this.floatingNoBtn = noBtn;
        }
        const bw = rect.width || 118;
        const bh = rect.height || 50;
        const nextPos = pickSafeRandomPosition(bw, bh);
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
      spawnMicroPuffs(cx, cy, 10, ['♡', '❀', '✦', '✿']);
      this.scene.triggerBurst(
        cx / window.innerWidth,
        cy / window.innerHeight,
        72,
        1.35,
        'celebrate'
      );
      this.audio.playSparkle();
      this._cleanupFloatingNo();

      if (index + 1 < CONFIG.questions.length) {
        this._showQuestion(index + 1);
      } else {
        this._showNote();
      }
    };

    noBtn.addEventListener('click', handleNoClick);
    yesBtn.addEventListener('click', handleYesClick);

    this._swapStage(stage, 'questions');
  }

  /* ---------------------- STAGE 4: SPECIAL NOTE FINALE ---------------------- */
  _showNote() {
    this.state.screen = 'note';

    const paragraphsHtml = CONFIG.note.paragraphs
      .map((p) => `<p class="note-paragraph">${p}</p>`)
      .join('');

    const stage = document.createElement('section');
    stage.className = 'stage note-stage';
    stage.innerHTML = `
      <article class="liquid-card note-card" id="note-card">
        <div class="note-corner top-right">${SAKURA_SVG}</div>
        <div class="note-corner bottom-left">${SAKURA_SVG}</div>
        <p class="eyebrow note-eyebrow">${CONFIG.note.eyebrow}</p>
        <h2 class="note-title">${CONFIG.note.title}</h2>
        <div class="note-divider"></div>
        <div class="note-body">
          ${paragraphsHtml}
        </div>
        <div class="note-sign" id="note-sign">
          <p class="note-closing">${CONFIG.note.closing}</p>
          <p class="note-signature">${CONFIG.note.signature}</p>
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

    attachGlassTilt(stage.querySelector('#note-card'), 4.2);

    stage.querySelector('#rewatch-btn').addEventListener('click', () => {
      this._showVideo();
    });
    stage.querySelector('#replay-btn').addEventListener('click', () => {
      this.scene.triggerBurst(0.5, 0.5, 52, 1.15, 'celebrate');
      this._showIntro();
    });

    this._swapStage(stage, 'note');

    // Grand celebratory sakura shower & floating heart sparkles
    setTimeout(() => {
      this.scene.triggerBurst(0.28, 0.32, 48, 1.25, 'celebrate');
      spawnMicroPuffs(window.innerWidth * 0.28, window.innerHeight * 0.32, 6, ['♡', '❀', '✦']);
    }, 220);
    setTimeout(() => {
      this.scene.triggerBurst(0.72, 0.36, 48, 1.25, 'celebrate');
      spawnMicroPuffs(window.innerWidth * 0.72, window.innerHeight * 0.36, 6, ['♡', '✿', '✦']);
    }, 520);

    // Gentle staggered reveal of the love note
    const paras = stage.querySelectorAll('.note-paragraph');
    paras.forEach((el, i) => {
      setTimeout(() => el.classList.add('revealed'), 450 + i * 480);
    });
    const signDelay = 450 + paras.length * 480 + 250;
    setTimeout(() => stage.querySelector('#note-sign')?.classList.add('revealed'), signDelay);
    setTimeout(() => stage.querySelector('#note-actions')?.classList.add('revealed'), signDelay + 380);
  }
}

new SakuraExperience();
