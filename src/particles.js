import * as THREE from 'three';
import {
  TREE_VERTEX_SHADER,
  TREE_FRAGMENT_SHADER,
  SNOW_VERTEX_SHADER,
  SNOW_FRAGMENT_SHADER,
  SPARK_VERTEX_SHADER,
  SPARK_FRAGMENT_SHADER,
  BRUSH_VERTEX_SHADER,
  BRUSH_FRAGMENT_SHADER,
  STAR_CORONA_VERTEX_SHADER,
  STAR_CORONA_FRAGMENT_SHADER
} from './shaders.js';

export const COLOR_THEMES = {
  emerald: {
    name: '鎏金翡翠',
    primary: new THREE.Color('#09b875'),
    secondary: new THREE.Color('#ffca4b'),
    accent: new THREE.Color('#ff2e5b'),
    ribbon: new THREE.Color('#ffd86e'),
    star: new THREE.Color('#ffd86e'),
    fireworks: ['#ffd966', '#25f0b5', '#ff3b6b', '#fff0b8', '#5ce1ff']
  },
  aurora: {
    name: '极光冰晶',
    primary: new THREE.Color('#08b8e6'),
    secondary: new THREE.Color('#9166ff'),
    accent: new THREE.Color('#2effbd'),
    ribbon: new THREE.Color('#9eeeff'),
    star: new THREE.Color('#a6f0ff'),
    fireworks: ['#44f2ff', '#a78bfa', '#4effca', '#e0faff', '#60a5fa']
  },
  crimson: {
    name: '绯红星夜',
    primary: new THREE.Color('#e62558'),
    secondary: new THREE.Color('#ffb85c'),
    accent: new THREE.Color('#ffe8a3'),
    ribbon: new THREE.Color('#ffd085'),
    star: new THREE.Color('#ffcc80'),
    fireworks: ['#ff4775', '#ffc978', '#ff94b2', '#fff0cc', '#ff7b29']
  },
  cyber: {
    name: '赛博霓虹',
    primary: new THREE.Color('#e615c0'),
    secondary: new THREE.Color('#00d8f5'),
    accent: new THREE.Color('#ffe100'),
    ribbon: new THREE.Color('#47f3ff'),
    star: new THREE.Color('#00f0ff'),
    fireworks: ['#ff2ad4', '#00f0ff', '#ffe600', '#a838ff', '#3dffb1']
  }
};

export const HOLIDAY_FORTUNES = [
  '🎄 平安夜上上签：星河长明，所求皆如愿，所行化坦途 ✨',
  '🌟 冬日好运签：万千星尘落肩头，新岁喜乐无忧愁 💝',
  '❄️ 瑞雪丰年签：愿你今晚收获一场突如其来的浪漫与惊喜 🎁',
  '🔔 圣诞祈愿签：钟声敲响之时，一切美好正奔你而来 🦌',
  '💖 璀璨星光签：把所有的温柔与幸运，都装进你的圣诞袜里 ✨'
];

const TWO_PI = Math.PI * 2;
const SHAPE_COUNT = 6;

export class ParticleChristmasScene {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    // Root rotating group
    this.treeGroup = new THREE.Group();
    this.treeGroup.position.y = -0.55;
    this.scene.add(this.treeGroup);

    // Particle Counts
    this.foliageCount = 16500;
    this.ribbonCount = 3600;
    this.baseRingCount = 3000;
    this.ornamentCount = 780;
    this.totalTreeParticles =
      this.foliageCount + this.ribbonCount + this.baseRingCount + this.ornamentCount;
    this.snowCount = 2200;
    this.maxSparks = 4500;
    this.maxBrushPoints = 3200;

    // 6-Shape Morphing State: 0:Tree, 1:Galaxy, 2:Globe, 3:Heart, 4:GiftBox, 5:Bell
    this.activeShape = 0;
    this.morphArr = [1, 0, 0, 0, 0, 0];
    this.targetMorphArr = [1, 0, 0, 0, 0, 0];
    this.morphSwirl = 0;

    // Theme Interpolation
    this.currentThemeKey = 'emerald';
    this.targetColors = {
      primary: COLOR_THEMES.emerald.primary.clone(),
      secondary: COLOR_THEMES.emerald.secondary.clone(),
      accent: COLOR_THEMES.emerald.accent.clone(),
      ribbon: COLOR_THEMES.emerald.ribbon.clone(),
      star: COLOR_THEMES.emerald.star.clone()
    };

    // Rotational & Audio Reactivity Physics
    this.autoRotateSpeed = 0.22;
    this.spinVelocity = 0;
    this.beatPulse = 0;
    this.audioBass = 0;
    this.audioHigh = 0;

    // Special Interactive Wave Timers
    this.shockwaveSlot = 0;
    this.shockwaves = [
      new THREE.Vector4(0, 0, 0, -1),
      new THREE.Vector4(0, 0, 0, -1),
      new THREE.Vector4(0, 0, 0, -1),
      new THREE.Vector4(0, 0, 0, -1)
    ];
    this.cascadeTime = -1;
    this.rainbowTime = -1;
    this.shakeEnergy = 0;
    this.blizzardTimer = 0;
    this.blizzardStrength = 0;

    // Pointer magnetic brush state
    this.pointerLocalPos = new THREE.Vector3(0, 0, 0);
    this.pointerTargetStrength = 0;
    this.pointerStrength = 0;
    this.pointerMode = 1.0;

    // Charge & Supernova state
    this.charge = 0;
    this.targetCharge = 0;
    this.explosion = 0;
    this.chargeCenter = new THREE.Vector3(0, 0.3, 0);

    // Dynamic Pools
    this.sparkCursor = 0;
    this.shootingStars = [];
    this.brushCursor = 0;
    this.drawnPointCount = 0;
    this.brushHue = 0.12;

    // Orbiting Interactive Gift Orbs
    this.giftOrbs = [];
    this.nextSurpriseIdx = 0;
    this.hoveredOrb = null;

    this._buildTreeParticles();
    this._buildApexStar();
    this._buildSnowParticles();
    this._buildDynamicSparks();
    this._buildStarlightBrush();
    this._buildFloatingGiftOrbs();
  }

  get totalParticleCount() {
    return this.totalTreeParticles + this.snowCount + this.maxSparks + this.drawnPointCount;
  }

  // Morph Target 1: Spiral Galaxy
  _sampleSpiralGalaxy(idx) {
    const armCount = 3;
    const arm = idx % armCount;
    const u = Math.pow(Math.random(), 0.72);
    const r = u * 6.8;
    const baseAngle = (arm / armCount) * TWO_PI + r * 0.92;
    const scatter = (Math.random() - 0.5) * (0.42 + (1.0 - u) * 0.75);
    const angle = baseAngle + scatter;
    const thickness = (1.0 - u * 0.78) * 0.85;
    const y = (Math.random() + Math.random() - 1.0) * thickness;
    return [Math.cos(angle) * r, y + 0.3, Math.sin(angle) * r];
  }

  // Morph Target 2: Crystal Snow Globe
  _sampleCrystalGlobe(idx, total) {
    const ratio = idx / total;
    if (ratio < 0.72) {
      const phi = Math.acos(1 - 2 * ((idx + 0.5) / (total * 0.72)));
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
      const r = 4.55 + (Math.random() - 0.5) * 0.18;
      return [
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) + 0.5,
        r * Math.sin(phi) * Math.sin(theta)
      ];
    } else if (ratio < 0.88) {
      const a = Math.random() * TWO_PI;
      const r = 2.4 + Math.random() * 1.5;
      const y = -4.25 - Math.random() * 0.55;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    } else {
      const h = Math.random();
      const r = (1 - h) * 1.9 * Math.sqrt(Math.random());
      const a = Math.random() * TWO_PI;
      return [Math.cos(a) * r, -2.1 + h * 4.8, Math.sin(a) * r];
    }
  }

  // Morph Target 3: Volumetric 3D Starlight Heart
  _sampleStarlightHeart() {
    const t = Math.random() * TWO_PI;
    const fill = Math.pow(Math.random(), 0.32);
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    const scale = 0.255 * fill;
    const zThickness = (1.15 - fill * 0.55) * 1.85;
    const hz = (Math.random() * 2 - 1) * zThickness;
    return [hx * scale, hy * scale + 0.75, hz];
  }

  // Morph Target 4: 3D Ribbon Christmas Gift Box with Top Bow!
  _sampleGiftBox(idx, total) {
    const ratio = idx / total;
    const half = 2.65;
    if (ratio < 0.76) {
      // 6 faces of the cube + slightly wider lid rim
      const face = idx % 6;
      let u = (Math.random() * 2 - 1) * half;
      let v = (Math.random() * 2 - 1) * half;
      let x = 0, y = 0, z = 0;
      if (face === 0) { x = half; y = u; z = v; }
      else if (face === 1) { x = -half; y = u; z = v; }
      else if (face === 2) { x = u; y = half; z = v; }
      else if (face === 3) { x = u; y = -half; z = v; }
      else if (face === 4) { x = u; y = v; z = half; }
      else { x = u; y = v; z = -half; }
      // Lid overhang near top
      if (y > 1.75) {
        x *= 1.07;
        z *= 1.07;
      }
      return [x, y - 0.3, z];
    } else if (ratio < 0.88) {
      // Crossed vertical + horizontal ribbon bands hugging the gift box
      const band = idx % 2;
      const t = Math.random() * 4;
      const w = (Math.random() - 0.5) * 0.65;
      const rHalf = half * 1.04;
      let p1, p2;
      if (t < 1) { p1 = -rHalf + t * 2 * rHalf; p2 = rHalf; }
      else if (t < 2) { p1 = rHalf; p2 = rHalf - (t - 1) * 2 * rHalf; }
      else if (t < 3) { p1 = rHalf - (t - 2) * 2 * rHalf; p2 = -rHalf; }
      else { p1 = -rHalf; p2 = -rHalf + (t - 3) * 2 * rHalf; }
      return band === 0 ? [w, p2 - 0.3, p1] : [p1, p2 - 0.3, w];
    } else {
      // Festive 4-loop ribbon bow on top of the lid (y ~ +2.4..+4.3)
      const loopAngle = (idx % 4) * (Math.PI * 0.5) + 0.35;
      const s = Math.random() * Math.PI;
      const loopR = Math.sin(s) * 1.95;
      const lx = Math.cos(loopAngle) * loopR * Math.cos(s * 0.45);
      const lz = Math.sin(loopAngle) * loopR * Math.cos(s * 0.45);
      const ly = 2.45 + Math.sin(s) * 1.55 + (Math.random() - 0.5) * 0.18;
      return [lx + (Math.random() - 0.5) * 0.2, ly, lz + (Math.random() - 0.5) * 0.2];
    }
  }

  // Morph Target 5: 3D Golden Holiday Bell with Crown Ring & Clapper!
  _sampleGoldenBell(idx, total) {
    const ratio = idx / total;
    if (ratio < 0.80) {
      // Classic flared bell revolution profile
      const h = Math.random(); // 0 = bottom lip, 1 = top dome
      const theta = Math.random() * TWO_PI;
      let r;
      if (h < 0.18) {
        // Flared lower lip
        r = 3.75 - h * 4.2;
      } else if (h < 0.78) {
        // Curved waist
        const u = (h - 0.18) / 0.6;
        r = 3.0 - u * 1.15;
      } else {
        // Hemispherical top dome
        const u = (h - 0.78) / 0.22;
        r = 1.85 * Math.sqrt(Math.max(0.0, 1.0 - u * u));
      }
      r += (Math.random() - 0.5) * 0.14;
      const y = -2.85 + h * 6.35;
      return [Math.cos(theta) * r, y, Math.sin(theta) * r];
    } else if (ratio < 0.90) {
      // Top hanging torus ring
      const u = Math.random() * TWO_PI;
      const v = Math.random() * TWO_PI;
      const R = 0.72;
      const tube = 0.22;
      const x = (R + tube * Math.cos(v)) * Math.cos(u);
      const y = 3.95 + (R + tube * Math.cos(v)) * Math.sin(u);
      const z = tube * Math.sin(v);
      return [x, y, z];
    } else {
      // Glowing spherical bell clapper hanging underneath
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * TWO_PI;
      const r = 0.82 * Math.cbrt(Math.random());
      return [
        r * Math.sin(phi) * Math.cos(theta),
        -3.15 + r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      ];
    }
  }

  _buildTreeParticles() {
    const N = this.totalTreeParticles;
    const positions = new Float32Array(N * 3);
    const target1 = new Float32Array(N * 3);
    const target2 = new Float32Array(N * 3);
    const target3 = new Float32Array(N * 3);
    const target4 = new Float32Array(N * 3);
    const target5 = new Float32Array(N * 3);
    const randoms = new Float32Array(N * 3);
    const sizes = new Float32Array(N);
    const phases = new Float32Array(N);
    const roles = new Float32Array(N);
    const colorSeeds = new Float32Array(N);

    const baseBottom = -4.55;
    const treeHeight = 9.65;

    for (let i = 0; i < N; i++) {
      let x = 0, y = 0, z = 0;
      let role = 0.0;
      let size = 1.6;
      let cSeed = Math.random();

      if (i < this.foliageCount) {
        role = 0.0;
        const isInnerCore = Math.random() < 0.14;
        const h = 1.0 - Math.pow(Math.random(), 0.62);
        const tierCount = 9.0;
        const tierProgress = (h * tierCount) % 1.0;
        const tierIdx = Math.floor(h * tierCount);
        const maxConeR = (1.0 - Math.pow(h, 0.88)) * 4.35 + 0.08;

        const theta = Math.random() * TWO_PI;
        const branchLobes = 7 + (tierIdx % 4);
        const lobeFactor = 1.0 + 0.16 * Math.cos(branchLobes * theta + tierIdx * 1.3);

        let radialFrac;
        if (isInnerCore) {
          radialFrac = Math.random() * 0.34;
          cSeed = 0.65 + Math.random() * 0.3;
          size = 1.5 + Math.random() * 1.3;
        } else {
          const tierSkirt = 0.52 + 0.48 * (1.0 - tierProgress);
          radialFrac = Math.pow(Math.random(), 0.42) * tierSkirt * lobeFactor;
          size = 1.25 + Math.random() * 1.55;
        }

        const r = maxConeR * radialFrac;
        const droop = Math.pow(Math.min(radialFrac, 1.2), 1.75) * 0.42 * (1.0 - h * 0.6);
        x = Math.cos(theta) * r;
        z = Math.sin(theta) * r;
        y = baseBottom + h * treeHeight - droop + (Math.random() - 0.5) * 0.12;
      } else if (i < this.foliageCount + this.ribbonCount) {
        role = 1.0;
        const localIdx = i - this.foliageCount;
        const strand = localIdx % 2;
        const h = (localIdx / this.ribbonCount) * 0.97 + 0.01;
        const turns = 4.35;
        const angle = h * turns * TWO_PI + strand * Math.PI + (Math.random() - 0.5) * 0.22;
        const ribbonR = ((1.0 - Math.pow(h, 0.87)) * 4.42 + 0.16) * (0.97 + Math.random() * 0.09);

        x = Math.cos(angle) * ribbonR;
        z = Math.sin(angle) * ribbonR;
        y = baseBottom + h * treeHeight + (Math.random() - 0.5) * 0.22;
        size = 1.7 + Math.random() * 1.7;
      } else if (i < this.foliageCount + this.ribbonCount + this.baseRingCount) {
        role = 2.0;
        const ringChoice = Math.random();
        const theta = Math.random() * TWO_PI;
        let r;
        if (ringChoice < 0.35) {
          r = 2.1 + (Math.random() - 0.5) * 0.22 + 0.18 * Math.cos(6 * theta);
        } else if (ringChoice < 0.72) {
          r = 4.45 + (Math.random() - 0.5) * 0.28 + 0.32 * Math.cos(12 * theta);
        } else {
          r = 1.0 + Math.pow(Math.random(), 0.65) * 5.6;
        }
        x = Math.cos(theta) * r;
        z = Math.sin(theta) * r;
        y = baseBottom - 0.12 + (Math.random() - 0.5) * 0.08;
        size = 1.2 + Math.random() * 1.4;
      } else {
        role = 3.0;
        const h = 0.04 + (1.0 - Math.pow(Math.random(), 0.68)) * 0.91;
        const tierCount = 9.0;
        const tierProgress = (h * tierCount) % 1.0;
        const tierIdx = Math.floor(h * tierCount);
        const theta = Math.random() * TWO_PI;
        const branchLobes = 7 + (tierIdx % 4);
        const lobeFactor = 1.0 + 0.16 * Math.cos(branchLobes * theta + tierIdx * 1.3);
        const maxConeR = (1.0 - Math.pow(h, 0.88)) * 4.35 + 0.1;
        const tierSkirt = 0.64 + 0.38 * (1.0 - tierProgress);
        const r = maxConeR * tierSkirt * lobeFactor * (0.92 + Math.random() * 0.12);
        const droop = Math.pow(tierSkirt, 1.7) * 0.4 * (1.0 - h * 0.6);

        x = Math.cos(theta) * r;
        z = Math.sin(theta) * r;
        y = baseBottom + h * treeHeight - droop;
        size = 3.2 + Math.random() * 2.5;
      }

      const i3 = i * 3;
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      const g = this._sampleSpiralGalaxy(i);
      target1[i3] = g[0]; target1[i3 + 1] = g[1]; target1[i3 + 2] = g[2];

      const s = this._sampleCrystalGlobe(i, N);
      target2[i3] = s[0]; target2[i3 + 1] = s[1]; target2[i3 + 2] = s[2];

      const hPos = this._sampleStarlightHeart();
      target3[i3] = hPos[0]; target3[i3 + 1] = hPos[1]; target3[i3 + 2] = hPos[2];

      const box = this._sampleGiftBox(i, N);
      target4[i3] = box[0]; target4[i3 + 1] = box[1]; target4[i3 + 2] = box[2];

      const bell = this._sampleGoldenBell(i, N);
      target5[i3] = bell[0]; target5[i3 + 1] = bell[1]; target5[i3 + 2] = bell[2];

      randoms[i3] = Math.random() * 2 - 1;
      randoms[i3 + 1] = Math.random() * 2 - 1;
      randoms[i3 + 2] = Math.random() * 2 - 1;

      sizes[i] = size;
      phases[i] = Math.random() * TWO_PI;
      roles[i] = role;
      colorSeeds[i] = cSeed;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aTarget1', new THREE.BufferAttribute(target1, 3));
    geometry.setAttribute('aTarget2', new THREE.BufferAttribute(target2, 3));
    geometry.setAttribute('aTarget3', new THREE.BufferAttribute(target3, 3));
    geometry.setAttribute('aTarget4', new THREE.BufferAttribute(target4, 3));
    geometry.setAttribute('aTarget5', new THREE.BufferAttribute(target5, 3));
    geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));
    geometry.setAttribute('aColorSeed', new THREE.BufferAttribute(colorSeeds, 1));

    const theme = COLOR_THEMES.emerald;
    const isMobileScreen = window.innerWidth <= 768;
    this.treeMaterial = new THREE.ShaderMaterial({
      vertexShader: TREE_VERTEX_SHADER,
      fragmentShader: TREE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uPointBoost: { value: isMobileScreen ? 1.32 : 1.0 },
        uMorphArr: { value: this.morphArr },
        uMorphSwirl: { value: 0 },
        uSpinEnergy: { value: 0 },
        uBeatPulse: { value: 0 },
        uAudioBass: { value: 0 },
        uAudioHigh: { value: 0 },
        uColorPrimary: { value: theme.primary.clone() },
        uColorSecondary: { value: theme.secondary.clone() },
        uColorAccent: { value: theme.accent.clone() },
        uColorRibbon: { value: theme.ribbon.clone() },
        uShockwaves: { value: this.shockwaves },
        uCascadeTime: { value: -1 },
        uRainbowTime: { value: -1 },
        uShakeEnergy: { value: 0 },
        uPointerPos: { value: this.pointerLocalPos },
        uPointerStrength: { value: 0 },
        uPointerMode: { value: 1.0 },
        uCharge: { value: 0 },
        uExplosion: { value: 0 },
        uChargeCenter: { value: this.chargeCenter }
      }
    });

    this.treePoints = new THREE.Points(geometry, this.treeMaterial);
    this.treePoints.frustumCulled = false;
    this.treeGroup.add(this.treePoints);
  }

  _buildApexStar() {
    this.starGroup = new THREE.Group();
    this.starGroup.position.set(0, 5.42, 0);
    this.treeGroup.add(this.starGroup);

    const starMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
    const spikeVertGeo = new THREE.OctahedronGeometry(0.42, 0);
    spikeVertGeo.scale(0.36, 1.45, 0.36);
    const spikeHorizGeo = new THREE.OctahedronGeometry(0.42, 0);
    spikeHorizGeo.scale(1.32, 0.36, 0.36);
    const spikeDepthGeo = new THREE.OctahedronGeometry(0.42, 0);
    spikeDepthGeo.scale(0.36, 0.36, 1.32);

    this.starCoreMesh = new THREE.Group();
    this.starCoreMesh.add(new THREE.Mesh(spikeVertGeo, starMat));
    this.starCoreMesh.add(new THREE.Mesh(spikeHorizGeo, starMat));
    this.starCoreMesh.add(new THREE.Mesh(spikeDepthGeo, starMat));
    this.starGroup.add(this.starCoreMesh);

    this.starCoronaMaterial = new THREE.ShaderMaterial({
      vertexShader: STAR_CORONA_VERTEX_SHADER,
      fragmentShader: STAR_CORONA_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uStarColor: { value: COLOR_THEMES.emerald.star.clone() },
        uPulse: { value: 0 }
      }
    });

    const planeGeo = new THREE.PlaneGeometry(3.0, 3.0);
    this.starCoronaMesh = new THREE.Mesh(planeGeo, this.starCoronaMaterial);
    this.starGroup.add(this.starCoronaMesh);
  }

  _buildSnowParticles() {
    const N = this.snowCount;
    const positions = new Float32Array(N * 3);
    const sizes = new Float32Array(N);
    const speeds = new Float32Array(N);
    const phases = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 32;
      sizes[i] = 1.1 + Math.random() * 2.2;
      speeds[i] = 0.55 + Math.random() * 1.15;
      phases[i] = Math.random() * TWO_PI;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.snowMaterial = new THREE.ShaderMaterial({
      vertexShader: SNOW_VERTEX_SHADER,
      fragmentShader: SNOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uWind: { value: 0 },
        uBlizzard: { value: 0 }
      }
    });

    this.snowPoints = new THREE.Points(geo, this.snowMaterial);
    this.snowPoints.frustumCulled = false;
    this.scene.add(this.snowPoints);
  }

  _buildDynamicSparks() {
    const N = this.maxSparks;
    this.sparkPositions = new Float32Array(N * 3);
    this.sparkVelocities = new Float32Array(N * 3);
    this.sparkColors = new Float32Array(N * 3);
    this.sparkSizes = new Float32Array(N);
    this.sparkLives = new Float32Array(N);
    this.sparkDecays = new Float32Array(N);
    this.sparkGravities = new Float32Array(N);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.sparkPositions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.sparkColors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.sparkSizes, 1));
    geo.setAttribute('aLife', new THREE.BufferAttribute(this.sparkLives, 1));

    this.sparkGeometry = geo;
    this.sparkMaterial = new THREE.ShaderMaterial({
      vertexShader: SPARK_VERTEX_SHADER,
      fragmentShader: SPARK_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uPointBoost: { value: window.innerWidth <= 768 ? 1.28 : 1.0 }
      }
    });

    this.sparkPoints = new THREE.Points(geo, this.sparkMaterial);
    this.sparkPoints.frustumCulled = false;
    this.scene.add(this.sparkPoints);
  }

  // Persistent 3D Starlight Drawing Garland Pool
  _buildStarlightBrush() {
    const N = this.maxBrushPoints;
    this.brushPositions = new Float32Array(N * 3);
    this.brushColors = new Float32Array(N * 3);
    this.brushSizes = new Float32Array(N);
    this.brushActives = new Float32Array(N);
    this.brushPhases = new Float32Array(N);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.brushPositions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.brushColors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.brushSizes, 1));
    geo.setAttribute('aActive', new THREE.BufferAttribute(this.brushActives, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(this.brushPhases, 1));

    this.brushGeometry = geo;
    this.brushMaterial = new THREE.ShaderMaterial({
      vertexShader: BRUSH_VERTEX_SHADER,
      fragmentShader: BRUSH_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uPointBoost: { value: window.innerWidth <= 768 ? 1.28 : 1.0 }
      }
    });

    this.brushPoints = new THREE.Points(geo, this.brushMaterial);
    this.brushPoints.frustumCulled = false;
    // Attached to treeGroup so user's 3D painted light garlands rotate with the tree!
    this.treeGroup.add(this.brushPoints);
  }

  // 6 Orbiting Interactive 3D Floating Gift Boxes / Wishing Orbs
  _buildFloatingGiftOrbs() {
    this.orbsGroup = new THREE.Group();
    this.scene.add(this.orbsGroup);

    const orbConfigs = [
      { hex: '#ffd166', ribbon: '#ff3b6b', radius: 5.5, yBase: -2.2, speed: 0.36, phase: 0.0 },
      { hex: '#ff477e', ribbon: '#ffe699', radius: 5.9, yBase: -0.5, speed: -0.31, phase: 1.1 },
      { hex: '#38f9d7', ribbon: '#ffffff', radius: 5.3, yBase: 1.1, speed: 0.41, phase: 2.3 },
      { hex: '#a78bfa', ribbon: '#7df9ff', radius: 6.1, yBase: 2.4, speed: -0.28, phase: 3.4 },
      { hex: '#2af598', ribbon: '#ffd464', radius: 4.9, yBase: 3.5, speed: 0.34, phase: 4.6 },
      { hex: '#ffb347', ribbon: '#fff1c1', radius: 6.2, yBase: -1.4, speed: 0.27, phase: 5.4 }
    ];

    const boxGeo = new THREE.BoxGeometry(0.34, 0.34, 0.34);
    const bandGeo1 = new THREE.BoxGeometry(0.37, 0.37, 0.08);
    const bandGeo2 = new THREE.BoxGeometry(0.08, 0.37, 0.37);
    const bowGeo = new THREE.OctahedronGeometry(0.12, 0);
    const hitGeo = new THREE.SphereGeometry(0.92, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    orbConfigs.forEach((cfg, idx) => {
      const holder = new THREE.Group();

      const bodyColor = new THREE.Color(cfg.hex).multiplyScalar(0.56);
      const ribbonColor = new THREE.Color(cfg.ribbon).multiplyScalar(0.92);
      const bodyMat = new THREE.MeshBasicMaterial({ color: bodyColor });
      const ribMat = new THREE.MeshBasicMaterial({ color: ribbonColor });

      const meshGroup = new THREE.Group();
      meshGroup.add(new THREE.Mesh(boxGeo, bodyMat));
      meshGroup.add(new THREE.Mesh(bandGeo1, ribMat));
      meshGroup.add(new THREE.Mesh(bandGeo2, ribMat));
      const bow = new THREE.Mesh(bowGeo, ribMat);
      bow.position.y = 0.23;
      meshGroup.add(bow);

      // Delicate jewel corona halo behind each floating gift box
      const haloMat = new THREE.ShaderMaterial({
        vertexShader: STAR_CORONA_VERTEX_SHADER,
        fragmentShader: STAR_CORONA_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uStarColor: { value: new THREE.Color(cfg.hex).multiplyScalar(0.55) },
          uPulse: { value: 0 }
        }
      });
      const haloMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), haloMat);
      holder.add(meshGroup);
      holder.add(haloMesh);

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.orbIndex = idx;
      holder.add(hitMesh);

      this.orbsGroup.add(holder);
      this.giftOrbs.push({
        index: idx,
        cfg,
        holder,
        meshGroup,
        haloMesh,
        haloMat,
        hitMesh,
        alive: true,
        respawnTimer: 0,
        scale: 1.0
      });
    });
  }

  getOrbHitMeshes() {
    return this.giftOrbs.filter((o) => o.alive).map((o) => o.hitMesh);
  }

  setHoveredOrb(orbIndex) {
    this.hoveredOrb = orbIndex;
  }

  // Click an orbiting 3D Gift Box -> Unbox one of 6 holiday miracles!
  unboxGiftOrb(orbIndex, dict) {
    const orb = this.giftOrbs[orbIndex];
    if (!orb || !orb.alive) return null;

    const worldPos = new THREE.Vector3();
    orb.holder.getWorldPosition(worldPos);

    orb.alive = false;
    orb.respawnTimer = 5.5;
    orb.scale = 0.001;
    orb.holder.visible = false;

    const surpriseType = this.nextSurpriseIdx % 6;
    this.nextSurpriseIdx++;
    const toasts = dict?.toasts;
    const fortunes = dict?.fortunes || HOLIDAY_FORTUNES;

    switch (surpriseType) {
      case 0:
        this.spawnFirework(worldPos, 90, 0.9);
        this.triggerMeteorShower(7);
        return { icon: '🌠', text: toasts?.orbMeteor || '拆开星愿礼盒 · 召唤七星许愿流星雨！', kind: 'meteor' };
      case 1:
        this.spawnHeartFirework(worldPos);
        this.triggerShockwave(worldPos);
        return { icon: '💖', text: toasts?.orbHeart || '拆开星愿礼盒 · 绽放 3D 浪漫心形烟花！', kind: 'heart' };
      case 2:
        this.spawnFirework(worldPos, 100, 0.95);
        this.triggerRainbowHelix();
        return { icon: '🌈', text: toasts?.orbRainbow || '拆开星愿礼盒 · 极光彩虹螺旋点亮全树！', kind: 'rainbow' };
      case 3:
        this.spawnFirework(worldPos, 100, 0.95);
        this.triggerBlizzardVortex(4.8);
        return { icon: '❄️', text: toasts?.orbBlizzard || '拆开星愿礼盒 · 召唤奇幻冰雪风暴旋涡！', kind: 'blizzard' };
      case 4:
        this.spawnSaturnHaloRing();
        this.triggerShockwave(worldPos);
        return { icon: '🪐', text: toasts?.orbSaturn || '拆开星愿礼盒 · 黄金星环围绕圣诞树绽放！', kind: 'saturn' };
      default: {
        this.spawnFirework(worldPos, 120, 1.05);
        this.triggerCrownCascade();
        const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];
        return { icon: '💌', text: fortune, kind: 'fortune' };
      }
    }
  }

  // Paint persistent glowing 3D starlight garland stroke around the tree
  addBrushStrokePoint(worldPos) {
    const localPos = this.treeGroup.worldToLocal(worldPos.clone());
    this.brushHue = (this.brushHue + 0.0045) % 1.0;
    const col = new THREE.Color().setHSL(this.brushHue, 0.92, 0.65);

    // Emit a small cluster of 3 shimmering star-garland points per move step
    for (let k = 0; k < 3; k++) {
      const idx = this.brushCursor;
      this.brushCursor = (this.brushCursor + 1) % this.maxBrushPoints;
      this.drawnPointCount = Math.min(this.maxBrushPoints, this.drawnPointCount + 1);
      const i3 = idx * 3;

      this.brushPositions[i3] = localPos.x + (Math.random() - 0.5) * 0.16;
      this.brushPositions[i3 + 1] = localPos.y + (Math.random() - 0.5) * 0.16;
      this.brushPositions[i3 + 2] = localPos.z + (Math.random() - 0.5) * 0.16;

      this.brushColors[i3] = col.r;
      this.brushColors[i3 + 1] = col.g;
      this.brushColors[i3 + 2] = col.b;

      this.brushSizes[idx] = k === 0 ? 3.8 : 2.1 + Math.random() * 1.3;
      this.brushActives[idx] = 1.0;
      this.brushPhases[idx] = Math.random() * TWO_PI;
    }

    this.brushGeometry.attributes.position.needsUpdate = true;
    this.brushGeometry.attributes.aColor.needsUpdate = true;
    this.brushGeometry.attributes.aSize.needsUpdate = true;
    this.brushGeometry.attributes.aActive.needsUpdate = true;
    this.brushGeometry.attributes.aPhase.needsUpdate = true;
  }

  // Scatters all user-drawn 3D starlight strokes into twinkling fireworks and clears them!
  clearBrushStrokes() {
    if (this.drawnPointCount === 0) return 0;
    const count = this.drawnPointCount;
    const tmpLocal = new THREE.Vector3();
    const tmpCol = new THREE.Color();

    // Turn every 3rd drawn star point into a live falling spark!
    for (let i = 0; i < this.maxBrushPoints; i++) {
      if (this.brushActives[i] > 0.5) {
        if (i % 3 === 0) {
          tmpLocal.set(
            this.brushPositions[i * 3],
            this.brushPositions[i * 3 + 1],
            this.brushPositions[i * 3 + 2]
          );
          const worldPt = this.treeGroup.localToWorld(tmpLocal);
          tmpCol.setRGB(
            this.brushColors[i * 3],
            this.brushColors[i * 3 + 1],
            this.brushColors[i * 3 + 2]
          );
          this._emitSpark(
            worldPt.x,
            worldPt.y,
            worldPt.z,
            (Math.random() - 0.5) * 3.5,
            1.2 + Math.random() * 2.5,
            (Math.random() - 0.5) * 3.5,
            tmpCol,
            3.2,
            0.75,
            2.2
          );
        }
        this.brushActives[i] = 0;
      }
    }
    this.drawnPointCount = 0;
    this.brushCursor = 0;
    this.brushGeometry.attributes.aActive.needsUpdate = true;
    return count;
  }

  _emitSpark(x, y, z, vx, vy, vz, color, size, decay, gravity) {
    const idx = this.sparkCursor;
    this.sparkCursor = (this.sparkCursor + 1) % this.maxSparks;
    const i3 = idx * 3;

    this.sparkPositions[i3] = x;
    this.sparkPositions[i3 + 1] = y;
    this.sparkPositions[i3 + 2] = z;

    this.sparkVelocities[i3] = vx;
    this.sparkVelocities[i3 + 1] = vy;
    this.sparkVelocities[i3 + 2] = vz;

    this.sparkColors[i3] = color.r;
    this.sparkColors[i3 + 1] = color.g;
    this.sparkColors[i3 + 2] = color.b;

    this.sparkSizes[idx] = size;
    this.sparkLives[idx] = 1.0;
    this.sparkDecays[idx] = decay;
    this.sparkGravities[idx] = gravity;
  }

  spawnFirework(worldPos, count = 130, scale = 1.0) {
    const palette = COLOR_THEMES[this.currentThemeKey].fireworks;
    const c1 = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
    const c2 = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const isInner = i % 4 === 0;
      const theta = Math.random() * TWO_PI;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = (isInner ? 1.8 + Math.random() * 2.2 : 3.8 + Math.random() * 3.6) * scale;

      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = Math.cos(phi) * speed + 0.65;
      const vz = Math.sin(phi) * Math.sin(theta) * speed;

      tmpCol.copy(isInner ? c2 : c1).offsetHSL((Math.random() - 0.5) * 0.05, 0, 0);
      this._emitSpark(
        worldPos.x,
        worldPos.y,
        worldPos.z,
        vx,
        vy,
        vz,
        tmpCol,
        (isInner ? 2.4 : 3.4 + Math.random() * 2.0) * scale,
        0.58 + Math.random() * 0.45,
        2.6
      );
    }
  }

  // 3D Heart-Shaped Firework Burst
  spawnHeartFirework(worldPos) {
    const cHeart = new THREE.Color('#ff3d7f');
    const cGold = new THREE.Color('#ffe082');
    for (let i = 0; i < 150; i++) {
      const t = (i / 150) * TWO_PI;
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.24;
      const hy =
        (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.24;
      const hz = (Math.random() - 0.5) * 1.1;
      this._emitSpark(
        worldPos.x,
        worldPos.y,
        worldPos.z,
        hx + (Math.random() - 0.5) * 0.35,
        hy + 0.8 + (Math.random() - 0.5) * 0.35,
        hz,
        i % 5 === 0 ? cGold : cHeart,
        3.8,
        0.52,
        1.45
      );
    }
  }

  // Expanding Golden Saturn Ring around the tree
  spawnSaturnHaloRing() {
    const cGold = new THREE.Color('#ffd966');
    const cCyan = new THREE.Color('#5efce8');
    for (let i = 0; i < 220; i++) {
      const a = (i / 220) * TWO_PI;
      const speed = 5.4 + (Math.random() - 0.5) * 0.8;
      this._emitSpark(
        0,
        0.6,
        0,
        Math.cos(a) * speed,
        (Math.random() - 0.5) * 0.6,
        Math.sin(a) * speed,
        i % 3 === 0 ? cCyan : cGold,
        3.5,
        0.48,
        0.18
      );
    }
  }

  // 3D Blazing Shooting Star (from sky flick gesture or meteor shower!)
  spawnShootingStar(startPos, velocityVec) {
    const palette = COLOR_THEMES[this.currentThemeKey].fireworks;
    const col = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
    this.shootingStars.push({
      pos: startPos.clone(),
      vel: velocityVec.clone(),
      life: 1.0,
      color: col
    });
  }

  triggerMeteorShower(count = 6) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const start = new THREE.Vector3(
          -9 + Math.random() * 10,
          7.5 + Math.random() * 3.5,
          -4 + (Math.random() - 0.5) * 6
        );
        const vel = new THREE.Vector3(
          9.5 + Math.random() * 4.5,
          -5.5 - Math.random() * 2.5,
          (Math.random() - 0.5) * 3.0
        );
        this.spawnShootingStar(start, vel);
      }, i * 190);
    }
  }

  // Musical Piano Fountain Jet (8 scale notes around the base aurora ring!)
  spawnMusicalFountainJet(scaleIndex) {
    const angle = (scaleIndex / 8) * TWO_PI + this.treeGroup.rotation.y;
    const r = 3.8;
    const origin = new THREE.Vector3(Math.cos(angle) * r, -4.8, Math.sin(angle) * r);
    const col = new THREE.Color().setHSL((scaleIndex / 8) * 0.85, 0.95, 0.64);

    for (let i = 0; i < 42; i++) {
      const spread = 0.75;
      this._emitSpark(
        origin.x + (Math.random() - 0.5) * 0.25,
        origin.y,
        origin.z + (Math.random() - 0.5) * 0.25,
        -Math.cos(angle) * 1.45 + (Math.random() - 0.5) * spread,
        7.8 + Math.random() * 3.2,
        -Math.sin(angle) * 1.45 + (Math.random() - 0.5) * spread,
        col,
        3.2 + Math.random() * 1.4,
        0.58 + Math.random() * 0.25,
        4.6
      );
    }
    this.pulseBeat();
  }

  // Shake Christmas Tree -> Rustle branches & shake loose 180 glowing golden snow sparks!
  triggerTreeShake() {
    this.shakeEnergy = 1.0;
    const cSnow = new THREE.Color('#e8f8ff');
    const cGold = new THREE.Color('#ffe082');
    for (let i = 0; i < 165; i++) {
      const h = Math.random() * 0.9;
      const maxR = (1.0 - Math.pow(h, 0.88)) * 4.2;
      const a = Math.random() * TWO_PI;
      const r = maxR * (0.5 + Math.random() * 0.55);
      const y = -4.8 + h * 9.3;
      this._emitSpark(
        Math.cos(a) * r,
        y,
        Math.sin(a) * r,
        Math.cos(a) * (1.2 + Math.random() * 1.8),
        0.4 + Math.random() * 1.1,
        Math.sin(a) * r * 0.4,
        i % 3 === 0 ? cGold : cSnow,
        2.6 + Math.random() * 1.6,
        0.52 + Math.random() * 0.35,
        3.2
      );
    }
  }

  triggerRainbowHelix() {
    this.rainbowTime = 0.0;
  }

  triggerBlizzardVortex(durationSec = 4.5) {
    this.blizzardTimer = durationSec;
  }

  spawnStardustTrail(worldPos, count = 5) {
    const palette = COLOR_THEMES[this.currentThemeKey].fireworks;
    const col = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
    for (let i = 0; i < count; i++) {
      this._emitSpark(
        worldPos.x + (Math.random() - 0.5) * 0.24,
        worldPos.y + (Math.random() - 0.5) * 0.24,
        worldPos.z + (Math.random() - 0.5) * 0.24,
        (Math.random() - 0.5) * 1.1,
        0.4 + Math.random() * 1.1,
        (Math.random() - 0.5) * 1.1,
        col,
        2.1 + Math.random() * 1.6,
        0.95 + Math.random() * 0.55,
        0.35
      );
    }
  }

  triggerShockwave(worldPos) {
    const localPos = this.treeGroup.worldToLocal(worldPos.clone());
    const slot = this.shockwaves[this.shockwaveSlot];
    slot.set(localPos.x, localPos.y, localPos.z, 0.0);
    this.shockwaveSlot = (this.shockwaveSlot + 1) % this.shockwaves.length;
  }

  triggerCrownCascade() {
    this.cascadeTime = 0.0;
    const starWorld = new THREE.Vector3();
    this.starGroup.getWorldPosition(starWorld);
    this.spawnFirework(starWorld, 170, 1.25);
  }

  triggerGrandFinale(onStepSound) {
    this.triggerCrownCascade();
    this.triggerRainbowHelix();
    this.triggerMeteorShower(5);
    const ringOffsets = [
      new THREE.Vector3(-4.2, 2.8, 1.5),
      new THREE.Vector3(4.2, 3.2, -1.2),
      new THREE.Vector3(-3.0, 5.2, -2.2),
      new THREE.Vector3(3.4, 5.0, 2.0),
      new THREE.Vector3(0.0, 6.2, 0.0)
    ];
    ringOffsets.forEach((pos, idx) => {
      setTimeout(() => {
        if (idx === 4) {
          this.spawnHeartFirework(pos);
        } else {
          this.spawnFirework(pos, 135, 1.12);
        }
        this.triggerShockwave(pos);
        if (onStepSound) onStepSound(idx);
      }, 180 + idx * 210);
    });
  }

  setShape(shapeIndex) {
    const idx = ((shapeIndex % SHAPE_COUNT) + SHAPE_COUNT) % SHAPE_COUNT;
    if (idx === this.activeShape) return idx;
    this.activeShape = idx;
    for (let i = 0; i < SHAPE_COUNT; i++) {
      this.targetMorphArr[i] = i === idx ? 1.0 : 0.0;
    }
    this.morphSwirl = 1.0;
    return idx;
  }

  cycleShape() {
    return this.setShape(this.activeShape + 1);
  }

  setTheme(themeKey) {
    const theme = COLOR_THEMES[themeKey];
    if (!theme) return;
    this.currentThemeKey = themeKey;
    this.targetColors.primary.copy(theme.primary);
    this.targetColors.secondary.copy(theme.secondary);
    this.targetColors.accent.copy(theme.accent);
    this.targetColors.ribbon.copy(theme.ribbon);
    this.targetColors.star.copy(theme.star);
  }

  toggleBrushMode() {
    this.pointerMode = this.pointerMode > 0 ? -1.0 : 1.0;
    return this.pointerMode;
  }

  updatePointerField(worldPos, active) {
    if (active && worldPos) {
      this.treeGroup.worldToLocal(this.pointerLocalPos.copy(worldPos));
      this.pointerTargetStrength = 1.0;
    } else {
      this.pointerTargetStrength = 0.0;
    }
  }

  setCharging(active, worldPos) {
    if (active) {
      if (worldPos) {
        this.treeGroup.worldToLocal(this.chargeCenter.copy(worldPos));
      } else {
        this.chargeCenter.set(0, 0.4, 0);
      }
      this.targetCharge = 1.0;
    } else {
      if (this.charge > 0.25) {
        this.explosion = Math.min(1.0, 0.45 + this.charge * 0.7);
        const burstWorld = this.treeGroup.localToWorld(this.chargeCenter.clone());
        this.spawnFirework(burstWorld, 190, 1.35);
      }
      this.targetCharge = 0.0;
    }
  }

  pulseBeat() {
    this.beatPulse = 1.0;
  }

  setAudioEnergy(bass, high) {
    this.audioBass = bass;
    this.audioHigh = high;
  }

  addSpinImpulse(deltaRad) {
    this.spinVelocity = THREE.MathUtils.clamp(this.spinVelocity + deltaRad, -0.14, 0.14);
  }

  onResize() {
    const pr = Math.min(window.devicePixelRatio, 2);
    const isMob = window.innerWidth <= 768;
    this.treeMaterial.uniforms.uPixelRatio.value = pr;
    this.treeMaterial.uniforms.uPointBoost.value = isMob ? 1.32 : 1.0;
    this.snowMaterial.uniforms.uPixelRatio.value = pr;
    this.sparkMaterial.uniforms.uPixelRatio.value = pr;
    this.sparkMaterial.uniforms.uPointBoost.value = isMob ? 1.28 : 1.0;
    this.brushMaterial.uniforms.uPixelRatio.value = pr;
    this.brushMaterial.uniforms.uPointBoost.value = isMob ? 1.28 : 1.0;
  }

  update(dt, elapsed) {
    const clampedDt = Math.min(dt, 0.05);

    // 1. Rotate tree smoothly with user spin inertia
    this.treeGroup.rotation.y += this.autoRotateSpeed * clampedDt + this.spinVelocity;
    this.spinVelocity *= Math.pow(0.92, clampedDt * 60);

    // Apex star visibility
    const treeWeight = this.morphArr[0];
    this.starGroup.scale.setScalar(Math.max(0.001, treeWeight));
    this.starGroup.visible = treeWeight > 0.03;
    if (this.starGroup.visible) {
      this.starCoreMesh.rotation.y = elapsed * 0.9;
      this.starCoronaMesh.quaternion.copy(this.camera.quaternion);
      this.starCoronaMaterial.uniforms.uTime.value = elapsed;
      this.starCoronaMaterial.uniforms.uPulse.value =
        this.beatPulse + this.audioBass * 0.6 + Math.max(0, this.charge);
      this.starCoronaMaterial.uniforms.uStarColor.value.lerp(
        this.targetColors.star,
        clampedDt * 4.0
      );
    }

    // 2. Orbiting Interactive 3D Gift Orbs update
    for (const orb of this.giftOrbs) {
      if (!orb.alive) {
        orb.respawnTimer -= clampedDt;
        if (orb.respawnTimer <= 0) {
          orb.alive = true;
          orb.scale = 0.05;
          orb.holder.visible = true;
        }
        continue;
      }
      const targetScale = this.hoveredOrb === orb.index ? 1.42 : 1.0;
      orb.scale += (targetScale - orb.scale) * (1.0 - Math.exp(-9.0 * clampedDt));
      orb.holder.scale.setScalar(orb.scale);

      const isPortraitPhone = window.innerWidth < window.innerHeight;
      const orbRadiusScale = isPortraitPhone ? 0.82 : 1.0;
      const angle = elapsed * orb.cfg.speed + orb.cfg.phase;
      const bob = Math.sin(elapsed * 1.9 + orb.cfg.phase) * 0.35;
      orb.holder.position.set(
        Math.cos(angle) * orb.cfg.radius * orbRadiusScale,
        orb.cfg.yBase + bob,
        Math.sin(angle) * orb.cfg.radius * orbRadiusScale
      );
      orb.meshGroup.rotation.y = elapsed * 1.4 + orb.cfg.phase;
      orb.meshGroup.rotation.x = Math.sin(elapsed * 1.2 + orb.cfg.phase) * 0.25;
      orb.haloMesh.quaternion.copy(this.camera.quaternion);
      orb.haloMat.uniforms.uTime.value = elapsed;
      orb.haloMat.uniforms.uPulse.value =
        (this.hoveredOrb === orb.index ? 0.65 : 0.0) + this.audioBass * 0.4;
    }

    // 3. Smoothly damp 6 morph weights & transition swirl
    const lerpFactor = 1.0 - Math.exp(-3.4 * clampedDt);
    for (let i = 0; i < SHAPE_COUNT; i++) {
      this.morphArr[i] += (this.targetMorphArr[i] - this.morphArr[i]) * lerpFactor;
    }
    this.morphSwirl *= Math.exp(-2.6 * clampedDt);

    // 4. Smoothly interpolate theme colors
    const u = this.treeMaterial.uniforms;
    const colorRate = 1.0 - Math.exp(-4.2 * clampedDt);
    u.uColorPrimary.value.lerp(this.targetColors.primary, colorRate);
    u.uColorSecondary.value.lerp(this.targetColors.secondary, colorRate);
    u.uColorAccent.value.lerp(this.targetColors.accent, colorRate);
    u.uColorRibbon.value.lerp(this.targetColors.ribbon, colorRate);

    // 5. Advance shockwaves, cascade, rainbow wave & tree-shake decay
    for (let i = 0; i < 4; i++) {
      if (this.shockwaves[i].w >= 0) {
        this.shockwaves[i].w += clampedDt;
        if (this.shockwaves[i].w > 2.5) this.shockwaves[i].w = -1;
      }
    }

    if (this.cascadeTime >= 0) {
      this.cascadeTime += clampedDt;
      if (this.cascadeTime > 2.7) this.cascadeTime = -1;
    }
    u.uCascadeTime.value = this.cascadeTime;

    if (this.rainbowTime >= 0) {
      this.rainbowTime += clampedDt;
      if (this.rainbowTime > 3.5) this.rainbowTime = -1;
    }
    u.uRainbowTime.value = this.rainbowTime;

    this.shakeEnergy *= Math.exp(-4.5 * clampedDt);
    u.uShakeEnergy.value = this.shakeEnergy;

    // 6. Pointer brush, charge, supernova & audio reactivity
    this.pointerStrength +=
      (this.pointerTargetStrength - this.pointerStrength) * (1.0 - Math.exp(-10.0 * clampedDt));
    u.uPointerStrength.value = this.pointerStrength;
    u.uPointerMode.value = this.pointerMode;

    if (this.targetCharge > 0.5) {
      this.charge = Math.min(1.0, this.charge + clampedDt * 0.95);
    } else {
      this.charge *= Math.exp(-10.0 * clampedDt);
    }
    u.uCharge.value = this.charge;

    if (this.explosion > 0.001) {
      this.explosion *= Math.exp(-2.35 * clampedDt);
      if (this.explosion < 0.002) this.explosion = 0;
    }
    u.uExplosion.value = this.explosion;

    this.beatPulse *= Math.exp(-6.5 * clampedDt);
    u.uBeatPulse.value = this.beatPulse;
    u.uAudioBass.value = this.audioBass;
    u.uAudioHigh.value = this.audioHigh;
    u.uTime.value = elapsed;
    u.uMorphSwirl.value = this.morphSwirl;
    u.uSpinEnergy.value = Math.min(2.5, Math.abs(this.spinVelocity) * 35.0);

    this.brushMaterial.uniforms.uTime.value = elapsed;

    // 7. Snow & Blizzard Vortex update
    if (this.blizzardTimer > 0) {
      this.blizzardTimer -= clampedDt;
      this.blizzardStrength += (1.0 - this.blizzardStrength) * (1.0 - Math.exp(-3.5 * clampedDt));
    } else {
      this.blizzardStrength *= Math.exp(-2.0 * clampedDt);
    }
    this.snowMaterial.uniforms.uTime.value = elapsed;
    this.snowMaterial.uniforms.uBlizzard.value = this.blizzardStrength;
    this.snowMaterial.uniforms.uWind.value = THREE.MathUtils.clamp(
      this.spinVelocity * 26.0,
      -2.2,
      2.2
    );

    // 8. Shooting Stars flight & comet trail emission
    const whiteGold = new THREE.Color('#fff7d6');
    for (let s = this.shootingStars.length - 1; s >= 0; s--) {
      const st = this.shootingStars[s];
      st.life -= clampedDt * 0.92;
      st.pos.addScaledVector(st.vel, clampedDt);
      st.vel.y -= 1.8 * clampedDt;

      // Shed dense blazing comet head + tail sparks
      for (let k = 0; k < 5; k++) {
        this._emitSpark(
          st.pos.x - st.vel.x * clampedDt * (k * 0.2),
          st.pos.y - st.vel.y * clampedDt * (k * 0.2),
          st.pos.z - st.vel.z * clampedDt * (k * 0.2),
          (Math.random() - 0.5) * 1.3,
          (Math.random() - 0.5) * 1.3,
          (Math.random() - 0.5) * 1.3,
          k === 0 ? whiteGold : st.color,
          k === 0 ? 5.2 : 2.8,
          1.35 + Math.random() * 0.5,
          0.4
        );
      }

      if (st.life <= 0) {
        this.spawnFirework(st.pos, 45, 0.55);
        this.shootingStars.splice(s, 1);
      }
    }

    // 9. Dynamic Fireworks & Sparks Physics
    let anyAlive = false;
    const drag = Math.pow(0.962, clampedDt * 60);
    for (let i = 0; i < this.maxSparks; i++) {
      const life = this.sparkLives[i];
      if (life <= 0.001) continue;
      anyAlive = true;

      const nextLife = life - this.sparkDecays[i] * clampedDt;
      if (nextLife <= 0.001) {
        this.sparkLives[i] = 0;
        continue;
      }
      this.sparkLives[i] = nextLife;

      const i3 = i * 3;
      this.sparkVelocities[i3] *= drag;
      this.sparkVelocities[i3 + 1] =
        this.sparkVelocities[i3 + 1] * drag - this.sparkGravities[i] * clampedDt;
      this.sparkVelocities[i3 + 2] *= drag;

      this.sparkPositions[i3] += this.sparkVelocities[i3] * clampedDt;
      this.sparkPositions[i3 + 1] += this.sparkVelocities[i3 + 1] * clampedDt;
      this.sparkPositions[i3 + 2] += this.sparkVelocities[i3 + 2] * clampedDt;
    }

    if (anyAlive) {
      this.sparkGeometry.attributes.position.needsUpdate = true;
      this.sparkGeometry.attributes.aColor.needsUpdate = true;
      this.sparkGeometry.attributes.aSize.needsUpdate = true;
      this.sparkGeometry.attributes.aLife.needsUpdate = true;
    } else {
      this.sparkGeometry.attributes.aLife.needsUpdate = true;
    }
  }
}
