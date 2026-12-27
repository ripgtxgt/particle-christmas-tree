import * as THREE from 'three';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17]
];

export class GestureController {
  constructor({ domElement, camera, particleScene, audio, getDict, callbacks }) {
    this.domElement = domElement;
    this.camera = camera;
    this.particleScene = particleScene;
    this.audio = audio;
    this.getDict = getDict || (() => null);
    this.cb = callbacks || {};

    // Spherical Orbit Camera State (precision-calibrated for mobile portrait & desktop landscape)
    this.lookTarget = new THREE.Vector3(0, 0.35, 0);
    this.maxRadius = 28.5;
    const initialIdeal = this._computeIdealRadius();
    this.radius = initialIdeal;
    this.targetRadius = initialIdeal;
    this.lastAspectBucket = window.innerWidth < window.innerHeight ? 'portrait' : 'landscape';
    this.azimuth = 0.0;
    this.targetAzimuth = 0.0;
    this.polar = 1.42;
    this.targetPolar = 1.42;

    // Mobile Gyroscope & Physical Shake Sensor State
    this.sensorsEnabled = false;
    this.gyroOffsetAzimuth = 0;
    this.gyroOffsetPolar = 0;
    this.targetGyroAzimuth = 0;
    this.targetGyroPolar = 0;
    this.gyroBaseGamma = null;
    this.gyroBaseBeta = null;
    this.prevAccel = null;
    this.lastPhysicalShake = 0;

    // 3D Starlight Drawing Mode
    this.drawModeEnabled = false;
    this.isDrawingStroke = false;
    this.lastDrawPt = new THREE.Vector3();

    // Raycasting helpers & hit proxies
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this._buildHitProxies();

    // Active Pointers Map for Multi-Touch
    this.pointers = new Map();
    this.primaryId = null;
    this.primaryPointerType = 'mouse';
    this.downPos = { x: 0, y: 0 };
    this.downHitType = 'sky';
    this.lastPos = { x: 0, y: 0 };
    this.lastMoveTime = 0;
    this.downTime = 0;
    this.isDragging = false;
    this.isCharging = false;
    this.chargeStartTime = 0;
    this.longPressTimer = null;

    // Sky Flick -> Shooting Star velocity tracking
    this.flickVel = { vx: 0, vy: 0 };
    this.lastShootingStarTime = 0;

    // Tree Shake detection
    this.lastDragSignX = 0;
    this.reversalTimestamps = [];
    this.lastShakeTrigger = 0;

    // Double tap state
    this.lastTapTime = 0;
    this.lastTapPos = { x: 0, y: 0 };

    // Pinch state
    this.prevPinchDist = 0;
    this.prevPinchMid = { x: 0, y: 0 };

    // Trail throttle
    this.lastTrailTime = 0;
    this.pointerHoverActive = false;

    this._bindEvents();
    this._bindKeyboardShortcuts();
    this._autoBindPassiveSensors();
    this.updateCamera(1.0);
  }

  _computeIdealRadius() {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    if (aspect < 0.95) {
      // Mobile Portrait: lush full-stage tree framed cleanly below toast pill & above thumb bar
      this.camera.fov = 50;
      this.camera.updateProjectionMatrix();
      this.maxRadius = 30.0;
      this.lookTarget.y = 0.58;
      return THREE.MathUtils.clamp(4.52 / (0.4663 * Math.max(aspect, 0.43)), 18.2, 21.8);
    }
    this.camera.fov = 48;
    this.camera.updateProjectionMatrix();
    this.maxRadius = 28.5;
    this.lookTarget.y = 0.35;
    return 18.2;
  }

  onViewportResize() {
    const bucket = window.innerWidth < window.innerHeight ? 'portrait' : 'landscape';
    const ideal = this._computeIdealRadius();
    if (bucket !== this.lastAspectBucket) {
      this.lastAspectBucket = bucket;
      this.targetRadius = ideal;
    } else {
      this.targetRadius = THREE.MathUtils.clamp(this.targetRadius, 4.8, this.maxRadius);
    }
  }

  _haptic(pattern = 16) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {
      // Ignore on unsupported browsers
    }
  }

  static needsExplicitSensorPermission() {
    return (
      typeof window !== 'undefined' &&
      ((typeof DeviceMotionEvent !== 'undefined' &&
        typeof DeviceMotionEvent.requestPermission === 'function') ||
        (typeof DeviceOrientationEvent !== 'undefined' &&
          typeof DeviceOrientationEvent.requestPermission === 'function'))
    );
  }

  _autoBindPassiveSensors() {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch && !GestureController.needsExplicitSensorPermission()) {
      this._attachSensorListeners();
    }
  }

  async enableMobileSensors() {
    if (this.sensorsEnabled) return true;
    try {
      if (
        typeof DeviceMotionEvent !== 'undefined' &&
        typeof DeviceMotionEvent.requestPermission === 'function'
      ) {
        const res = await DeviceMotionEvent.requestPermission();
        if (res !== 'granted') return false;
      }
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        await DeviceOrientationEvent.requestPermission().catch(() => {});
      }
      this._attachSensorListeners();
      return true;
    } catch (_) {
      return false;
    }
  }

  _attachSensorListeners() {
    if (this.sensorsEnabled) return;
    this.sensorsEnabled = true;

    window.addEventListener(
      'devicemotion',
      (e) => {
        const acc = e.accelerationIncludingGravity || e.acceleration;
        if (!acc || acc.x === null) return;
        if (this.prevAccel) {
          const delta =
            Math.abs(acc.x - this.prevAccel.x) +
            Math.abs(acc.y - this.prevAccel.y) +
            Math.abs(acc.z - this.prevAccel.z);
          const now = performance.now();
          if (delta > 23 && now - this.lastPhysicalShake > 1300) {
            this.lastPhysicalShake = now;
            this.particleScene.triggerTreeShake();
            this.particleScene.triggerMeteorShower(3);
            this.audio.playSleighBell(0.085);
            setTimeout(() => this.audio.playSleighBell(0.065), 120);
            this._haptic([25, 35, 25]);
            if (this.cb.onGestureToast) {
              const t = this.getDict()?.toasts?.phoneShake || '手机摇一摇 · 抖落漫天星雪与流星！';
              this.cb.onGestureToast('📳', t, true);
            }
          }
        }
        this.prevAccel = { x: acc.x, y: acc.y, z: acc.z };
      },
      { passive: true }
    );

    window.addEventListener(
      'deviceorientation',
      (e) => {
        if (e.gamma === null || e.beta === null) return;
        if (this.gyroBaseGamma === null) {
          this.gyroBaseGamma = e.gamma;
          this.gyroBaseBeta = e.beta;
        }
        const dGamma = THREE.MathUtils.clamp(e.gamma - this.gyroBaseGamma, -35, 35);
        const dBeta = THREE.MathUtils.clamp(e.beta - this.gyroBaseBeta, -30, 30);
        this.targetGyroAzimuth = (dGamma / 35) * 0.28;
        this.targetGyroPolar = -(dBeta / 30) * 0.16;
      },
      { passive: true }
    );
  }

  _buildHitProxies() {
    const invisibleMat = new THREE.MeshBasicMaterial({ visible: false });
    const coneGeo = new THREE.ConeGeometry(4.45, 9.8, 20, 1);
    coneGeo.translate(0, 0.35, 0);
    this.treeHitMesh = new THREE.Mesh(coneGeo, invisibleMat);
    this.particleScene.treeGroup.add(this.treeHitMesh);

    const sphereGeo = new THREE.SphereGeometry(4.9, 16, 16);
    sphereGeo.translate(0, 0.4, 0);
    this.morphHitMesh = new THREE.Mesh(sphereGeo, invisibleMat);
    this.particleScene.treeGroup.add(this.morphHitMesh);

    const starHitGeo = new THREE.SphereGeometry(1.15, 12, 12);
    this.starHitMesh = new THREE.Mesh(starHitGeo, invisibleMat);
    this.particleScene.starGroup.add(this.starHitMesh);
  }

  _screenToRay(clientX, clientY) {
    const rect = this.domElement.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
  }

  pick3DPoint(clientX, clientY) {
    this._screenToRay(clientX, clientY);

    const orbMeshes = this.particleScene.getOrbHitMeshes();
    if (orbMeshes.length > 0) {
      const orbHits = this.raycaster.intersectObjects(orbMeshes, false);
      if (orbHits.length > 0) {
        return {
          type: 'orb',
          point: orbHits[0].point,
          orbIndex: orbHits[0].object.userData.orbIndex
        };
      }
    }

    if (this.particleScene.activeShape === 0) {
      const starHits = this.raycaster.intersectObject(this.starHitMesh, false);
      if (starHits.length > 0) {
        const starCenter = new THREE.Vector3();
        this.particleScene.starGroup.getWorldPosition(starCenter);
        return { type: 'star', point: starCenter };
      }
      const coneHits = this.raycaster.intersectObject(this.treeHitMesh, false);
      if (coneHits.length > 0) {
        return { type: 'body', point: coneHits[0].point };
      }
    } else {
      const sphereHits = this.raycaster.intersectObject(this.morphHitMesh, false);
      if (sphereHits.length > 0) {
        return { type: 'body', point: sphereHits[0].point };
      }
    }

    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      camDir.negate(),
      this.lookTarget
    );
    const skyPoint = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(plane, skyPoint);
    if (!skyPoint) {
      skyPoint
        .copy(this.raycaster.ray.origin)
        .addScaledVector(this.raycaster.ray.direction, this.radius * 0.9);
    }
    return { type: 'sky', point: skyPoint };
  }

  setDrawMode(enabled) {
    this.drawModeEnabled = enabled;
    this.domElement.style.cursor = enabled ? 'crosshair' : 'grab';
  }

  _bindKeyboardShortcuts() {
    const keyMap = {
      Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit7: 6, Digit8: 7,
      KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3, KeyG: 4, KeyH: 5, KeyJ: 6, KeyK: 7
    };

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.code in keyMap) {
        const idx = keyMap[e.code];
        const noteItem = this.audio.playFountainScaleNote(idx);
        this.particleScene.spawnMusicalFountainJet(idx);
        if (this.cb.onPianoNote) {
          this.cb.onPianoNote(idx, noteItem);
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        this.particleScene.triggerMeteorShower(4);
        this.audio.playShootingStarSound();
        if (this.cb.onGestureToast) {
          const t = this.getDict()?.toasts?.spaceMeteor || '召唤漫天许愿流星雨！';
          this.cb.onGestureToast('🌠', t, true);
        }
      }
    });
  }

  _bindEvents() {
    const el = this.domElement;
    el.addEventListener('contextmenu', (e) => e.preventDefault());

    el.addEventListener('pointerdown', (e) => {
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {
        // Ignore capture error on older WebViews
      }
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.audio.unlockMobileAudio();

      if (this.pointers.size === 1) {
        this.primaryId = e.pointerId;
        this.primaryPointerType = e.pointerType || 'mouse';
        this.downPos = { x: e.clientX, y: e.clientY };
        this.lastPos = { x: e.clientX, y: e.clientY };
        this.lastMoveTime = performance.now();
        this.downTime = this.lastMoveTime;
        this.flickVel = { vx: 0, vy: 0 };
        this.isDragging = false;
        this.isCharging = false;

        const initialHit = this.pick3DPoint(e.clientX, e.clientY);
        this.downHitType = initialHit.type;

        const wantsDraw = e.button === 2 || (this.drawModeEnabled && initialHit.type !== 'orb');
        this.isDrawingStroke = wantsDraw;

        if (wantsDraw) {
          this._clearLongPress();
          this.particleScene.addBrushStrokePoint(initialHit.point);
          this.lastDrawPt.copy(initialHit.point);
          if (this.cb.onBrushUpdated) {
            this.cb.onBrushUpdated(this.particleScene.drawnPointCount);
          }
          if (this.cb.onGestureToast) {
            const t = this.getDict()?.toasts?.drawing || '正在空中绘制 3D 悬浮星光轨迹...';
            this.cb.onGestureToast('🪄', t, false);
          }
          return;
        }

        this._clearLongPress();
        if (initialHit.type !== 'orb') {
          this.longPressTimer = setTimeout(() => {
            if (this.pointers.size === 1 && !this.isDragging && !this.isDrawingStroke) {
              this._startCharging(e.clientX, e.clientY);
            }
          }, 390);
        }
      } else if (this.pointers.size === 2) {
        this._clearLongPress();
        this.isDrawingStroke = false;
        if (this.isCharging) this._cancelCharging();
        const pts = Array.from(this.pointers.values());
        this.prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        this.prevPinchMid = {
          x: (pts[0].x + pts[1].x) * 0.5,
          y: (pts[0].y + pts[1].y) * 0.5
        };
      }
    });

    el.addEventListener('pointermove', (e) => {
      if (this.pointers.has(e.pointerId)) {
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // Desktop Hover
      if (this.pointers.size === 0) {
        if (e.pointerType === 'touch') return;
        const hit = this.pick3DPoint(e.clientX, e.clientY);
        if (hit.type === 'orb') {
          this.particleScene.setHoveredOrb(hit.orbIndex);
          el.style.cursor = 'pointer';
        } else {
          this.particleScene.setHoveredOrb(null);
          el.style.cursor = this.drawModeEnabled ? 'crosshair' : 'grab';
        }

        if (hit.type === 'body' || hit.type === 'star') {
          this.particleScene.updatePointerField(hit.point, true);
          this.pointerHoverActive = true;
        } else if (this.pointerHoverActive) {
          this.particleScene.updatePointerField(null, false);
          this.pointerHoverActive = false;
        }
        return;
      }

      // Two-Finger Pinch Zoom & Orbit
      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const mid = {
          x: (pts[0].x + pts[1].x) * 0.5,
          y: (pts[0].y + pts[1].y) * 0.5
        };

        if (this.prevPinchDist > 10) {
          const scaleDelta = this.prevPinchDist / Math.max(dist, 10);
          this.targetRadius = THREE.MathUtils.clamp(
            this.targetRadius * Math.pow(scaleDelta, 0.88),
            4.8,
            this.maxRadius
          );
        }

        const mdx = mid.x - this.prevPinchMid.x;
        const mdy = mid.y - this.prevPinchMid.y;
        this.targetAzimuth -= mdx * 0.0052;
        this.targetPolar = THREE.MathUtils.clamp(this.targetPolar - mdy * 0.0052, 0.32, 2.35);

        this.prevPinchDist = dist;
        this.prevPinchMid = mid;

        const now = performance.now();
        if (now - this.lastTrailTime > 28) {
          this.lastTrailTime = now;
          const h1 = this.pick3DPoint(pts[0].x, pts[0].y);
          const h2 = this.pick3DPoint(pts[1].x, pts[1].y);
          this.particleScene.spawnStardustTrail(h1.point, 2);
          this.particleScene.spawnStardustTrail(h2.point, 2);
        }
        if (this.cb.onGestureToast) {
          this.cb.onGestureToast('🔍', this.getDict()?.toasts?.pinchZoom || '双指缩放与环绕视角', false);
        }
        return;
      }

      // Single-Pointer Move
      if (this.pointers.size === 1 && e.pointerId === this.primaryId) {
        const now = performance.now();
        const moveDt = Math.max(4, now - this.lastMoveTime);
        const totalDist = Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y);
        const dx = e.clientX - this.lastPos.x;
        const dy = e.clientY - this.lastPos.y;
        this.flickVel = {
          vx: 0.55 * this.flickVel.vx + 0.45 * (dx / moveDt),
          vy: 0.55 * this.flickVel.vy + 0.45 * (dy / moveDt)
        };
        this.lastPos = { x: e.clientX, y: e.clientY };
        this.lastMoveTime = now;

        if (this.isDrawingStroke) {
          this.isDragging = true;
          const hit = this.pick3DPoint(e.clientX, e.clientY);
          if (hit.point.distanceTo(this.lastDrawPt) > 0.14) {
            const steps = Math.min(8, Math.ceil(hit.point.distanceTo(this.lastDrawPt) / 0.16));
            const interp = new THREE.Vector3();
            for (let s = 1; s <= steps; s++) {
              interp.lerpVectors(this.lastDrawPt, hit.point, s / steps);
              this.particleScene.addBrushStrokePoint(interp);
            }
            this.lastDrawPt.copy(hit.point);
            if (this.cb.onBrushUpdated) {
              this.cb.onBrushUpdated(this.particleScene.drawnPointCount);
            }
            if (now - this.lastTrailTime > 85) {
              this.lastTrailTime = now;
              this.audio.playBellNote(784 + Math.random() * 520, 0.08, 0.45);
            }
          }
          return;
        }

        if (this.isCharging) {
          const hit = this.pick3DPoint(e.clientX, e.clientY);
          this.particleScene.setCharging(true, hit.point);
          if (this.cb.onChargeProgress) {
            const prog = Math.min(1, (now - this.chargeStartTime) / 1050);
            this.cb.onChargeProgress(true, e.clientX, e.clientY, prog);
          }
          return;
        }

        // Touch thumb naturally rolls ~10-14px during a tap; generous touch threshold prevents dropped thumb taps!
        const dragThreshold = this.primaryPointerType === 'touch' ? 15 : 8;
        if (!this.isDragging && totalDist > dragThreshold) {
          this.isDragging = true;
          this._clearLongPress();
        }

        if (this.isDragging) {
          if (Math.abs(dx) > 12) {
            const sign = Math.sign(dx);
            if (this.lastDragSignX !== 0 && sign !== this.lastDragSignX) {
              this.reversalTimestamps.push(now);
              this.reversalTimestamps = this.reversalTimestamps.filter((t) => now - t < 680);
              if (
                this.reversalTimestamps.length >= 3 &&
                now - this.lastShakeTrigger > 1200
              ) {
                this.lastShakeTrigger = now;
                this.reversalTimestamps = [];
                this.particleScene.triggerTreeShake();
                this.audio.playSleighBell(0.08);
                setTimeout(() => this.audio.playSleighBell(0.06), 110);
                this._haptic([20, 30, 20]);
                if (this.cb.onGestureToast) {
                  const t = this.getDict()?.toasts?.treeShake || '摇晃圣诞树 · 抖落漫天流光星雪！';
                  this.cb.onGestureToast('🌨️', t, true);
                }
              }
            }
            this.lastDragSignX = sign;
          }

          const rotSensitivity = this.primaryPointerType === 'touch' ? 0.0056 : 0.0042;
          this.targetAzimuth -= dx * rotSensitivity;
          this.targetPolar = THREE.MathUtils.clamp(
            this.targetPolar - dy * (rotSensitivity * 1.1),
            0.32,
            2.35
          );
          this.particleScene.addSpinImpulse(dx * (this.primaryPointerType === 'touch' ? 0.0048 : 0.0038));

          const hit = this.pick3DPoint(e.clientX, e.clientY);
          this.particleScene.updatePointerField(hit.point, true);

          if (now - this.lastTrailTime > 18) {
            this.lastTrailTime = now;
            this.particleScene.spawnStardustTrail(hit.point, 4);
          }
        }
      }
    });

    const onPointerEnd = (e) => {
      this.pointers.delete(e.pointerId);
      try {
        if (el.hasPointerCapture(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      } catch (_) {
        // Ignore capture release error
      }

      if (e.pointerId === this.primaryId) {
        this._clearLongPress();
        const now = performance.now();

        if (this.isDrawingStroke) {
          this.isDrawingStroke = false;
          if (this.cb.onGestureToast) {
            const t = this.getDict()?.toasts?.drawDone || '星光灯带已挂上圣诞树，随树体 3D 旋转';
            this.cb.onGestureToast('🪄', t, true);
          }
        } else if (this.isCharging) {
          this._releaseSupernova();
        } else if (this.isDragging) {
          const speed = Math.hypot(this.flickVel.vx, this.flickVel.vy);
          if (
            this.downHitType === 'sky' &&
            speed > 0.92 &&
            now - this.lastShootingStarTime > 300
          ) {
            this.lastShootingStarTime = now;
            const startHit = this.pick3DPoint(this.downPos.x, this.downPos.y);
            const endHit = this.pick3DPoint(e.clientX, e.clientY);
            const dir3D = endHit.point.clone().sub(startHit.point);
            if (dir3D.lengthSq() > 0.2) {
              dir3D.normalize().multiplyScalar(THREE.MathUtils.clamp(speed * 8.5, 10, 20));
              this.particleScene.spawnShootingStar(startHit.point, dir3D);
              this.audio.playShootingStarSound();
              this._haptic(18);
              if (this.cb.onGestureToast) {
                const t = this.getDict()?.toasts?.skyFlickMeteor || '夜空快划 · 发射许愿流星！';
                this.cb.onGestureToast('🌠', t, true);
              }
            }
          }
        } else {
          const dt = now - this.downTime;
          if (dt < 420) {
            this._handleTap(e.clientX, e.clientY);
          }
        }

        this.isDragging = false;
        this.primaryId = null;
        this.lastDragSignX = 0;
        this.particleScene.updatePointerField(null, false);
      }
    };

    el.addEventListener('pointerup', onPointerEnd);
    el.addEventListener('pointercancel', onPointerEnd);
    el.addEventListener('pointerleave', () => {
      if (this.pointers.size === 0) {
        this.particleScene.updatePointerField(null, false);
        this.particleScene.setHoveredOrb(null);
      }
    });

    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const zoomFactor = 1 + THREE.MathUtils.clamp(e.deltaY, -160, 160) * 0.0011;
        this.targetRadius = THREE.MathUtils.clamp(
          this.targetRadius * zoomFactor,
          4.8,
          this.maxRadius
        );
        if (this.cb.onGestureToast) {
          const dict = this.getDict();
          const label =
            this.targetRadius < 7.8
              ? dict?.toasts?.zoomInner || '穿入圣诞树星核内部'
              : dict?.toasts?.zoomWheel || '无级缩放视角';
          this.cb.onGestureToast('🔍', label, false);
        }
      },
      { passive: false }
    );
  }

  _clearLongPress() {
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
  }

  _startCharging(clientX, clientY) {
    this.isCharging = true;
    this.chargeStartTime = performance.now();
    const hit = this.pick3DPoint(clientX, clientY);
    this.particleScene.setCharging(true, hit.type === 'sky' ? null : hit.point);
    this.audio.startChargeTone();
    this._haptic(22);
    if (this.cb.onChargeProgress) {
      this.cb.onChargeProgress(true, clientX, clientY, 0.05);
    }
    if (this.cb.onGestureToast) {
      const t = this.getDict()?.toasts?.charging || '星核蓄力中... 松手释放超新星爆发！';
      this.cb.onGestureToast('⚡', t, true);
    }
  }

  _cancelCharging() {
    this.isCharging = false;
    this.particleScene.targetCharge = 0;
    this.audio.stopChargeTone(false);
    if (this.cb.onChargeProgress) {
      this.cb.onChargeProgress(false, 0, 0, 0);
    }
  }

  _releaseSupernova() {
    this.isCharging = false;
    const hadCharge = this.particleScene.charge > 0.25;
    this.particleScene.setCharging(false);
    this.audio.stopChargeTone(hadCharge);
    if (hadCharge) this._haptic([30, 40, 35]);
    if (this.cb.onChargeProgress) {
      this.cb.onChargeProgress(false, 0, 0, 0);
    }
    if (hadCharge && this.cb.onGestureToast) {
      const t = this.getDict()?.toasts?.supernova || '超新星璀璨爆发 · 万千星尘重聚';
      this.cb.onGestureToast('💥', t, true);
    }
  }

  _handleTap(clientX, clientY) {
    const hit = this.pick3DPoint(clientX, clientY);
    const dict = this.getDict();

    if (hit.type === 'orb') {
      const result = this.particleScene.unboxGiftOrb(hit.orbIndex, dict);
      if (result) {
        this._haptic([18, 30, 18]);
        if (result.kind === 'meteor') {
          this.audio.playShootingStarSound();
        } else {
          this.audio.playMagicalArpeggio();
        }
        if (this.cb.onGestureToast) {
          this.cb.onGestureToast(result.icon, result.text, true);
        }
      }
      return;
    }

    const now = performance.now();
    const distFromLast = Math.hypot(clientX - this.lastTapPos.x, clientY - this.lastTapPos.y);
    const dblRadius = this.primaryPointerType === 'touch' ? 46 : 30;

    if (now - this.lastTapTime < 320 && distFromLast < dblRadius) {
      this.lastTapTime = 0;
      const nextShape = this.particleScene.cycleShape();
      this.audio.playMagicalArpeggio();
      this._haptic(20);
      if (this.cb.onShapeChanged) {
        this.cb.onShapeChanged(nextShape, dict?.toasts?.doubleTapMorph || '✌️ 双击切换形态');
      }
      return;
    }

    this.lastTapTime = now;
    this.lastTapPos = { x: clientX, y: clientY };
    this.particleScene.pulseBeat();
    this._haptic(12);

    if (hit.type === 'star') {
      this.particleScene.triggerCrownCascade();
      this.audio.playMagicalArpeggio();
      if (this.cb.onGestureToast) {
        this.cb.onGestureToast('🌟', dict?.toasts?.topStar || '点亮伯利恒树顶辉星 · 黄金星瀑倾泻', true);
      }
    } else if (hit.type === 'body') {
      this.particleScene.triggerShockwave(hit.point);
      this.particleScene.spawnFirework(hit.point, 105, 0.9);
      this.audio.playInteractiveMelodyStep(true);
      if (this.cb.onGestureToast) {
        this.cb.onGestureToast('✨', dict?.toasts?.touchTree || '触碰粒子树 · 流光涟漪与圣诞音符', true);
      }
    } else {
      this.particleScene.spawnFirework(hit.point, 145, 1.12);
      this.particleScene.triggerShockwave(hit.point);
      this.audio.playInteractiveMelodyStep(true);
      if (this.cb.onGestureToast) {
        this.cb.onGestureToast('🎆', dict?.toasts?.skyFirework || '夜空绽放祈愿烟花 · 奏响八音盒', true);
      }
    }
  }

  updateCamera(dt) {
    const smooth = 1.0 - Math.exp(-8.5 * Math.min(dt, 0.05));
    this.radius += (this.targetRadius - this.radius) * smooth;
    this.azimuth += (this.targetAzimuth - this.azimuth) * smooth;
    this.polar += (this.targetPolar - this.polar) * smooth;

    this.gyroOffsetAzimuth += (this.targetGyroAzimuth - this.gyroOffsetAzimuth) * smooth;
    this.gyroOffsetPolar += (this.targetGyroPolar - this.gyroOffsetPolar) * smooth;

    const finalAzimuth = this.azimuth + this.gyroOffsetAzimuth;
    const finalPolar = THREE.MathUtils.clamp(this.polar + this.gyroOffsetPolar, 0.28, 2.4);
    const sinPhi = Math.sin(finalPolar);

    this.camera.position.set(
      this.lookTarget.x + this.radius * sinPhi * Math.sin(finalAzimuth),
      this.lookTarget.y + this.radius * Math.cos(finalPolar),
      this.lookTarget.z + this.radius * sinPhi * Math.cos(finalAzimuth)
    );
    this.camera.lookAt(this.lookTarget);

    if (this.isCharging && this.cb.onChargeProgress) {
      const prog = Math.min(1, (performance.now() - this.chargeStartTime) / 1050);
      this.cb.onChargeProgress(true, this.lastPos.x, this.lastPos.y, prog);
    }
  }
}

export class WebcamHandController {
  constructor({ videoEl, canvasEl, statusEl, gestureController, particleScene, audio, getDict, callbacks }) {
    this.videoEl = videoEl;
    this.canvasEl = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.statusEl = statusEl;
    this.gestureController = gestureController;
    this.particleScene = particleScene;
    this.audio = audio;
    this.getDict = getDict || (() => null);
    this.cb = callbacks || {};

    this.landmarker = null;
    this.stream = null;
    this.active = false;
    this.rafId = null;
    this.lastVideoTime = -1;

    this.prevPalmX = null;
    this.prevPalmY = null;
    this.lastPinchTime = 0;
    this.wasPinching = false;
    this.poseHoldName = '';
    this.poseHoldFrames = 0;
  }

  async _ensureLandmarker() {
    if (this.landmarker) return;
    this.statusEl.textContent = this.getDict()?.camLoadingModel || '正在加载本地 AI 手势模型...';

    let vision;
    try {
      vision = await FilesetResolver.forVisionTasks('./wasm');
    } catch (_) {
      vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm'
      );
    }

    try {
      this.landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: './models/hand_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 1
      });
    } catch (_) {
      this.landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
        },
        runningMode: 'VIDEO',
        numHands: 1
      });
    }
  }

  async start() {
    if (this.active) return true;
    try {
      await this._ensureLandmarker();
      this.statusEl.textContent = this.getDict()?.camReqPerm || '正在请求摄像头权限...';
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 480 }, height: { ideal: 360 }, facingMode: 'user' },
        audio: false
      });
      this.videoEl.srcObject = this.stream;
      await this.videoEl.play();

      this.canvasEl.width = this.videoEl.videoWidth || 480;
      this.canvasEl.height = this.videoEl.videoHeight || 360;
      this.active = true;
      this.prevPalmX = null;
      this.prevPalmY = null;
      this.statusEl.textContent = this.getDict()?.camReady || '🖐️ 请将手掌置于镜头前操控';
      this._loop();
      return true;
    } catch (_) {
      this.statusEl.textContent = this.getDict()?.camDenied || '无法启用摄像头';
      this.stop();
      return false;
    }
  }

  stop() {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
    }
    this.particleScene.updatePointerField(null, false);
  }

  _loop() {
    if (!this.active) return;
    const now = performance.now();
    if (this.videoEl.readyState >= 2 && this.videoEl.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = this.videoEl.currentTime;
      const results = this.landmarker.detectForVideo(this.videoEl, now);
      this._processHandResults(results, now);
    }
    this.rafId = requestAnimationFrame(() => this._loop());
  }

  _processHandResults(results, now) {
    const w = this.canvasEl.width;
    const h = this.canvasEl.height;
    const dict = this.getDict();
    this.ctx.clearRect(0, 0, w, h);

    if (!results.landmarks || results.landmarks.length === 0) {
      this.prevPalmX = null;
      this.prevPalmY = null;
      this.statusEl.textContent = dict?.camWaiting || '🖐️ 等待检测手部...';
      return;
    }

    const lm = results.landmarks[0];

    this.ctx.lineWidth = 2.4;
    this.ctx.strokeStyle = 'rgba(52, 245, 197, 0.85)';
    for (const [a, b] of HAND_CONNECTIONS) {
      this.ctx.beginPath();
      this.ctx.moveTo(lm[a].x * w, lm[a].y * h);
      this.ctx.lineTo(lm[b].x * w, lm[b].y * h);
      this.ctx.stroke();
    }
    for (let i = 0; i < lm.length; i++) {
      this.ctx.beginPath();
      this.ctx.arc(lm[i].x * w, lm[i].y * h, i === 8 || i === 4 ? 5 : 3, 0, Math.PI * 2);
      this.ctx.fillStyle = i === 8 || i === 4 ? '#ffd966' : '#dcfff7';
      this.ctx.fill();
    }

    const indexTip = lm[8];
    const thumbTip = lm[4];
    const wrist = lm[0];
    const middleMcp = lm[9];

    const screenX = (1.0 - indexTip.x) * window.innerWidth;
    const screenY = indexTip.y * window.innerHeight;
    const hit = this.gestureController.pick3DPoint(screenX, screenY);

    this.particleScene.updatePointerField(hit.point, true);
    this.particleScene.spawnStardustTrail(hit.point, 2);

    const palmX = 1.0 - middleMcp.x;
    const palmY = middleMcp.y;
    if (this.prevPalmX !== null) {
      const dx = palmX - this.prevPalmX;
      const dy = palmY - this.prevPalmY;
      if (Math.abs(dx) > 0.003) {
        this.particleScene.addSpinImpulse(dx * 0.65);
        this.gestureController.targetAzimuth -= dx * 2.4;
      }
      if (Math.abs(dy) > 0.003) {
        this.gestureController.targetPolar = THREE.MathUtils.clamp(
          this.gestureController.targetPolar - dy * 1.9,
          0.35,
          2.3
        );
      }
    }
    this.prevPalmX = palmX;
    this.prevPalmY = palmY;

    const palmSize = Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y) + 0.001;
    const pinchRatio = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y) / palmSize;

    if (pinchRatio < 0.34) {
      this.ctx.beginPath();
      this.ctx.arc(indexTip.x * w, indexTip.y * h, 14, 0, Math.PI * 2);
      this.ctx.strokeStyle = '#ffd86b';
      this.ctx.lineWidth = 3;
      this.ctx.stroke();

      if (!this.wasPinching && now - this.lastPinchTime > 420) {
        this.wasPinching = true;
        this.lastPinchTime = now;
        if (hit.type === 'orb') {
          const res = this.particleScene.unboxGiftOrb(hit.orbIndex, dict);
          if (res && this.cb.onGestureToast) {
            this.cb.onGestureToast(res.icon, res.text, true);
          }
          this.audio.playMagicalArpeggio();
        } else {
          this.particleScene.spawnFirework(hit.point, 130, 1.05);
          this.particleScene.triggerShockwave(hit.point);
          this.audio.playInteractiveMelodyStep(true);
          if (this.cb.onGestureToast) {
            this.cb.onGestureToast('🤏', dict?.toasts?.aiPinchFirework || 'AI 隔空捏合 · 绽放星尘烟花', true);
          }
        }
        this.statusEl.textContent = dict?.camPinch || '🤏 隔空捏合 · 点亮星火！';
      }
      return;
    } else if (pinchRatio > 0.44) {
      this.wasPinching = false;
    }

    const fingerPairs = [[8, 6], [12, 10], [16, 14], [20, 18]];
    let extendedCount = 0;
    for (const [tipIdx, pipIdx] of fingerPairs) {
      const tipDist = Math.hypot(lm[tipIdx].x - wrist.x, lm[tipIdx].y - wrist.y);
      const pipDist = Math.hypot(lm[pipIdx].x - wrist.x, lm[pipIdx].y - wrist.y);
      if (tipDist > pipDist * 1.16) extendedCount++;
    }

    let detectedPose = 'move';
    if (extendedCount === 4) detectedPose = 'open';
    else if (extendedCount === 0) detectedPose = 'fist';

    if (detectedPose === this.poseHoldName) {
      this.poseHoldFrames++;
    } else {
      this.poseHoldName = detectedPose;
      this.poseHoldFrames = 1;
    }

    if (detectedPose === 'open') {
      this.statusEl.textContent = dict?.camOpen || '✋ 五指张开 · 化作漫天星璇';
      if (this.poseHoldFrames === 10 && this.particleScene.activeShape !== 1) {
        this.particleScene.setShape(1);
        this.audio.playMagicalArpeggio();
        if (this.cb.onShapeChanged) {
          this.cb.onShapeChanged(1, dict?.toasts?.aiOpenGalaxy || '✋ 隔空张掌 · 散作璀璨星璇');
        }
      }
    } else if (detectedPose === 'fist') {
      this.statusEl.textContent = dict?.camFist || '✊ 握拳聚拢 · 万星归位圣树';
      if (this.poseHoldFrames === 10 && this.particleScene.activeShape !== 0) {
        this.particleScene.setShape(0);
        this.particleScene.triggerCrownCascade();
        this.audio.playMagicalArpeggio();
        if (this.cb.onShapeChanged) {
          this.cb.onShapeChanged(0, dict?.toasts?.aiFistTree || '✊ 隔空握拳 · 凝聚流光圣树');
        }
      }
    } else {
      this.statusEl.textContent = dict?.camMove || '👋 空中移手 · 旋转并拨动星尘';
    }
  }
}
