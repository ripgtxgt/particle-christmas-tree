import * as THREE from 'three';
import QRCode from 'qrcode';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { CrystalAudio } from './audio.js';
import { ParticleChristmasScene } from './particles.js';
import { GestureController, WebcamHandController } from './gestures.js';
import { I18N, detectInitialLang, resolveIpLangFallback } from './i18n.js';

// 1. Automatic Visitor-IP Language State (HK/MO -> yue 粵語, TW -> zh-hant 繁體, CN/Default -> zh 简体)
let currentLang = detectInitialLang();
let hasCustomWish = false;
const getDict = () => I18N[currentLang] || I18N.zh;

// Load yaoflow.com's self-hosted CJK serif font slices when running on yaoflow.com
if (typeof window !== 'undefined' && window.location.hostname.endsWith('yaoflow.com')) {
  ['/fonts/cjk/tc-slices.css', '/fonts/cjk/sc-slices.css'].forEach((href) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  });
}

// 2. Initialize WebGL Renderer, Scene, Camera & Selective UnrealBloom Composer
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030816, 0.018);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  150
);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance',
  alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.66,
  0.48,
  0.48
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// 3. Instantiate Polyphonic Auto-Play & Auto-Cycling BGM Engine & Particle Christmas Tree
const audio = new CrystalAudio();
const particleScene = new ParticleChristmasScene(scene, camera);

audio.onBeatCallback = (_, isStrongChord) => {
  if (isStrongChord) {
    particleScene.pulseBeat();
  }
};

// Launch BGM Auto-Play & Auto-Cycle immediately + seamless unlock on first user interaction anywhere
audio.startAutoBgm();
const autoUnlockHandler = () => {
  audio.unlockMobileAudio();
};
['touchstart', 'touchend', 'pointerdown', 'mousedown', 'keydown'].forEach((evt) => {
  window.addEventListener(evt, autoUnlockHandler, { passive: true });
});

// 4. DOM References (Clean HUD without music selection bar or manual language bar)
const gesturePill = document.getElementById('gesture-pill');
const gestureIconEl = document.getElementById('gesture-icon');
const gestureTextEl = document.getElementById('gesture-text');
const chargeRingEl = document.getElementById('charge-ring');
const chargeProgressEl = document.getElementById('charge-progress');
const chargeLabelEl = document.getElementById('charge-label');
const brandNameEl = document.getElementById('brand-name');
const statsBadgeEl = document.getElementById('stats-badge');
const gestureGuideEl = document.getElementById('gesture-guide');

const allShapeButtons = Array.from(document.querySelectorAll('.shape-btn'));
const allThemeButtons = Array.from(document.querySelectorAll('.theme-btn'));

const btnSound = document.getElementById('btn-sound');
const mobBtnSound = document.getElementById('mob-btn-sound');

// Piano Bar
const btnPianoToggle = document.getElementById('btn-piano-toggle');
const btnPianoClose = document.getElementById('btn-piano-close');
const pianoBar = document.getElementById('piano-bar');
const pianoKeysContainer = document.getElementById('piano-keys');
const pianoKeys = Array.from(document.querySelectorAll('#piano-keys .piano-key'));

// Desktop Dock Tools
const btnDraw = document.getElementById('btn-draw');
const btnClearDraw = document.getElementById('btn-clear-draw');
const btnBrush = document.getElementById('btn-brush');
const btnMeteor = document.getElementById('btn-meteor');
const btnFinale = document.getElementById('btn-finale');

// Mobile Ergonomic Bottom Thumb Bar & Drawer
const mobBtnClearDraw = document.getElementById('mob-btn-clear-draw');
const mobBtnDraw = document.getElementById('mob-btn-draw');
const mobBtnPiano = document.getElementById('mob-btn-piano');
const mobBtnMeteor = document.getElementById('mob-btn-meteor');
const mobBtnFinale = document.getElementById('mob-btn-finale');
const mobBtnMore = document.getElementById('mob-btn-more');

const mobileDrawer = document.getElementById('mobile-drawer');
const drawerDim = document.getElementById('drawer-dim');
const btnDrawerClose = document.getElementById('btn-drawer-close');
const drawerBtnForce = document.getElementById('drawer-btn-force');
const drawerBtnShake = document.getElementById('drawer-btn-shake');
const drawerBtnAi = document.getElementById('drawer-btn-ai');
const drawerBtnWish = document.getElementById('drawer-btn-wish');
const drawerBtnShare = document.getElementById('drawer-btn-share');

// Camera, Wish, QR, Fullscreen, Immersive
const btnCamera = document.getElementById('btn-camera');
const btnWish = document.getElementById('btn-wish');
const btnQr = document.getElementById('btn-qr');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnHideUi = document.getElementById('btn-hide-ui');
const btnRestoreUi = document.getElementById('btn-restore-ui');

const cameraDock = document.getElementById('camera-dock');
const btnCameraClose = document.getElementById('btn-camera-close');
const webcamVideo = document.getElementById('webcam-video');
const webcamOverlay = document.getElementById('webcam-overlay');
const handGestureLabel = document.getElementById('hand-gesture-label');
const cameraLegendEl = document.getElementById('camera-legend');

const wishBannerEl = document.getElementById('wish-banner');
const wishTitleEl = document.getElementById('wish-title');
const wishSubtitleEl = document.getElementById('wish-subtitle');
const wishModal = document.getElementById('wish-modal');
const btnWishClose = document.getElementById('btn-wish-close');
const btnWishSave = document.getElementById('btn-wish-save');
const inputWishTitle = document.getElementById('input-wish-title');
const inputWishSub = document.getElementById('input-wish-sub');
const wishPresetChipsEl = document.getElementById('wish-preset-chips');

const qrModal = document.getElementById('qr-modal');
const btnQrClose = document.getElementById('btn-qr-close');
const qrCanvas = document.getElementById('qr-canvas');
const sharePosterImg = document.getElementById('share-poster-img');
const qrUrlText = document.getElementById('qr-url-text');
const btnCopyLink = document.getElementById('btn-copy-link');
const btnNativeShare = document.getElementById('btn-native-share');

const wechatShareGuide = document.getElementById('wechat-share-guide');
const btnWxGuideClose = document.getElementById('btn-wx-guide-close');

function isWeChatOrInAppWebView() {
  const ua = navigator.userAgent || '';
  return /MicroMessenger|QQ\/|Weibo|Douyin|BytedanceWebview/i.test(ua);
}

// 5. Toast & Sync Helpers
let interactionCount = 0;
let toastFadeTimer = null;

function showGestureToast(icon, text, emphasize = true) {
  interactionCount++;
  if (interactionCount >= 4 && gestureGuideEl) {
    gestureGuideEl.classList.add('dismissed');
  }
  gestureIconEl.textContent = icon;
  gestureTextEl.textContent = text;
  gesturePill.classList.remove('faded');
  if (emphasize) {
    gesturePill.classList.add('pulse');
    setTimeout(() => gesturePill.classList.remove('pulse'), 240);
  }
  if (toastFadeTimer) clearTimeout(toastFadeTimer);
  toastFadeTimer = setTimeout(() => {
    gesturePill.classList.add('faded');
  }, 3600);
}

function syncActiveShapeUI(shapeIdx, reasonText) {
  allShapeButtons.forEach((btn) => {
    const active = Number(btn.dataset.shape) === shapeIdx;
    btn.classList.toggle('active', active);
    if (active && btn.classList.contains('mob-shape-pill')) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });
  if (reasonText) {
    const fullName = getDict().shapeFullNames[shapeIdx];
    showGestureToast('✨', `${reasonText} · ${fullName}`, true);
  }
}

function updateChargeRingUI(visible, x, y, progress) {
  if (!visible) {
    chargeRingEl.classList.add('hidden');
    return;
  }
  chargeRingEl.classList.remove('hidden');
  chargeRingEl.style.left = `${x}px`;
  chargeRingEl.style.top = `${y}px`;
  const circumference = 264;
  chargeProgressEl.style.strokeDashoffset = `${circumference * (1 - progress)}`;
}

function highlightPianoKey(idx, noteItem) {
  const keyEl = pianoKeys[idx];
  if (keyEl) {
    keyEl.classList.add('pressed');
    setTimeout(() => keyEl.classList.remove('pressed'), 220);
  }
  if (noteItem) {
    showGestureToast('🎹', `${getDict().toasts.pianoNote}${noteItem.label} (${noteItem.note})`, true);
  }
}

function syncBrushClearButton(count) {
  btnClearDraw.classList.toggle('hidden', count === 0);
  mobBtnClearDraw.classList.toggle('hidden', count === 0);
}

// 6. Reactive Language Application (简体 | 繁體 | 粵語)
function applyLanguage(lang) {
  currentLang = I18N[lang] ? lang : 'zh';
  const d = getDict();

  document.documentElement.lang = d.htmlLang;
  document.title = d.pageTitle;

  brandNameEl.textContent = d.brandName;
  chargeLabelEl.textContent = d.chargeLabel;

  if (!hasCustomWish) {
    wishTitleEl.textContent = d.defaultWishTitle;
    wishSubtitleEl.textContent = d.defaultWishSub;
  }

  if (interactionCount === 0) {
    gestureTextEl.textContent = d.initialToast;
  }

  document.getElementById('lbl-sound').textContent = d.soundBtn;
  document.getElementById('lbl-piano').textContent = d.pianoBtn;
  document.getElementById('lbl-piano-hint').textContent = d.pianoHint;
  document.getElementById('mob-piano-title').textContent = d.pianoHint
    .replace(/（.*?）/, '')
    .replace(/[:：]$/, '');
  document.getElementById('lbl-ai-hand').textContent = d.aiHandBtn;
  document.getElementById('lbl-wish').textContent = d.wishBtn;
  document.getElementById('lbl-qr').textContent = d.phoneShareBtn;
  document.getElementById('lbl-restore-ui').textContent = d.restoreUiBtn;

  if (gestureGuideEl) {
    gestureGuideEl.innerHTML = d.guideHtml;
  }

  allShapeButtons.forEach((btn) => {
    const sIdx = Number(btn.dataset.shape);
    if (d.shapes[sIdx]) btn.textContent = d.shapes[sIdx];
  });

  document.querySelectorAll('[data-theme-label]').forEach((el) => {
    const key = el.dataset.themeLabel;
    if (d.themes[key]) el.textContent = d.themes[key];
  });
  document.querySelectorAll('[data-theme-full]').forEach((el) => {
    const key = el.dataset.themeFull;
    if (d.themeFullNames[key]) el.textContent = d.themeFullNames[key];
  });

  btnDraw.textContent = d.drawBtn;
  btnClearDraw.textContent = d.clearDrawBtn;
  btnBrush.textContent = particleScene.pointerMode > 0 ? d.brushRepelBtn : d.brushAttractBtn;
  btnMeteor.textContent = d.meteorBtn;
  btnFinale.textContent = d.finaleBtn;

  mobBtnClearDraw.textContent = d.mobClearDraw;
  document.getElementById('mob-lbl-draw').textContent = d.mobDraw;
  document.getElementById('mob-lbl-piano').textContent = d.mobPiano;
  document.getElementById('mob-lbl-meteor').textContent = d.mobMeteor;
  document.getElementById('mob-lbl-finale').textContent = d.mobFinale;
  document.getElementById('mob-lbl-more').textContent = d.mobMore;

  document.getElementById('drawer-title').textContent = d.drawerTitle;
  document.getElementById('drawer-sec-theme').textContent = d.drawerSectionTheme;
  document.getElementById('drawer-sec-tools').textContent = d.drawerSectionTools;
  drawerBtnForce.textContent =
    particleScene.pointerMode > 0 ? d.drawerForceRepel : d.drawerForceAttract;
  drawerBtnShake.textContent = d.drawerShake;
  drawerBtnAi.textContent = d.drawerAiHand;
  drawerBtnWish.textContent = d.drawerCustomWish;
  drawerBtnShare.textContent = d.drawerShare;

  if (!webcamController?.active) {
    handGestureLabel.textContent = d.camInit;
  }
  cameraLegendEl.innerHTML = d.camLegend.map((item) => `<span>${item}</span>`).join('');

  document.getElementById('lbl-wish-heading').textContent = d.wishModalHeading;
  document.getElementById('lbl-wish-title').textContent = d.wishTitleLabel;
  inputWishTitle.placeholder = d.wishTitlePlaceholder;
  document.getElementById('lbl-wish-sub').textContent = d.wishSubLabel;
  inputWishSub.placeholder = d.wishSubPlaceholder;
  btnWishSave.textContent = d.wishSaveBtn;

  wishPresetChipsEl.innerHTML = '';
  d.wishPresets.forEach((p) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip-btn';
    chip.textContent = p.label;
    chip.addEventListener('click', () => {
      inputWishTitle.value = p.t;
      inputWishSub.value = p.s;
    });
    wishPresetChipsEl.appendChild(chip);
  });

  document.getElementById('lbl-qr-heading').textContent = d.qrModalHeading;
  document.getElementById('lbl-qr-tip').textContent = d.qrTip;
  btnCopyLink.textContent = d.copyLinkBtn;
  btnNativeShare.textContent = isWeChatOrInAppWebView() ? d.wechatShareBtn : d.nativeShareBtn;
  document.getElementById('wx-guide-title').textContent = d.wxGuideTitle;
  document.getElementById('wx-guide-desc1').textContent = d.wxGuideDesc1;
  document.getElementById('wx-guide-desc2').textContent = d.wxGuideDesc2;
  btnWxGuideClose.textContent = d.wxGuideKnowBtn;
}

// 7. Connect Gesture & Webcam Controllers
const gestureController = new GestureController({
  domElement: renderer.domElement,
  camera,
  particleScene,
  audio,
  getDict,
  callbacks: {
    onGestureToast: showGestureToast,
    onShapeChanged: syncActiveShapeUI,
    onChargeProgress: updateChargeRingUI,
    onPianoNote: highlightPianoKey,
    onBrushUpdated: syncBrushClearButton
  }
});

const webcamController = new WebcamHandController({
  videoEl: webcamVideo,
  canvasEl: webcamOverlay,
  statusEl: handGestureLabel,
  gestureController,
  particleScene,
  audio,
  getDict,
  callbacks: {
    onGestureToast: showGestureToast,
    onShapeChanged: syncActiveShapeUI
  }
});

// Load Custom Wish from URL Hash if present (language still follows visitor's live IP!)
function loadWishFromHash() {
  if (!window.location.hash.startsWith('#wish=')) return;
  try {
    const raw = decodeURIComponent(window.location.hash.slice(6));
    const data = JSON.parse(raw);
    if (data.t) {
      wishTitleEl.textContent = data.t;
      hasCustomWish = true;
    }
    if (data.s) {
      wishSubtitleEl.textContent = data.s;
      hasCustomWish = true;
    }
  } catch (_) {
    // Ignore malformed hash
  }
}
loadWishFromHash();
applyLanguage(currentLang);

// Fallback async Cloudflare trace IP check if synchronous geo.js wasn't populated
resolveIpLangFallback().then((ipLang) => {
  if (ipLang && ipLang !== currentLang) {
    applyLanguage(ipLang);
  }
});

// Subtle notification when BGM auto-switches to the next holiday song
audio.onTrackChangeCallback = (track) => {
  showGestureToast('🎵', `${getDict().toasts.bgmPlay}《${track.title}》`, false);
};

// 8. Bind Controls
// Piano Bar Toggle + Real Mobile Finger Glissando
let pianoPointerDown = false;
let lastGlissandoIdx = -1;

function togglePianoBar(forceState) {
  const shouldOpen =
    typeof forceState === 'boolean' ? forceState : pianoBar.classList.contains('hidden');
  pianoBar.classList.toggle('hidden', !shouldOpen);
  btnPianoToggle.classList.toggle('active', shouldOpen);
  mobBtnPiano.classList.toggle('active', shouldOpen);
  if (shouldOpen && gestureGuideEl) {
    gestureGuideEl.classList.add('dismissed');
  }
}

btnPianoToggle.addEventListener('click', () => togglePianoBar());
mobBtnPiano.addEventListener('click', () => togglePianoBar());
btnPianoClose.addEventListener('click', () => togglePianoBar(false));

function triggerPianoIndex(idx) {
  if (idx < 0 || idx > 7) return;
  const noteItem = audio.playFountainScaleNote(idx);
  particleScene.spawnMusicalFountainJet(idx);
  highlightPianoKey(idx, noteItem);
}

pianoKeysContainer.addEventListener('pointerdown', (e) => {
  const keyBtn = e.target.closest('.piano-key');
  if (!keyBtn) return;
  e.preventDefault();
  audio.unlockMobileAudio();
  pianoPointerDown = true;
  const idx = Number(keyBtn.dataset.note);
  lastGlissandoIdx = idx;
  triggerPianoIndex(idx);
});

pianoKeysContainer.addEventListener('pointermove', (e) => {
  if (!pianoPointerDown) return;
  const elUnderFinger = document.elementFromPoint(e.clientX, e.clientY);
  const keyBtn = elUnderFinger?.closest?.('.piano-key');
  if (!keyBtn) return;
  const idx = Number(keyBtn.dataset.note);
  if (idx !== lastGlissandoIdx) {
    lastGlissandoIdx = idx;
    triggerPianoIndex(idx);
  }
});

window.addEventListener('pointerup', () => {
  pianoPointerDown = false;
  lastGlissandoIdx = -1;
});

// 6 Morph Shapes
allShapeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.shape);
    particleScene.setShape(idx);
    audio.playMagicalArpeggio();
    syncActiveShapeUI(idx, getDict().toasts.shapeMorph);
  });
});

// 4 Color Themes
allThemeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.theme;
    particleScene.setTheme(key);
    allThemeButtons.forEach((b) => b.classList.toggle('active', b.dataset.theme === key));
    audio.playInteractiveMelodyStep(false);
    const d = getDict();
    showGestureToast('🎨', `${d.toasts.themeChanged}${d.themeFullNames[key]}`, true);
  });
});

// 3D Starlight Drawing Mode
function handleToggleDrawMode() {
  const next = !gestureController.drawModeEnabled;
  gestureController.setDrawMode(next);
  btnDraw.classList.toggle('active', next);
  mobBtnDraw.classList.toggle('active', next);
  const d = getDict();
  showGestureToast('🪄', next ? d.toasts.drawModeOn : d.toasts.drawModeOff, true);
}

btnDraw.addEventListener('click', handleToggleDrawMode);
mobBtnDraw.addEventListener('click', handleToggleDrawMode);

function handleClearDraw() {
  const cleared = particleScene.clearBrushStrokes();
  syncBrushClearButton(0);
  if (cleared > 0) {
    audio.playMagicalArpeggio();
    showGestureToast('🎆', getDict().toasts.drawCleared, true);
  }
}

btnClearDraw.addEventListener('click', handleClearDraw);
mobBtnClearDraw.addEventListener('click', handleClearDraw);

function handleToggleForceMode() {
  const mode = particleScene.toggleBrushMode();
  const d = getDict();
  btnBrush.textContent = mode > 0 ? d.brushRepelBtn : d.brushAttractBtn;
  drawerBtnForce.textContent = mode > 0 ? d.drawerForceRepel : d.drawerForceAttract;
  showGestureToast(
    mode > 0 ? '✨' : '🧲',
    mode > 0 ? d.toasts.forceRepel : d.toasts.forceAttract,
    true
  );
  audio.playInteractiveMelodyStep(false);
}

btnBrush.addEventListener('click', handleToggleForceMode);
drawerBtnForce.addEventListener('click', () => {
  handleToggleForceMode();
  closeMobileDrawer();
});

function handleTriggerMeteor() {
  particleScene.triggerMeteorShower(6);
  audio.playShootingStarSound();
  showGestureToast('🌠', getDict().toasts.meteorBtn, true);
}

btnMeteor.addEventListener('click', handleTriggerMeteor);
mobBtnMeteor.addEventListener('click', handleTriggerMeteor);

function handleTriggerFinale() {
  audio.playMagicalArpeggio();
  particleScene.triggerGrandFinale(() => {
    audio.playInteractiveMelodyStep(true);
  });
  showGestureToast('🎆', getDict().toasts.finale, true);
}

btnFinale.addEventListener('click', handleTriggerFinale);
mobBtnFinale.addEventListener('click', handleTriggerFinale);

// Unified BGM + SFX Sound Mute/Unmute Toggle
function handleToggleSound() {
  const next = !audio.enabled;
  audio.setEnabled(next);
  btnSound.classList.toggle('active', next);
  mobBtnSound.classList.toggle('active', next);
  mobBtnSound.textContent = next ? '🎵' : '🔇';
  const d = getDict();
  showGestureToast(
    next ? '🎵' : '🔇',
    next ? `${d.toasts.bgmPlay}《${audio.currentTrack.title}》` : d.toasts.soundOff,
    true
  );
}

btnSound.addEventListener('click', handleToggleSound);
mobBtnSound.addEventListener('click', handleToggleSound);

// Mobile Bottom Sheet Drawer
function openMobileDrawer() {
  mobileDrawer.classList.remove('hidden');
  mobBtnMore.classList.add('active');
  drawerBtnShake.classList.toggle('active', gestureController.sensorsEnabled);
  drawerBtnAi.classList.toggle('active', webcamController.active);
}

function closeMobileDrawer() {
  mobileDrawer.classList.add('hidden');
  mobBtnMore.classList.remove('active');
}

mobBtnMore.addEventListener('click', openMobileDrawer);
btnDrawerClose.addEventListener('click', closeMobileDrawer);
drawerDim.addEventListener('click', closeMobileDrawer);

drawerBtnShake.addEventListener('click', async () => {
  const granted = await gestureController.enableMobileSensors();
  const d = getDict();
  drawerBtnShake.classList.toggle('active', granted);
  closeMobileDrawer();
  if (granted) {
    particleScene.triggerTreeShake();
    audio.playSleighBell(0.08);
    showGestureToast('📳', d.toasts.sensorOn, true);
  } else {
    showGestureToast('📳', d.toasts.sensorDenied, false);
  }
});

async function toggleWebcamMode(forceOff = false) {
  const d = getDict();
  if (forceOff || webcamController.active) {
    webcamController.stop();
    cameraDock.classList.add('hidden');
    btnCamera.classList.remove('active');
    drawerBtnAi.classList.remove('active');
    showGestureToast('🖐️', d.toasts.aiHandOff, false);
  } else {
    cameraDock.classList.remove('hidden');
    btnCamera.classList.add('active');
    const ok = await webcamController.start();
    drawerBtnAi.classList.toggle('active', ok);
    if (!ok) {
      btnCamera.classList.remove('active');
    } else {
      showGestureToast('🖐️', d.toasts.aiHandOn, true);
    }
  }
}

btnCamera.addEventListener('click', () => toggleWebcamMode(false));
btnCameraClose.addEventListener('click', () => toggleWebcamMode(true));
drawerBtnAi.addEventListener('click', () => {
  closeMobileDrawer();
  toggleWebcamMode(false);
});

btnFullscreen.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

btnHideUi.addEventListener('click', () => {
  document.body.classList.add('immersive');
  closeMobileDrawer();
  btnRestoreUi.classList.remove('hidden');
});

btnRestoreUi.addEventListener('click', () => {
  document.body.classList.remove('immersive');
  btnRestoreUi.classList.add('hidden');
});

// Custom Wish Modal
function openWishModal() {
  inputWishTitle.value = wishTitleEl.textContent;
  inputWishSub.value = wishSubtitleEl.textContent;
  wishModal.classList.remove('hidden');
}

btnWish.addEventListener('click', openWishModal);
drawerBtnWish.addEventListener('click', () => {
  closeMobileDrawer();
  openWishModal();
});
wishBannerEl.addEventListener('click', () => {
  if (window.innerWidth <= 768) openWishModal();
});

btnWishClose.addEventListener('click', () => wishModal.classList.add('hidden'));
wishModal.addEventListener('click', (e) => {
  if (e.target === wishModal) wishModal.classList.add('hidden');
});

btnWishSave.addEventListener('click', () => {
  const d = getDict();
  const t = inputWishTitle.value.trim() || d.defaultWishTitle;
  const s = inputWishSub.value.trim() || d.defaultWishSub;
  wishTitleEl.textContent = t;
  wishSubtitleEl.textContent = s;
  hasCustomWish = true;
  window.history.replaceState(
    null,
    '',
    `#wish=${encodeURIComponent(JSON.stringify({ t, s }))}`
  );
  wishModal.classList.add('hidden');
  particleScene.triggerCrownCascade();
  audio.playMagicalArpeggio();
  showGestureToast('💝', d.toasts.wishSaved, true);
});

// Festive Poster Card Generator, Dual-Engine WeChat Clipboard & Share Flow
function getShareableUrl() {
  const base =
    window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost'
      ? 'https://yaoflow.com/xmas/'
      : `${window.location.origin}${window.location.pathname}`;
  if (hasCustomWish) {
    const payload = {
      t: wishTitleEl.textContent,
      s: wishSubtitleEl.textContent
    };
    return `${base}#wish=${encodeURIComponent(JSON.stringify(payload))}`;
  }
  return base;
}

function buildShareClipboardText() {
  const d = getDict();
  const url = getShareableUrl();
  const title = wishTitleEl.textContent || d.defaultWishTitle;
  const sub = hasCustomWish ? wishSubtitleEl.textContent : d.shareDefaultText;
  return `🎄 ${title}\n${sub}\n👉 ${url}`;
}

// Synchronous execCommand('copy') FIRST so WeChat XWeb/WKWebView never loses user-gesture token!
function copyTextReliable(text) {
  let ok = false;
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'readonly');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.fontSize = '16px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    ok = document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (_) {
    ok = false;
  }

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).catch(() => {});
    ok = true;
  }
  return ok;
}

let copyResetTimer = null;
function markCopySuccessUI() {
  const d = getDict();
  btnCopyLink.textContent = d.copiedBtnState;
  btnCopyLink.classList.add('copied-ok');
  showGestureToast('✅', d.toasts.linkCopied, true);
  if (copyResetTimer) clearTimeout(copyResetTimer);
  copyResetTimer = setTimeout(() => {
    btnCopyLink.classList.remove('copied-ok');
    btnCopyLink.textContent = getDict().copyLinkBtn;
  }, 2800);
}

// Renders a live 600x800 3D Christmas Tree Greeting Poster `<img>` (long-pressable in WeChat!)
async function generateFestivePosterDataUrl(url) {
  await QRCode.toCanvas(qrCanvas, url, {
    width: 156,
    margin: 1,
    color: { dark: '#081226', light: '#fffdf7' }
  });

  // Render fresh 3D WebGL frame immediately before capturing canvas pixels
  composer.render();

  const W = 600;
  const H = 800;
  const pCanvas = document.createElement('canvas');
  pCanvas.width = W;
  pCanvas.height = H;
  const ctx = pCanvas.getContext('2d');

  // 1. Deep midnight starry background
  const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.45, H * 0.7);
  bgGrad.addColorStop(0, '#0c1d3d');
  bgGrad.addColorStop(0.6, '#040a1a');
  bgGrad.addColorStop(1, '#02040c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Draw live WebGL 3D Particle Christmas Tree (aspect-fill center crop)
  const srcW = renderer.domElement.width;
  const srcH = renderer.domElement.height;
  if (srcW > 0 && srcH > 0) {
    const targetAspect = W / (H - 130);
    const srcAspect = srcW / srcH;
    let sx = 0, sy = 0, sw = srcW, sh = srcH;
    if (srcAspect > targetAspect) {
      sw = srcH * targetAspect;
      sx = (srcW - sw) * 0.5;
    } else {
      sh = srcW / targetAspect;
      sy = (srcH - sh) * 0.35;
    }
    ctx.drawImage(renderer.domElement, sx, sy, sw, sh, 0, 20, W, H - 130);
  }

  // 3. Top & bottom vignette gradients for crisp text & QR contrast
  const topVig = ctx.createLinearGradient(0, 0, 0, 195);
  topVig.addColorStop(0, 'rgba(2, 6, 16, 0.85)');
  topVig.addColorStop(1, 'rgba(2, 6, 16, 0)');
  ctx.fillStyle = topVig;
  ctx.fillRect(0, 0, W, 195);

  const botVig = ctx.createLinearGradient(0, H - 220, 0, H);
  botVig.addColorStop(0, 'rgba(3, 8, 20, 0)');
  botVig.addColorStop(0.38, 'rgba(5, 11, 26, 0.92)');
  botVig.addColorStop(1, 'rgba(4, 9, 22, 0.98)');
  ctx.fillStyle = botVig;
  ctx.fillRect(0, H - 220, W, 220);

  // 4. Subtle luxury gold inner border
  ctx.strokeStyle = 'rgba(255, 215, 122, 0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, W - 32, H - 32);

  // 5. Holiday Greeting Title & Subtitle
  const d = getDict();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 223, 148, 0.85)';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('✦  S T A R L I G H T   C H R I S T M A S  ✦', W * 0.5, 58);

  const titleStr = wishTitleEl.textContent || d.defaultWishTitle;
  ctx.fillStyle = '#ffe083';
  ctx.font = '700 38px Georgia, "Songti TC", "Songti SC", serif';
  ctx.fillText(titleStr.slice(0, 22), W * 0.5, 108);

  const subStr = wishSubtitleEl.textContent || d.defaultWishSub;
  ctx.fillStyle = 'rgba(238, 245, 255, 0.92)';
  ctx.font = '500 19px "PingFang HK", "PingFang TC", "PingFang SC", sans-serif';
  ctx.fillText(subStr.slice(0, 26), W * 0.5, 144);

  // 6. Bottom Footer: Festive CTA on Left + Rounded QR Card on Right
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe49c';
  ctx.font = '700 22px "PingFang HK", "PingFang TC", "PingFang SC", sans-serif';
  ctx.fillText(`🎄 ${d.posterScanHint}`, 38, H - 104);

  ctx.fillStyle = 'rgba(226, 236, 255, 0.82)';
  ctx.font = '400 17px "PingFang HK", "PingFang TC", "PingFang SC", sans-serif';
  ctx.fillText(d.posterScanSub, 38, H - 70);

  ctx.fillStyle = 'rgba(255, 217, 125, 0.62)';
  ctx.font = '400 14px system-ui, sans-serif';
  const posterHostLabel =
    url.replace(/^https?:\/\//, '').split('#')[0].replace(/\/$/, '') || 'yaoflow.com/xmas';
  ctx.fillText(posterHostLabel, 38, H - 42);

  // White QR pad
  const qrSize = 128;
  const qx = W - qrSize - 38;
  const qy = H - qrSize - 34;
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(qx - 8, qy - 8, qrSize + 16, qrSize + 16, 12);
  } else {
    ctx.rect(qx - 8, qy - 8, qrSize + 16, qrSize + 16);
  }
  ctx.fill();
  ctx.drawImage(qrCanvas, qx, qy, qrSize, qrSize);

  return pCanvas.toDataURL('image/png');
}

async function openQrShareModal() {
  const url = getShareableUrl();
  qrUrlText.textContent = url;
  // Sync dynamic document.title so WeChat's `···` share card carries the user's custom wish!
  if (hasCustomWish) {
    document.title = `${wishTitleEl.textContent} · ${wishSubtitleEl.textContent}`;
  }
  qrModal.classList.remove('hidden');
  try {
    const dataUrl = await generateFestivePosterDataUrl(url);
    sharePosterImg.src = dataUrl;
  } catch (_) {
    // Ignore poster generation error
  }
}

function openWeChatGuideOverlay() {
  copyTextReliable(buildShareClipboardText());
  markCopySuccessUI();
  wechatShareGuide.classList.remove('hidden');
}

btnWxGuideClose.addEventListener('click', () => wechatShareGuide.classList.add('hidden'));
wechatShareGuide.addEventListener('click', (e) => {
  if (e.target === wechatShareGuide) wechatShareGuide.classList.add('hidden');
});

btnQr.addEventListener('click', openQrShareModal);
drawerBtnShare.addEventListener('click', () => {
  closeMobileDrawer();
  openQrShareModal();
});
btnQrClose.addEventListener('click', () => qrModal.classList.add('hidden'));
qrModal.addEventListener('click', (e) => {
  if (e.target === qrModal) qrModal.classList.add('hidden');
});

btnCopyLink.addEventListener('click', () => {
  copyTextReliable(buildShareClipboardText());
  markCopySuccessUI();
});

btnNativeShare.addEventListener('click', async () => {
  const d = getDict();
  const url = getShareableUrl();
  const shareBundle = buildShareClipboardText();

  // Always copy synchronously first so the link is ready in clipboard no matter what!
  copyTextReliable(shareBundle);

  // Inside WeChat / QQ / Weibo WebView: navigator.share is blocked by container -> show top-right `···` guide!
  if (isWeChatOrInAppWebView()) {
    openWeChatGuideOverlay();
    return;
  }

  // System Mobile Browser (Safari / Chrome): invoke native OS share sheet, fallback visibly if unsupported
  if (navigator.share) {
    try {
      const title = wishTitleEl.textContent || d.defaultWishTitle;
      const text = hasCustomWish ? wishSubtitleEl.textContent : d.shareDefaultText;
      await navigator.share({ title, text, url });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  // Fallback on Desktop or browsers without Web Share API: show clear visual copy confirmation!
  markCopySuccessUI();
});

// 9. Window Resize & Orientation Change
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
  particleScene.onResize();
  gestureController.onViewportResize();
});

// 10. Opening Sparkle & Render Loop
setTimeout(() => {
  particleScene.triggerCrownCascade();
}, 420);

const clock = new THREE.Clock();
let frameCounter = 0;
let fpsAccum = 0;

function animate() {
  requestAnimationFrame(animate);

  const dt = clock.getDelta();
  const elapsed = clock.elapsedTime;

  const energy = audio.getAudioEnergy();
  particleScene.setAudioEnergy(energy.bass, energy.high);

  gestureController.updateCamera(dt);
  particleScene.update(dt, elapsed);

  bloomPass.strength =
    0.66 +
    energy.bass * 0.14 +
    particleScene.charge * 0.42 +
    particleScene.explosion * 0.55;

  composer.render();

  frameCounter++;
  fpsAccum += dt;
  if (fpsAccum >= 0.6) {
    const fps = Math.round(frameCounter / fpsAccum);
    const countStr = particleScene.totalParticleCount.toLocaleString();
    statsBadgeEl.textContent = `${countStr} ${getDict().statsUnit} · ${fps} FPS`;
    frameCounter = 0;
    fpsAccum = 0;
  }
}

animate();
