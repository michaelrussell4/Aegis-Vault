import re

with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

# -----------------------------------------------------------------------------
# 1. UPDATE CSS STYLES FOR HUD & GAUGES
# -----------------------------------------------------------------------------
old_hud_css = """  #hud {
    width: 960px;
    height: 78px;
    background: linear-gradient(180deg, #18202b 0%, #0c1017 100%);
    border: 4px solid #243042;
    border-top: none;
    display: grid;
    grid-template-columns: 0.9fr 1.1fr 1fr 1.3fr 1.1fr 0.9fr;
    align-items: center;
    padding: 0 16px;
    font-weight: bold;
  }
  .hud-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    border-right: 2px solid #243042;
    height: 100%;
    justify-content: center;
  }
  .hud-box:last-child { border-right: none; }
  .hud-label { font-size: 11px; color: #78909c; letter-spacing: 1px; margin-bottom: 4px; }
  .hud-val { font-size: 20px; color: #00ffcc; text-shadow: 0 0 6px rgba(0,255,204,0.5); }
  #key-list { display: flex; gap: 8px; font-size: 13px; }
  .key-badge { padding: 2px 6px; border-radius: 3px; background: #111; color: #444; border: 1px solid #333; }
  .key-gold { background: #332b00; color: #ffd700; border-color: #ffd700; text-shadow: 0 0 5px #ffd700; }
  .key-cyan { background: #002b33; color: #00e5ff; border-color: #00e5ff; text-shadow: 0 0 5px #00e5ff; }"""

new_hud_css = """  #hud {
    width: 960px;
    height: 86px;
    background: linear-gradient(180deg, #182332 0%, #0d141e 50%, #06090e 100%);
    border: 4px solid #233144;
    border-top: none;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.8), 0 0 20px rgba(0,255,204,0.12);
    display: grid;
    grid-template-columns: 0.85fr 1.35fr 1.25fr 1.35fr 1.1fr 1fr;
    align-items: center;
    padding: 0 16px;
    font-weight: bold;
    user-select: none;
  }
  .hud-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    border-right: 2px solid #233144;
    height: 100%;
    justify-content: center;
    padding: 0 10px;
    box-sizing: border-box;
  }
  .hud-box:last-child { border-right: none; }
  .hud-label {
    font-size: 10px;
    color: #78909c;
    letter-spacing: 1.5px;
    margin-bottom: 2px;
    text-transform: uppercase;
  }
  .hud-val {
    font-size: 22px;
    color: #00ffcc;
    text-shadow: 0 0 8px rgba(0,255,204,0.6);
    line-height: 1.1;
  }
  .hud-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0 4px;
    margin-bottom: 3px;
  }
  .hud-icon {
    font-size: 13px;
    margin-right: 4px;
    filter: drop-shadow(0 0 4px rgba(0,255,204,0.5));
  }
  .hud-val-sub {
    font-size: 14px;
    color: #00ffcc;
    text-shadow: 0 0 6px rgba(0,255,204,0.5);
    font-weight: 900;
  }
  .hud-gauge-outer {
    width: 100%;
    height: 16px;
    background: #080c12;
    border: 1.5px solid #28374a;
    border-radius: 3px;
    position: relative;
    overflow: hidden;
    box-shadow: inset 0 2px 5px rgba(0,0,0,0.85);
  }
  .hud-gauge-fill {
    height: 100%;
    width: 100%;
    transition: width 0.15s ease-out, background 0.25s;
    border-radius: 1px;
  }
  .hp-healthy {
    background: linear-gradient(90deg, #00b0ff 0%, #00e676 100%);
    box-shadow: 0 0 10px rgba(0,230,118,0.7);
  }
  .hp-warning {
    background: linear-gradient(90deg, #ff9100 0%, #ffd700 100%);
    box-shadow: 0 0 10px rgba(255,215,0,0.7);
  }
  .hp-danger {
    background: linear-gradient(90deg, #d50000 0%, #ff1744 100%);
    box-shadow: 0 0 12px rgba(255,23,68,0.9);
    animation: pulseDanger 0.6s infinite alternate;
  }
  @keyframes pulseDanger {
    0% { opacity: 0.6; filter: brightness(0.9); }
    100% { opacity: 1.0; filter: brightness(1.4); }
  }
  .ammo-fill {
    background: linear-gradient(90deg, #0088cc 0%, #00e5ff 100%);
    box-shadow: 0 0 10px rgba(0,229,255,0.7);
  }
  .hud-gauge-pips {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    display: flex;
    justify-content: space-evenly;
    pointer-events: none;
  }
  .hud-gauge-pips span {
    width: 1.5px;
    height: 100%;
    background: rgba(0, 0, 0, 0.45);
    border-right: 1px solid rgba(255, 255, 255, 0.15);
  }
  .hud-weap-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 2px;
  }
  .weap-key-pip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    background: #00ffcc;
    color: #080a0f;
    font-size: 13px;
    font-weight: 900;
    border-radius: 3px;
    box-shadow: 0 0 8px rgba(0,255,204,0.6);
  }
  .hud-weap-name {
    font-size: 14px;
    color: #e0f2f1;
    letter-spacing: 0.5px;
    text-shadow: 0 0 6px rgba(0,255,204,0.4);
  }
  #key-list { display: flex; gap: 8px; font-size: 12px; margin-top: 2px; }
  .key-badge { padding: 3px 8px; border-radius: 3px; background: #0c1219; color: #37474f; border: 1.5px solid #263238; font-size: 11px; letter-spacing: 1px; }
  .key-gold { background: #332b00; color: #ffd700; border-color: #ffd700; text-shadow: 0 0 8px #ffd700; box-shadow: 0 0 8px rgba(255,215,0,0.35); }
  .key-cyan { background: #002b33; color: #00e5ff; border-color: #00e5ff; text-shadow: 0 0 8px #00e5ff; box-shadow: 0 0 8px rgba(0,229,255,0.35); }
  .radar-status-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 1px;
  }
  .radar-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #ff1744;
    box-shadow: 0 0 10px #ff1744;
    animation: radarPing 1.2s infinite ease-in-out;
  }
  @keyframes radarPing {
    0% { transform: scale(0.85); opacity: 0.5; }
    50% { transform: scale(1.25); opacity: 1.0; }
    100% { transform: scale(0.85); opacity: 0.5; }
  }
  .radar-subtext {
    font-size: 10px;
    color: #90a4ae;
    letter-spacing: 1px;
  }"""

assert old_hud_css in html, "old_hud_css not found"
html = html.replace(old_hud_css, new_hud_css)

# -----------------------------------------------------------------------------
# 2. UPDATE HUD HTML STRUCTURE
# -----------------------------------------------------------------------------
old_hud_html = """<div id="hud">
  <div class="hud-box">
    <div class="hud-label">SECTOR</div>
    <div class="hud-val" id="hud-level">01/03</div>
  </div>
  <div class="hud-box">
    <div class="hud-label">SHIELD INTEGRITY</div>
    <div class="hud-val" id="hud-hp">100%</div>
  </div>
  <div class="hud-box">
    <div class="hud-label">EMP CELLS</div>
    <div class="hud-val" id="hud-ammo">50</div>
  </div>
  <div class="hud-box">
    <div class="hud-label">ACTIVE WEAPON</div>
    <div class="hud-val" id="hud-weap" style="font-size:15px;">PULSE BLASTER</div>
  </div>
  <div class="hud-box">
    <div class="hud-label">CLEARANCE KEYS</div>
    <div id="key-list">
      <span id="key-g" class="key-badge">GOLD</span>
      <span id="key-c" class="key-badge">CYAN</span>
    </div>
  </div>
  <div class="hud-box">
    <div class="hud-label">ROGUES LEFT</div>
    <div class="hud-val" id="hud-enemies">0</div>
  </div>
</div>"""

new_hud_html = """<div id="hud">
  <div class="hud-box hud-sector">
    <div class="hud-label">SECTOR</div>
    <div class="hud-val" id="hud-level">01/03</div>
  </div>
  <div class="hud-box hud-health">
    <div class="hud-label-row">
      <span class="hud-icon">🛡️</span>
      <span class="hud-label">SHIELD MATRIX</span>
      <span class="hud-val-sub" id="hud-hp">100%</span>
    </div>
    <div class="hud-gauge-outer">
      <div id="hud-hp-bar" class="hud-gauge-fill hp-healthy" style="width: 100%;"></div>
      <div class="hud-gauge-pips">
        <span></span><span></span><span></span><span></span><span></span>
        <span></span><span></span><span></span><span></span>
      </div>
    </div>
  </div>
  <div class="hud-box hud-ammo">
    <div class="hud-label-row">
      <span class="hud-icon">⚡</span>
      <span class="hud-label">EMP CELLS</span>
      <span class="hud-val-sub" id="hud-ammo">50</span>
    </div>
    <div class="hud-gauge-outer">
      <div id="hud-ammo-bar" class="hud-gauge-fill ammo-fill" style="width: 50%;"></div>
      <div class="hud-gauge-pips">
        <span></span><span></span><span></span><span></span><span></span>
        <span></span><span></span><span></span><span></span>
      </div>
    </div>
  </div>
  <div class="hud-box hud-weapon">
    <div class="hud-label">ACTIVE WEAPON</div>
    <div class="hud-weap-row">
      <span class="weap-key-pip" id="weap-pip">1</span>
      <span class="hud-weap-name" id="hud-weap">PULSE BLASTER</span>
    </div>
  </div>
  <div class="hud-box hud-keys">
    <div class="hud-label">CLEARANCE KEYS</div>
    <div id="key-list">
      <span id="key-g" class="key-badge">GOLD</span>
      <span id="key-c" class="key-badge">CYAN</span>
    </div>
  </div>
  <div class="hud-box hud-radar">
    <div class="hud-label">THREAT RADAR</div>
    <div class="radar-status-row">
      <span class="radar-dot"></span>
      <span class="hud-val" id="hud-enemies">0</span>
      <span class="radar-subtext">ROGUES</span>
    </div>
  </div>
</div>"""

assert old_hud_html in html, "old_hud_html not found"
html = html.replace(old_hud_html, new_hud_html)

# -----------------------------------------------------------------------------
# 3. ADD EXPLOSION SOUNDS TO SoundSystem.play()
# -----------------------------------------------------------------------------
old_sfx_end = """    } else if (type === 'charge') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(580, now + 0.28);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.28);
      osc.start(now); osc.stop(now + 0.28);
    }
  }
}"""

new_sfx_end = """    } else if (type === 'charge') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(580, now + 0.28);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.28);
      osc.start(now); osc.stop(now + 0.28);
    } else if (type === 'enemyExplode') {
      // Crunchy robot destruction boom + spark crackle
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.32);
      gain.gain.setValueAtTime(0.48, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.32);
      osc.start(now); osc.stop(now + 0.32);

      // Noise blast layer
      const bSize = (this.ctx.sampleRate * 0.28) | 0;
      const bBuf = this.ctx.createBuffer(1, bSize, this.ctx.sampleRate);
      const bData = bBuf.getChannelData(0);
      for (let i = 0; i < bSize; i++) {
        bData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bSize * 0.35));
      }
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = bBuf;
      const nFilt = this.ctx.createBiquadFilter();
      nFilt.type = 'lowpass';
      nFilt.frequency.setValueAtTime(450, now);
      nFilt.frequency.exponentialRampToValueAtTime(80, now + 0.28);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.42, now);
      nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
      nSrc.connect(nFilt);
      nFilt.connect(nGain);
      nGain.connect(this.sfxGain);
      nSrc.start(now);
    } else if (type === 'turretExplode') {
      // Heavy metallic detonation
      osc.type = 'square';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + 0.45);
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.45);
      osc.start(now); osc.stop(now + 0.45);
    } else if (type === 'bossExplode') {
      // Massive cascading sub-bass roar
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.linearRampToValueAtTime(18, now + 1.2);
      gain.gain.setValueAtTime(0.55, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 1.2);
      osc.start(now); osc.stop(now + 1.2);
    }
  }
}"""

assert old_sfx_end in html, "old_sfx_end not found"
html = html.replace(old_sfx_end, new_sfx_end)

# -----------------------------------------------------------------------------
# 4. ADD 4-STAGE PROCEDURAL EXPLOSION SPRITES IN generateAssets()
# -----------------------------------------------------------------------------
old_assets_end = """  // EMP Ammo Cell
  sprites.ammo = makeSprite((x, y) => {
    if (x >= 22 && x <= 42 && y >= 36 && y <= 56) {
      if (y > 42 && y < 50 && x > 25 && x < 39) return packRGB(255, 215, 0);
      return packRGB(50, 75, 95);
    }
    return 0;
  });
}"""

new_assets_end = """  // EMP Ammo Cell
  sprites.ammo = makeSprite((x, y) => {
    if (x >= 22 && x <= 42 && y >= 36 && y <= 56) {
      if (y > 42 && y < 50 && x > 25 && x < 39) return packRGB(255, 215, 0);
      return packRGB(50, 75, 95);
    }
    return 0;
  });

  // 4-Stage Destruction Explosion Animations (fiery fireball, electrical arcs & shrapnel)
  sprites.explode_0 = makeSprite((x, y) => {
    const dx = x - 32, dy = y - 32;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 18) {
      if (dist < 8) return packRGB(255, 255, 255); // Blinding white core
      if (dist < 13) return packRGB(255, 230, 40); // Radiant golden fire
      return packRGB(255, 120, 10); // Fiery orange edge
    }
    // Starburst rays
    if (dist < 26 && (Math.abs(dx) <= 2 || Math.abs(dy) <= 2 || Math.abs(dx - dy) <= 2 || Math.abs(dx + dy) <= 2)) {
      return packRGB(255, 200, 30);
    }
    return 0;
  });

  sprites.explode_1 = makeSprite((x, y) => {
    const dx = x - 32, dy = y - 32;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 25) {
      const noise = ((x * 47 + y * 23) & 15);
      if (dist < 9) return packRGB(255, 255, 200);
      if (dist < 18) return packRGB(255, 160 + noise * 4, 15);
      return packRGB(240 - noise * 6, 60, 5);
    }
    // Flying mechanical sparks / shrapnel
    if ((dist > 25 && dist < 30) && ((x + y) % 5 === 0)) {
      return packRGB(0, 220, 255); // Electrical arc
    }
    return 0;
  });

  sprites.explode_2 = makeSprite((x, y) => {
    const dx = x - 32, dy = y - 32;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 28) {
      const noise = ((x * 31 + y * 19) & 15);
      if (dist < 12) return packRGB(255, 120, 10);
      if (dist < 22) return packRGB(180 - noise * 5, 40, 10);
      return packRGB(60 + noise * 2, 50, 50); // Charcoal smoke
    }
    // Dissipating sparks
    if (dist < 31 && ((x * 7 + y * 13) % 9 === 0)) {
      return packRGB(255, 190, 0);
    }
    return 0;
  });

  sprites.explode_3 = makeSprite((x, y) => {
    const dx = x - 32, dy = y - 32;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 26) {
      const noise = ((x * 17 + y * 37) & 15);
      if (dist < 10) return packRGB(120, 40, 10);
      if (noise > 7) return packRGB(45 + noise, 45 + noise, 50 + noise); // Thinning smoke
    }
    // Fading ember
    if (dist < 28 && ((x + y) % 11 === 0)) {
      return packRGB(255, 100, 0);
    }
    return 0;
  });
}"""

assert old_assets_end in html, "old_assets_end not found"
html = html.replace(old_assets_end, new_assets_end)

# -----------------------------------------------------------------------------
# 5. ADD screenShake, muzzleFlash, AND destroyEnemy() LOGIC
# -----------------------------------------------------------------------------
old_globals = """let currentLevel = 0;
let mapGrid = [];
let doors = new Map();
let player = {};
let entities = [];
let keysPressed = {};
let gameRunning = false;
let walkTimer = 0;
let flashAlpha = 0;
let flashColor = '#ff0000';
let msgTimeout = null;"""

new_globals = """let currentLevel = 0;
let mapGrid = [];
let doors = new Map();
let player = {};
let entities = [];
let keysPressed = {};
let gameRunning = false;
let walkTimer = 0;
let flashAlpha = 0;
let flashColor = '#ff0000';
let msgTimeout = null;
let screenShake = 0;
let muzzleFlash = 0;"""

assert old_globals in html, "old_globals not found"
html = html.replace(old_globals, new_globals)

# Replace enemy death in fireWeapon() with destroyEnemy(closestEnemy)
old_kill_logic = """      if (closestEnemy.hp <= 0) {
        closestEnemy.active = false;
        closestEnemy.telegraph = false;
        if (closestEnemy.type === 'boss') {
          sfx.play('bossRoar');
          showMessage("OVERLORD CORE NEUTRALIZED! ELEVATOR DISENGAGED!");
        } else if (closestEnemy.type === 'turret') {
          showMessage("TURRET EMPLACEMENT DESTROYED");
        } else {
          showMessage("ROGUE AUTOMATON NEUTRALIZED");
        }
      }"""

new_kill_logic = """      if (closestEnemy.hp <= 0) {
        destroyEnemy(closestEnemy);
      }"""

assert old_kill_logic in html, "old_kill_logic not found"
html = html.replace(old_kill_logic, new_kill_logic)

# Add destroyEnemy function before fireWeapon()
old_before_fire = "function fireWeapon() {"
new_before_fire = """function destroyEnemy(ent) {
  if (ent.isDying) return;
  ent.isDying = true;
  ent.deathTimer = 0.0;
  ent.deathDuration = ent.type === 'boss' ? 1.6 : 0.48;
  ent.telegraph = false;
  ent.sprite = 'explode_0';

  // Screen shake on kill!
  screenShake = ent.type === 'boss' ? 14.0 : (ent.type === 'turret' ? 6.5 : 4.0);

  if (ent.type === 'boss') {
    sfx.play('bossRoar');
    sfx.play('bossExplode');
    showMessage("OVERLORD CORE DETONATING! ELEVATOR DISENGAGED!");
  } else if (ent.type === 'turret') {
    sfx.play('turretExplode');
    showMessage("TURRET EMPLACEMENT DESTROYED");
  } else {
    sfx.play('enemyExplode');
    showMessage("ROGUE AUTOMATON NEUTRALIZED");
  }
}

function fireWeapon() {"""

assert old_before_fire in html, "old_before_fire not found"
html = html.replace(old_before_fire, new_before_fire)

# In fireWeapon, set muzzleFlash = 0.09
html = html.replace("player.fireTimer = w.cooldown;", "player.fireTimer = w.cooldown;\n  muzzleFlash = 0.09;")

# -----------------------------------------------------------------------------
# 6. UPDATE update(dt) FOR ENTITY DEATH & SCREEN SHAKE
# -----------------------------------------------------------------------------
old_update_timers = """function update(dt) {
  if (player.fireTimer > 0) player.fireTimer = Math.max(0, player.fireTimer - dt);
  if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 55);
  if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 2.5);"""

new_update_timers = """function update(dt) {
  if (player.fireTimer > 0) player.fireTimer = Math.max(0, player.fireTimer - dt);
  if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 55);
  if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 2.5);
  if (muzzleFlash > 0) muzzleFlash = Math.max(0, muzzleFlash - dt);
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 25);"""

assert old_update_timers in html, "old_update_timers not found"
html = html.replace(old_update_timers, new_update_timers)

# In update(dt) entity loop, handle isDying entities
old_ent_loop_start = """  // 3. Update Entities & Tactical Doom-Style Enemy AI
  for (let i = 0; i < entities.length; i++) {
    const ent = entities[i];
    if (!ent.active) continue;"""

new_ent_loop_start = """  // 3. Update Entities & Tactical Doom-Style Enemy AI
  for (let i = 0; i < entities.length; i++) {
    const ent = entities[i];
    if (!ent.active) continue;

    // Handle Active Destruction / Explosion Animation
    if (ent.isDying) {
      ent.deathTimer += dt;
      const progress = ent.deathTimer / ent.deathDuration;
      const frame = Math.min(3, Math.floor(progress * 4));
      ent.sprite = 'explode_' + frame;

      // Boss multi-stage cascading explosions
      if (ent.type === 'boss' && Math.random() < dt * 6.0) {
        screenShake = 9.0;
        sfx.play('enemyExplode');
      }

      if (progress >= 1.0) {
        ent.active = false;
        ent.isDying = false;
        updateHUD();
      }
      continue;
    }"""

assert old_ent_loop_start in html, "old_ent_loop_start not found"
html = html.replace(old_ent_loop_start, new_ent_loop_start)

# -----------------------------------------------------------------------------
# 7. UPDATE updateHUD() IMPLEMENTATION
# -----------------------------------------------------------------------------
old_update_hud = """function updateHUD() {
  document.getElementById('hud-level').textContent = `0${currentLevel + 1}/03`;
  document.getElementById('hud-hp').textContent = player.hp + '%';
  document.getElementById('hud-hp').style.color = player.hp > 30 ? '#00ffcc' : '#ff3366';
  document.getElementById('hud-ammo').textContent = player.ammo;
  document.getElementById('hud-weap').textContent = WEAPONS[player.weapon].name;
  document.getElementById('key-g').className = 'key-badge' + (player.keys.gold ? ' key-gold' : '');
  document.getElementById('key-c').className = 'key-badge' + (player.keys.cyan ? ' key-cyan' : '');
  const remaining = entities.filter(e => e.active && (e.type === 'enemy' || e.type === 'turret' || e.type === 'boss')).length;
  document.getElementById('hud-enemies').textContent = remaining;
}"""

new_update_hud = """function updateHUD() {
  document.getElementById('hud-level').textContent = `0${currentLevel + 1}/03`;
  
  // Health gauge & percentage
  const hpElem = document.getElementById('hud-hp');
  const hpBar = document.getElementById('hud-hp-bar');
  if (hpElem) {
    hpElem.textContent = player.hp + '%';
    hpElem.style.color = player.hp > 60 ? '#00ffcc' : (player.hp > 30 ? '#ffd700' : '#ff1744');
  }
  if (hpBar) {
    hpBar.style.width = Math.max(0, Math.min(100, player.hp)) + '%';
    hpBar.className = 'hud-gauge-fill ' + (player.hp > 60 ? 'hp-healthy' : (player.hp > 30 ? 'hp-warning' : 'hp-danger'));
  }

  // Ammo gauge & numerical readout
  const ammoElem = document.getElementById('hud-ammo');
  const ammoBar = document.getElementById('hud-ammo-bar');
  if (ammoElem) ammoElem.textContent = player.ammo;
  if (ammoBar) {
    const ammoPct = Math.min(100, (player.ammo / 100) * 100);
    ammoBar.style.width = Math.max(0, ammoPct) + '%';
  }

  // Active weapon badge & title
  const weap = WEAPONS[player.weapon];
  const weapNameElem = document.getElementById('hud-weap');
  const weapPipElem = document.getElementById('weap-pip');
  if (weapNameElem) weapNameElem.textContent = weap.name;
  if (weapPipElem) {
    weapPipElem.textContent = player.weapon;
    weapPipElem.style.background = player.weapon === 1 ? '#00ffcc' : (player.weapon === 2 ? '#ffd700' : '#d500f9');
  }

  // Clearance keys badges
  document.getElementById('key-g').className = 'key-badge' + (player.keys.gold ? ' key-gold' : '');
  document.getElementById('key-c').className = 'key-badge' + (player.keys.cyan ? ' key-cyan' : '');

  // Threat radar rogues count
  const remaining = entities.filter(e => e.active && (e.type === 'enemy' || e.type === 'turret' || e.type === 'boss')).length;
  document.getElementById('hud-enemies').textContent = remaining;
}"""

assert old_update_hud in html, "old_update_hud not found"
html = html.replace(old_update_hud, new_update_hud)

# -----------------------------------------------------------------------------
# 8. UPDATE render() FOR SCREEN SHAKE & MUZZLE FLASH LIGHTING
# -----------------------------------------------------------------------------
old_render_end = """  // Push 32-bit pixel buffer to Canvas
  ctx.putImageData(imgData, 0, 0);

  // 4. Overlays (Telegraph Warnings, Viewmodels, Reticle, Minimap, Boss Bar)
  drawTelegraphMarkers(activeEntities, invDet);
  drawViewmodel();
  drawMinimap();
  drawBossHealth();

  if (flashAlpha > 0) {
    ctx.fillStyle = flashColor;
    ctx.globalAlpha = flashAlpha;
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    ctx.globalAlpha = 1.0;
  }
}"""

new_render_end = """  // Push 32-bit pixel buffer to Canvas
  ctx.putImageData(imgData, 0, 0);

  // 4. Overlays (Telegraph Warnings, Viewmodels, Reticle, Minimap, Boss Bar)
  drawTelegraphMarkers(activeEntities, invDet);
  drawViewmodel();
  drawMinimap();
  drawBossHealth();

  if (flashAlpha > 0) {
    ctx.fillStyle = flashColor;
    ctx.globalAlpha = flashAlpha;
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    ctx.globalAlpha = 1.0;
  }

  // Cinematic screen shake on explosions and heavy impacts
  if (screenShake > 0) {
    const sx = (Math.random() - 0.5) * screenShake * 1.5;
    const sy = (Math.random() - 0.5) * screenShake * 1.5;
    canvas.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
  } else if (canvas.style.transform !== '') {
    canvas.style.transform = '';
  }
}"""

assert old_render_end in html, "old_render_end not found"
html = html.replace(old_render_end, new_render_end)

# Also enhance drawViewmodel muzzle flash starburst
old_muzzle = """  // Muzzle Flash lighting
  if (player.recoil > 5) {
    ctx.fillStyle = player.weapon === 1 ? '#00ffff' : (player.weapon === 2 ? '#ffd700' : '#ff00ff');
    ctx.beginPath();
    ctx.arc(wx, wy - 44, player.weapon === 2 ? 18 : 13, 0, Math.PI * 2);
    ctx.fill();
  }"""

new_muzzle = """  // Muzzle Flash lighting with radiant starburst
  if (player.recoil > 4) {
    const flashCol = player.weapon === 1 ? '#00ffff' : (player.weapon === 2 ? '#ffd700' : '#d500f9');
    ctx.fillStyle = flashCol;
    ctx.shadowColor = flashCol;
    ctx.shadowBlur = 18;
    // Central radiant blast
    ctx.beginPath();
    ctx.arc(wx, wy - 44, player.weapon === 2 ? 20 : 14, 0, Math.PI * 2);
    ctx.fill();
    // Starburst spikes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(wx, wy - 44, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }"""

assert old_muzzle in html, "old_muzzle not found"
html = html.replace(old_muzzle, new_muzzle)

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html)

print("Aesthetics, explosion animations, death sounds, and gauges successfully upgraded in index.html!")
