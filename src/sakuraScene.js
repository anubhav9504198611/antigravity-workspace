import * as THREE from 'three';

const MOODS = {
  intro: {
    zenith: new THREE.Color('#19112b'),
    mid: new THREE.Color('#4d264f'),
    horizon: new THREE.Color('#f4a6b8'),
    ground: new THREE.Color('#160d20'),
    fog: new THREE.Color('#3b1f3f'),
    fogDensity: 0.022,
    moonGlow: 1.0,
    keyIntensity: 1.9,
    rimIntensity: 2.2,
    blossomGlow: 0.24,
    camPos: new THREE.Vector3(0, 1.45, 11.2),
    camLook: new THREE.Vector3(0, 2.35, 0),
    windStrength: 1.0,
    exposure: 1.08,
  },
  video: {
    zenith: new THREE.Color('#10091c'),
    mid: new THREE.Color('#2c1534'),
    horizon: new THREE.Color('#a35c79'),
    ground: new THREE.Color('#0c0714'),
    fog: new THREE.Color('#211026'),
    fogDensity: 0.028,
    moonGlow: 0.65,
    keyIntensity: 1.2,
    rimIntensity: 1.4,
    blossomGlow: 0.14,
    camPos: new THREE.Vector3(0.4, 1.1, 13.0),
    camLook: new THREE.Vector3(0, 2.0, 0),
    windStrength: 0.55,
    exposure: 0.9,
  },
  questions: {
    zenith: new THREE.Color('#1f1232'),
    mid: new THREE.Color('#642c5c'),
    horizon: new THREE.Color('#ffb5c2'),
    ground: new THREE.Color('#1a0e25'),
    fog: new THREE.Color('#4e254c'),
    fogDensity: 0.02,
    moonGlow: 1.15,
    keyIntensity: 2.1,
    rimIntensity: 2.5,
    blossomGlow: 0.29,
    camPos: new THREE.Vector3(-0.35, 1.8, 9.7),
    camLook: new THREE.Vector3(0, 2.55, -0.5),
    windStrength: 1.2,
    exposure: 1.12,
  },
  note: {
    zenith: new THREE.Color('#221132'),
    mid: new THREE.Color('#70305a'),
    horizon: new THREE.Color('#f6b4b8'),
    ground: new THREE.Color('#1a0e24'),
    fog: new THREE.Color('#522649'),
    fogDensity: 0.022,
    moonGlow: 0.95,
    keyIntensity: 2.2,
    rimIntensity: 2.6,
    blossomGlow: 0.34,
    camPos: new THREE.Vector3(0, 2.05, 9.1),
    camLook: new THREE.Vector3(0, 3.0, -1.2),
    windStrength: 0.9,
    exposure: 1.12,
  },
};

/** Build a curved, notched sakura petal geometry. */
function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.55);
  shape.bezierCurveTo(0.42, -0.35, 0.52, 0.22, 0.18, 0.52);
  // Iconic soft heart-notch at tip of sakura petal
  shape.quadraticCurveTo(0.06, 0.46, 0, 0.34);
  shape.quadraticCurveTo(-0.06, 0.46, -0.18, 0.52);
  shape.bezierCurveTo(-0.52, 0.22, -0.42, -0.35, 0, -0.55);

  const geo = new THREE.ShapeGeometry(shape, 7);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Gentle organic cup & wave curve so petals catch light in 3D
    const z = Math.pow(x, 2) * 0.42 - Math.sin((y + 0.5) * Math.PI) * 0.12 + x * y * 0.08;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  geo.scale(0.18, 0.21, 0.18);
  return geo;
}

/** Build a fuller 5-petal blossom flower cluster for the cherry trees. */
function createBlossomClusterGeometry() {
  const petal = createPetalGeometry();
  petal.scale(2.1, 2.1, 2.1);

  const pPos = petal.attributes.position.array;
  const pNorm = petal.attributes.normal.array;
  const pIdx = petal.index ? petal.index.array : null;

  const vertsPerPetal = pPos.length / 3;
  const idxPerPetal = pIdx ? pIdx.length : vertsPerPetal;
  const totalPetals = 5;

  const positions = new Float32Array(pPos.length * totalPetals);
  const normals = new Float32Array(pNorm.length * totalPetals);
  const indices = new Uint32Array(idxPerPetal * totalPetals);

  const mat = new THREE.Matrix4();
  const nMat = new THREE.Matrix3();
  const v = new THREE.Vector3();

  for (let p = 0; p < totalPetals; p++) {
    const angle = (p / totalPetals) * Math.PI * 2;
    mat.identity()
      .multiply(new THREE.Matrix4().makeRotationZ(angle))
      .multiply(new THREE.Matrix4().makeTranslation(0, 0.16, 0))
      .multiply(new THREE.Matrix4().makeRotationX(-0.32));
    nMat.getNormalMatrix(mat);

    const vOffset = p * vertsPerPetal;
    for (let i = 0; i < vertsPerPetal; i++) {
      v.set(pPos[i * 3], pPos[i * 3 + 1], pPos[i * 3 + 2]).applyMatrix4(mat);
      positions[(vOffset + i) * 3] = v.x;
      positions[(vOffset + i) * 3 + 1] = v.y;
      positions[(vOffset + i) * 3 + 2] = v.z;

      v.set(pNorm[i * 3], pNorm[i * 3 + 1], pNorm[i * 3 + 2]).applyMatrix3(nMat).normalize();
      normals[(vOffset + i) * 3] = v.x;
      normals[(vOffset + i) * 3 + 1] = v.y;
      normals[(vOffset + i) * 3 + 2] = v.z;
    }

    const iOffset = p * idxPerPetal;
    for (let i = 0; i < idxPerPetal; i++) {
      indices[iOffset + i] = (pIdx ? pIdx[i] : i) + vOffset;
    }
  }

  const cluster = new THREE.BufferGeometry();
  cluster.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  cluster.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  cluster.setIndex(new THREE.BufferAttribute(indices, 1));
  return cluster;
}

/** Tapered organic tube along a 3D curve for realistic bark branches. */
function createTaperedBranch(points, rStart, rEnd, tubularSegs = 22, radialSegs = 8) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1, radialSegs, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, center);
    const radius = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85));
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(radius).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return { geo, curve };
}

/** Soft radial glow texture for bokeh / lanterns / moon sparkles. */
function createGlowTexture(inner = 'rgba(255,244,248,1)', mid = 'rgba(255,180,210,0.45)') {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(0.65, 'rgba(255,145,190,0.08)');
  g.addColorStop(1, 'rgba(255,145,190,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** Soft warm paper texture for glowing Japanese lanterns. */
function createLanternPaperTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 96;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#ff98b6');
  g.addColorStop(0.25, '#ffd0be');
  g.addColorStop(0.55, '#fff3dc');
  g.addColorStop(0.85, '#ffbe9c');
  g.addColorStop(1, '#e87e9e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  // Subtle bamboo ribs
  ctx.fillStyle = 'rgba(130, 52, 74, 0.16)';
  for (let y = 14; y < c.height; y += 16) {
    ctx.fillRect(0, y, c.width, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Elongated soft streak texture for delicate shooting stars. */
function createStreakTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 32;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, c.width, 0);
  g.addColorStop(0, 'rgba(255, 220, 238, 0)');
  g.addColorStop(0.68, 'rgba(255, 232, 244, 0.42)');
  g.addColorStop(0.92, 'rgba(255, 250, 252, 0.96)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // Soft vertical falloff so the streak is razor-delicate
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

/** Soft translucent diagonal moonlight shaft texture. */
function createMoonShaftTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  const hg = ctx.createLinearGradient(0, 0, c.width, 0);
  hg.addColorStop(0, 'rgba(255, 214, 232, 0)');
  hg.addColorStop(0.45, 'rgba(255, 228, 240, 0.14)');
  hg.addColorStop(0.55, 'rgba(255, 234, 242, 0.16)');
  hg.addColorStop(1, 'rgba(255, 214, 232, 0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.globalCompositeOperation = 'destination-in';
  const vg = ctx.createLinearGradient(0, 0, 0, c.height);
  vg.addColorStop(0, 'rgba(255,255,255,0.95)');
  vg.addColorStop(0.65, 'rgba(255,255,255,0.35)');
  vg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, c.width, c.height);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** Build a seeded deterministic RNG so the trees always look gracefully balanced. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class SakuraScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.moodName = 'intro';
    this.currentMood = {
      zenith: MOODS.intro.zenith.clone(),
      mid: MOODS.intro.mid.clone(),
      horizon: MOODS.intro.horizon.clone(),
      ground: MOODS.intro.ground.clone(),
      fog: MOODS.intro.fog.clone(),
      fogDensity: MOODS.intro.fogDensity,
      moonGlow: MOODS.intro.moonGlow,
      keyIntensity: MOODS.intro.keyIntensity,
      rimIntensity: MOODS.intro.rimIntensity,
      blossomGlow: MOODS.intro.blossomGlow,
      camPos: MOODS.intro.camPos.clone(),
      camLook: MOODS.intro.camLook.clone(),
      windStrength: MOODS.intro.windStrength,
      exposure: MOODS.intro.exposure,
    };

    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);
    this.pointerWorld = new THREE.Vector3(0, 2, 0);
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this._initRenderer();
    this._initSkyDome();
    this._initLighting();
    this._initEnvironment();
    this._initTrees();
    this._initLanterns();
    this._initMoonShafts();
    this._initPondRipples();
    this._initShootingStars();
    this._initFallingPetals();
    this._initBurstSystem();
    this._initBokehSparkles();
    this._initFinaleHeartSparkles();
    this._bindEvents();

    this._raf = requestAnimationFrame(this._animate);
  }

  _initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(MOODS.intro.fog.getHex(), MOODS.intro.fogDensity);

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.aspect = w / Math.max(1, h);
    this.isPortrait = this.aspect < 0.85;
    const fov = this._computeFov(this.aspect);

    this.camera = new THREE.PerspectiveCamera(fov, this.aspect, 0.1, 140);
    this.camera.position.copy(MOODS.intro.camPos);
    this.camera.lookAt(MOODS.intro.camLook);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = MOODS.intro.exposure;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _computeFov(aspect) {
    if (aspect < 0.62) return 58;
    if (aspect < 0.85) return 54;
    if (aspect < 1.15) return 50;
    return 48;
  }

  _getResponsiveCamOffset() {
    // Pull back slightly on portrait phones & tablets so the sweeping sakura tree + moon stay framed
    if (this.aspect < 0.62) return { zAdd: 3.4, xShift: -0.9, yShift: 0.35 };
    if (this.aspect < 0.85) return { zAdd: 2.3, xShift: -0.55, yShift: 0.2 };
    if (this.aspect < 1.15) return { zAdd: 1.0, xShift: -0.2, yShift: 0.08 };
    return { zAdd: 0, xShift: 0, yShift: 0 };
  }

  _initSkyDome() {
    const geo = new THREE.SphereGeometry(72, 48, 32);
    this.skyUniforms = {
      uTime: { value: 0 },
      uZenith: { value: MOODS.intro.zenith.clone() },
      uMid: { value: MOODS.intro.mid.clone() },
      uHorizon: { value: MOODS.intro.horizon.clone() },
      uGround: { value: MOODS.intro.ground.clone() },
      uMoonDir: { value: new THREE.Vector3(0.32, 0.34, -0.88).normalize() },
      uMoonGlow: { value: MOODS.intro.moonGlow },
    };

    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        uniform vec3 uMoonDir;
        uniform float uMoonGlow;
        varying vec3 vDir;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.05;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;

          vec3 col;
          if (h >= 0.0) {
            float t1 = smoothstep(0.0, 0.28, h);
            float t2 = smoothstep(0.22, 0.85, h);
            col = mix(uHorizon, uMid, t1);
            col = mix(col, uZenith, t2);
          } else {
            col = mix(uHorizon * 0.72, uGround, smoothstep(0.0, -0.35, h));
          }

          // Luminous dreamy cloud wisps catching horizon sakura glow
          if (h > -0.02) {
            vec2 cuv = d.xz / (max(h, 0.06) + 0.18) * 1.35 + vec2(uTime * 0.008, uTime * 0.002);
            float cloud = fbm(cuv);
            float cloudMask = smoothstep(0.46, 0.82, cloud) * smoothstep(0.0, 0.24, h) * smoothstep(0.85, 0.18, h);
            vec3 cloudCol = mix(uHorizon * 1.15, vec3(1.0, 0.88, 0.92), 0.35);
            col = mix(col, cloudCol, cloudMask * 0.34);
          }

          // Radiant pearl moon with soft romantic atmospheric halo
          float moonDot = max(dot(d, normalize(uMoonDir)), 0.0);
          float moonHaloWide = pow(moonDot, 6.0) * 0.38 * uMoonGlow;
          float moonHaloMid = pow(moonDot, 28.0) * 0.55 * uMoonGlow;
          float moonDisc = smoothstep(0.9965, 0.9979, moonDot);
          col += mix(vec3(1.0, 0.78, 0.86), vec3(1.0, 0.95, 0.9), 0.55) * (moonHaloWide + moonHaloMid);
          col = mix(col, vec3(1.0, 0.97, 0.95), moonDisc * 0.96);

          // Delicate circular twinkling stars high above the horizon
          if (h > 0.14) {
            vec2 sCoord = d.xz / (h + 0.28) * 58.0;
            vec2 starCell = floor(sCoord);
            vec2 starF = fract(sCoord) - 0.5;
            float st = hash(starCell);
            if (st > 0.945) {
              vec2 jitter = vec2(hash(starCell + 13.7), hash(starCell + 41.2)) - 0.5;
              float dist = length(starF - jitter * 0.55);
              float starShape = smoothstep(0.16, 0.015, dist);
              float twinkle = 0.55 + 0.45 * sin(uTime * (2.0 + st * 4.5) + st * 120.0);
              float starAlpha = smoothstep(0.14, 0.48, h) * (1.0 - smoothstep(0.955, 0.995, moonDot));
              col += vec3(1.0, 0.94, 0.98) * starShape * twinkle * starAlpha * 1.1;
            }
          }

          // Soft atmospheric horizon mist softening the pond-to-sky seam
          float mist = exp(-pow((h + 0.015) * 9.5, 2.0));
          col = mix(col, mix(uHorizon, uMid, 0.28), mist * 0.42);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.skyDome = new THREE.Mesh(geo, mat);
    this.scene.add(this.skyDome);
  }

  _initLighting() {
    this.hemiLight = new THREE.HemisphereLight('#ffd8e8', '#301733', 0.95);
    this.scene.add(this.hemiLight);

    // Warm rose-gold backlight matching the moon/horizon
    this.rimLight = new THREE.DirectionalLight('#ffb8cc', MOODS.intro.rimIntensity);
    this.rimLight.position.set(12, 10, -18);
    this.scene.add(this.rimLight);

    // Soft pearl front-left fill so petals & blossoms gleam cleanly
    this.keyLight = new THREE.DirectionalLight('#ffeef4', MOODS.intro.keyIntensity);
    this.keyLight.position.set(-8, 12, 11);
    this.scene.add(this.keyLight);

    // Subtle warm pink bounce light beneath the hero sakura canopy
    this.canopyBounce = new THREE.PointLight('#ff96bd', 1.6, 22, 1.6);
    this.canopyBounce.position.set(-3.2, 4.5, 1.2);
    this.scene.add(this.canopyBounce);
  }

  _initEnvironment() {
    // Reflective tranquil twilight pond surface
    const waterGeo = new THREE.PlaneGeometry(110, 110, 48, 48);
    this.waterUniforms = {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color('#1d1026') },
      uReflectColor: { value: new THREE.Color('#f7aec2') },
      uFogColor: { value: MOODS.intro.fog.clone() },
      uMoonDir: { value: new THREE.Vector3(0.32, 0.34, -0.88).normalize() },
    };
    const waterMat = new THREE.ShaderMaterial({
      uniforms: this.waterUniforms,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorldPos;
        void main() {
          vec3 p = position;
          p.z += sin(p.x * 0.45 + uTime * 0.8) * 0.04 + cos(p.y * 0.55 - uTime * 0.65) * 0.03;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uBaseColor;
        uniform vec3 uReflectColor;
        uniform vec3 uFogColor;
        uniform vec3 uMoonDir;
        varying vec3 vWorldPos;

        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float dist = length(vWorldPos.xz);
          float ripple1 = sin(vWorldPos.x * 1.45 + uTime * 1.05 + sin(vWorldPos.z * 0.7) * 1.8);
          float ripple2 = cos(vWorldPos.z * 1.85 - uTime * 0.85 + cos(vWorldPos.x * 0.65) * 1.5);
          float ripple = (ripple1 * 0.55 + ripple2 * 0.45) * 0.04;
          vec3 normal = normalize(vec3(ripple, 1.0, ripple * 0.8));
          float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);

          vec3 reflDir = reflect(-viewDir, normal);
          float moonPath = pow(max(dot(normalize(vec3(reflDir.x, max(reflDir.y, 0.05), reflDir.z)), normalize(uMoonDir)), 0.0), 18.0);
          // Organic non-grid shimmer along the moon path only
          float wA = sin(vWorldPos.x * 2.9 + vWorldPos.z * 1.4 + uTime * 1.9);
          float wB = cos(vWorldPos.x * 1.7 - vWorldPos.z * 3.1 - uTime * 1.45);
          float wC = sin(vWorldPos.x * 5.2 + vWorldPos.z * 4.3 + uTime * 2.6);
          float organicSparkle = pow(max(wA * 0.4 + wB * 0.4 + wC * 0.2, 0.0), 6.0);

          float distFade = smoothstep(54.0, 6.0, dist);
          float horizonBlend = smoothstep(14.0, 48.0, dist);
          vec3 col = mix(uBaseColor, uReflectColor * 0.5, fresnel * 0.65 * distFade);
          col += mix(uReflectColor, vec3(1.0, 0.94, 0.96), 0.55) * moonPath * (0.9 + organicSparkle * 1.1);
          // Fade water edge smoothly into the horizon mist color
          vec3 mistColor = mix(uReflectColor, uFogColor, 0.34);
          col = mix(col, mistColor, horizonBlend * 0.95);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -2.0;
    this.scene.add(water);

    // Sculpted mossy silhouette hill anchoring the hero cherry tree
    const moundGeo = new THREE.SphereGeometry(5.6, 36, 20);
    moundGeo.scale(1.65, 0.34, 1.15);
    const moundMat = new THREE.MeshStandardMaterial({
      color: '#1b1122',
      roughness: 0.96,
      metalness: 0.05,
    });
    const leftMound = new THREE.Mesh(moundGeo, moundMat);
    leftMound.position.set(-6.4, -2.15, -2.6);
    this.scene.add(leftMound);

    const rightMound = new THREE.Mesh(moundGeo, moundMat);
    rightMound.scale.set(0.88, 0.8, 0.85);
    rightMound.position.set(8.2, -2.35, -9.2);
    this.scene.add(rightMound);
  }

  _initTrees() {
    this.treeGroup = new THREE.Group();
    this.scene.add(this.treeGroup);

    this.barkMat = new THREE.MeshStandardMaterial({
      color: '#2d1c27',
      roughness: 0.92,
      metalness: 0.06,
      emissive: '#180c15',
      emissiveIntensity: 0.35,
    });

    this.blossomGeo = createBlossomClusterGeometry();
    this.blossomMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.52,
      metalness: 0.02,
      side: THREE.DoubleSide,
      emissive: '#ff8fb8',
      emissiveIntensity: MOODS.intro.blossomGlow,
    });

    const blossomAnchors = [];
    const rand = mulberry32(20261231);

    const addBranchTree = (branches, clusterPerPoint) => {
      branches.forEach(({ pts, r0, r1, bloom }) => {
        const { geo, curve } = createTaperedBranch(pts, r0, r1);
        const mesh = new THREE.Mesh(geo, this.barkMat);
        this.treeGroup.add(mesh);

        if (bloom) {
          const samples = bloom.samples ?? 16;
          const tMin = bloom.tMin ?? 0.3;
          const spread = bloom.spread ?? 0.8;
          for (let i = 0; i < samples; i++) {
            const t = THREE.MathUtils.lerp(tMin, 1.0, i / Math.max(1, samples - 1));
            const p = curve.getPointAt(t);
            const count = Math.round(clusterPerPoint * (0.65 + t * 0.7));
            for (let k = 0; k < count; k++) {
              const theta = rand() * Math.PI * 2;
              const phi = Math.acos(2 * rand() - 1);
              const rad = Math.pow(rand(), 0.55) * spread * (0.75 + t * 0.45);
              blossomAnchors.push({
                pos: new THREE.Vector3(
                  p.x + Math.sin(phi) * Math.cos(theta) * rad,
                  p.y + Math.cos(phi) * rad * 0.62 + 0.12,
                  p.z + Math.sin(phi) * Math.sin(theta) * rad
                ),
                scale: 0.42 + rand() * 0.58,
                rot: new THREE.Euler(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2),
                phase: rand() * Math.PI * 2,
                colorPick: rand(),
              });
            }
          }
        }
      });
    };

    // Hero Left Sakura Tree sweeping gracefully across the upper sky frame
    addBranchTree(
      [
        // Main curving trunk
        {
          pts: [
            new THREE.Vector3(-6.7, -2.0, -2.2),
            new THREE.Vector3(-6.1, 0.2, -1.7),
            new THREE.Vector3(-5.0, 2.5, -1.0),
            new THREE.Vector3(-3.3, 4.4, -0.4),
            new THREE.Vector3(-0.6, 5.55, 0.15),
          ],
          r0: 0.52,
          r1: 0.11,
          bloom: { samples: 12, tMin: 0.55, spread: 1.05 },
        },
        // Sweeping dramatic canopy bough crossing over top-right
        {
          pts: [
            new THREE.Vector3(-3.5, 4.15, -0.5),
            new THREE.Vector3(-1.3, 4.9, 0.35),
            new THREE.Vector3(1.5, 5.05, 0.8),
            new THREE.Vector3(4.1, 4.5, 1.1),
          ],
          r0: 0.2,
          r1: 0.045,
          bloom: { samples: 18, tMin: 0.18, spread: 0.95 },
        },
        // Upper crown branch reaching high left
        {
          pts: [
            new THREE.Vector3(-4.9, 2.8, -1.0),
            new THREE.Vector3(-6.4, 4.6, -1.3),
            new THREE.Vector3(-7.4, 6.0, -1.1),
          ],
          r0: 0.22,
          r1: 0.05,
          bloom: { samples: 14, tMin: 0.28, spread: 1.15 },
        },
        // Lower foreground framing branch reaching gently into left-mid
        {
          pts: [
            new THREE.Vector3(-5.5, 1.9, -1.2),
            new THREE.Vector3(-4.0, 2.85, 0.4),
            new THREE.Vector3(-2.6, 2.65, 1.5),
          ],
          r0: 0.15,
          r1: 0.04,
          bloom: { samples: 10, tMin: 0.35, spread: 0.72 },
        },
        // Secondary trailing fork near crown
        {
          pts: [
            new THREE.Vector3(-1.4, 4.95, 0.2),
            new THREE.Vector3(0.4, 6.25, -0.3),
            new THREE.Vector3(2.4, 6.5, -0.2),
          ],
          r0: 0.12,
          r1: 0.035,
          bloom: { samples: 13, tMin: 0.2, spread: 0.92 },
        },
        // Delicate drooping right tip
        {
          pts: [
            new THREE.Vector3(2.0, 4.9, 0.9),
            new THREE.Vector3(3.4, 3.85, 1.6),
            new THREE.Vector3(4.5, 3.45, 2.0),
          ],
          r0: 0.09,
          r1: 0.025,
          bloom: { samples: 9, tMin: 0.1, spread: 0.68 },
        },
      ],
      6
    );

    // Distant Right Sakura Tree for cinematic depth parallax
    addBranchTree(
      [
        {
          pts: [
            new THREE.Vector3(8.1, -2.0, -9.0),
            new THREE.Vector3(7.4, 0.7, -8.5),
            new THREE.Vector3(6.2, 3.0, -7.8),
            new THREE.Vector3(4.5, 4.6, -7.0),
          ],
          r0: 0.42,
          r1: 0.08,
          bloom: { samples: 10, tMin: 0.48, spread: 1.1 },
        },
        {
          pts: [
            new THREE.Vector3(6.7, 2.1, -8.1),
            new THREE.Vector3(8.2, 3.9, -7.6),
            new THREE.Vector3(9.4, 5.1, -7.2),
          ],
          r0: 0.18,
          r1: 0.04,
          bloom: { samples: 10, tMin: 0.25, spread: 1.15 },
        },
        {
          pts: [
            new THREE.Vector3(6.1, 3.2, -7.8),
            new THREE.Vector3(4.2, 4.1, -7.2),
            new THREE.Vector3(2.5, 4.4, -6.5),
          ],
          r0: 0.15,
          r1: 0.035,
          bloom: { samples: 11, tMin: 0.2, spread: 0.95 },
        },
      ],
      5
    );

    this.blossomAnchors = blossomAnchors;
    this.blossomMesh = new THREE.InstancedMesh(this.blossomGeo, this.blossomMat, blossomAnchors.length);
    const palette = [
      new THREE.Color('#fff2f6'),
      new THREE.Color('#ffc7dc'),
      new THREE.Color('#ff9fc2'),
      new THREE.Color('#ffd8cf'),
      new THREE.Color('#ffb2cf'),
    ];
    const dummy = new THREE.Object3D();
    blossomAnchors.forEach((b, i) => {
      dummy.position.copy(b.pos);
      dummy.rotation.copy(b.rot);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      this.blossomMesh.setMatrixAt(i, dummy.matrix);
      const col = palette[Math.floor(b.colorPick * palette.length)];
      this.blossomMesh.setColorAt(i, col);
    });
    this.blossomMesh.instanceMatrix.needsUpdate = true;
    this.blossomMesh.instanceColor.needsUpdate = true;
    this.treeGroup.add(this.blossomMesh);
  }

  _initFallingPetals() {
    this.petalCount = 620;
    this.petalGeo = createPetalGeometry();
    this.petalMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.36,
      metalness: 0.04,
      side: THREE.DoubleSide,
      emissive: '#ffa0c4',
      emissiveIntensity: 0.34,
      transparent: true,
      opacity: 0.94,
    });

    this.petalMesh = new THREE.InstancedMesh(this.petalGeo, this.petalMat, this.petalCount);
    this.petalData = [];

    const palette = [
      new THREE.Color('#fff5f8'),
      new THREE.Color('#ffd2e3'),
      new THREE.Color('#ffa8c9'),
      new THREE.Color('#ffe1d8'),
      new THREE.Color('#ff8fb7'),
    ];

    for (let i = 0; i < this.petalCount; i++) {
      const layer = i < 75 ? 'foreground' : i < 470 ? 'mid' : 'floating';
      const data = {
        layer,
        x: (Math.random() - 0.5) * (layer === 'foreground' ? 14 : 26),
        y: layer === 'floating' ? -1.96 : Math.random() * 14 - 2,
        z:
          layer === 'foreground'
            ? 3.8 + Math.random() * 5.8
            : layer === 'floating'
              ? -12 + Math.random() * 20
              : -12 + Math.random() * 16,
        vx: 0.25 + Math.random() * 0.55,
        vy: layer === 'floating' ? 0 : -(0.35 + Math.random() * 0.65),
        vz: (Math.random() - 0.5) * 0.16,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 2.2,
        vry: (Math.random() - 0.5) * 2.0,
        vrz: (Math.random() - 0.5) * 1.8,
        scale: layer === 'foreground' ? 0.95 + Math.random() * 0.75 : 0.55 + Math.random() * 0.72,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 0.45 + Math.random() * 0.85,
        pushX: 0,
        pushY: 0,
      };
      this.petalData.push(data);
      this.petalMesh.setColorAt(i, palette[Math.floor(Math.random() * palette.length)]);
    }
    this.petalMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.petalMesh);
  }

  _initBurstSystem() {
    this.burstCount = 240;
    this.burstMat = new THREE.MeshStandardMaterial({
      color: '#fff2f7',
      emissive: '#ff96c0',
      emissiveIntensity: 0.75,
      roughness: 0.25,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    this.burstMesh = new THREE.InstancedMesh(this.petalGeo, this.burstMat, this.burstCount);
    this.burstMesh.count = this.burstCount;
    this.burstData = [];
    const dummy = new THREE.Object3D();
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (let i = 0; i < this.burstCount; i++) {
      this.burstData.push({
        active: false,
        life: 0,
        maxLife: 1.4,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
        vrot: new THREE.Vector3(),
        scale: 1,
      });
      this.burstMesh.setMatrixAt(i, dummy.matrix);
      this.burstMesh.setColorAt(i, new THREE.Color('#ffd3e4'));
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
    this.burstMesh.instanceColor.needsUpdate = true;
    this.burstCursor = 0;
    this.scene.add(this.burstMesh);
  }

  _initBokehSparkles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.sparkleBase = [];
    const palette = [
      new THREE.Color('#ffdce9'),
      new THREE.Color('#ffefc4'),
      new THREE.Color('#ff9fc8'),
    ];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 20;
      const y = -1.2 + Math.random() * 9.5;
      const z = -9 + Math.random() * 17;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      this.sparkleBase.push({
        x,
        y,
        z,
        speed: 0.12 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.42,
      map: createGlowTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.sparkles = new THREE.Points(geo, mat);
    this.scene.add(this.sparkles);
  }

  _initLanterns() {
    this.lanternGroup = new THREE.Group();
    this.scene.add(this.lanternGroup);

    const paperTex = createLanternPaperTexture();
    const glowTex = createGlowTexture('rgba(255,244,218,0.96)', 'rgba(255,176,148,0.5)');
    const woodMat = new THREE.MeshStandardMaterial({ color: '#4d2635', roughness: 0.78, metalness: 0.04, emissive: '#2e111e', emissiveIntensity: 0.45 });
    const reflGeo = new THREE.PlaneGeometry(2.3, 2.3);
    const reflTex = createGlowTexture('rgba(255,222,184,0.48)', 'rgba(255,154,186,0.2)');

    this.waterLanterns = [];
    const waterCoords = [
      { x: -3.2, z: -2.4, s: 0.92, speed: 0.14 },
      { x: -1.1, z: -5.2, s: 0.78, speed: 0.11 },
      { x: 1.9, z: -3.1, s: 0.98, speed: 0.16 },
      { x: 3.8, z: -6.4, s: 0.72, speed: 0.1 },
      { x: 5.2, z: -2.1, s: 0.85, speed: 0.13 },
      { x: -4.8, z: -7.5, s: 0.68, speed: 0.09 },
      { x: 0.4, z: -8.9, s: 0.66, speed: 0.08 },
      { x: -2.2, z: 1.5, s: 1.05, speed: 0.17 },
      { x: 3.1, z: 0.8, s: 0.9, speed: 0.15 },
    ];

    const bodyGeo = new THREE.CylinderGeometry(0.18, 0.15, 0.34, 16, 1, false);
    const baseGeo = new THREE.CylinderGeometry(0.28, 0.25, 0.04, 16);
    const paperMat = new THREE.MeshBasicMaterial({
      color: '#ffe6d8',
      map: paperTex,
      transparent: true,
      opacity: 0.98,
    });

    waterCoords.forEach((cfg, idx) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(baseGeo, woodMat);
      base.position.y = 0.02;
      g.add(base);

      const paper = new THREE.Mesh(bodyGeo, paperMat);
      paper.position.y = 0.21;
      g.add(paper);

      // Soft warm glowing inner candle flame aura above each paper lantern
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.scale.set(2.05, 2.05, 1);
      halo.position.y = 0.26;
      g.add(halo);

      // Soft warm reflection pool on the water surface beneath the lantern
      const refl = new THREE.Mesh(
        reflGeo,
        new THREE.MeshBasicMaterial({
          map: reflTex,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      refl.rotation.x = -Math.PI / 2;
      refl.position.y = 0.018;
      g.add(refl);

      g.scale.setScalar(cfg.s);
      g.position.set(cfg.x, -1.98, cfg.z);
      this.lanternGroup.add(g);

      this.waterLanterns.push({
        group: g,
        halo,
        refl,
        baseX: cfg.x,
        z: cfg.z,
        speed: cfg.speed,
        phase: idx * 1.17 + Math.random() * 2,
      });
    });

    // Distant ascending glowing sky lanterns floating softly behind the sakura canopy
    this.skyLanterns = [];
    const skyBodyGeo = new THREE.SphereGeometry(0.11, 10, 8);
    const skyPaperMat = new THREE.MeshBasicMaterial({
      color: '#fff1de',
      transparent: true,
      opacity: 0.92,
    });
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(skyBodyGeo, skyPaperMat);
      body.scale.set(0.9, 1.15, 0.9);
      g.add(body);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          opacity: 0.68,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.scale.set(1.75, 1.75, 1);
      g.add(halo);

      const x = -14 + Math.random() * 28;
      const y = 0.5 + Math.random() * 10;
      const z = -18 - Math.random() * 16;
      const s = 0.55 + Math.random() * 0.55;
      g.position.set(x, y, z);
      g.scale.setScalar(s);
      this.lanternGroup.add(g);

      this.skyLanterns.push({
        group: g,
        halo,
        x,
        y,
        z,
        rise: 0.18 + Math.random() * 0.22,
        drift: 0.06 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this._lanternDisposable = { paperTex, glowTex, reflTex, bodyGeo, baseGeo, skyBodyGeo, reflGeo, woodMat, paperMat, skyPaperMat };
  }

  _initMoonShafts() {
    this.moonShaftGroup = new THREE.Group();
    const shaftTex = createMoonShaftTexture();
    this.moonShaftMats = [];
    const shaftConfigs = [
      { x: 3.4, y: 4.5, z: -12, w: 6.5, h: 16, rotZ: -0.44, op: 0.34 },
      { x: 0.8, y: 4.2, z: -14, w: 5.0, h: 15, rotZ: -0.36, op: 0.25 },
      { x: -1.8, y: 4.8, z: -13, w: 4.2, h: 14, rotZ: -0.31, op: 0.19 },
    ];
    const planeGeo = new THREE.PlaneGeometry(1, 1);
    shaftConfigs.forEach((c) => {
      const mat = new THREE.MeshBasicMaterial({
        map: shaftTex,
        transparent: true,
        opacity: c.op,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(planeGeo, mat);
      m.position.set(c.x, c.y, c.z);
      m.scale.set(c.w, c.h, 1);
      m.rotation.z = c.rotZ;
      this.moonShaftGroup.add(m);
      this.moonShaftMats.push({ mat, baseOp: c.op });
    });
    this.scene.add(this.moonShaftGroup);
    this._shaftDisposable = { shaftTex, planeGeo };
  }

  _initPondRipples() {
    const ringGeo = new THREE.RingGeometry(0.18, 0.24, 32);
    this.pondRipples = [];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#ffd6e6',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set((Math.random() - 0.5) * 14, -1.97, -9 + Math.random() * 13);
      this.scene.add(mesh);
      this.pondRipples.push({
        mesh,
        mat,
        age: Math.random() * 4.5,
        life: 3.6 + Math.random() * 2.2,
      });
    }
    this._rippleGeo = ringGeo;
  }

  _initShootingStars() {
    const streakTex = createStreakTexture();
    const geo = new THREE.PlaneGeometry(4.2, 0.11);
    this.shootingStars = [];
    for (let i = 0; i < 2; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: streakTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.shootingStars.push({
        mesh,
        mat,
        active: false,
        cooldown: 2.5 + i * 5.2 + Math.random() * 4,
        life: 0,
        maxLife: 1.1,
        start: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        speed: 14,
      });
    }
    this._starDisposable = { streakTex, geo };
  }

  _initFinaleHeartSparkles() {
    const count = 88;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#fff0f6'),
      new THREE.Color('#ffb5d4'),
      new THREE.Color('#ffe2b8'),
    ];
    this.heartTargets = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      // Classic smooth parametric heart contour framing behind the finale card
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.25;
      const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.22 + 3.0;
      const hz = -3.8 + Math.sin(t * 2) * 0.45;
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
    const mat = new THREE.PointsMaterial({
      size: 0.34,
      map: createGlowTexture('rgba(255,248,252,1)', 'rgba(255,156,204,0.55)'),
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.heartSparkles = new THREE.Points(geo, mat);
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
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    };

    this._onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.pointer.set(nx, ny);
    };

    this._onTouchMove = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      const nx = (t.clientX / window.innerWidth) * 2 - 1;
      const ny = -(t.clientY / window.innerHeight) * 2 + 1;
      this.pointer.set(nx, ny);
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('touchmove', this._onTouchMove, { passive: true });
  }

  setMood(name) {
    if (MOODS[name]) {
      this.moodName = name;
    }
  }

  /**
   * Fire a 3D blossom petal explosion from a normalized screen position (0..1, 0..1).
   */
  triggerBurst(screenX = 0.5, screenY = 0.5, count = 42, intensity = 1.0, style = 'sakura') {
    const ndc = new THREE.Vector3(screenX * 2 - 1, -(screenY * 2 - 1), 0.5);
    ndc.unproject(this.camera);
    const dir = ndc.sub(this.camera.position).normalize();
    const dist = 5.4;
    const origin = this.camera.position.clone().addScaledVector(dir, dist);

    const palettes = {
      sakura: ['#fff4f8', '#ffc4db', '#ff8fb8', '#ffd8c9'],
      celebrate: ['#fff8fa', '#ffe0a8', '#ffb3d1', '#ff7fb0'],
      poof: ['#ffffff', '#ffd0e2', '#e8a2c8', '#ffc4d6'],
    };
    const pal = palettes[style] || palettes.sakura;

    for (let i = 0; i < count; i++) {
      const slot = this.burstCursor;
      this.burstCursor = (this.burstCursor + 1) % this.burstCount;
      const b = this.burstData[slot];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = (1.6 + Math.random() * 4.1) * intensity;
      b.active = true;
      b.life = 0;
      b.maxLife = 1.2 + Math.random() * 1.1;
      b.pos.copy(origin);
      b.vel.set(
        Math.cos(angle) * speed,
        Math.sin(angle) * speed * 0.9 + (style === 'celebrate' ? 1.8 : 0.9),
        (Math.random() - 0.5) * 3.0 * intensity
      );
      b.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      b.vrot.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
      b.scale = (0.75 + Math.random() * 0.95) * (style === 'celebrate' ? 1.18 : 1.0);

      this.burstMesh.setColorAt(slot, new THREE.Color(pal[i % pal.length]));
    }
    this.burstMesh.instanceColor.needsUpdate = true;
  }

  _animate = () => {
    this._raf = requestAnimationFrame(this._animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const speedFactor = this.reducedMotion ? 0.35 : 1.0;
    this.elapsed += dt * speedFactor;

    // Smoothly blend mood parameters
    const target = MOODS[this.moodName];
    const k = 1 - Math.exp(-dt * 2.1);
    this.currentMood.zenith.lerp(target.zenith, k);
    this.currentMood.mid.lerp(target.mid, k);
    this.currentMood.horizon.lerp(target.horizon, k);
    this.currentMood.ground.lerp(target.ground, k);
    this.currentMood.fog.lerp(target.fog, k);
    this.currentMood.fogDensity = THREE.MathUtils.lerp(this.currentMood.fogDensity, target.fogDensity, k);
    this.currentMood.moonGlow = THREE.MathUtils.lerp(this.currentMood.moonGlow, target.moonGlow, k);
    this.currentMood.keyIntensity = THREE.MathUtils.lerp(this.currentMood.keyIntensity, target.keyIntensity, k);
    this.currentMood.rimIntensity = THREE.MathUtils.lerp(this.currentMood.rimIntensity, target.rimIntensity, k);
    this.currentMood.blossomGlow = THREE.MathUtils.lerp(this.currentMood.blossomGlow, target.blossomGlow, k);
    this.currentMood.windStrength = THREE.MathUtils.lerp(this.currentMood.windStrength, target.windStrength, k);
    this.currentMood.exposure = THREE.MathUtils.lerp(this.currentMood.exposure, target.exposure, k);
    this.currentMood.camPos.lerp(target.camPos, 1 - Math.exp(-dt * 1.45));
    this.currentMood.camLook.lerp(target.camLook, 1 - Math.exp(-dt * 1.45));

    // Apply mood uniforms & lighting
    this.skyUniforms.uTime.value = this.elapsed;
    this.skyUniforms.uZenith.value.copy(this.currentMood.zenith);
    this.skyUniforms.uMid.value.copy(this.currentMood.mid);
    this.skyUniforms.uHorizon.value.copy(this.currentMood.horizon);
    this.skyUniforms.uGround.value.copy(this.currentMood.ground);
    this.skyUniforms.uMoonGlow.value = this.currentMood.moonGlow;

    this.waterUniforms.uTime.value = this.elapsed;
    this.waterUniforms.uBaseColor.value.copy(this.currentMood.ground);
    this.waterUniforms.uReflectColor.value.copy(this.currentMood.horizon);
    this.waterUniforms.uFogColor.value.copy(this.currentMood.fog);

    this.scene.fog.color.copy(this.currentMood.fog);
    this.scene.fog.density = this.currentMood.fogDensity;
    this.keyLight.intensity = this.currentMood.keyIntensity;
    this.rimLight.intensity = this.currentMood.rimIntensity;
    this.blossomMat.emissiveIntensity = this.currentMood.blossomGlow;
    this.renderer.toneMappingExposure = this.currentMood.exposure;

    // Gentle camera breathing + smooth pointer parallax + responsive device framing
    this.smoothPointer.lerp(this.pointer, 1 - Math.exp(-dt * 3.5));
    const resp = this._getResponsiveCamOffset();
    const swayX = Math.sin(this.elapsed * 0.24) * 0.28 + this.smoothPointer.x * (this.isPortrait ? 0.45 : 0.82);
    const swayY = Math.cos(this.elapsed * 0.19) * 0.14 + this.smoothPointer.y * (this.isPortrait ? 0.28 : 0.44);
    this.camera.position.set(
      this.currentMood.camPos.x + resp.xShift + swayX,
      this.currentMood.camPos.y + resp.yShift + swayY,
      this.currentMood.camPos.z + resp.zAdd
    );
    this.camera.lookAt(
      this.currentMood.camLook.x + resp.xShift * 0.35 + this.smoothPointer.x * 0.25,
      this.currentMood.camLook.y + resp.yShift * 0.35 + this.smoothPointer.y * 0.14,
      this.currentMood.camLook.z
    );

    // Subtle organic tree canopy sway
    this.treeGroup.rotation.z = Math.sin(this.elapsed * 0.55) * 0.012 * this.currentMood.windStrength;
    this.treeGroup.rotation.x = Math.cos(this.elapsed * 0.42) * 0.008 * this.currentMood.windStrength;

    // Animate falling 3D petals with realistic flutter + pointer swirl
    const windGust = (0.85 + Math.sin(this.elapsed * 0.45) * 0.45) * this.currentMood.windStrength;
    const dummy = new THREE.Object3D();
    const pxWorld = this.smoothPointer.x * 7.5;
    const pyWorld = this.smoothPointer.y * 4.2 + 1.8;

    for (let i = 0; i < this.petalCount; i++) {
      const p = this.petalData[i];
      if (p.layer === 'floating') {
        p.x += dt * 0.09 * windGust;
        p.y = -1.94 + Math.sin(this.elapsed * 1.4 + p.phase) * 0.025;
        p.rz += dt * 0.12;
        if (p.x > 13) p.x = -13;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(-Math.PI / 2, p.ry * 0.1, p.rz);
        dummy.scale.setScalar(p.scale * 0.85);
      } else {
        p.x += (p.vx * windGust + Math.sin(this.elapsed * 1.15 + p.phase) * p.swayAmp + p.pushX) * dt;
        p.y += (p.vy + Math.cos(this.elapsed * 1.5 + p.phase) * 0.14 + p.pushY) * dt;
        p.z += (p.vz + Math.sin(this.elapsed * 0.8 + p.phase) * 0.12) * dt;

        // Subtle interactive breeze repulsion near pointer
        const dx = p.x - pxWorld;
        const dy = p.y - pyWorld;
        const dSq = dx * dx + dy * dy;
        if (dSq < 6.0 && dSq > 0.01) {
          const force = (1 - dSq / 6.0) * 1.6 * dt;
          p.pushX += (dx / Math.sqrt(dSq)) * force;
          p.pushY += (dy / Math.sqrt(dSq)) * force;
        }
        p.pushX *= 0.94;
        p.pushY *= 0.94;

        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        p.rz += p.vrz * dt;

        // Wrap back smoothly to canopy top / left wind edge
        if (p.y < -2.05) {
          p.y = 8.8 + Math.random() * 4.5;
          p.x = (Math.random() - 0.62) * (p.layer === 'foreground' ? 14 : 24);
          p.pushX = 0;
          p.pushY = 0;
        }
        if (p.x > 13.5) {
          p.x = -13.5;
        }

        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.rx, p.ry, p.rz);
        dummy.scale.setScalar(p.scale);
      }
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
      b.vel.y -= 1.35 * dt;
      b.pos.addScaledVector(b.vel, dt);
      b.rot.x += b.vrot.x * dt;
      b.rot.y += b.vrot.y * dt;
      b.rot.z += b.vrot.z * dt;

      const s = b.scale * (progress < 0.14 ? progress / 0.14 : 1 - Math.pow((progress - 0.14) / 0.86, 1.5));
      dummy.position.copy(b.pos);
      dummy.rotation.copy(b.rot);
      dummy.scale.setScalar(Math.max(0.001, s));
      dummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, dummy.matrix);
    }
    if (burstDirty) {
      this.burstMesh.instanceMatrix.needsUpdate = true;
    }

    // Gentle upward-drifting glowing firefly / sakura bokeh orbs
    const spPos = this.sparkles.geometry.attributes.position;
    for (let i = 0; i < this.sparkleBase.length; i++) {
      const sb = this.sparkleBase[i];
      const y = ((sb.y + 1.5 + this.elapsed * sb.speed) % 10.5) - 1.5;
      const x = sb.x + Math.sin(this.elapsed * 0.5 + sb.phase) * 0.55;
      spPos.setXYZ(i, x, y, sb.z);
    }
    spPos.needsUpdate = true;
    this.sparkles.material.opacity = this.moodName === 'note' ? 0.88 : this.moodName === 'video' ? 0.32 : 0.62;

    // Gentle glowing Japanese water lanterns bobbing across the twilight pond
    const lanternFade = this.moodName === 'video' ? 0.55 : 1.0;
    for (let i = 0; i < this.waterLanterns.length; i++) {
      const l = this.waterLanterns[i];
      l.baseX += dt * l.speed * 0.55;
      if (l.baseX > 9.5) l.baseX = -9.5;
      l.group.position.x = l.baseX + Math.sin(this.elapsed * 0.45 + l.phase) * 0.25;
      l.group.position.y = -1.98 + Math.sin(this.elapsed * 1.45 + l.phase) * 0.03;
      l.group.rotation.y = Math.sin(this.elapsed * 0.38 + l.phase) * 0.24;
      l.group.rotation.z = Math.sin(this.elapsed * 1.15 + l.phase) * 0.035;
      const flicker = 0.86 + Math.sin(this.elapsed * 4.2 + l.phase * 2.1) * 0.09 + Math.cos(this.elapsed * 7.1 + l.phase) * 0.05;
      l.halo.material.opacity = 0.56 * flicker * lanternFade;
      l.refl.material.opacity = 0.38 * flicker * lanternFade;
    }

    // Distant sky lanterns ascending softly behind the cherry blossoms
    for (let i = 0; i < this.skyLanterns.length; i++) {
      const s = this.skyLanterns[i];
      s.y += dt * s.rise;
      s.x += Math.sin(this.elapsed * 0.32 + s.phase) * s.drift * dt * 2.4;
      if (s.y > 12.2) {
        s.y = -1.2;
        s.x = -14 + Math.random() * 28;
      }
      s.group.position.set(s.x, s.y, s.z);
      const skyFlicker = 0.82 + Math.sin(this.elapsed * 3.1 + s.phase) * 0.14;
      s.halo.material.opacity = 0.44 * skyFlicker * (this.moodName === 'video' ? 0.4 : 1.0);
    }

    // Subtle volumetric moonlight shafts breathing gently in the background
    const shaftMoodFactor = this.moodName === 'video' ? 0.28 : this.moodName === 'note' ? 1.1 : 0.88;
    for (let i = 0; i < this.moonShaftMats.length; i++) {
      const s = this.moonShaftMats[i];
      s.mat.opacity = s.baseOp * shaftMoodFactor * (0.85 + Math.sin(this.elapsed * 0.38 + i * 1.4) * 0.15);
    }

    // Soft expanding pond ripple rings where petals kiss the water
    for (let i = 0; i < this.pondRipples.length; i++) {
      const r = this.pondRipples[i];
      r.age += dt;
      if (r.age >= r.life) {
        r.age = 0;
        r.mesh.position.set((Math.random() - 0.5) * 14, -1.97, -8.5 + Math.random() * 12);
      }
      const p = r.age / r.life;
      const scale = 0.4 + p * 3.6;
      r.mesh.scale.setScalar(scale);
      r.mat.opacity = Math.sin(p * Math.PI) * 0.22 * (this.moodName === 'video' ? 0.35 : 1.0);
    }

    // Delicate occasional shooting stars streaking across the upper twilight sky
    for (let i = 0; i < this.shootingStars.length; i++) {
      const st = this.shootingStars[i];
      if (!st.active) {
        st.cooldown -= dt;
        if (st.cooldown <= 0 && !this.reducedMotion) {
          st.active = true;
          st.life = 0;
          st.maxLife = 0.95 + Math.random() * 0.5;
          st.speed = 18 + Math.random() * 8;
          const startX = -14 + Math.random() * 16;
          const startY = 8.5 + Math.random() * 5.2;
          const startZ = -26 - Math.random() * 14;
          st.start.set(startX, startY, startZ);
          st.dir.set(0.92, -0.34, 0.08).normalize();
          st.mesh.rotation.z = Math.atan2(st.dir.y, st.dir.x);
          st.mesh.visible = true;
        }
      } else {
        st.life += dt;
        const p = st.life / st.maxLife;
        if (p >= 1) {
          st.active = false;
          st.mesh.visible = false;
          st.cooldown = 5.5 + Math.random() * 8.5;
        } else {
          st.mesh.position.copy(st.start).addScaledVector(st.dir, st.life * st.speed);
          const fade = Math.sin(p * Math.PI);
          st.mat.opacity = fade * (this.moodName === 'video' ? 0.32 : 0.85);
          st.mesh.scale.set(0.85 + fade * 0.45, 0.9 + fade * 0.3, 1);
        }
      }
    }

    // Dreamy glowing heart contour shimmering softly behind the Special Note finale
    const targetHeartOp = this.moodName === 'note' ? 0.78 : 0.0;
    this.heartSparkles.material.opacity = THREE.MathUtils.lerp(
      this.heartSparkles.material.opacity,
      targetHeartOp,
      1 - Math.exp(-dt * 1.4)
    );
    if (this.heartSparkles.material.opacity > 0.01) {
      const hp = this.heartSparkles.geometry.attributes.position;
      const pulse = 1.0 + Math.sin(this.elapsed * 1.35) * 0.035;
      for (let i = 0; i < this.heartTargets.length; i++) {
        const ht = this.heartTargets[i];
        const drift = Math.sin(this.elapsed * 1.8 + ht.phase) * 0.08;
        hp.setXYZ(i, ht.x * pulse + drift, (ht.y - 3.0) * pulse + 3.0 + Math.cos(this.elapsed * 1.4 + ht.phase) * 0.06, ht.z);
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
    this._lanternDisposable?.paperTex?.dispose();
    this._lanternDisposable?.glowTex?.dispose();
    this._lanternDisposable?.reflTex?.dispose();
    this._lanternDisposable?.bodyGeo?.dispose();
    this._lanternDisposable?.baseGeo?.dispose();
    this._lanternDisposable?.skyBodyGeo?.dispose();
    this._lanternDisposable?.reflGeo?.dispose();
    this._lanternDisposable?.woodMat?.dispose();
    this._lanternDisposable?.paperMat?.dispose();
    this._lanternDisposable?.skyPaperMat?.dispose();
    this._shaftDisposable?.shaftTex?.dispose();
    this._shaftDisposable?.planeGeo?.dispose();
    this._rippleGeo?.dispose();
    this._starDisposable?.streakTex?.dispose();
    this._starDisposable?.geo?.dispose();
    this.heartSparkles?.geometry?.dispose();
    this.heartSparkles?.material?.dispose();
    this.renderer.dispose();
  }
}
