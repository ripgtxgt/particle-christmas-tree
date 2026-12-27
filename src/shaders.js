// Custom GLSL Shaders for 3D Interactive Particle Christmas Tree (v2 Enhanced Interactions & Audio Reactivity)

export const TREE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointBoost;
  uniform float uMorphArr[6];      // 0:Tree, 1:Galaxy, 2:Globe, 3:Heart, 4:GiftBox, 5:Bell
  uniform float uMorphSwirl;
  uniform float uSpinEnergy;
  uniform float uBeatPulse;
  uniform float uAudioBass;
  uniform float uAudioHigh;

  // Theme Colors
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;
  uniform vec3 uColorAccent;
  uniform vec3 uColorRibbon;

  // Up to 4 simultaneous 3D click shockwaves (.xyz = local origin, .w = elapsed sec, <0 inactive)
  uniform vec4 uShockwaves[4];

  // 3D Magnetic Pointer Brush
  uniform vec3 uPointerPos;
  uniform float uPointerStrength;
  uniform float uPointerMode;      // 1.0 = repel swirl, -1.0 = attract magnet

  // Long-press Charge & Supernova Explosion
  uniform float uCharge;
  uniform float uExplosion;
  uniform vec3 uChargeCenter;

  // Special Waves: Top-down cascade & Bottom-up Aurora Rainbow Helix & Tree Shake tremor
  uniform float uCascadeTime;
  uniform float uRainbowTime;
  uniform float uShakeEnergy;

  attribute vec3 aTarget1;         // Spiral Galaxy
  attribute vec3 aTarget2;         // Crystal Snow Globe
  attribute vec3 aTarget3;         // 3D Starlight Heart
  attribute vec3 aTarget4;         // 3D Ribbon Gift Box
  attribute vec3 aTarget5;         // 3D Golden Christmas Bell
  attribute vec3 aRandom;          // (-1..1) random vector per particle
  attribute float aSize;
  attribute float aPhase;
  attribute float aRole;           // 0.0: foliage, 1.0: ribbon, 2.0: base ring, 3.0: ornament
  attribute float aColorSeed;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vRole;
  varying float vTwinkle;

  mat2 rot2D(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  vec3 hsl2rgb(vec3 c) {
    vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
    return c.z + c.y * (rgb - 0.5) * (1.0 - abs(2.0 * c.z - 1.0));
  }

  void main() {
    // 1. Blend 6 target morph positions
    vec3 pos = position * uMorphArr[0]
             + aTarget1 * uMorphArr[1]
             + aTarget2 * uMorphArr[2]
             + aTarget3 * uMorphArr[3]
             + aTarget4 * uMorphArr[4]
             + aTarget5 * uMorphArr[5];

    // Swinging bell motion when in Bell shape (index 5)
    if (uMorphArr[5] > 0.01) {
      float swing = sin(uTime * 2.6) * 0.16 * uMorphArr[5];
      vec2 piv = pos.xy - vec2(0.0, 4.2);
      pos.xy = vec2(0.0, 4.2) + rot2D(swing) * piv;
    }

    // Graceful vortex twist during shape transitions
    if (uMorphSwirl > 0.001) {
      float swirlAngle = uMorphSwirl * (1.8 + aRandom.x * 1.1) + pos.y * 0.18 * uMorphSwirl;
      pos.xz = rot2D(swirlAngle) * pos.xz;
      pos += aRandom * (uMorphSwirl * 0.65);
    }

    // 2. Role-specific organic motion & Audio Spectrum Reactivity
    float t = uTime;
    if (aRole > 0.5 && aRole < 1.5) {
      // Spiral Ribbon
      float flow = sin(t * (2.2 + uSpinEnergy * 1.5) - pos.y * 1.6 + aPhase);
      pos.xz *= 1.0 + (0.025 * flow + uAudioHigh * 0.035) * uMorphArr[0];
      pos.y += sin(t * 1.8 + aPhase) * 0.05;
    } else if (aRole > 1.5 && aRole < 2.5) {
      // Base Magic Ring: expands gently on BGM bass beats
      float ringAngle = -t * 0.24 * uMorphArr[0];
      pos.xz = rot2D(ringAngle) * pos.xz * (1.0 + uAudioBass * 0.08 * uMorphArr[0]);
      pos.y += sin(t * 1.6 + length(pos.xz) * 1.4 + aPhase) * (0.07 + uAudioBass * 0.08) * uMorphArr[0];
    } else {
      // Foliage & Ornaments: pine-bough breathing + tree-shake rustle
      float sway = sin(t * 1.35 + pos.y * 0.7 + aPhase) * 0.045;
      pos.x += sway;
      pos.z += cos(t * 1.15 + pos.x * 0.6 + aPhase) * 0.045;
      if (uShakeEnergy > 0.005) {
        pos.x += sin(t * 36.0 + pos.y * 2.5 + aPhase) * 0.24 * uShakeEnergy;
        pos.z += cos(t * 32.0 + pos.y * 2.1 + aPhase) * 0.18 * uShakeEnergy;
      }
    }

    float extraGlow = uAudioHigh * 0.22;

    // 3. 3D Spherical Click Shockwaves (4 slots)
    for (int i = 0; i < 4; i++) {
      float wt = uShockwaves[i].w;
      if (wt >= 0.0 && wt < 2.4) {
        vec3 toP = pos - uShockwaves[i].xyz;
        float dist = length(toP) + 0.001;
        float waveRadius = wt * 7.8;
        float ring = exp(-pow((dist - waveRadius) * 1.55, 2.0));
        float fade = 1.0 - smoothstep(0.35, 2.4, wt);
        float amp = ring * fade;
        pos += (toP / dist) * amp * 0.72;
        extraGlow += amp * 1.25;
      }
    }

    // 4. Top-Star Golden Cascade Wave
    if (uCascadeTime >= 0.0 && uCascadeTime < 2.6) {
      float frontY = 5.6 - uCascadeTime * 5.2;
      float band = exp(-pow((pos.y - frontY) * 1.35, 2.0));
      float fade = 1.0 - smoothstep(1.4, 2.6, uCascadeTime);
      float cAmp = band * fade;
      pos.xz *= 1.0 + cAmp * 0.14;
      extraGlow += cAmp * 1.4;
    }

    // 5. Bottom-Up Polychromatic Aurora Rainbow Helix Wave
    float rainbowMix = 0.0;
    vec3 rainbowCol = vec3(1.0);
    if (uRainbowTime >= 0.0 && uRainbowTime < 3.4) {
      float frontY = -5.2 + uRainbowTime * 4.2;
      float band = exp(-pow((pos.y - frontY) * 0.85, 2.0));
      float fade = 1.0 - smoothstep(2.0, 3.4, uRainbowTime);
      rainbowMix = clamp(band * fade * 1.3, 0.0, 1.0);
      float hue = fract((pos.y + 5.0) * 0.12 + atan(pos.z, pos.x) / 6.28318 - uTime * 0.6);
      rainbowCol = hsl2rgb(vec3(hue, 0.92, 0.62));
      pos.xz *= 1.0 + rainbowMix * 0.11;
      extraGlow += rainbowMix * 0.95;
    }

    // 6. 3D Magnetic Pointer / Finger / AI-Hand Force Field
    if (uPointerStrength > 0.001) {
      vec3 diff = pos - uPointerPos;
      float d = length(diff) + 0.001;
      float influence = exp(-(d * d) / 3.6) * uPointerStrength;
      vec3 radial = diff / d;
      vec3 swirlDir = normalize(cross(vec3(0.0, 1.0, 0.0), radial) + vec3(0.0001));
      if (uPointerMode > 0.0) {
        pos += (radial * 1.22 + swirlDir * 0.68) * influence;
      } else {
        float pull = smoothstep(0.22, 1.9, d);
        pos += (-radial * 0.95 * pull + swirlDir * 0.85) * influence;
      }
      extraGlow += influence * 1.1;
    }

    // 7. Long-Press Core Charge & Supernova Release
    if (uCharge > 0.001) {
      vec3 toCenter = uChargeCenter - pos;
      float swirlA = uCharge * 3.8 * (1.0 / (length(toCenter) * 0.35 + 0.6));
      vec3 pullPos = mix(pos, uChargeCenter + aRandom * 0.55, uCharge * 0.76);
      vec2 relXZ = pullPos.xz - uChargeCenter.xz;
      pullPos.xz = uChargeCenter.xz + rot2D(swirlA) * relXZ;
      pullPos += aRandom * sin(t * 42.0 + aPhase) * (0.09 * uCharge);
      pos = pullPos;
      extraGlow += uCharge * 1.35;
    }

    if (uExplosion > 0.001) {
      vec3 blastDir = normalize(pos - uChargeCenter + aRandom * 0.45 + vec3(0.0001));
      float blastDist = uExplosion * (4.8 + (aRandom.y * 0.5 + 0.5) * 5.8);
      pos += blastDir * blastDist;
      pos.xz = rot2D(uExplosion * 1.6) * pos.xz;
      extraGlow += uExplosion * 1.4;
    }

    // 8. Color Computation by Role, Audio Beat & Rainbow Wave
    float twinkle = 0.62 + 0.38 * sin(t * (2.6 + aColorSeed * 3.2) + aPhase);
    vec3 baseCol;
    float roleAlpha = 0.44;

    if (aRole > 2.5) {
      if (aColorSeed < 0.36) {
        baseCol = uColorSecondary * 1.38;
      } else if (aColorSeed < 0.72) {
        baseCol = uColorAccent * 1.42;
      } else {
        baseCol = mix(uColorRibbon, vec3(1.0, 0.96, 0.86), 0.45) * 1.3;
      }
      twinkle += (uBeatPulse + uAudioBass * 0.6) * 0.58;
      roleAlpha = 0.92;
    } else if (aRole > 0.5 && aRole < 1.5) {
      baseCol = mix(uColorRibbon, uColorSecondary, 0.35 + 0.35 * sin(t * 2.8 + aPhase)) * 1.15;
      roleAlpha = 0.72;
    } else if (aRole > 1.5 && aRole < 2.5) {
      baseCol = mix(uColorPrimary, uColorSecondary, aColorSeed * 0.72) * (0.88 + uAudioBass * 0.4);
      roleAlpha = 0.46;
    } else {
      baseCol = mix(uColorPrimary * 0.92, uColorSecondary * 0.85, pow(aColorSeed, 2.4) * 0.42);
      if (aColorSeed > 0.91) {
        baseCol = mix(baseCol, uColorAccent, 0.68);
      }
      roleAlpha = 0.38;
    }

    if (rainbowMix > 0.01) {
      baseCol = mix(baseCol, rainbowCol * 1.45, rainbowMix);
    }

    vec3 hotColor = mix(uColorRibbon, vec3(1.0, 0.96, 0.85), 0.45);
    vColor = mix(baseCol, hotColor * 1.35, clamp(extraGlow * 0.62, 0.0, 1.0));
    vColor *= (0.72 + 0.38 * twinkle + extraGlow * 0.42);

    vRole = aRole;
    vTwinkle = twinkle + extraGlow;
    vAlpha = clamp(roleAlpha * (0.75 + 0.25 * twinkle) + extraGlow * 0.42, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float depthScale = 290.0 / max(-mvPosition.z, 0.8);
    float pulseScale = 1.0 + extraGlow * 0.42 + (aRole > 2.5 ? (uBeatPulse + uAudioBass * 0.5) * 0.34 : 0.0);
    gl_PointSize = clamp(aSize * uPointBoost * pulseScale * uPixelRatio * depthScale * 0.055, 1.3, 84.0 * uPixelRatio);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const TREE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vRole;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float alpha = 0.0;
    vec3 col = vColor;

    if (vRole > 2.5) {
      float core = exp(-d * d * 36.0);
      float halo = exp(-d * d * 10.5) * 0.55;
      float crossX = exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 5.0);
      float crossY = exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 5.0);
      float rays = (crossX + crossY) * 0.65;
      alpha = clamp((core + halo + rays) * vAlpha, 0.0, 1.0);
      col = mix(col, vec3(1.0, 0.99, 0.95), core * 0.65);
    } else {
      float core = exp(-d * d * 32.0);
      float softGlow = pow(max(0.0, 1.0 - d * 2.0), 2.3) * 0.48;
      alpha = clamp((core * 0.85 + softGlow) * vAlpha, 0.0, 1.0);
      col = mix(col, col * 1.25 + vec3(0.12, 0.1, 0.06), core * 0.35);
    }

    gl_FragColor = vec4(col, alpha);
  }
`;

export const SNOW_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uWind;
  uniform float uBlizzard;

  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;

  varying float vOpacity;

  mat2 rot2D(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    vec3 pos = position;
    float speedMult = 1.0 + uBlizzard * 2.2;
    float fall = mod(pos.y - uTime * aSpeed * speedMult + 12.0, 24.0) - 12.0;
    pos.y = fall;
    pos.x += sin(uTime * 0.65 + aPhase) * 0.65 + uWind * (pos.y + 12.0) * 0.08;
    pos.z += cos(uTime * 0.52 + aPhase * 1.3) * 0.65;

    if (uBlizzard > 0.01) {
      float vortexAngle = uTime * 2.4 * uBlizzard + pos.y * 0.18;
      pos.xz = rot2D(vortexAngle) * pos.xz;
    }

    float edgeFade = smoothstep(-12.0, -9.0, pos.y) * (1.0 - smoothstep(9.0, 12.0, pos.y));
    vOpacity = edgeFade * (0.45 + 0.35 * sin(uTime * 1.8 + aPhase) + uBlizzard * 0.25);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float s = aSize * (1.0 + uBlizzard * 0.45);
    gl_PointSize = clamp(s * uPixelRatio * (200.0 / max(-mvPosition.z, 1.0)) * 0.05, 1.0, 28.0 * uPixelRatio);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const SNOW_FRAGMENT_SHADER = /* glsl */ `
  varying float vOpacity;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float flake = pow(max(0.0, 1.0 - d * 2.0), 1.8);
    gl_FragColor = vec4(0.9, 0.96, 1.0, clamp(flake * vOpacity, 0.0, 1.0));
  }
`;

export const SPARK_VERTEX_SHADER = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uPointBoost;

  attribute vec3 aColor;
  attribute float aSize;
  attribute float aLife;

  varying vec3 vColor;
  varying float vLife;

  void main() {
    vColor = aColor;
    vLife = aLife;

    if (aLife <= 0.001) {
      gl_PointSize = 0.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float scale = (0.35 + 0.65 * aLife);
    gl_PointSize = clamp(aSize * uPointBoost * scale * uPixelRatio * (280.0 / max(-mvPosition.z, 0.8)) * 0.055, 1.2, 76.0 * uPixelRatio);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const SPARK_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vLife;

  void main() {
    if (vLife <= 0.001) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * d * 34.0);
    float crossRay = (exp(-abs(uv.x) * 24.0) * exp(-abs(uv.y) * 5.0)
                    + exp(-abs(uv.y) * 24.0) * exp(-abs(uv.x) * 5.0)) * 0.55;
    float glow = pow(max(0.0, 1.0 - d * 2.0), 2.0) * 0.6;
    float alpha = clamp((core + crossRay + glow) * smoothstep(0.0, 0.25, vLife), 0.0, 1.0);
    vec3 col = mix(vColor, vec3(1.0, 0.99, 0.94), core * 0.7);
    gl_FragColor = vec4(col * 1.35, alpha);
  }
`;

// Persistent 3D Starlight Drawing Brush Shader (attached to treeGroup so your 3D light art rotates with the tree!)
export const BRUSH_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointBoost;

  attribute vec3 aColor;
  attribute float aSize;
  attribute float aActive;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vActive;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    vActive = aActive;

    if (aActive < 0.5) {
      gl_PointSize = 0.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    float twinkle = 0.72 + 0.28 * sin(uTime * 4.2 + aPhase);
    vTwinkle = twinkle;
    vec3 pos = position + vec3(
      sin(uTime * 2.0 + aPhase) * 0.03,
      cos(uTime * 2.3 + aPhase) * 0.03,
      sin(uTime * 1.8 + aPhase * 1.4) * 0.03
    );

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aSize * uPointBoost * (0.85 + 0.25 * twinkle) * uPixelRatio * (280.0 / max(-mvPosition.z, 0.8)) * 0.055, 1.6, 72.0 * uPixelRatio);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const BRUSH_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vActive;
  varying float vTwinkle;

  void main() {
    if (vActive < 0.5) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * d * 36.0);
    float rays = (exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 5.5)
                + exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 5.5)) * 0.65;
    float halo = pow(max(0.0, 1.0 - d * 2.0), 2.2) * 0.55;
    float alpha = clamp((core + rays + halo) * vTwinkle, 0.0, 1.0);
    vec3 col = mix(vColor * 1.25, vec3(1.0, 0.99, 0.95), core * 0.72);
    gl_FragColor = vec4(col, alpha);
  }
`;

export const STAR_CORONA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const STAR_CORONA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uStarColor;
  uniform float uPulse;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * d * 65.0);
    float halo = exp(-d * d * 12.0) * 0.48;

    float r1 = exp(-abs(uv.x) * 34.0) * exp(-abs(uv.y) * 4.2)
             + exp(-abs(uv.y) * 34.0) * exp(-abs(uv.x) * 4.2);

    vec2 diag = vec2(uv.x * 0.7071 - uv.y * 0.7071, uv.x * 0.7071 + uv.y * 0.7071);
    float r2 = (exp(-abs(diag.x) * 42.0) * exp(-abs(diag.y) * 6.5)
             +  exp(-abs(diag.y) * 42.0) * exp(-abs(diag.x) * 6.5)) * 0.55;

    float shimmer = 0.88 + 0.12 * sin(uTime * 4.2) + uPulse * 0.35;
    float intensity = (core * 1.4 + halo + (r1 + r2) * 0.8) * shimmer;
    intensity *= smoothstep(0.5, 0.32, d);

    vec3 col = mix(uStarColor, vec3(1.0, 0.99, 0.95), clamp(core * 1.2, 0.0, 1.0));
    gl_FragColor = vec4(col * 1.3, clamp(intensity, 0.0, 1.0));
  }
`;
