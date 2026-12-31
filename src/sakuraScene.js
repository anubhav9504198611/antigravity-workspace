import * as THREE from 'three';

const MOODS = {
  intro: {
    blossomGlow: 0.48,
    petalEmissive: new THREE.Color('#ff1493'),
    palette: ['#fff2f7', '#ffb6c1', '#ff69b4', '#ff1493', '#ffe4ee'],
    sparklePalette: ['#ffffff', '#ffb6c1', '#ff1493'],
    sparkleOpacity: 0.82,
    shootingColor: '#ffc8e2',
    windStrength: 1.05,
    heartOpacity: 0.0,
    camPos: new THREE.Vector3(0, 0.2, 10.6),
    camLook: new THREE.Vector3(0, 0.2, 0),
  },
  video: {
    blossomGlow: 0.3,
    petalEmissive: new THREE.Color('#ff69b4'),
    palette: ['#fff0f6', '#ffc2d9', '#ff7fb8', '#ffb6c1', '#ffd6e6'],
    sparklePalette: ['#fff0f6', '#ffb6c1', '#ff69b4'],
    sparkleOpacity: 0.38,
    shootingColor: '#ffb6c1',
    windStrength: 0.6,
    heartOpacity: 0.0,
    camPos: new THREE.Vector3(0, 0, 12.2),
    camLook: new THREE.Vector3(0, 0, 0),
  },
  questions: {
    blossomGlow: 0.56,
    petalEmissive: new THREE.Color('#c74dff'),
    palette: ['#f9ecff', '#e0aaff', '#ff69b4', '#ff1493', '#d08bff'],
    sparklePalette: ['#f3d1ff', '#ff85c2', '#ff1493'],
    sparkleOpacity: 0.9,
    shootingColor: '#e8b4ff',
    windStrength: 1.28,
    heartOpacity: 0.0,
    camPos: new THREE.Vector3(0, 0.3, 9.8),
    camLook: new THREE.Vector3(0, 0.2, 0),
  },
  note: {
    blossomGlow: 0.52,
    petalEmissive: new THREE.Color('#ff66b2'),
    palette: ['#ffffff', '#f4f0ff', '#ffe0ec', '#ffb6c1', '#ff1493'],
    sparklePalette: ['#ffffff', '#ffd1e3', '#ff1493'],
    sparkleOpacity: 0.92,
    shootingColor: '#ffffff',
    windStrength: 0.82,
    heartOpacity: 0.84,
    camPos: new THREE.Vector3(0, 0.25, 9.6),
    camLook: new THREE.Vector3(0, 0.35, 0),
  },
};

/** Build a curved, heart-notched 3D sakura petal geometry. */
function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.55);
  shape.bezierCurveTo(0.42, -0.35, 0.52, 0.22, 0.18, 0.52);
  shape.quadraticCurveTo(0.06, 0.46, 0, 0.34);
  shape.quadraticCurveTo(-0.06, 0.46, -0.18, 0.52);
  shape.bezierCurveTo(-0.52, 0.22, -0.42, -0.35, 0, -0.55);

  const geo = new THREE.ShapeGeometry(shape, 7);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = Math.pow(x, 2) * 0.46 - Math.sin((y + 0.5) * Math.PI) * 0.13 + x * y * 0.08;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  geo.scale(0.18, 0.22, 0.18);
  return geo;
}

/** Soft radial glow sprite texture for bokeh / magic motes / heart sparkles. */
function createGlowTexture(inner = 'rgba(255,248,252,1)', mid = 'rgba(255,105,180,0.48)') {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.24, mid);
  g.addColorStop(0.62, 'rgba(255,20,147,0.1)');
  g.addColorStop(1, 'rgba(255,20,147,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** Soft elongated shooting star streak texture. */
function createStreakTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 32;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, c.width, 0);
  g.addColorStop(0, 'rgba(255, 182, 193, 0)');
  g.addColorStop(0.64, 'rgba(255, 182, 193, 0.45)');
  g.addColorStop(0.92, 'rgba(255, 250, 254, 0.98)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.globalCompositeOperation = 'destination-in';
  const vg = ctx.createLinearGradient(0, 0, 0, c.height);
  vg.addColorStop(0, 'rgba(255,255,255,0)');
  vg.addColorStop(0.5, 'rgba(255,255,255,1)');
  vg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, c.width, c.height);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export class SakuraScene {
  constructor(canvas, { initialTier = 'balanced', onFrame = null } = {}) {
    this.canvas = canvas;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.tier = initialTier;
    this.onFrame = onFrame;
    this.moodName = 'intro';
    this._dummy = new THREE.Object3D();
    this._tmpColor = new THREE.Color();
    this._ndc = new THREE.Vector3();
    this.current = {
      blossomGlow: MOODS.intro.blossomGlow,
      petalEmissive: MOODS.intro.petalEmissive.clone(),
      sparkleOpacity: MOODS.intro.sparkleOpacity,
      windStrength: MOODS.intro.windStrength,
      camPos: MOODS.intro.camPos.clone(),
      camLook: MOODS.intro.camLook.clone(),
    };

    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this._initRenderer();
    this._initLighting();
    this._initFallingPetals();
    this._initBurstSystem();
    this._initBokehSparkles();
    this._initShootingStars();
    this._initFinaleHeartAura();
    this.setQualityTier(this.tier);
    this._bindEvents();

    this._raf = requestAnimationFrame(this._animate);
  }

  _tierConfig(tier) {
    if (tier === 'lite') return { dpr: 1.0, petals: 85, bursts: 90, stars: 1 };
    if (tier === 'balanced') return { dpr: 1.25, petals: 145, bursts: 140, stars: 2 };
    return { dpr: 1.5, petals: 230, bursts: 200, stars: 2 };
  }

  setQualityTier(tier) {
    this.tier = tier;
    const cfg = this._tierConfig(tier);
    this.activePetalCount = Math.min(this.petalCount, cfg.petals);
    this.activeBurstCount = Math.min(this.burstCount, cfg.bursts);
    this.activeStarCount = cfg.stars;
    this.petalMesh.count = this.activePetalCount;
    this.sparkles.visible = tier !== 'lite';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.dpr));
    this.renderer.setSize(window.innerWidth, Math.max(1, window.innerHeight));
  }

  _initRenderer() {
    this.scene = new THREE.Scene();

    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.aspect = w / h;
    this.isPortrait = this.aspect < 0.85;
    this.camera = new THREE.PerspectiveCamera(this._computeFov(this.aspect), this.aspect, 0.1, 120);
    this.camera.position.copy(MOODS.intro.camPos);
    this.camera.lookAt(MOODS.intro.camLook);

    // Transparent WebGL layer floating directly over the live theme videos
    const useAA = this.tier === 'high' && (window.devicePixelRatio || 1) < 2;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: useAA,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this._tierConfig(this.tier).dpr));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _computeFov(aspect) {
    if (aspect < 0.62) return 56;
    if (aspect < 0.85) return 52;
    return 48;
  }

  _initLighting() {
    this.hemi = new THREE.HemisphereLight('#ffe4f0', '#2b0d30', 1.2);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight('#fff2f8', 2.0);
    this.keyLight.position.set(-6, 10, 12);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight('#ff4da6', 2.4);
    this.rimLight.position.set(10, 8, -10);
    this.scene.add(this.rimLight);
  }

  _initFallingPetals() {
    this.petalCount = 240;
    this.activePetalCount = 240;
    this.petalGeo = createPetalGeometry();
    this.petalMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.3,
      metalness: 0.08,
      side: THREE.DoubleSide,
      emissive: MOODS.intro.petalEmissive.clone(),
      emissiveIntensity: MOODS.intro.blossomGlow,
      transparent: true,
      opacity: 0.92,
    });

    this.petalMesh = new THREE.InstancedMesh(this.petalGeo, this.petalMat, this.petalCount);
    this.petalData = [];

    for (let i = 0; i < this.petalCount; i++) {
      const layer = i < 70 ? 'foreground' : i < 340 ? 'mid' : 'distant';
      this.petalData.push({
        layer,
        x: (Math.random() - 0.5) * (layer === 'foreground' ? 14 : layer === 'mid' ? 24 : 30),
        y: Math.random() * 14 - 7,
        z:
          layer === 'foreground'
            ? 3.2 + Math.random() * 5.0
            : layer === 'mid'
              ? -4.5 + Math.random() * 7.5
              : -14 + Math.random() * 9.0,
        vx: 0.22 + Math.random() * 0.52,
        vy: -(0.35 + Math.random() * 0.72),
        vz: (Math.random() - 0.5) * 0.14,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 2.5,
        vry: (Math.random() - 0.5) * 2.2,
        vrz: (Math.random() - 0.5) * 2.0,
        scale:
          layer === 'foreground'
            ? 0.92 + Math.random() * 0.72
            : layer === 'mid'
              ? 0.58 + Math.random() * 0.65
              : 0.36 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 0.45 + Math.random() * 0.95,
        pushX: 0,
        pushY: 0,
      });
    }

    this._applyPetalPalette(MOODS.intro.palette);
    this.scene.add(this.petalMesh);
  }

  _applyPetalPalette(hexList) {
    const colors = hexList.map((h) => new THREE.Color(h));
    for (let i = 0; i < this.petalCount; i++) {
      this.petalMesh.setColorAt(i, colors[i % colors.length]);
    }
    this.petalMesh.instanceColor.needsUpdate = true;
  }

  _initBurstSystem() {
    this.burstCount = 320;
    this.burstMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#ff1493',
      emissiveIntensity: 0.88,
      roughness: 0.2,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
    });
    this.burstMesh = new THREE.InstancedMesh(this.petalGeo, this.burstMat, this.burstCount);
    this.burstData = [];
    const dummy = new THREE.Object3D();
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (let i = 0; i < this.burstCount; i++) {
      this.burstData.push({
        active: false,
        life: 0,
        maxLife: 1.5,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
        vrot: new THREE.Vector3(),
        scale: 1,
      });
      this.burstMesh.setMatrixAt(i, dummy.matrix);
      this.burstMesh.setColorAt(i, new THREE.Color('#ffb6c1'));
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
    this.burstMesh.instanceColor.needsUpdate = true;
    this.burstCursor = 0;
    this.scene.add(this.burstMesh);
  }

  _initBokehSparkles() {
    const count = 130;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.sparkleBase = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 24;
      const y = -6.5 + Math.random() * 13;
      const z = -12 + Math.random() * 18;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      this.sparkleBase.push({
        x,
        y,
        z,
        speed: 0.16 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.glowTex = createGlowTexture('rgba(255,250,253,1)', 'rgba(255,105,180,0.52)');
    this.sparkles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.36,
        map: this.glowTex,
        vertexColors: true,
        transparent: true,
        opacity: MOODS.intro.sparkleOpacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      })
    );
    this._applySparklePalette(MOODS.intro.sparklePalette);
    this.scene.add(this.sparkles);
  }

  _applySparklePalette(hexList) {
    const colAttr = this.sparkles.geometry.attributes.color;
    const cols = hexList.map((h) => new THREE.Color(h));
    for (let i = 0; i < colAttr.count; i++) {
      const c = cols[i % cols.length];
      colAttr.setXYZ(i, c.r, c.g, c.b);
    }
    colAttr.needsUpdate = true;
  }

  _initShootingStars() {
    this.streakTex = createStreakTexture();
    this.streakGeo = new THREE.PlaneGeometry(4.8, 0.12);
    this.shootingStars = [];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.streakTex,
        color: '#ffc8e2',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.streakGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.shootingStars.push({
        mesh,
        mat,
        active: false,
        cooldown: 1.5 + i * 3.8 + Math.random() * 3,
        life: 0,
        maxLife: 1.0,
        start: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        speed: 19,
      });
    }
  }

  _initFinaleHeartAura() {
    const count = 110;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffb6c1'),
      new THREE.Color('#ff1493'),
    ];
    this.heartTargets = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.27;
      const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.23 + 0.15;
      const hz = -2.2 + Math.sin(t * 2) * 0.45;
      this.heartTargets.push({ x: hx, y: hy, z: hz, phase: t * 2 + Math.random() });
      positions[i * 3] = hx;
      positions[i * 3 + 1] = hy;
      positions[i * 3 + 2] = hz;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.heartSparkles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.34,
        map: this.glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.heartSparkles);
  }

  _bindEvents() {
    this._onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      this.aspect = w / h;
      this.isPortrait = this.aspect < 0.85;
      this.camera.aspect = this.aspect;
      this.camera.fov = this._computeFov(this.aspect);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this._tierConfig(this.tier).dpr));
    };
    this._onPointerMove = (e) => {
      this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    };
    this._onTouchMove = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      this.pointer.set((t.clientX / window.innerWidth) * 2 - 1, -(t.clientY / window.innerHeight) * 2 + 1);
    };
    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('touchmove', this._onTouchMove, { passive: true });
  }

  setMood(name) {
    if (!MOODS[name] || name === this.moodName) return;
    this.moodName = name;
    const m = MOODS[name];
    this._applyPetalPalette(m.palette);
    this._applySparklePalette(m.sparklePalette);
    this.shootingStars.forEach((s) => s.mat.color.set(m.shootingColor));
    this.burstMat.emissive.set(name === 'questions' ? '#d94dff' : '#ff1493');
  }

  triggerBurst(screenX = 0.5, screenY = 0.5, count = 36, intensity = 1.0, style = 'sakura') {
    const cap = this.tier === 'lite' ? Math.min(count, 20) : this.tier === 'balanced' ? Math.min(count, 34) : Math.min(count, 56);
    this._ndc.set(screenX * 2 - 1, -(screenY * 2 - 1), 0.5);
    this._ndc.unproject(this.camera);
    const dir = this._ndc.sub(this.camera.position).normalize();
    const ox = this.camera.position.x + dir.x * 5.2;
    const oy = this.camera.position.y + dir.y * 5.2;
    const oz = this.camera.position.z + dir.z * 5.2;

    const palettes = {
      sakura: ['#ffffff', '#ffb6c1', '#ff69b4', '#ff1493'],
      celebrate: ['#ffffff', '#ffe0f0', '#ffb6c1', '#ff1493', '#d94dff'],
      poof: ['#ffffff', '#ffd0e6', '#c77dff', '#ff69b4'],
    };
    const pal = palettes[style] || palettes.sakura;

    for (let i = 0; i < cap; i++) {
      const slot = this.burstCursor;
      this.burstCursor = (this.burstCursor + 1) % this.burstCount;
      const b = this.burstData[slot];
      const angle = (Math.PI * 2 * i) / cap + (Math.random() - 0.5) * 0.45;
      const speed = (1.8 + Math.random() * 4.2) * intensity;
      b.active = true;
      b.life = 0;
      b.maxLife = 1.15 + Math.random() * 0.9;
      b.pos.set(ox, oy, oz);
      b.vel.set(
        Math.cos(angle) * speed,
        Math.sin(angle) * speed * 0.9 + (style === 'celebrate' ? 1.8 : 0.85),
        (Math.random() - 0.5) * 2.8 * intensity
      );
      b.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      b.vrot.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
      b.scale = (0.76 + Math.random() * 0.9) * (style === 'celebrate' ? 1.18 : 1.0);
      this._tmpColor.set(pal[i % pal.length]);
      this.burstMesh.setColorAt(slot, this._tmpColor);
    }
    this.burstMesh.instanceColor.needsUpdate = true;
  }

  _animate = () => {
    this._raf = requestAnimationFrame(this._animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.onFrame?.();

    // Pause heavy 3D updates while a foreground video player is open so videos stay silky 60fps
    if (this.moodName === 'video') {
      return;
    }

    const speedFactor = this.reducedMotion ? 0.35 : 1.0;
    this.elapsed += dt * speedFactor;

    const target = MOODS[this.moodName];
    const k = 1 - Math.exp(-dt * 2.2);
    this.current.blossomGlow = THREE.MathUtils.lerp(this.current.blossomGlow, target.blossomGlow, k);
    this.current.petalEmissive.lerp(target.petalEmissive, k);
    this.current.sparkleOpacity = THREE.MathUtils.lerp(this.current.sparkleOpacity, target.sparkleOpacity, k);
    this.current.windStrength = THREE.MathUtils.lerp(this.current.windStrength, target.windStrength, k);
    this.current.camPos.lerp(target.camPos, 1 - Math.exp(-dt * 1.4));
    this.current.camLook.lerp(target.camLook, 1 - Math.exp(-dt * 1.4));

    this.petalMat.emissive.copy(this.current.petalEmissive);
    this.petalMat.emissiveIntensity = this.current.blossomGlow;
    this.sparkles.material.opacity = this.current.sparkleOpacity;

    // Gentle camera parallax
    this.smoothPointer.lerp(this.pointer, 1 - Math.exp(-dt * 3.8));
    this.camera.position.set(
      this.current.camPos.x + this.smoothPointer.x * (this.isPortrait ? 0.3 : 0.55),
      this.current.camPos.y + this.smoothPointer.y * (this.isPortrait ? 0.2 : 0.32),
      this.current.camPos.z
    );
    this.camera.lookAt(
      this.current.camLook.x + this.smoothPointer.x * 0.14,
      this.current.camLook.y + this.smoothPointer.y * 0.08,
      this.current.camLook.z
    );

    // Dreamy falling & swirling 3D sakura petals (zero per-frame allocations)
    const windGust = (0.85 + Math.sin(this.elapsed * 0.52) * 0.45) * this.current.windStrength;
    const dummy = this._dummy;
    const pxWorld = this.smoothPointer.x * 7.2;
    const pyWorld = this.smoothPointer.y * 4.4;

    for (let i = 0; i < this.activePetalCount; i++) {
      const p = this.petalData[i];
      p.x += (p.vx * windGust + Math.sin(this.elapsed * 1.2 + p.phase) * p.swayAmp + p.pushX) * dt;
      p.y += (p.vy + Math.cos(this.elapsed * 1.5 + p.phase) * 0.16 + p.pushY) * dt;
      p.z += (p.vz + Math.sin(this.elapsed * 0.8 + p.phase) * 0.12) * dt;

      const dx = p.x - pxWorld;
      const dy = p.y - pyWorld;
      const dSq = dx * dx + dy * dy;
      if (dSq < 6.5 && dSq > 0.01) {
        const force = (1 - dSq / 6.5) * 2.2 * dt;
        p.pushX += (dx / Math.sqrt(dSq)) * force;
        p.pushY += (dy / Math.sqrt(dSq)) * force;
      }
      p.pushX *= 0.93;
      p.pushY *= 0.93;

      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;
      p.rz += p.vrz * dt;

      if (p.y < -7.2) {
        p.y = 7.4 + Math.random() * 2.8;
        p.x = (Math.random() - 0.58) * (p.layer === 'foreground' ? 14 : 24);
        p.pushX = 0;
        p.pushY = 0;
      }
      if (p.x > 14.5) p.x = -14.5;

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      this.petalMesh.setMatrixAt(i, dummy.matrix);
    }
    this.petalMesh.instanceMatrix.needsUpdate = true;

    // Update interactive burst petals
    let burstDirty = false;
    for (let i = 0; i < this.burstCount; i++) {
      const b = this.burstData[i];
      if (!b.active) continue;
      burstDirty = true;
      b.life += dt;
      if (b.life >= b.maxLife) {
        b.active = false;
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        this.burstMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const progress = b.life / b.maxLife;
      b.vel.multiplyScalar(0.955);
      b.vel.y -= 1.4 * dt;
      b.pos.addScaledVector(b.vel, dt);
      b.rot.x += b.vrot.x * dt;
      b.rot.y += b.vrot.y * dt;
      b.rot.z += b.vrot.z * dt;
      const s = b.scale * (progress < 0.14 ? progress / 0.14 : 1 - Math.pow((progress - 0.14) / 0.86, 1.45));
      dummy.position.copy(b.pos);
      dummy.rotation.copy(b.rot);
      dummy.scale.setScalar(Math.max(0.001, s));
      dummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, dummy.matrix);
    }
    if (burstDirty) this.burstMesh.instanceMatrix.needsUpdate = true;

    // Upward drifting luminous bokeh motes (skipped in lite mode)
    if (this.sparkles.visible) {
      const spPos = this.sparkles.geometry.attributes.position;
      for (let i = 0; i < this.sparkleBase.length; i++) {
        const sb = this.sparkleBase[i];
        const y = ((sb.y + 7.0 + this.elapsed * sb.speed) % 14.0) - 7.0;
        const x = sb.x + Math.sin(this.elapsed * 0.55 + sb.phase) * 0.65;
        spPos.setXYZ(i, x, y, sb.z);
      }
      spPos.needsUpdate = true;
    }

    // Shooting stars across night sky
    const starLimit = Math.min(this.shootingStars.length, this.activeStarCount || 2);
    for (let i = 0; i < starLimit; i++) {
      const st = this.shootingStars[i];
      if (!st.active) {
        st.cooldown -= dt;
        if (st.cooldown <= 0 && !this.reducedMotion) {
          st.active = true;
          st.life = 0;
          st.maxLife = 0.85 + Math.random() * 0.5;
          st.speed = 18 + Math.random() * 9;
          st.start.set(-14 + Math.random() * 14, 3.5 + Math.random() * 3.8, -14 - Math.random() * 8);
          st.dir.set(0.92, -0.34, 0.06).normalize();
          st.mesh.rotation.z = Math.atan2(st.dir.y, st.dir.x);
          st.mesh.visible = true;
        }
      } else {
        st.life += dt;
        const p = st.life / st.maxLife;
        if (p >= 1) {
          st.active = false;
          st.mesh.visible = false;
          st.cooldown = 4.2 + Math.random() * 6.5;
        } else {
          st.mesh.position.copy(st.start).addScaledVector(st.dir, st.life * st.speed);
          const fade = Math.sin(p * Math.PI);
          st.mat.opacity = fade * (this.moodName === 'video' ? 0.25 : 0.88);
          st.mesh.scale.set(0.85 + fade * 0.48, 0.9 + fade * 0.35, 1);
        }
      }
    }

    // Glowing heart-starlight aura shimmering softly around the Queen & King finale card
    this.heartSparkles.material.opacity = THREE.MathUtils.lerp(
      this.heartSparkles.material.opacity,
      target.heartOpacity,
      1 - Math.exp(-dt * 1.45)
    );
    if (this.heartSparkles.material.opacity > 0.01) {
      const hp = this.heartSparkles.geometry.attributes.position;
      const pulse = 1.0 + Math.sin(this.elapsed * 1.65) * 0.045;
      for (let i = 0; i < this.heartTargets.length; i++) {
        const ht = this.heartTargets[i];
        hp.setXYZ(
          i,
          ht.x * pulse + Math.sin(this.elapsed * 1.9 + ht.phase) * 0.09,
          (ht.y - 0.15) * pulse + 0.15 + Math.cos(this.elapsed * 1.5 + ht.phase) * 0.07,
          ht.z
        );
      }
      hp.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('orientationchange', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('touchmove', this._onTouchMove);
    this.glowTex?.dispose();
    this.streakTex?.dispose();
    this.streakGeo?.dispose();
    this.heartSparkles?.geometry?.dispose();
    this.heartSparkles?.material?.dispose();
    this.renderer.dispose();
  }
}
