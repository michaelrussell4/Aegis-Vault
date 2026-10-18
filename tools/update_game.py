import re

with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

# 1. Read the verified levels JS
with open("tools/levels.js", "r", encoding="utf-8") as f:
    levels_js = f.read()

# 2. Prepare new SoundSystem class
new_sound_system = """// ============================================================================
// 2. WEB AUDIO SYNTHESIZER & ENERGETIC 90S RETRO MUSIC ENGINE
// ============================================================================
class SoundSystem {
  constructor() {
    this.ctx = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicGain = null;
    this.sfxGain = null;
    this.currentSector = 0;
    this.musicEnabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    this.resume();
    if (!this.musicGain && this.ctx) {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.38, this.ctx.currentTime);
      this.musicGain.connect(this.ctx.destination);
    }
    if (!this.sfxGain && this.ctx) {
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.42, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(this.musicEnabled ? 0.38 : 0.0, this.ctx.currentTime);
    }
    return this.musicEnabled;
  }

  startMusic(sector = 0) {
    this.init();
    this.resume();
    this.currentSector = sector;
    if (this.musicTimer) clearInterval(this.musicTimer);

    this.musicStep = 0;
    // 16th-note tempo in ms (Sector 1: 125ms = 120BPM, Sector 2: 110ms = 136BPM, Sector 3: 95ms = 158BPM)
    const stepTime = sector === 2 ? 96 : (sector === 1 ? 112 : 125);
    this.musicTimer = setInterval(() => {
      this.playMusicStep();
      this.musicStep = (this.musicStep + 1) % 32;
    }, stepTime);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playMusicStep() {
    if (!this.ctx || !this.musicEnabled || !this.musicGain) return;
    this.resume();
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const step = this.musicStep;

    // --- 1. SYNTHESIZED DRUM MACHINE ---
    // Kick Drum (Swept Sine)
    const isKick = (this.currentSector === 2)
      ? (step % 4 === 0 || step % 8 === 6) // Driving double-bass in boss battle
      : (step % 8 === 0 || step % 16 === 10);
    
    if (isKick) {
      const kOsc = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(140, now);
      kOsc.frequency.exponentialRampToValueAtTime(36, now + 0.12);
      kGain.gain.setValueAtTime(0.48, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      kOsc.connect(kGain);
      kGain.connect(this.musicGain);
      kOsc.start(now);
      kOsc.stop(now + 0.13);
    }

    // Snare Drum (Noise burst + transient)
    if (step % 8 === 4) {
      const bSize = (this.ctx.sampleRate * 0.08) | 0;
      const bBuf = this.ctx.createBuffer(1, bSize, this.ctx.sampleRate);
      const data = bBuf.getChannelData(0);
      for (let i = 0; i < bSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bSize * 0.28));
      }
      const sNoise = this.ctx.createBufferSource();
      sNoise.buffer = bBuf;
      const sFilt = this.ctx.createBiquadFilter();
      sFilt.type = 'highpass';
      sFilt.frequency.setValueAtTime(800, now);
      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.35, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      sNoise.connect(sFilt);
      sFilt.connect(sGain);
      sGain.connect(this.musicGain);
      sNoise.start(now);

      // Snare Body
      const sBody = this.ctx.createOscillator();
      const sBGain = this.ctx.createGain();
      sBody.type = 'triangle';
      sBody.frequency.setValueAtTime(190, now);
      sBody.frequency.exponentialRampToValueAtTime(80, now + 0.08);
      sBGain.gain.setValueAtTime(0.3, now);
      sBGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      sBody.connect(sBGain);
      sBGain.connect(this.musicGain);
      sBody.start(now);
      sBody.stop(now + 0.08);
    }

    // Hi-Hat (Metallic tick)
    if (step % 2 === 0) {
      const hSize = (this.ctx.sampleRate * 0.02) | 0;
      const hBuf = this.ctx.createBuffer(1, hSize, this.ctx.sampleRate);
      const hData = hBuf.getChannelData(0);
      for (let i = 0; i < hSize; i++) {
        hData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (hSize * 0.2));
      }
      const hSource = this.ctx.createBufferSource();
      hSource.buffer = hBuf;
      const hGain = this.ctx.createGain();
      hGain.gain.setValueAtTime(step % 4 === 2 ? 0.16 : 0.09, now);
      hSource.connect(hGain);
      hGain.connect(this.musicGain);
      hSource.start(now);
    }

    // --- 2. PUNCHY 90S SYNTH BASSLINE ---
    const bassRiffs = [
      // Sector 1: D-Minor Cyberpunk Groove (32 steps)
      [
        73.42, 0, 73.42, 0, 87.31, 0, 73.42, 0,
        98.00, 0, 87.31, 0, 65.41, 0, 87.31, 0,
        73.42, 73.42, 0, 73.42, 87.31, 0, 98.00, 0,
        110.0, 0, 98.00, 87.31, 73.42, 65.41, 87.31, 0
      ],
      // Sector 2: F-Minor Dark Techno Pulse (32 steps)
      [
        87.31, 87.31, 0, 87.31, 103.83, 0, 87.31, 0,
        116.54, 0, 103.83, 87.31, 77.78, 0, 103.83, 0,
        87.31, 0, 87.31, 103.83, 116.54, 0, 130.81, 0,
        116.54, 103.83, 87.31, 77.78, 65.41, 77.78, 87.31, 0
      ],
      // Sector 3: E-Minor Boss Adrenaline Battle Metal (32 steps)
      [
        82.41, 82.41, 82.41, 0, 98.00, 82.41, 110.00, 0,
        123.47, 0, 110.00, 98.00, 82.41, 73.42, 98.00, 82.41,
        82.41, 82.41, 98.00, 82.41, 123.47, 110.00, 146.83, 0,
        130.81, 123.47, 110.00, 98.00, 82.41, 73.42, 65.41, 73.42
      ]
    ];

    const bFreq = bassRiffs[this.currentSector][step];
    if (bFreq > 0) {
      const bOsc = this.ctx.createOscillator();
      const bFilter = this.ctx.createBiquadFilter();
      const bGain = this.ctx.createGain();

      bOsc.type = this.currentSector === 2 ? 'sawtooth' : 'square';
      bOsc.frequency.setValueAtTime(bFreq, now);

      bFilter.type = 'lowpass';
      bFilter.frequency.setValueAtTime(bFreq * 4.2, now);
      bFilter.frequency.exponentialRampToValueAtTime(bFreq * 1.1, now + 0.14);
      bFilter.Q.setValueAtTime(3.5, now);

      bGain.gain.setValueAtTime(0.32, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      bOsc.connect(bFilter);
      bFilter.connect(bGain);
      bGain.connect(this.musicGain);

      bOsc.start(now);
      bOsc.stop(now + 0.15);
    }

    // --- 3. RETRO CHIPTUNE LEAD / ARPEGGIO ---
    const leadPatterns = [
      // Sector 1: Melodic hook
      [
        293.66, 0, 349.23, 0, 440.00, 0, 349.23, 0,
        523.25, 0, 440.00, 0, 392.00, 349.23, 293.66, 0,
        349.23, 0, 440.00, 0, 523.25, 0, 587.33, 0,
        698.46, 0, 587.33, 523.25, 440.00, 0, 349.23, 0
      ],
      // Sector 2: Fast syncopated techno hook
      [
        349.23, 0, 415.30, 0, 523.25, 415.30, 349.23, 0,
        622.25, 0, 523.25, 0, 415.30, 0, 466.16, 0,
        523.25, 0, 622.25, 0, 698.46, 0, 622.25, 523.25,
        466.16, 0, 415.30, 349.23, 311.13, 0, 349.23, 0
      ],
      // Sector 3: Driving boss battle lead
      [
        329.63, 329.63, 392.00, 0, 493.88, 0, 440.00, 0,
        587.33, 0, 493.88, 440.00, 392.00, 0, 440.00, 0,
        493.88, 0, 587.33, 0, 659.25, 0, 587.33, 493.88,
        440.00, 392.00, 349.23, 329.63, 293.66, 329.63, 392.00, 0
      ]
    ];

    const lFreq = leadPatterns[this.currentSector][step];
    if (lFreq > 0) {
      const lOsc = this.ctx.createOscillator();
      const lGain = this.ctx.createGain();
      lOsc.type = 'square';
      lOsc.frequency.setValueAtTime(lFreq, now);

      lGain.gain.setValueAtTime(0.18, now);
      lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      lOsc.connect(lGain);
      lGain.connect(this.musicGain);

      lOsc.start(now);
      lOsc.stop(now + 0.12);
    }
  }

  play(type) {
    this.init();
    this.resume();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.sfxGain);

    if (type === 'shoot1') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.14);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.14);
      osc.start(now); osc.stop(now + 0.14);
    } else if (type === 'shoot2') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
      osc.start(now); osc.stop(now + 0.25);
    } else if (type === 'shoot3') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.16);
      osc.start(now); osc.stop(now + 0.16);
    } else if (type === 'hit') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(55, now + 0.1);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
      osc.start(now); osc.stop(now + 0.1);
    } else if (type === 'pickup') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(880, now + 0.07);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
      osc.start(now); osc.stop(now + 0.18);
    } else if (type === 'door') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(85, now);
      osc.frequency.linearRampToValueAtTime(170, now + 0.28);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.28);
      osc.start(now); osc.stop(now + 0.28);
    } else if (type === 'hurt') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.linearRampToValueAtTime(40, now + 0.22);
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.22);
      osc.start(now); osc.stop(now + 0.22);
    } else if (type === 'turretShoot') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.16);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.16);
      osc.start(now); osc.stop(now + 0.16);
    } else if (type === 'bossShoot') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.35);
      gain.gain.setValueAtTime(0.48, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.35);
      osc.start(now); osc.stop(now + 0.35);
    } else if (type === 'bossRoar') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.linearRampToValueAtTime(28, now + 0.85);
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.85);
      osc.start(now); osc.stop(now + 0.85);
    } else if (type === 'levelClear') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.setValueAtTime(440, now + 0.1);
      osc.frequency.setValueAtTime(660, now + 0.22);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.45);
      osc.start(now); osc.stop(now + 0.45);
    } else if (type === 'alert') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.12);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
      osc.start(now); osc.stop(now + 0.12);
    } else if (type === 'charge') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(580, now + 0.28);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.28);
      osc.start(now); osc.stop(now + 0.28);
    }
  }
}
const sfx = new SoundSystem();"""

# Replace LEVELS array
levels_pattern = re.compile(r'const LEVELS = \[[\s\S]*?\n\];', re.MULTILINE)
assert levels_pattern.search(html), "Could not find LEVELS in index.html"
html = levels_pattern.sub(levels_js, html)

# Replace SoundSystem class
sound_pattern = re.compile(r'// =+\n// 2\. WEB AUDIO SYNTHESIZER[\s\S]*?const sfx = new SoundSystem\(\);', re.MULTILINE)
assert sound_pattern.search(html), "Could not find SoundSystem in index.html"
html = sound_pattern.sub(new_sound_system, html)

# Replace start-btn and input event handlers to ensure sfx.resume() is called
html = html.replace("window.addEventListener('keydown', e => {", "window.addEventListener('keydown', e => {\n  sfx.resume();")
html = html.replace("canvas.addEventListener('mousedown', (e) => {", "canvas.addEventListener('mousedown', (e) => {\n  sfx.resume();")

# Update start-btn listener at bottom of script
old_start_btn = """document.getElementById('start-btn').addEventListener('click', () => {
  sfx.init();
  initLevel(0, false);
  gameRunning = true;
  document.getElementById('overlay').style.display = 'none';
  canvas.requestPointerLock();
  showMessage("LOCATE THE GOLD AND CYAN KEYCARDS");
});"""

new_start_btn = """document.getElementById('start-btn').addEventListener('click', () => {
  sfx.init();
  sfx.resume();
  initLevel(0, false);
  gameRunning = true;
  document.getElementById('overlay').style.display = 'none';
  canvas.requestPointerLock();
  showMessage("LOCATE THE GOLD AND CYAN KEYCARDS");
});"""

html = html.replace(old_start_btn, new_start_btn)

# Write updated HTML
with open("index.html", "w", encoding="utf-8") as f:
    f.write(html)

print("index.html successfully updated with verified levels and 90s chiptune sound engine!")
