/* ==========================================================================
   FORGET-ME-NOT PLANNER — AUDIO SYNTHESIZER ENGINE
   Pure Web Audio API: Crystal Chimes, Singing Bowls & Ambient Soundscapes
   No external mp3 assets required. 100% offline & instantaneous.
   ========================================================================== */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.ambientNodes = null;
    this.currentAmbient = null;
    this.ambientGain = null;
    this.masterMuted = false;
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  isSoundEnabled() {
    const settings = window.Store ? window.Store.get('settings') : null;
    return settings ? settings.sounds !== false : true;
  }

  /* 🌸 Crystal Bloom Chime (Task & Challenge Completion) */
  playBloomChime() {
    if (!this.isSoundEnabled()) return;
    this.initContext();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const startTime = this.ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + idx * 0.08);

      gain.gain.setValueAtTime(0.001, startTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.2, startTime + idx * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + idx * 0.08 + 0.9);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime + idx * 0.08);
      osc.stop(startTime + idx * 0.08 + 1.0);
    });
  }

  /* 💧 Water Droplet Sound */
  playWaterDrop() {
    if (!this.isSoundEnabled()) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const startTime = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, startTime);
    osc.frequency.exponentialRampToValueAtTime(1200, startTime + 0.08);

    gain.gain.setValueAtTime(0.2, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + 0.16);
  }

  /* 🧘 Tibetan Singing Bowl / Focus Bell */
  playZenBowl() {
    if (!this.isSoundEnabled()) return;
    this.initContext();
    if (!this.ctx) return;

    const baseFreq = 432; // Calming natural 432Hz
    const harmonics = [1, 2.76, 5.4];
    const startTime = this.ctx.currentTime;

    harmonics.forEach((h, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * h, startTime);

      const amp = 0.25 / (idx + 1);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(amp, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 3.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 3.6);
    });
  }

  /* 🏆 Achievement Unlock Fanfare */
  playFanfare() {
    if (!this.isSoundEnabled()) return;
    this.initContext();
    if (!this.ctx) return;

    const chords = [
      { f: 523.25, t: 0 },    // C5
      { f: 659.25, t: 0.12 }, // E5
      { f: 783.99, t: 0.24 }, // G5
      { f: 1046.50, t: 0.36 }, // C6
      { f: 1318.51, t: 0.50 }  // E6
    ];
    const now = this.ctx.currentTime;

    chords.forEach(c => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(c.f, now + c.t);

      gain.gain.setValueAtTime(0.001, now + c.t);
      gain.gain.linearRampToValueAtTime(0.18, now + c.t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + c.t + 1.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + c.t);
      osc.stop(now + c.t + 1.3);
    });
  }

  /* 🌧️ Ambient Sound Generator: Rain, White Noise, Forest Breeze, Zen Meditation */
  startAmbient(type) {
    this.stopAmbient();
    this.initContext();
    if (!this.ctx) return;

    this.currentAmbient = type;
    const ctx = this.ctx;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.12, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.ambientGain = masterGain;

    if (type === 'rain') {
      // Pink/Brown noise generator for realistic gentle rainfall
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(masterGain);
      whiteNoise.start();

      this.ambientNodes = [whiteNoise, filter];
    } else if (type === 'breeze') {
      // Wind / Forest breeze with slow oscillating frequency
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.Q.setValueAtTime(3, ctx.currentTime);

      // LFO for swaying breeze
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.2, ctx.currentTime);
      lfoGain.gain.setValueAtTime(250, ctx.currentTime);

      lfo.connect(filter.frequency);
      noise.connect(filter);
      filter.connect(masterGain);

      noise.start();
      lfo.start();

      this.ambientNodes = [noise, filter, lfo];
    } else if (type === 'zen') {
      // Meditative dual drone chord
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc3.type = 'sine';

      osc1.frequency.setValueAtTime(216, ctx.currentTime); // A3 / 2
      osc2.frequency.setValueAtTime(324, ctx.currentTime); // Perfect 5th
      osc3.frequency.setValueAtTime(432, ctx.currentTime); // Fundamental

      const localGain = ctx.createGain();
      localGain.gain.setValueAtTime(0.08, ctx.currentTime);

      osc1.connect(localGain);
      osc2.connect(localGain);
      osc3.connect(localGain);
      localGain.connect(masterGain);

      osc1.start();
      osc2.start();
      osc3.start();

      this.ambientNodes = [osc1, osc2, osc3, localGain];
    } else if (type === 'cafe') {
      // Soft warm white background buzz
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.05;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(500, ctx.currentTime);

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start();

      this.ambientNodes = [noise, filter];
    }
  }

  stopAmbient() {
    if (this.ambientNodes) {
      this.ambientNodes.forEach(node => {
        try {
          if (node.stop) node.stop();
          if (node.disconnect) node.disconnect();
        } catch (e) {}
      });
      this.ambientNodes = null;
    }
    this.currentAmbient = null;
  }

  setAmbientVolume(vol) {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(vol * 0.25, this.ctx.currentTime);
    }
  }
}

window.Sound = new SoundEngine();
