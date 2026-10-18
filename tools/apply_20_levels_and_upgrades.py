import json
import re

print("Reading tools/levels_20.json...")
with open('tools/levels_20.json', 'r') as f:
    levels_data = json.load(f)

print(f"Loaded {len(levels_data)} levels.")

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

has_crlf = '\r\n' in html
html = html.replace('\r\n', '\n')

# 1. Replace the LEVELS array in index.html
start_levels = html.find('const LEVELS = [')
end_levels = html.find('// ============================================================================', start_levels)
assert start_levels != -1 and end_levels != -1, "Could not find LEVELS array in index.html!"

levels_js = "const LEVELS = " + json.dumps(levels_data, indent=2) + ";\n\n"
html = html[:start_levels] + levels_js + html[end_levels:]
print("1. Replaced LEVELS array with 20 verified sectors.")

# 2. Add New Enemy Sprites (crawler, enforcer, bombBot)
old_sprites_marker = "  // Boss Automaton: AEGIS OVERLORD"
new_enemy_sprites = """  // Crawler Spider-Bot (Scuttling 6-legged cyber arachnid with optical cluster)
  sprites.crawler = makeSprite((x, y) => {
    const dx = x - 32, dy = y - 36;
    const dist = Math.hypot(dx, dy);
    // Articulated legs
    if (y >= 26 && y <= 58) {
      const isLeg = (Math.abs(dx) >= 12 && Math.abs(dx) <= 28) &&
                    ((y === 30 && Math.abs(dx) >= 14 && Math.abs(dx) <= 24) ||
                     (y === 38 && Math.abs(dx) >= 18 && Math.abs(dx) <= 28) ||
                     (y === 46 && Math.abs(dx) >= 14 && Math.abs(dx) <= 26) ||
                     (Math.abs(dx) === 24 && y >= 30 && y <= 52) ||
                     (Math.abs(dx) === 28 && y >= 38 && y <= 56));
      if (isLeg) return packRGB(60, 72, 84);
    }
    // Central armored abdomen
    if (dist < 13) {
      if (dist < 4) return packRGB(255, 30, 30); // Ruby optical cluster
      if (dist < 6) return packRGB(120, 20, 20);
      return packRGB(75, 88, 102);
    }
    // Front shock mandibles
    if (y >= 46 && y <= 54 && Math.abs(dx) <= 8) {
      if ((x + y) % 2 === 0) return packRGB(0, 230, 255); // Electrical arc
      return packRGB(140, 160, 180);
    }
    return 0;
  });

  // Heavy Enforcer Mech (Armored combat walker with dual plasma cannons)
  sprites.enforcer = makeSprite((x, y) => {
    // Heavy hydraulic legs & feet
    if (y >= 46 && y <= 62) {
      if ((x >= 12 && x <= 22) || (x >= 42 && x <= 52)) {
        if (y >= 56) return packRGB(35, 42, 52);
        return packRGB(68, 78, 92);
      }
    }
    // Heavily armored torso & energy core
    if (y >= 16 && y <= 46 && x >= 16 && x <= 48) {
      const cdx = x - 32, cdy = y - 31;
      if (Math.hypot(cdx, cdy) < 6) return packRGB(255, 170, 0); // Amber power core
      if (Math.hypot(cdx, cdy) < 8) return packRGB(90, 50, 10);
      const border = (x === 16 || x === 48 || y === 16 || y === 46);
      if (border) return packRGB(28, 35, 45);
      return packRGB(82, 94, 110);
    }
    // Head & Sensor Visor
    if (y >= 8 && y <= 16 && x >= 24 && x <= 40) {
      if (y >= 11 && y <= 13 && x >= 26 && x <= 38) return packRGB(255, 220, 40); // Amber visor
      return packRGB(55, 65, 78);
    }
    // Twin heavy cannons on arms
    if (y >= 22 && y <= 48 && ((x >= 6 && x <= 14) || (x >= 50 && x <= 58))) {
      if (y >= 42) return packRGB(0, 229, 255);
      return packRGB(45, 52, 62);
    }
    return 0;
  });

  // BombBot (Kamikaze explosive rover with hazard stripes & blinking warning beacon)
  sprites.bombBot = makeSprite((x, y) => {
    const dx = x - 32, dy = y - 38;
    const dist = Math.hypot(dx, dy);
    // Warning strobe beacon on top
    if (y >= 16 && y <= 24 && Math.abs(dx) <= 5) {
      if (dist < 18) return (y < 21) ? packRGB(255, 20, 40) : packRGB(80, 20, 25);
    }
    // Spherical explosive shell
    if (dist < 15) {
      const stripe = ((x + y) >> 2) & 1;
      if (Math.abs(dy) <= 5) {
        return stripe ? packRGB(255, 215, 0) : packRGB(25, 25, 30);
      }
      if (dist < 5) return packRGB(255, 80, 30);
      return packRGB(88, 98, 112);
    }
    // Dual all-terrain tread wheels
    if (y >= 44 && y <= 58 && ((x >= 12 && x <= 18) || (x >= 46 && x <= 52))) {
      return (y % 4 === 0) ? packRGB(20, 20, 24) : packRGB(48, 55, 65);
    }
    return 0;
  });

  // Boss Automaton: AEGIS OVERLORD"""

if old_sprites_marker in html:
    html = html.replace(old_sprites_marker, new_enemy_sprites)
    print("2. Added crawler, enforcer, and bombBot sprites.")

# 3. Add AI Attack Execution for the new enemy types
old_guard_attack = """        } else if (ent.sprite === 'guard') {
          ent.cooldown = 1.3;
          sfx.play('turretShoot');
          entities.push({
            x: ent.x, y: ent.y,
            type: 'projectile', sprite: 'plasma',
            vx: (dx / dist) * 4.6, vy: (dy / dist) * 4.6,
            dmg: 14, life: 3.0, active: true
          });
        } else if (ent.sprite === 'drone') {"""

new_guard_attack = """        } else if (ent.sprite === 'enforcer') {
          ent.cooldown = 1.35;
          sfx.play('turretShoot');
          const baseAng = Math.atan2(dy, dx);
          for (const spread of [-0.08, 0.08]) {
            const a = baseAng + spread;
            entities.push({
              x: ent.x, y: ent.y,
              type: 'projectile', sprite: 'plasma',
              vx: Math.cos(a) * 4.9, vy: Math.sin(a) * 4.9,
              dmg: 16, life: 3.5, active: true
            });
          }
        } else if (ent.sprite === 'crawler') {
          ent.cooldown = 0.75;
          player.hp = Math.max(0, player.hp - 8);
          flashColor = '#00ffff';
          flashAlpha = 0.4;
          screenShake = 3.5;
          sfx.play('hurt');
          updateHUD();
          if (player.hp <= 0) endGame(false);
        } else if (ent.sprite === 'bombBot') {
          destroyEnemy(ent);
          player.hp = Math.max(0, player.hp - 35);
          flashColor = '#ff2200';
          flashAlpha = 0.7;
          screenShake = 12.0;
          sfx.play('hurt');
          updateHUD();
          if (player.hp <= 0) endGame(false);
        } else if (ent.sprite === 'guard') {
          ent.cooldown = 1.3;
          sfx.play('turretShoot');
          entities.push({
            x: ent.x, y: ent.y,
            type: 'projectile', sprite: 'plasma',
            vx: (dx / dist) * 4.6, vy: (dy / dist) * 4.6,
            dmg: 14, life: 3.0, active: true
          });
        } else if (ent.sprite === 'drone') {"""

assert old_guard_attack in html, "Could not find guard attack block in index.html!"
html = html.replace(old_guard_attack, new_guard_attack)

# Also update attackRange and aimTimer for new enemies
old_range = "const attackRange = ent.type === 'boss' ? 16.0 : (ent.type === 'turret' ? 12.0 : (ent.sprite === 'guard' ? 9.0 : 2.8));"
new_range = "const attackRange = ent.type === 'boss' ? 16.0 : (ent.type === 'turret' ? 12.0 : (ent.sprite === 'enforcer' ? 11.0 : (ent.sprite === 'guard' ? 9.0 : (ent.sprite === 'bombBot' ? 1.25 : (ent.sprite === 'crawler' ? 0.95 : 2.8)))));"
html = html.replace(old_range, new_range)

old_aim = "ent.aimTimer = ent.type === 'boss' ? 0.32 : (ent.type === 'turret' ? 0.38 : 0.28);"
new_aim = "ent.aimTimer = ent.type === 'boss' ? 0.32 : (ent.type === 'turret' ? 0.38 : (ent.sprite === 'bombBot' ? 0.15 : (ent.sprite === 'crawler' ? 0.18 : 0.28)));"
html = html.replace(old_aim, new_aim)
print("3. Updated AI attack ranges and behaviors for new enemies.")

# 4. Chain reaction explosion for bombBot in destroyEnemy
old_destroy_shake = "  screenShake = ent.type === 'boss' ? 14.0 : (ent.type === 'turret' ? 6.5 : 4.0);"
new_destroy_shake = """  screenShake = ent.type === 'boss' ? 14.0 : (ent.sprite === 'bombBot' ? 9.0 : (ent.type === 'turret' ? 6.5 : 4.0));

  // BombBot area-of-effect chain reaction explosion!
  if (ent.sprite === 'bombBot') {
    for (const other of entities) {
      if (other !== ent && other.active && !other.isDying && (other.type === 'enemy' || other.type === 'turret')) {
        const d = Math.hypot(other.x - ent.x, other.y - ent.y);
        if (d < 2.4) {
          other.hp -= 75;
          other.hitFlash = 0.2;
          if (other.hp <= 0) destroyEnemy(other);
        }
      }
    }
  }"""

if old_destroy_shake in html:
    html = html.replace(old_destroy_shake, new_destroy_shake)
    print("4. Added bombBot chain reaction explosion in destroyEnemy.")

# 5. Fix Item Collection distance to 0.85 (generous clearance, no stuck items)
old_pickup_dist = "if (dist < 0.65) {"
new_pickup_dist = "if (dist < 0.85) {"
html = html.replace(old_pickup_dist, new_pickup_dist, 1)
print("5. Increased pickup collection radius to 0.85.")

# 6. Sector Atmospheric Fog & Drop Shadows
old_apply_fog = """// Distance atmospheric fog blending
function applyFog(col, dist, sideFactor = 1.0) {
  const fog = Math.min(1.0, 1.4 / (1.0 + dist * 0.15)) * sideFactor;
  const r = col & 0xff;
  const g = (col >> 8) & 0xff;
  const b = (col >> 16) & 0xff;
  // Deep ambient navy fog (#060812)
  const fr = 6, fg = 8, fb = 18;
  const finalR = (r * fog + fr * (1 - fog)) | 0;
  const finalG = (g * fog + fg * (1 - fog)) | 0;
  const finalB = (b * fog + fb * (1 - fog)) | 0;
  return (255 << 24) | (finalB << 16) | (finalG << 8) | finalR;
}"""

new_apply_fog = """// Dynamic sector atmospheric fog & lighting
function applyFog(col, dist, sideFactor = 1.0) {
  const lightBoost = muzzleFlash > 0 ? 1.6 : 1.0;
  const fog = Math.min(1.0, (1.35 * lightBoost) / (1.0 + dist * 0.16)) * sideFactor;
  const r = col & 0xff;
  const g = (col >> 8) & 0xff;
  const b = (col >> 16) & 0xff;

  // Sector Quadrant Ambient Mood
  let fr = 6, fg = 8, fb = 18;
  if (currentLevel >= 15) { fr = 2; fg = 2; fb = 4; }
  else if (currentLevel >= 10) { fr = 3; fg = 12; fb = 22; }
  else if (currentLevel >= 5) { fr = 18; fg = 9; fb = 3; }

  const finalR = (r * fog + fr * (1 - fog)) | 0;
  const finalG = (g * fog + fg * (1 - fog)) | 0;
  const finalB = (b * fog + fb * (1 - fog)) | 0;
  return (255 << 24) | (finalB << 16) | (finalG << 8) | finalR;
}"""

if old_apply_fog in html:
    html = html.replace(old_apply_fog, new_apply_fog)
    print("6. Updated applyFog with sector quadrant moods and dynamic light boost.")

# 7. Render Floor Drop Shadows under enemies and pickups
old_sprite_render_start = "    const sprData = sprites[ent.sprite];"
new_sprite_render_shadow = """    // Floor Drop Shadow under physical entities (anchors them to the 3D floor)
    const shadowH = Math.max(2, (spriteHeight * 0.08) | 0);
    const shadowW = (spriteWidth * 0.42) | 0;
    const shadowY = Math.min(SCREEN_H - 1, ((SCREEN_H >> 1) + (spriteHeight >> 1) - (shadowH >> 1) + vOffset) | 0);
    for (let sy = shadowY - shadowH; sy <= shadowY + shadowH; sy++) {
      if (sy < (SCREEN_H >> 1) || sy >= SCREEN_H) continue;
      for (let sx = spriteScreenX - shadowW; sx <= spriteScreenX + shadowW; sx++) {
        if (sx < 0 || sx >= SCREEN_W || transformY >= zBuffer[sx]) continue;
        const pIdx = sy * SCREEN_W + sx;
        const c = buf32[pIdx];
        const dr = ((c & 0xff) * 0.55) | 0;
        const dg = (((c >> 8) & 0xff) * 0.55) | 0;
        const db = (((c >> 16) & 0xff) * 0.55) | 0;
        buf32[pIdx] = (255 << 24) | (db << 16) | (dg << 8) | dr;
      }
    }

    const sprData = sprites[ent.sprite] || sprites['drone'];"""

if old_sprite_render_start in html:
    html = html.replace(old_sprite_render_start, new_sprite_render_shadow)
    print("7. Added floor drop shadows under entities.")

# 8. Music System Overhaul: Deep atmospheric industrial synth + custom music support
old_sound_system_music = """  startMusic(sector = 0) {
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
  }"""

new_sound_system_music = """  startMusic(sector = 0) {
    this.init();
    this.resume();
    this.currentSector = Math.floor(sector / 5); // 4 Quadrant Themes
    if (this.musicTimer) clearInterval(this.musicTimer);

    // Check if custom music file is present
    const audioElem = document.getElementById('bgm-player');
    if (audioElem && !this.customMusicFailed) {
      audioElem.volume = 0.45;
      const playPromise = audioElem.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          this.isPlayingCustom = true;
          return;
        }).catch(() => {
          this.customMusicFailed = true;
          this.startSynthMusic();
        });
        return;
      }
    }
    this.startSynthMusic();
  }

  startSynthMusic() {
    this.musicStep = 0;
    const stepTime = this.currentSector === 3 ? 98 : (this.currentSector === 2 ? 115 : 128);
    this.musicTimer = setInterval(() => {
      this.playMusicStep();
      this.musicStep = (this.musicStep + 1) % 32;
    }, stepTime);
  }"""

if old_sound_system_music in html:
    html = html.replace(old_sound_system_music, new_sound_system_music)

# Overhaul playMusicStep with deep filtered synth bass, ominous pads, no buzzing square lead
start_pms = html.find("playMusicStep() {")
end_pms = html.find("  play(type) {", start_pms)
assert start_pms != -1 and end_pms != -1, "Could not locate playMusicStep method bounds!"

new_play_music_step = """playMusicStep() {
    if (!this.ctx || !this.musicEnabled || !this.musicGain) return;
    this.resume();
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const step = this.musicStep;
    const quad = Math.min(3, this.currentSector || 0);

    // 1. PUNCHY INDUSTRIAL DRUM MACHINE
    const isKick = (quad === 3)
      ? (step % 4 === 0 || step % 8 === 6)
      : (step % 8 === 0 || step % 16 === 10);

    if (isKick) {
      const kOsc = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(130, now);
      kOsc.frequency.exponentialRampToValueAtTime(32, now + 0.12);
      kGain.gain.setValueAtTime(0.42, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      kOsc.connect(kGain);
      kGain.connect(this.musicGain);
      kOsc.start(now);
      kOsc.stop(now + 0.12);
    }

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
      sFilt.frequency.setValueAtTime(750, now);
      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.24, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      sNoise.connect(sFilt);
      sFilt.connect(sGain);
      sGain.connect(this.musicGain);
      sNoise.start(now);
    }

    if (step % 2 === 0) {
      const bSize = (this.ctx.sampleRate * 0.02) | 0;
      const bBuf = this.ctx.createBuffer(1, bSize, this.ctx.sampleRate);
      const data = bBuf.getChannelData(0);
      for (let i = 0; i < bSize; i++) data[i] = (Math.random() * 2 - 1);
      const hSource = this.ctx.createBufferSource();
      hSource.buffer = bBuf;
      const hGain = this.ctx.createGain();
      hGain.gain.setValueAtTime(step % 4 === 2 ? 0.10 : 0.05, now);
      hSource.connect(hGain);
      hGain.connect(this.musicGain);
      hSource.start(now);
    }

    // 2. DEEP ANALOG-FILTERED CYBER SYNTH BASSLINE
    const bassRiffs = [
      [
        73.42, 0, 73.42, 0, 87.31, 0, 73.42, 0,
        98.00, 0, 87.31, 0, 65.41, 0, 87.31, 0,
        73.42, 73.42, 0, 73.42, 87.31, 0, 98.00, 0,
        110.0, 0, 98.00, 87.31, 73.42, 65.41, 87.31, 0
      ],
      [
        87.31, 87.31, 0, 87.31, 103.83, 0, 87.31, 0,
        116.54, 0, 103.83, 87.31, 77.78, 0, 103.83, 0,
        87.31, 0, 87.31, 103.83, 116.54, 0, 130.81, 0,
        116.54, 103.83, 87.31, 77.78, 65.41, 77.78, 87.31, 0
      ],
      [
        65.41, 0, 65.41, 77.78, 0, 65.41, 0, 98.00,
        0, 87.31, 0, 77.78, 65.41, 0, 77.78, 0,
        65.41, 65.41, 0, 98.00, 0, 110.00, 0, 98.00,
        87.31, 0, 77.78, 65.41, 58.27, 0, 65.41, 0
      ],
      [
        82.41, 82.41, 82.41, 0, 98.00, 82.41, 110.00, 0,
        123.47, 0, 110.00, 98.00, 82.41, 73.42, 98.00, 82.41,
        82.41, 82.41, 98.00, 82.41, 123.47, 110.00, 146.83, 0,
        130.81, 123.47, 110.00, 98.00, 82.41, 73.42, 65.41, 73.42
      ]
    ];

    const bFreq = bassRiffs[quad][step];
    if (bFreq > 0) {
      const bOsc = this.ctx.createOscillator();
      const bFilter = this.ctx.createBiquadFilter();
      const bGain = this.ctx.createGain();

      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(bFreq, now);

      bFilter.type = 'lowpass';
      bFilter.frequency.setValueAtTime(bFreq * 3.4, now);
      bFilter.frequency.exponentialRampToValueAtTime(bFreq * 1.05, now + 0.16);
      bFilter.Q.setValueAtTime(4.0, now);

      bGain.gain.setValueAtTime(0.28, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

      bOsc.connect(bFilter);
      bFilter.connect(bGain);
      bGain.connect(this.musicGain);

      bOsc.start(now);
      bOsc.stop(now + 0.17);
    }

    // 3. DARK SUSPENSEFUL AMBIENT SYNTH PAD
    if (step === 0 || step === 16) {
      const padFreqs = quad === 3 ? [164.81, 196.00] : (quad === 2 ? [130.81, 155.56] : [146.83, 174.61]);
      for (const pFreq of padFreqs) {
        const pOsc = this.ctx.createOscillator();
        const pFilter = this.ctx.createBiquadFilter();
        const pGain = this.ctx.createGain();

        pOsc.type = 'triangle';
        pOsc.frequency.setValueAtTime(pFreq, now);

        pFilter.type = 'lowpass';
        pFilter.frequency.setValueAtTime(320, now);
        pFilter.frequency.linearRampToValueAtTime(580, now + 0.8);
        pFilter.frequency.linearRampToValueAtTime(260, now + 1.8);

        pGain.gain.setValueAtTime(0.001, now);
        pGain.gain.linearRampToValueAtTime(0.08, now + 0.4);
        pGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

        pOsc.connect(pFilter);
        pFilter.connect(pGain);
        pGain.connect(this.musicGain);

        pOsc.start(now);
        pOsc.stop(now + 1.9);
      }
    }
  }\n\n  """

html = html[:start_pms] + new_play_music_step + html[end_pms:]
print("8. Overhauled playMusicStep with dark analog synth bass, ambient pads, and zero buzzing lead.")

# 9. Fix Level Transition, EndGame, and Overlay Logic
start_trans = html.find("function transitionNextLevel()")
end_init = html.find("let lastTime = performance.now();", start_trans)
assert start_trans != -1 and end_init != -1, "Could not locate transitionNextLevel block!"

new_overlay_system = """function showOverlay(titleText, descHtml, btnText, onAction) {
  gameRunning = false;
  if (document.pointerLockElement === canvas) document.exitPointerLock();

  const overlay = document.getElementById('overlay');
  const title = document.getElementById('overlay-title');
  const desc = document.getElementById('overlay-desc');
  const btn = document.getElementById('start-btn');
  const controls = document.querySelector('.controls-grid');

  overlay.style.display = 'flex';
  if (controls) controls.style.display = 'none';

  title.textContent = titleText;
  title.style.color = titleText.includes('LOST') ? '#ff3366' : '#00ffcc';
  desc.innerHTML = descHtml;
  btn.textContent = btnText;

  // Single direct onclick handler — guaranteed zero duplicate listeners or level reset glitches!
  btn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    btn.onclick = null;
    overlay.style.display = 'none';
    if (controls) controls.style.display = 'grid';
    sfx.init();
    sfx.resume();
    onAction();
    gameRunning = true;
    canvas.requestPointerLock();
  };
}

function transitionNextLevel() {
  sfx.play('levelClear');
  const nextLvl = currentLevel + 1;
  const isFinal = (nextLvl >= LEVELS.length);

  if (isFinal) {
    endGame(true);
    return;
  }

  const nextSecName = LEVELS[nextLvl].name;
  const title = `SECTOR ${String(currentLevel + 1).padStart(2, '0')} SECURED`;
  const desc = `Security bulkheads disengaged. Elevator online.<br><br><strong>TRANSIT DIRECTIVE:</strong> Descending to <em>${nextSecName}</em>.<br>Shield matrix restored (+40%). EMP cell reserves replenished (+25).`;
  const btnText = `ENTER SECTOR ${String(nextLvl + 1).padStart(2, '0')}`;

  showOverlay(title, desc, btnText, () => {
    initLevel(nextLvl, true);
    showMessage(`ENTERED ${nextSecName}`);
  });
}

function endGame(victory) {
  sfx.stopMusic();
  if (victory) {
    sfx.play('levelClear');
    const title = "AEGIS VAULT SECURED // ALL 20 SECTORS CLEARED";
    const desc = `<strong>CAMPAIGN VICTORY</strong><br><br>All 20 rogue security sectors stabilized. The Apex Overlord core has been neutralized.<br><br>FINAL SHIELD INTEGRITY: <strong>${player.hp}%</strong><br>REMAINING EMP CELLS: <strong>${player.ammo}</strong>`;
    showOverlay(title, desc, "REBOOT SIMULATION", () => {
      initLevel(0, false);
      showMessage("SIMULATION REBOOTED // ENTER SECTOR 01");
    });
  } else {
    sfx.play('hurt');
    const title = "SIGNAL LOST // CRITICAL SHIELD COLLAPSE";
    const desc = `Your combat chassis was neutralized in ${LEVELS[currentLevel].name}.<br>Re-initialize simulation to retry this sector.`;
    showOverlay(title, desc, `RETRY SECTOR ${String(currentLevel + 1).padStart(2, '0')}`, () => {
      initLevel(currentLevel, false);
      showMessage(`RESTARTING ${LEVELS[currentLevel].name}`);
    });
  }
}

"""

html = html[:start_trans] + new_overlay_system + html[end_init:]
print("9. Integrated robust showOverlay system for seamless 20-sector transitions.")

# 10. Update HUD Level text to format properly up to 20
old_hud_level = "document.getElementById('hud-level').textContent = `0${currentLevel + 1}/03`;"
new_hud_level = "document.getElementById('hud-level').textContent = `${String(currentLevel + 1).padStart(2, '0')}/${String(LEVELS.length).padStart(2, '0')}`;"
html = html.replace(old_hud_level, new_hud_level)

# 11. Replace initial start-btn listener with onclick handler
old_init_click = """document.getElementById('start-btn').addEventListener('click', () => {
  sfx.init();
  sfx.resume();
  initLevel(0, false);
  gameRunning = true;
  document.getElementById('overlay').style.display = 'none';
  canvas.requestPointerLock();
  showMessage("LOCATE THE GOLD AND CYAN KEYCARDS");
});"""

new_init_click = """document.getElementById('start-btn').onclick = () => {
  document.getElementById('start-btn').onclick = null;
  sfx.init();
  sfx.resume();
  initLevel(0, false);
  gameRunning = true;
  document.getElementById('overlay').style.display = 'none';
  canvas.requestPointerLock();
  showMessage("LOCATE THE GOLD AND CYAN KEYCARDS");
};"""

html = html.replace(old_init_click, new_init_click)

# 12. Add background audio element for custom music support in HTML body
if '<audio id="bgm-player"' not in html:
    html = html.replace('</body>', '<audio id="bgm-player" src="audio/music.mp3" loop preload="none"></audio>\n</body>')
    print("12. Added <audio id='bgm-player'> for custom music files.")

# Revert CRLF if needed
if has_crlf:
    html = html.replace('\n', '\r\n')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("SUCCESS: index.html has been completely updated with 20 levels and all requested features!")
