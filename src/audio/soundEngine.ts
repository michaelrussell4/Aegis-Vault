import type { BiomeId, MusicMode } from '../types';

const BUILTIN_TRACK_URLS: Record<'metal' | 'cheerful', string> = {
  metal: './audio/metal.mp3',
  cheerful: './audio/cheerful.mp3',
};

export type SfxName =
  | 'pulse'
  | 'scatter'
  | 'plasma'
  | 'rail'
  | 'hit'
  | 'enemyExplode'
  | 'bossExplode'
  | 'door'
  | 'doorLocked'
  | 'pickup'
  | 'keycard'
  | 'secret'
  | 'hurt'
  | 'dash'
  | 'alert'
  | 'charge'
  | 'bossRoar'
  | 'levelClear'
  | 'uiClick';

interface BiomeTrack {
  bpm: number;
  bass: number[];
  lead: number[];
  arp: number[];
}

// 16 steps per bar × 2 bars = 32-step high-energy patterns (Hz, 0 = rest)
const TRACKS: Record<BiomeId, BiomeTrack> = {
  vault: {
    bpm: 126,
    bass: [
      73.42, 0, 73.42, 146.83, 73.42, 0, 87.31, 0,
      98.0, 0, 98.0, 0, 87.31, 0, 65.41, 0,
      73.42, 73.42, 0, 146.83, 87.31, 0, 98.0, 0,
      110.0, 0, 98.0, 87.31, 73.42, 65.41, 87.31, 0,
    ],
    lead: [
      293.66, 0, 349.23, 0, 440.0, 0, 392.0, 349.23,
      329.63, 0, 293.66, 0, 261.63, 0, 293.66, 0,
      440.0, 0, 523.25, 0, 587.33, 0, 523.25, 440.0,
      392.0, 0, 349.23, 329.63, 293.66, 0, 0, 0,
    ],
    arp: [
      146.83, 174.61, 220.0, 293.66, 146.83, 174.61, 220.0, 293.66,
      196.0, 233.08, 293.66, 392.0, 174.61, 220.0, 261.63, 349.23,
      146.83, 174.61, 220.0, 293.66, 146.83, 174.61, 220.0, 293.66,
      220.0, 261.63, 329.63, 440.0, 196.0, 246.94, 293.66, 392.0,
    ],
  },
  foundry: {
    bpm: 134,
    bass: [
      82.41, 82.41, 0, 82.41, 98.0, 0, 82.41, 110.0,
      123.47, 0, 110.0, 0, 98.0, 82.41, 73.42, 0,
      82.41, 82.41, 164.81, 0, 98.0, 0, 110.0, 123.47,
      130.81, 0, 123.47, 110.0, 98.0, 73.42, 82.41, 0,
    ],
    lead: [
      329.63, 0, 0, 392.0, 440.0, 0, 329.63, 0,
      493.88, 0, 440.0, 392.0, 329.63, 0, 293.66, 0,
      329.63, 392.0, 440.0, 0, 523.25, 0, 493.88, 440.0,
      392.0, 0, 329.63, 293.66, 329.63, 0, 0, 0,
    ],
    arp: [
      164.81, 196.0, 246.94, 329.63, 164.81, 196.0, 246.94, 329.63,
      196.0, 246.94, 293.66, 392.0, 146.83, 196.0, 246.94, 293.66,
      164.81, 196.0, 246.94, 329.63, 220.0, 261.63, 329.63, 440.0,
      196.0, 246.94, 329.63, 392.0, 164.81, 196.0, 246.94, 329.63,
    ],
  },
  cryo: {
    bpm: 122,
    bass: [
      65.41, 0, 65.41, 130.81, 77.78, 0, 65.41, 0,
      98.0, 0, 87.31, 0, 77.78, 0, 58.27, 0,
      65.41, 0, 130.81, 0, 77.78, 0, 98.0, 0,
      116.54, 0, 98.0, 77.78, 65.41, 0, 58.27, 0,
    ],
    lead: [
      523.25, 0, 466.16, 392.0, 311.13, 0, 392.0, 0,
      466.16, 0, 392.0, 349.23, 311.13, 0, 261.63, 0,
      523.25, 622.25, 587.33, 523.25, 466.16, 0, 392.0, 0,
      349.23, 0, 311.13, 293.66, 261.63, 0, 0, 0,
    ],
    arp: [
      130.81, 155.56, 196.0, 261.63, 130.81, 155.56, 196.0, 261.63,
      196.0, 233.08, 293.66, 392.0, 155.56, 196.0, 233.08, 311.13,
      130.81, 155.56, 196.0, 261.63, 155.56, 196.0, 233.08, 311.13,
      174.61, 207.65, 261.63, 349.23, 146.83, 196.0, 246.94, 293.66,
    ],
  },
  citadel: {
    bpm: 142,
    bass: [
      82.41, 82.41, 164.81, 82.41, 98.0, 82.41, 123.47, 82.41,
      130.81, 0, 123.47, 98.0, 82.41, 73.42, 98.0, 110.0,
      82.41, 82.41, 164.81, 82.41, 123.47, 110.0, 146.83, 0,
      164.81, 146.83, 130.81, 123.47, 110.0, 98.0, 73.42, 82.41,
    ],
    lead: [
      659.25, 0, 622.25, 659.25, 783.99, 0, 659.25, 0,
      587.33, 0, 523.25, 493.88, 440.0, 493.88, 523.25, 0,
      659.25, 783.99, 880.0, 0, 783.99, 659.25, 587.33, 0,
      523.25, 587.33, 659.25, 493.88, 659.25, 0, 0, 0,
    ],
    arp: [
      164.81, 207.65, 246.94, 329.63, 164.81, 207.65, 246.94, 329.63,
      220.0, 261.63, 329.63, 440.0, 196.0, 246.94, 293.66, 392.0,
      164.81, 196.0, 246.94, 329.63, 246.94, 293.66, 369.99, 493.88,
      220.0, 261.63, 329.63, 440.0, 246.94, 311.13, 392.0, 493.88,
    ],
  },
};

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private currentBiome: BiomeId = 'vault';
  private bossIntensity = false;
  private musicMuted = false;
  private musicMode: MusicMode = 'metal';
  private musicPlaying = false;

  private masterVol = 0.8;
  private musicVol = 0.45;
  private sfxVol = 0.7;

  private trackAudio: HTMLAudioElement | null = null;
  private loadedTrackUrl = '';
  private customUrl: string | null = null;

  init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      compressor.knee.setValueAtTime(16, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(compressor);
      this.sfxGain.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Single reusable 2s white-noise buffer
      const length = Math.floor(this.ctx.sampleRate * 2);
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.applyVolumes();
    }
    this.resume();
  }

  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolumes(master: number, music: number, sfx: number): void {
    this.masterVol = Math.max(0, Math.min(1, master));
    this.musicVol = Math.max(0, Math.min(1, music));
    this.sfxVol = Math.max(0, Math.min(1, sfx));
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.masterVol, t, 0.02);
    this.musicGain.gain.setTargetAtTime(
      this.musicMuted ? 0 : this.musicVol * 0.55,
      t,
      0.03
    );
    this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.72, t, 0.02);
    if (this.trackAudio) {
      this.trackAudio.volume = this.musicMuted
        ? 0
        : Math.min(1, this.masterVol * this.musicVol * 0.9);
    }
  }

  getMusicMode(): MusicMode {
    return this.musicMode;
  }

  setMusicMode(mode: MusicMode): void {
    if (mode === 'custom' && !this.customUrl) {
      mode = 'metal';
    }
    this.musicMode = mode;
    if (this.musicPlaying) {
      this.startMusic(this.currentBiome, this.bossIntensity);
    }
  }

  cycleBuiltInMusicMode(): MusicMode {
    const order: MusicMode[] = ['metal', 'cheerful', 'synth'];
    const idx = order.indexOf(this.musicMode);
    const next = order[(idx + 1) % order.length];
    this.setMusicMode(next);
    return next;
  }

  toggleMusicMute(): boolean {
    this.musicMuted = !this.musicMuted;
    this.applyVolumes();
    if (this.trackAudio) {
      if (this.musicMuted || !this.musicPlaying || this.musicMode === 'synth') {
        this.trackAudio.pause();
      } else {
        this.trackAudio.play().catch(() => {});
      }
    }
    return !this.musicMuted;
  }

  isMusicActive(): boolean {
    return !this.musicMuted;
  }

  setCombatIntensity(active: boolean): void {
    this.bossIntensity = active;
  }

  loadCustomTrack(file: File): void {
    if (this.customUrl) URL.revokeObjectURL(this.customUrl);
    this.customUrl = URL.createObjectURL(file);
    this.setMusicMode('custom');
  }

  private getAudioTrackUrl(mode: MusicMode): string | null {
    if (mode === 'metal' || mode === 'cheerful') return BUILTIN_TRACK_URLS[mode];
    if (mode === 'custom' && this.customUrl) return this.customUrl;
    return null;
  }

  startMusic(biome: BiomeId, bossActive = false): void {
    this.init();
    this.currentBiome = biome;
    this.bossIntensity = bossActive;
    this.musicPlaying = true;

    const url = this.getAudioTrackUrl(this.musicMode);
    if (url) {
      // Stop procedural synth scheduler when using MP3/custom track
      if (this.schedulerTimer !== null) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
      if (!this.trackAudio) {
        this.trackAudio = new Audio();
        this.trackAudio.loop = true;
      }
      if (this.loadedTrackUrl !== url) {
        this.loadedTrackUrl = url;
        this.trackAudio.src = url;
        this.trackAudio.currentTime = 0;
      }
      this.applyVolumes();
      if (!this.musicMuted) {
        this.trackAudio.play().catch(() => {});
      }
      return;
    }

    // Procedural retro chiptune/synth mode
    if (this.trackAudio) {
      this.trackAudio.pause();
    }
    if (this.schedulerTimer !== null || !this.ctx) return;

    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.schedulerTimer = window.setInterval(() => this.schedulerTick(), 25);
  }

  stopMusic(): void {
    this.musicPlaying = false;
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.trackAudio) {
      this.trackAudio.pause();
    }
  }

  private schedulerTick(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const lookahead = 0.11;
    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      const track = TRACKS[this.currentBiome];
      const bpm = track.bpm + (this.bossIntensity ? 10 : 0);
      const stepDur = 60 / bpm / 4; // 16th note
      this.nextNoteTime += stepDur;
      this.currentStep = (this.currentStep + 1) % 32;
    }
  }

  private scheduleStep(step: number, time: number): void {
    if (!this.ctx || !this.musicGain || this.musicMuted) return;
    const track = TRACKS[this.currentBiome];

    // 1. Kick drum
    const isKick = this.bossIntensity
      ? step % 4 === 0 || step % 16 === 14
      : step % 8 === 0 || step % 16 === 10;
    if (isKick) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, time);
      osc.frequency.exponentialRampToValueAtTime(36, time + 0.11);
      gain.gain.setValueAtTime(0.55, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + 0.14);
    }

    // 2. Layered Snare
    if (step % 8 === 4 || (this.bossIntensity && step === 30)) {
      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1850, time);
        filter.Q.setValueAtTime(1.1, time);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.28, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        noise.start(time);
        noise.stop(time + 0.12);
      }
      const body = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(210, time);
      body.frequency.exponentialRampToValueAtTime(95, time + 0.08);
      bGain.gain.setValueAtTime(0.22, time);
      bGain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      body.connect(bGain);
      bGain.connect(this.musicGain);
      body.start(time);
      body.stop(time + 0.09);
    }

    // 3. Hi-hat
    if (step % 2 === 0 && this.noiseBuffer) {
      const hat = this.ctx.createBufferSource();
      hat.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6800, time);
      const gain = this.ctx.createGain();
      const accent = step % 4 === 2 ? 0.11 : 0.05;
      gain.gain.setValueAtTime(accent, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
      hat.connect(hp);
      hp.connect(gain);
      gain.connect(this.musicGain);
      hat.start(time);
      hat.stop(time + 0.04);
    }

    // 4. Driving Lowpass Saw Bass
    const bFreq = track.bass[step];
    if (bFreq > 0) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(bFreq, time);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(bFreq * 4.5, time);
      filter.frequency.exponentialRampToValueAtTime(bFreq * 1.3, time + 0.14);
      filter.Q.setValueAtTime(3.2, time);
      gain.gain.setValueAtTime(0.32, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + 0.17);
    }

    // 5. Shimmer Arp
    const arpFreq = track.arp[step];
    if (arpFreq > 0 && step % 2 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(arpFreq, time);
      gain.gain.setValueAtTime(0.09, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + 0.13);
    }

    // 6. Catchy Synth Lead
    const lFreq = track.lead[step];
    if (lFreq > 0) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = this.bossIntensity ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(this.bossIntensity ? lFreq * 1.5 : lFreq, time);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, time);
      filter.frequency.exponentialRampToValueAtTime(900, time + 0.18);
      gain.gain.setValueAtTime(0.11, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + 0.21);
    }
  }

  private playNoiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    vol: number
  ): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(freqStart, t);
    filt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + duration);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filt);
    filt.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  private playTone(
    type: OscillatorType,
    f1: number,
    f2: number,
    dur: number,
    vol: number,
    delay = 0
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, t);
    if (f2 !== f1) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    }
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }

  play(name: SfxName): void {
    this.init();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;

    switch (name) {
      case 'pulse':
        this.playTone('sawtooth', 580, 110, 0.12, 0.34);
        this.playNoiseBurst(0.06, 'bandpass', 2200, 600, 0.22);
        break;
      case 'scatter':
        this.playTone('square', 230, 48, 0.24, 0.45);
        this.playNoiseBurst(0.2, 'lowpass', 1800, 220, 0.55);
        break;
      case 'plasma':
        this.playTone('triangle', 920, 220, 0.14, 0.32);
        this.playTone('sine', 1320, 440, 0.1, 0.18);
        break;
      case 'rail':
        this.playTone('sawtooth', 1240, 140, 0.32, 0.48);
        this.playTone('sine', 240, 52, 0.35, 0.4);
        this.playNoiseBurst(0.22, 'highpass', 1400, 450, 0.4);
        break;
      case 'hit':
        this.playTone('triangle', 220, 75, 0.08, 0.28);
        this.playTone('sine', 940, 620, 0.05, 0.16);
        break;
      case 'enemyExplode':
        this.playTone('sawtooth', 175, 30, 0.3, 0.42);
        this.playNoiseBurst(0.28, 'lowpass', 950, 110, 0.48);
        break;
      case 'bossExplode':
        this.playTone('sawtooth', 110, 22, 1.1, 0.55);
        this.playNoiseBurst(0.95, 'lowpass', 720, 75, 0.6);
        break;
      case 'door':
        this.playTone('sawtooth', 95, 165, 0.26, 0.22);
        this.playNoiseBurst(0.22, 'bandpass', 480, 900, 0.16);
        break;
      case 'doorLocked':
        this.playTone('square', 165, 130, 0.09, 0.24);
        this.playTone('square', 130, 110, 0.11, 0.24, 0.09);
        break;
      case 'pickup':
        this.playTone('sine', 523.25, 523.25, 0.07, 0.25);
        this.playTone('sine', 783.99, 1046.5, 0.14, 0.25, 0.06);
        break;
      case 'keycard':
        this.playTone('triangle', 587.33, 587.33, 0.08, 0.28);
        this.playTone('triangle', 880.0, 880.0, 0.08, 0.28, 0.07);
        this.playTone('sine', 1174.66, 1318.5, 0.22, 0.3, 0.14);
        break;
      case 'secret':
        this.playTone('sine', 440, 440, 0.09, 0.28);
        this.playTone('sine', 554.37, 554.37, 0.09, 0.28, 0.08);
        this.playTone('sine', 659.25, 880.0, 0.24, 0.32, 0.16);
        break;
      case 'hurt':
        this.playTone('sawtooth', 150, 48, 0.2, 0.42);
        this.playNoiseBurst(0.14, 'lowpass', 620, 140, 0.28);
        break;
      case 'dash':
        this.playNoiseBurst(0.15, 'bandpass', 600, 2400, 0.26);
        this.playTone('sine', 240, 520, 0.12, 0.2);
        break;
      case 'alert':
        this.playTone('sawtooth', 390, 780, 0.11, 0.2);
        break;
      case 'charge':
        this.playTone('sine', 260, 680, 0.22, 0.2);
        break;
      case 'bossRoar':
        this.playTone('sawtooth', 115, 32, 0.72, 0.48);
        this.playNoiseBurst(0.55, 'lowpass', 520, 95, 0.38);
        break;
      case 'levelClear':
        this.playTone('triangle', 392.0, 392.0, 0.12, 0.3);
        this.playTone('triangle', 523.25, 523.25, 0.12, 0.3, 0.1);
        this.playTone('triangle', 659.25, 659.25, 0.14, 0.3, 0.2);
        this.playTone('sine', 783.99, 1046.5, 0.38, 0.35, 0.32);
        break;
      case 'uiClick':
        this.playTone('sine', 760, 960, 0.045, 0.16);
        break;
    }
  }
}
