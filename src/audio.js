// Polyphonic Crystal Music Box, Ambient Pad, Sleigh Bells & 6-Track Holiday Jukebox
// Pure Web Audio API with Procedural Concert-Hall Reverb & Real-Time Audio Spectrum Reactivity

const NOTE_FREQ = {
  REST: 0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98
};

// Scale for keyboard & interactive musical fountain (C Major Pentatonic / Lydian sparkle)
export const FOUNTAIN_SCALE = [
  { note: 'C5', freq: 523.25, label: 'Do' },
  { note: 'D5', freq: 587.33, label: 'Re' },
  { note: 'E5', freq: 659.25, label: 'Mi' },
  { note: 'F5', freq: 698.46, label: 'Fa' },
  { note: 'G5', freq: 783.99, label: 'Sol' },
  { note: 'A5', freq: 880.00, label: 'La' },
  { note: 'B5', freq: 987.77, label: 'Ti' },
  { note: 'C6', freq: 1046.50, label: 'Do+' }
];

// Each step: [leadNote, beatDuration, optionalBassChordArray, sleighBellBool]
export const BGM_TRACKS = [
  {
    id: 'wish',
    title: 'We Wish You a Merry Christmas',
    subtitle: '欢快八音盒 · 雪橇银铃',
    bpm: 138,
    style: 'upbeat',
    steps: [
      ['G4', 1, ['G3', 'B3'], true],
      ['C5', 1, ['C3', 'G3', 'E4'], true],
      ['C5', 0.5, null, false],
      ['D5', 0.5, null, false],
      ['C5', 0.5, null, true],
      ['B4', 0.5, null, false],
      ['A4', 1, ['F3', 'C4', 'F4'], true],
      ['A4', 1, null, true],
      ['A4', 1, ['D3', 'A3'], true],
      ['D5', 1, ['D3', 'A3', 'F4'], true],
      ['D5', 0.5, null, false],
      ['E5', 0.5, null, false],
      ['D5', 0.5, null, true],
      ['C5', 0.5, null, false],
      ['B4', 1, ['G3', 'D4', 'G4'], true],
      ['G4', 1, null, true],
      ['G4', 1, ['G3', 'B3'], true],
      ['E5', 1, ['C3', 'G3', 'E4'], true],
      ['E5', 0.5, null, false],
      ['F5', 0.5, null, false],
      ['E5', 0.5, null, true],
      ['D5', 0.5, null, false],
      ['C5', 1, ['A3', 'E4'], true],
      ['A4', 1, ['F3', 'C4'], true],
      ['G4', 0.5, null, true],
      ['G4', 0.5, null, false],
      ['A4', 1, ['D3', 'A3', 'F4'], true],
      ['D5', 1, ['G3', 'D4'], true],
      ['B4', 1, ['G3', 'F4'], true],
      ['C5', 2, ['C3', 'G3', 'E4'], true]
    ]
  },
  {
    id: 'jingle',
    title: 'Jingle Bells · 铃儿响叮当',
    subtitle: '轻快钟琴 · 律动雪橇铃',
    bpm: 152,
    style: 'upbeat',
    steps: [
      ['E5', 1, ['C3', 'G3', 'C4'], true],
      ['E5', 1, null, true],
      ['E5', 2, ['C3', 'G3', 'E4'], true],
      ['E5', 1, ['C3', 'G3', 'C4'], true],
      ['E5', 1, null, true],
      ['E5', 2, ['C3', 'E4', 'G4'], true],
      ['E5', 1, ['C3', 'G3'], true],
      ['G5', 1, ['E3', 'C4'], true],
      ['C5', 1.5, ['F3', 'C4', 'A4'], true],
      ['D5', 0.5, ['G3', 'D4'], false],
      ['E5', 3, ['C3', 'G3', 'E4'], true],
      ['REST', 1, ['C4', 'E4'], true],
      ['F5', 1, ['F3', 'C4', 'A4'], true],
      ['F5', 1, null, true],
      ['F5', 1.5, ['F3', 'A3', 'C4'], true],
      ['F5', 0.5, null, false],
      ['F5', 1, ['C3', 'G3'], true],
      ['E5', 1, ['C3', 'G3', 'E4'], true],
      ['E5', 1, null, true],
      ['E5', 0.5, null, false],
      ['E5', 0.5, null, false],
      ['E5', 1, ['D3', 'A3', 'Fs4'], true],
      ['D5', 1, null, true],
      ['D5', 1, ['G3', 'D4'], true],
      ['E5', 1, null, true],
      ['D5', 2, ['G3', 'B3', 'F4'], true],
      ['G5', 2, ['C3', 'G3', 'E4'], true]
    ]
  },
  {
    id: 'silent',
    title: 'Silent Night · 平安夜星光',
    subtitle: '空灵水晶琴 · 温暖弦乐长音',
    bpm: 96,
    style: 'dreamy',
    steps: [
      ['G4', 1.5, ['C3', 'G3', 'E4'], false],
      ['A4', 0.5, null, false],
      ['G4', 1, ['E3', 'C4'], false],
      ['E4', 3, ['C3', 'G3', 'C4'], false],
      ['G4', 1.5, ['C3', 'G3', 'E4'], false],
      ['A4', 0.5, null, false],
      ['G4', 1, ['E3', 'C4'], false],
      ['E4', 3, ['C3', 'G3', 'C4'], false],
      ['D5', 2, ['G3', 'D4', 'F4'], false],
      ['D5', 1, ['B3', 'G4'], false],
      ['B4', 3, ['G3', 'D4', 'G4'], false],
      ['C5', 2, ['C3', 'G3', 'E4'], false],
      ['C5', 1, ['G3', 'E4'], false],
      ['G4', 3, ['C3', 'G3', 'C4'], false],
      ['A4', 2, ['F3', 'C4', 'F4'], false],
      ['A4', 1, ['C4', 'F4'], false],
      ['C5', 1.5, ['F3', 'A3', 'F4'], false],
      ['B4', 0.5, null, false],
      ['A4', 1, null, false],
      ['G4', 1.5, ['C3', 'G3', 'E4'], false],
      ['A4', 0.5, null, false],
      ['G4', 1, null, false],
      ['E4', 3, ['C3', 'G3', 'C4'], false],
      ['D5', 2, ['G3', 'D4', 'F4'], false],
      ['D5', 1, null, false],
      ['F5', 1.5, ['G3', 'B3', 'G4'], false],
      ['D5', 0.5, null, false],
      ['B4', 1, null, false],
      ['C5', 3, ['C3', 'G3', 'E4'], false],
      ['E5', 3, ['C3', 'G3', 'C5'], false],
      ['C5', 1.5, ['C3', 'E4', 'G4'], false],
      ['G4', 0.5, null, false],
      ['E4', 1, null, false],
      ['G4', 1.5, ['G3', 'D4', 'F4'], false],
      ['F4', 0.5, null, false],
      ['D4', 1, null, false],
      ['C4', 4, ['C3', 'G3', 'E4'], false]
    ]
  },
  {
    id: 'carol',
    title: 'Carol of the Bells · 奇幻钟声',
    subtitle: '史诗神秘律动 · 魔法星阵',
    bpm: 148,
    style: 'epic',
    steps: [
      ['C5', 1, ['A3', 'E4'], true],
      ['B4', 0.5, null, false],
      ['C5', 0.5, null, false],
      ['A4', 1, ['E4'], true],
      ['C5', 1, ['G3', 'E4'], true],
      ['B4', 0.5, null, false],
      ['C5', 0.5, null, false],
      ['A4', 1, ['E4'], true],
      ['C5', 1, ['F3', 'C4'], true],
      ['B4', 0.5, null, false],
      ['C5', 0.5, null, false],
      ['A4', 1, ['C4'], true],
      ['C5', 1, ['E3', 'B3'], true],
      ['B4', 0.5, null, false],
      ['C5', 0.5, null, false],
      ['A4', 1, ['B3'], true],
      ['E5', 1, ['A3', 'E4', 'A4'], true],
      ['D5', 0.5, null, false],
      ['E5', 0.5, null, false],
      ['C5', 1, ['E4'], true],
      ['E5', 1, ['G3', 'D4', 'G4'], true],
      ['D5', 0.5, null, false],
      ['E5', 0.5, null, false],
      ['C5', 1, ['D4'], true],
      ['E5', 1, ['F3', 'C4', 'A4'], true],
      ['D5', 0.5, null, false],
      ['E5', 0.5, null, false],
      ['C5', 1, ['C4'], true],
      ['E5', 1, ['E3', 'B3', 'Gs4'], true],
      ['D5', 0.5, null, false],
      ['E5', 0.5, null, false],
      ['C5', 1, null, true],
      ['A5', 1.5, ['A3', 'E4', 'C5'], true],
      ['A5', 0.5, null, false],
      ['A5', 0.5, null, true],
      ['G5', 0.5, null, false],
      ['F5', 0.5, ['D3', 'A3', 'D4'], true],
      ['E5', 0.5, null, false],
      ['D5', 1, ['G3', 'D4', 'G4'], true],
      ['D5', 1, null, true],
      ['C5', 1, ['C3', 'G3', 'E4'], true],
      ['D5', 0.5, null, false],
      ['C5', 0.5, null, false],
      ['B4', 1, ['E3', 'B3', 'Gs4'], true],
      ['A4', 3, ['A3', 'E4', 'A4'], true]
    ]
  },
  {
    id: 'deck',
    title: 'Deck the Halls · 盛装庆典',
    subtitle: '欢庆双声部 · 璀璨华尔兹',
    bpm: 146,
    style: 'upbeat',
    steps: [
      ['G5', 1.5, ['C3', 'G3', 'E4'], true],
      ['F5', 0.5, null, false],
      ['E5', 1, ['G3', 'C4'], true],
      ['D5', 1, ['G3', 'B3'], true],
      ['C5', 1, ['C3', 'G3'], true],
      ['D5', 1, ['G3', 'B3'], true],
      ['E5', 1, ['C3', 'C4'], true],
      ['C5', 1, ['C3', 'G3'], true],
      ['D5', 0.5, ['G3', 'D4', 'F4'], true],
      ['E5', 0.5, null, false],
      ['F5', 0.5, null, true],
      ['D5', 0.5, null, false],
      ['E5', 1.5, ['C3', 'G3', 'E4'], true],
      ['D5', 0.5, null, false],
      ['C5', 1, ['G3', 'D4'], true],
      ['B4', 1, ['G3', 'F4'], true],
      ['C5', 2, ['C3', 'G3', 'E4'], true],
      ['D5', 1.5, ['G3', 'D4', 'B4'], true],
      ['E5', 0.5, null, false],
      ['F5', 1, ['G3', 'D4'], true],
      ['D5', 1, ['G3', 'B3'], true],
      ['E5', 1.5, ['C3', 'G3', 'C4'], true],
      ['F5', 0.5, null, false],
      ['G5', 1, ['E3', 'C4'], true],
      ['D5', 1, ['G3', 'B3'], true],
      ['E5', 0.5, ['A3', 'E4'], true],
      ['Fs5', 0.5, null, false],
      ['G5', 1, ['E3', 'B3'], true],
      ['A5', 0.5, ['C4', 'E4'], true],
      ['B5', 0.5, null, false],
      ['C6', 1, ['D3', 'A3', 'Fs4'], true],
      ['B5', 1, ['G3', 'D4'], true],
      ['A5', 1, ['D3', 'Fs4'], true],
      ['G5', 2, ['G3', 'D4', 'B4'], true]
    ]
  },
  {
    id: 'starlight',
    title: 'Starlight Snowfall · 星河漫雪',
    subtitle: '治愈梦幻琶音 · 沉浸观赏曲',
    bpm: 108,
    style: 'dreamy',
    steps: [
      ['E5', 1, ['C3', 'G3', 'B3', 'E4'], false],
      ['G5', 1, null, false],
      ['B5', 1, ['G4'], false],
      ['G5', 1, null, false],
      ['D5', 1, ['A3', 'E4', 'G4', 'C5'], false],
      ['E5', 1, null, false],
      ['A5', 1, ['E4'], false],
      ['E5', 1, null, false],
      ['C5', 1, ['F3', 'C4', 'E4', 'A4'], false],
      ['F5', 1, null, false],
      ['A5', 1, ['C4'], false],
      ['G5', 1, null, false],
      ['D5', 1, ['G3', 'D4', 'F4', 'B4'], false],
      ['G5', 1, null, false],
      ['B5', 1.5, ['D4'], false],
      ['A5', 0.5, null, false],
      ['G5', 1, ['E3', 'B3', 'D4', 'G4'], false],
      ['E5', 1, null, false],
      ['B5', 1, ['G4'], false],
      ['G5', 1, null, false],
      ['A5', 1, ['A3', 'E4', 'G4', 'C5'], false],
      ['E5', 1, null, false],
      ['C6', 1.5, ['E4'], false],
      ['B5', 0.5, null, false],
      ['A5', 1, ['D3', 'A3', 'C4', 'F4'], false],
      ['F5', 1, null, false],
      ['D5', 1, ['A3'], false],
      ['A5', 1, null, false],
      ['G5', 1.5, ['G3', 'D4', 'G4', 'B4'], false],
      ['F5', 0.5, null, false],
      ['E5', 1, ['G3'], false],
      ['D5', 1, null, false],
      ['C5', 3, ['C3', 'G3', 'E4', 'B4'], false],
      ['G5', 1, null, false]
    ]
  }
];

export class CrystalAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.reverbGain = null;
    this.analyser = null;
    this.freqData = null;
    this.noiseBuffer = null;

    this.enabled = true;
    this.bgmPlaying = false;
    this._bgmScheduledActive = false;
    this.trackIndex = 0;
    this.stepIndex = 0;
    this.interactiveNoteIdx = 0;
    this.bgmTimer = null;
    this.autoCycleTracks = true;

    this.chargeOsc = null;
    this.chargeGain = null;
    this.onBeatCallback = null;
    this.onTrackChangeCallback = null;
    this._unlocked = false;

    if (typeof document !== 'undefined') {
      document.addEventListener(
        'WeixinJSBridgeReady',
        () => {
          if (this.enabled) {
            this.unlockMobileAudio();
            if (this.bgmPlaying && !this._bgmScheduledActive) {
              this._scheduleNextStep();
            }
          }
        },
        false
      );
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.enabled && this.bgmPlaying && this.ctx?.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      });
    }
  }

  // Reliable iOS Safari / WeChat WebView / Chrome Autoplay unlock + immediate BGM start
  unlockMobileAudio() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const kickBgmIfWaiting = () => {
      if (this.enabled && this.bgmPlaying && !this._bgmScheduledActive && this.ctx.state === 'running') {
        this._scheduleNextStep();
      }
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(kickBgmIfWaiting).catch(() => {});
    } else {
      kickBgmIfWaiting();
    }

    if (!this._unlocked) {
      try {
        const silentBuf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.ctx.destination);
        src.start(0);
        this._unlocked = true;
      } catch (_) {
        // Ignore unlock error
      }
    }
  }

  // Starts BGM automatically on load & auto-cycles through all 6 holiday tracks
  startAutoBgm() {
    this.enabled = true;
    this.bgmPlaying = true;
    this.autoCycleTracks = true;
    this.init();
    if (!this.ctx) return;

    if (this.ctx.state === 'running') {
      this._scheduleNextStep();
    } else {
      this.ctx
        .resume()
        .then(() => {
          if (this.ctx.state === 'running' && this.bgmPlaying && !this._bgmScheduledActive) {
            this._scheduleNextStep();
          }
        })
        .catch(() => {
          // Will seamlessly start on first touch/pointer gesture via unlockMobileAudio()
        });
    }
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.48;

    // Real-time audio spectrum analyser for shader audio-reactivity
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.78;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    // Procedural stereo concert-hall reverb impulse response (2.1s lush shimmer)
    const reverb = this.ctx.createConvolver();
    reverb.buffer = this._createHallImpulse(2.1, 2.6);
    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0.42;

    // Noise buffer for sleigh bells & meteor whoosh
    this.noiseBuffer = this._createNoiseBuffer(0.6);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.masterGain.connect(reverb);
    reverb.connect(this.reverbGain);
    this.reverbGain.connect(this.analyser);
  }

  _createHallImpulse(durationSec, decayRate) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decayRate);
      }
    }
    return impulse;
  }

  _createNoiseBuffer(durationSec) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const buf = this.ctx.createBuffer(1, length, rate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  get tracks() {
    return BGM_TRACKS;
  }

  get currentTrack() {
    return BGM_TRACKS[this.trackIndex];
  }

  // Returns { bass: 0..1, high: 0..1 } for visual particle synchronization
  getAudioEnergy() {
    if (!this.analyser || !this.freqData) return { bass: 0, high: 0 };
    this.analyser.getByteFrequencyData(this.freqData);
    let bassSum = 0;
    let highSum = 0;
    for (let i = 0; i < 8; i++) bassSum += this.freqData[i];
    for (let i = 12; i < 36; i++) highSum += this.freqData[i];
    return {
      bass: Math.min(1.0, bassSum / (8 * 195)),
      high: Math.min(1.0, highSum / (24 * 145))
    };
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (!flag) {
      this.stopChargeTone();
      this.bgmPlaying = false;
      this._bgmScheduledActive = false;
      if (this.bgmTimer) {
        clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
    } else {
      // Unmuting automatically resumes continuous BGM playback!
      this.bgmPlaying = true;
      this.unlockMobileAudio();
      if (this.ctx && this.ctx.state === 'running' && !this._bgmScheduledActive) {
        this._scheduleNextStep();
      }
    }
  }

  // Lead Celesta / Music Box Bell
  playBellNote(freq, volume = 0.28, duration = 1.4, pan = 0) {
    if (!this.enabled || !freq || freq <= 0) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const panner = this.ctx.createStereoPanner
      ? this.ctx.createStereoPanner()
      : null;
    if (panner) {
      panner.pan.setValueAtTime(Math.max(-0.8, Math.min(0.8, pan)), now);
      panner.connect(this.masterGain);
    }
    const dest = panner || this.masterGain;

    // Fundamental pure bell
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Warm 2nd harmonic
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.0, now);

    // Crystalline metallic music-box tine transient
    const osc3 = this.ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 4.018, now);

    const env1 = this.ctx.createGain();
    env1.gain.setValueAtTime(0.0001, now);
    env1.gain.exponentialRampToValueAtTime(volume, now + 0.009);
    env1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const env2 = this.ctx.createGain();
    env2.gain.setValueAtTime(0.0001, now);
    env2.gain.exponentialRampToValueAtTime(volume * 0.26, now + 0.006);
    env2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    const env3 = this.ctx.createGain();
    env3.gain.setValueAtTime(0.0001, now);
    env3.gain.exponentialRampToValueAtTime(volume * 0.13, now + 0.004);
    env3.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc1.connect(env1);
    osc2.connect(env2);
    osc3.connect(env3);
    env1.connect(dest);
    env2.connect(dest);
    env3.connect(dest);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration * 0.58 + 0.05);
    osc3.stop(now + 0.2);
  }

  // Warm Pad / Harp Chord Accompaniment
  playWarmChord(noteNames, style = 'upbeat', duration = 1.8) {
    if (!this.enabled || !noteNames || !noteNames.length) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const isDreamy = style === 'dreamy';

    noteNames.forEach((n, idx) => {
      const freq = NOTE_FREQ[n];
      if (!freq) return;

      const startOffset = isDreamy ? idx * 0.055 : idx * 0.025;
      const osc = this.ctx.createOscillator();
      osc.type = isDreamy ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isDreamy ? 1100 : 1650, now + startOffset);

      const env = this.ctx.createGain();
      const peak = isDreamy ? 0.09 : 0.11;
      env.gain.setValueAtTime(0.0001, now + startOffset);
      env.gain.linearRampToValueAtTime(
        peak,
        now + startOffset + (isDreamy ? 0.18 : 0.03)
      );
      env.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration * (isDreamy ? 1.45 : 1.0)
      );

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration * 1.5 + 0.05);
    });
  }

  // Metallic Sleigh-Bell Jingle Shimmer
  playSleighBell(volume = 0.045) {
    if (!this.enabled || !this.noiseBuffer) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(6400, now);
    bp.Q.setValueAtTime(4.5, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    src.connect(bp);
    bp.connect(env);
    env.connect(this.masterGain);

    src.start(now);
    src.stop(now + 0.19);

    // Subtle high metallic ping alongside noise
    this.playBellNote(2637, volume * 0.42, 0.22, (Math.random() - 0.5) * 0.6);
  }

  // Shooting-star / Meteor shimmer whoosh
  playShootingStarSound() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const notes = [1046.5, 1318.5, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      setTimeout(() => this.playBellNote(f, 0.16, 0.75, -0.5 + i * 0.33), i * 38);
    });
  }

  // Interactive click advances through the CURRENT selected track's melody!
  playInteractiveMelodyStep(extraSparkle = false) {
    if (!this.enabled) return;
    const steps = this.currentTrack.steps;
    // Skip REST notes on manual click so every click makes music
    let guard = 0;
    while (
      steps[this.interactiveNoteIdx % steps.length][0] === 'REST' &&
      guard < 4
    ) {
      this.interactiveNoteIdx = (this.interactiveNoteIdx + 1) % steps.length;
      guard++;
    }
    const [noteName] = steps[this.interactiveNoteIdx % steps.length];
    this.interactiveNoteIdx = (this.interactiveNoteIdx + 1) % steps.length;
    const freq = NOTE_FREQ[noteName] || 523.25;

    this.playBellNote(freq, 0.32, 1.35, (Math.random() - 0.5) * 0.5);

    if (extraSparkle) {
      setTimeout(() => this.playBellNote(freq * 1.5, 0.12, 0.85, 0.3), 50);
      setTimeout(() => this.playBellNote(freq * 2.0, 0.1, 0.8, -0.3), 105);
    }
  }

  playFountainScaleNote(scaleIndex) {
    if (!this.enabled) return;
    const item = FOUNTAIN_SCALE[((scaleIndex % FOUNTAIN_SCALE.length) + FOUNTAIN_SCALE.length) % FOUNTAIN_SCALE.length];
    const pan = ((scaleIndex % 8) / 7) * 1.2 - 0.6;
    this.playBellNote(item.freq, 0.34, 1.45, pan);
    this.playBellNote(item.freq * 0.5, 0.12, 1.2, pan * 0.5);
    return item;
  }

  playMagicalArpeggio() {
    if (!this.enabled) return;
    const chord = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    chord.forEach((f, idx) => {
      setTimeout(() => {
        this.playBellNote(f, 0.21 - idx * 0.014, 1.45, -0.45 + idx * 0.15);
      }, idx * 48);
    });
  }

  startChargeTone() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || this.chargeOsc) return;

    const now = this.ctx.currentTime;
    this.chargeOsc = this.ctx.createOscillator();
    this.chargeOsc.type = 'sine';
    this.chargeOsc.frequency.setValueAtTime(220, now);
    this.chargeOsc.frequency.exponentialRampToValueAtTime(880, now + 1.4);

    this.chargeGain = this.ctx.createGain();
    this.chargeGain.gain.setValueAtTime(0.001, now);
    this.chargeGain.gain.linearRampToValueAtTime(0.16, now + 0.35);

    this.chargeOsc.connect(this.chargeGain);
    this.chargeGain.connect(this.masterGain);
    this.chargeOsc.start(now);
  }

  stopChargeTone(exploded = false) {
    if (this.chargeOsc && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.chargeGain.gain.cancelScheduledValues(now);
        this.chargeGain.gain.setValueAtTime(this.chargeGain.gain.value, now);
        this.chargeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        this.chargeOsc.stop(now + 0.14);
      } catch (_) {
        // Ignore already stopped oscillator
      }
    }
    this.chargeOsc = null;
    this.chargeGain = null;

    if (exploded && this.enabled) {
      const burstChord = [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1567.98];
      burstChord.forEach((f, i) => {
        setTimeout(() => this.playBellNote(f, 0.23, 1.8, (i - 3) * 0.2), i * 26);
      });
    }
  }

  selectTrack(index, autoPlay = true) {
    this.trackIndex = ((index % BGM_TRACKS.length) + BGM_TRACKS.length) % BGM_TRACKS.length;
    this.stepIndex = 0;
    this.interactiveNoteIdx = 0;
    if (this.onTrackChangeCallback) {
      this.onTrackChangeCallback(this.currentTrack, this.trackIndex);
    }
    if (autoPlay) {
      this.toggleBgm(true);
    } else if (this.bgmPlaying) {
      this._scheduleNextStep(true);
    }
    return this.currentTrack;
  }

  nextTrack() {
    return this.selectTrack(this.trackIndex + 1, this.bgmPlaying || true);
  }

  prevTrack() {
    return this.selectTrack(this.trackIndex - 1, this.bgmPlaying || true);
  }

  _scheduleNextStep() {
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (!this.bgmPlaying || !this.enabled) {
      this._bgmScheduledActive = false;
      return;
    }
    // Wait until AudioContext is actually running so we never advance notes silently before browser unlock
    if (!this.ctx || this.ctx.state !== 'running') {
      this._bgmScheduledActive = false;
      return;
    }

    this._bgmScheduledActive = true;

    const runStep = () => {
      if (!this.bgmPlaying || !this.enabled) {
        this._bgmScheduledActive = false;
        return;
      }
      if (this.ctx.state !== 'running') {
        this._bgmScheduledActive = false;
        return;
      }

      const track = this.currentTrack;
      const steps = track.steps;

      if (this.stepIndex >= steps.length) {
        this.stepIndex = 0;
        if (this.autoCycleTracks) {
          this.trackIndex = (this.trackIndex + 1) % BGM_TRACKS.length;
          if (this.onTrackChangeCallback) {
            this.onTrackChangeCallback(this.currentTrack, this.trackIndex);
          }
        }
      }

      const activeTrack = this.currentTrack;
      const [noteName, beats, chord, hasBell] = activeTrack.steps[this.stepIndex];
      this.stepIndex++;

      const beatSec = 60 / activeTrack.bpm;
      const stepDurSec = beats * beatSec;

      if (noteName && noteName !== 'REST') {
        const freq = NOTE_FREQ[noteName];
        const pan = Math.sin(this.stepIndex * 0.7) * 0.32;
        this.playBellNote(freq, 0.27, Math.max(1.15, stepDurSec * 2.1), pan);
        if (this.onBeatCallback) {
          this.onBeatCallback(freq, Boolean(chord));
        }
      }

      if (chord) {
        this.playWarmChord(chord, activeTrack.style, Math.max(1.3, stepDurSec * 2.4));
      }

      if (hasBell) {
        this.playSleighBell(activeTrack.style === 'epic' ? 0.032 : 0.045);
      }

      this.bgmTimer = setTimeout(runStep, Math.max(60, Math.round(stepDurSec * 1000)));
    };

    runStep();
  }

  toggleBgm(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !this.bgmPlaying;
    if (next && !this.enabled) {
      this.enabled = true;
    }
    this.bgmPlaying = next;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    this._bgmScheduledActive = false;
    if (this.bgmPlaying) {
      this.init();
      this._scheduleNextStep();
    }
    return this.bgmPlaying;
  }
}
