const fs = require('fs');

let raw = fs.readFileSync('index.html', 'utf8');
const hasCRLF = raw.includes('\r\n');
let html = raw.replace(/\r\n/g, '\n');

// 1. Update HUD Styles: add height and styles for .hud-hearts-row
const oldHudCss = `  #hud {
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
  }`;

const newHudCss = `  #hud {
    width: 960px;
    height: 94px;
    background: linear-gradient(180deg, #182332 0%, #0d141e 50%, #06090e 100%);
    border: 4px solid #233144;
    border-top: none;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.8), 0 0 20px rgba(0,255,204,0.12);
    display: grid;
    grid-template-columns: 0.85fr 1.45fr 1.25fr 1.35fr 1.05fr 1fr;
    align-items: center;
    padding: 0 16px;
    font-weight: bold;
    user-select: none;
  }
  .hud-hearts-row {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    gap: 5px;
    width: 100%;
    padding: 0 2px;
    margin-bottom: 4px;
    font-size: 14px;
    line-height: 1;
  }
  .heart-pip {
    display: inline-block;
    transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.2s;
    filter: drop-shadow(0 0 4px rgba(255, 42, 95, 0.65));
  }
  .heart-full {
    transform: scale(1.0);
  }
  .heart-half {
    transform: scale(0.95);
    filter: drop-shadow(0 0 3px rgba(255, 130, 160, 0.6));
  }
  .heart-empty {
    opacity: 0.28;
    filter: grayscale(1);
    transform: scale(0.85);
  }
  .heart-pulse {
    animation: heartThrob 0.55s infinite alternate ease-in-out;
  }
  @keyframes heartThrob {
    0% { transform: scale(1.0); filter: drop-shadow(0 0 3px #ff1744); }
    100% { transform: scale(1.3); filter: drop-shadow(0 0 10px #ff0055); }
  }`;

if (!html.includes(oldHudCss)) {
  console.error("Could not find oldHudCss in index.html");
  process.exit(1);
}
html = html.replace(oldHudCss, newHudCss);

// 2. Add #hud-hearts row into the HTML markup of .hud-health
const oldHealthBox = `  <div class="hud-box hud-health">
    <div class="hud-label-row">
      <span class="hud-icon">🛡️</span>
      <span class="hud-label">SHIELD MATRIX</span>
      <span class="hud-val-sub" id="hud-hp">100%</span>
    </div>
    <div class="hud-gauge-outer">`;

const newHealthBox = `  <div class="hud-box hud-health">
    <div class="hud-label-row">
      <span class="hud-icon">🛡️</span>
      <span class="hud-label">SHIELD MATRIX</span>
      <span class="hud-val-sub" id="hud-hp">100%</span>
    </div>
    <div id="hud-hearts" class="hud-hearts-row">
      <span class="heart-pip heart-full">❤️</span><span class="heart-pip heart-full">❤️</span><span class="heart-pip heart-full">❤️</span><span class="heart-pip heart-full">❤️</span><span class="heart-pip heart-full">❤️</span>
    </div>
    <div class="hud-gauge-outer">`;

if (!html.includes(oldHealthBox)) {
  console.error("Could not find oldHealthBox in index.html");
  process.exit(1);
}
html = html.replace(oldHealthBox, newHealthBox);

// 3. Add hitMarkerTimer and particles array declarations
const oldGlobals = `let screenShake = 0;
let muzzleFlash = 0;`;

const newGlobals = `let screenShake = 0;
let muzzleFlash = 0;
let hitMarkerTimer = 0;
let particles = [];`;

if (!html.includes(oldGlobals)) {
  console.error("Could not find oldGlobals in index.html");
  process.exit(1);
}
html = html.replace(oldGlobals, newGlobals);

// 4. Add spawnSparks and raycastWall helper functions
const oldDestroyEnemy = `function destroyEnemy(ent) {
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
}`;

const newDestroyEnemy = `function spawnSparks(x, y, count, color, speed = 2.4) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = speed * (0.4 + Math.random() * 0.9);
    particles.push({
      x: x + (Math.random() - 0.5) * 0.12,
      y: y + (Math.random() - 0.5) * 0.12,
      z: 0.5 + (Math.random() - 0.5) * 0.25,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      vz: (Math.random() - 0.2) * 2.2,
      color: color,
      size: 2.5,
      life: 0.25 + Math.random() * 0.25,
      maxLife: 0.5
    });
  }
}

function raycastWall(startX, startY, dirX, dirY, maxDist = 20) {
  const steps = Math.ceil(maxDist * 8);
  for (let i = 1; i <= steps; i++) {
    const cx = Math.floor(startX + (dirX * i) / 8);
    const cy = Math.floor(startY + (dirY * i) / 8);
    if (cx < 0 || cx >= MAP_SIZE || cy < 0 || cy >= MAP_SIZE) {
      return { x: startX + (dirX * i) / 8, y: startY + (dirY * i) / 8, dist: i / 8 };
    }
    const tile = mapGrid[cy][cx];
    if (tile > 0) {
      if (tile === 4 || tile === 5 || tile === 6 || tile === 7) {
        const d = doors.get(\`\${cx},\${cy}\`);
        if (!d || d.offset < 0.65) return { x: startX + (dirX * i) / 8, y: startY + (dirY * i) / 8, dist: i / 8 };
      } else {
        return { x: startX + (dirX * i) / 8, y: startY + (dirY * i) / 8, dist: i / 8 };
      }
    }
  }
  return { x: startX + dirX * maxDist, y: startY + dirY * maxDist, dist: maxDist };
}

function destroyEnemy(ent) {
  if (ent.isDying) return;
  ent.isDying = true;
  ent.deathTimer = 0.0;
  ent.deathDuration = ent.type === 'boss' ? 1.6 : 0.48;
  ent.telegraph = false;
  ent.sprite = 'explode_0';

  // Screen shake on kill!
  screenShake = ent.type === 'boss' ? 14.0 : (ent.type === 'turret' ? 6.5 : 4.0);

  // Shower of explosive sparks in 3D perspective!
  const sparkColor = ent.type === 'boss' ? '#ff3366' : (ent.type === 'turret' ? '#00e5ff' : '#ffea00');
  spawnSparks(ent.x, ent.y, ent.type === 'boss' ? 32 : 18, sparkColor, 3.2);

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
}`;

if (!html.includes(oldDestroyEnemy)) {
  console.error("Could not find oldDestroyEnemy in index.html");
  process.exit(1);
}
html = html.replace(oldDestroyEnemy, newDestroyEnemy);

// 5. Upgrade fireWeapon: Cylinder raycasting, hitmarker, spark particles on hit/wall
const oldFireWeapon = `    for (const ent of entities) {
      if (!ent.active || (ent.type !== 'enemy' && ent.type !== 'turret' && ent.type !== 'boss')) continue;
      const toX = ent.x - player.x;
      const toY = ent.y - player.y;
      const dist = Math.hypot(toX, toY);
      if (dist >= closestDist) continue;

      const dot = (toX * rayDirX + toY * rayDirY) / dist;
      if (dot > 0.965 && hasLineOfSight(player.x, player.y, ent.x, ent.y)) {
        closestDist = dist;
        closestEnemy = ent;
      }
    }

    if (closestEnemy) {
      closestEnemy.hp -= w.dmg;
      closestEnemy.hitFlash = 0.15;
      closestEnemy.alerted = true;
      closestEnemy.targetX = player.x;
      closestEnemy.targetY = player.y;
      closestEnemy.chaseTimer = 9.0;
      sfx.play('hit');
      if (closestEnemy.hp <= 0) {
        destroyEnemy(closestEnemy);
      }
    }
  }
  updateHUD();
}`;

const newFireWeapon = `    for (const ent of entities) {
      if (!ent.active || ent.isDying || (ent.type !== 'enemy' && ent.type !== 'turret' && ent.type !== 'boss')) continue;
      const toX = ent.x - player.x;
      const toY = ent.y - player.y;
      const dist = Math.hypot(toX, toY);
      if (dist >= closestDist) continue;

      // Project enemy center onto the firing ray
      const proj = toX * rayDirX + toY * rayDirY;
      if (proj <= 0.1 || proj >= closestDist) continue;

      // Perpendicular distance to enemy cylinder
      const perpDist = Math.abs(toX * (-rayDirY) + toY * rayDirX);
      const enemyRadius = ent.type === 'boss' ? 0.75 : (ent.type === 'turret' ? 0.45 : 0.42);

      const isHit = (perpDist <= enemyRadius) || ((proj / dist) > 0.935);
      if (isHit && hasLineOfSight(player.x, player.y, ent.x, ent.y)) {
        closestDist = dist;
        closestEnemy = ent;
      }
    }

    if (closestEnemy) {
      closestEnemy.hp -= w.dmg;
      closestEnemy.hitFlash = 0.15;
      closestEnemy.alerted = true;
      closestEnemy.targetX = player.x;
      closestEnemy.targetY = player.y;
      closestEnemy.chaseTimer = 9.0;
      hitMarkerTimer = 0.12;
      sfx.play('hit');

      // Spark spray on automaton chassis
      const sparkCol = player.weapon === 1 ? '#00e5ff' : (player.weapon === 2 ? '#ffea00' : '#d500f9');
      spawnSparks(closestEnemy.x, closestEnemy.y, 5, sparkCol, 1.8);

      if (closestEnemy.hp <= 0) {
        destroyEnemy(closestEnemy);
      }
    } else {
      // Trace ray to wall and throw ricochet sparks
      const wallHit = raycastWall(player.x, player.y, rayDirX, rayDirY, 16.0);
      if (wallHit && wallHit.dist < 16.0) {
        const sparkCol = player.weapon === 1 ? '#00ffff' : (player.weapon === 2 ? '#ffcc00' : '#e040fb');
        spawnSparks(wallHit.x, wallHit.y, 3, sparkCol, 1.4);
      }
    }
  }
  updateHUD();
}`;

if (!html.includes(oldFireWeapon)) {
  console.error("Could not find oldFireWeapon in index.html");
  process.exit(1);
}
html = html.replace(oldFireWeapon, newFireWeapon);

// 6. Update update(dt) to update hitMarkerTimer and particles
const oldUpdateTimers = `  if (muzzleFlash > 0) muzzleFlash = Math.max(0, muzzleFlash - dt);
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 25);`;

const newUpdateTimers = `  if (muzzleFlash > 0) muzzleFlash = Math.max(0, muzzleFlash - dt);
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 25);
  if (hitMarkerTimer > 0) hitMarkerTimer = Math.max(0, hitMarkerTimer - dt);

  // Update 3D Spark Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    p.vz -= 6.0 * dt; // Gravity
    p.life -= dt;
    if (p.life <= 0 || p.z <= 0) {
      particles.splice(i, 1);
    }
  }`;

if (!html.includes(oldUpdateTimers)) {
  console.error("Could not find oldUpdateTimers in index.html");
  process.exit(1);
}
html = html.replace(oldUpdateTimers, newUpdateTimers);

// 7. Add drawParticles call and tactical hit indicator in render / viewmodel
const oldRenderOverlays = `  // 4. Overlays (Telegraph Warnings, Viewmodels, Reticle, Minimap, Boss Bar)
  drawTelegraphMarkers(activeEntities, invDet);
  drawViewmodel();`;

const newRenderOverlays = `  // 4. Overlays (3D Particles, Telegraph Warnings, Viewmodels, Reticle, Minimap, Boss Bar)
  drawParticles(invDet);
  drawTelegraphMarkers(activeEntities, invDet);
  drawViewmodel();`;

if (!html.includes(oldRenderOverlays)) {
  console.error("Could not find oldRenderOverlays in index.html");
  process.exit(1);
}
html = html.replace(oldRenderOverlays, newRenderOverlays);

// Add drawParticles implementation function
const drawParticlesFunc = `function drawParticles(invDet) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const sx = p.x - player.x;
    const sy = p.y - player.y;
    const ty = invDet * (-player.planeY * sx + player.planeX * sy);
    if (ty <= 0.12) continue;
    const tx = invDet * (player.dirY * sx - player.dirX * sy);
    const scrX = ((SCREEN_W >> 1) * (1 + tx / ty)) | 0;
    if (scrX < 0 || scrX >= SCREEN_W || ty >= zBuffer[scrX]) continue;

    const sprH = Math.abs((SCREEN_H / ty) | 0);
    const scrY = ((SCREEN_H >> 1) - (p.z - 0.5) * sprH) | 0;
    if (scrY < 0 || scrY >= SCREEN_H) continue;

    const alpha = Math.max(0.2, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = alpha;
    const sz = Math.max(1, (p.size / Math.sqrt(ty)) | 0);
    ctx.fillRect(scrX - (sz >> 1), scrY - (sz >> 1), sz, sz);
  }
  ctx.globalAlpha = 1.0;
}

`;

html = html.replace('function drawTelegraphMarkers(', drawParticlesFunc + 'function drawTelegraphMarkers(');

// Update Tactical Reticle with hitMarkerTimer
const oldReticle = `  // Tactical Reticle (4-corner bracket with center crosshair)
  const cx = SCREEN_W >> 1;
  const cy = SCREEN_H >> 1;
  ctx.strokeStyle = 'rgba(0, 255, 204, 0.65)';
  ctx.lineWidth = 1;
  // Brackets
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy - 3); ctx.lineTo(cx - 7, cy - 7); ctx.lineTo(cx - 3, cy - 7);
  ctx.moveTo(cx + 7, cy - 3); ctx.lineTo(cx + 7, cy - 7); ctx.lineTo(cx + 3, cy - 7);
  ctx.moveTo(cx - 7, cy + 3); ctx.lineTo(cx - 7, cy + 7); ctx.lineTo(cx - 3, cy + 7);
  ctx.moveTo(cx + 7, cy + 3); ctx.lineTo(cx + 7, cy + 7); ctx.lineTo(cx + 3, cy + 7);
  ctx.stroke();
  // Center Pip
  ctx.fillStyle = 'rgba(0, 255, 204, 0.85)';
  ctx.fillRect(cx - 1, cy - 1, 2, 2);`;

const newReticle = `  // Tactical Reticle (4-corner bracket with hit indicator)
  const cx = SCREEN_W >> 1;
  const cy = SCREEN_H >> 1;
  if (hitMarkerTimer > 0) {
    ctx.strokeStyle = '#ff3366';
    ctx.lineWidth = 1.8;
  } else {
    ctx.strokeStyle = 'rgba(0, 255, 204, 0.7)';
    ctx.lineWidth = 1;
  }
  // Brackets
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy - 3); ctx.lineTo(cx - 7, cy - 7); ctx.lineTo(cx - 3, cy - 7);
  ctx.moveTo(cx + 7, cy - 3); ctx.lineTo(cx + 7, cy - 7); ctx.lineTo(cx + 3, cy - 7);
  ctx.moveTo(cx - 7, cy + 3); ctx.lineTo(cx - 7, cy + 7); ctx.lineTo(cx - 3, cy + 7);
  ctx.moveTo(cx + 7, cy + 3); ctx.lineTo(cx + 7, cy + 7); ctx.lineTo(cx + 3, cy + 7);
  ctx.stroke();

  if (hitMarkerTimer > 0) {
    // Red hit confirmation X
    ctx.strokeStyle = '#ff1744';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 4); ctx.lineTo(cx + 4, cy + 4);
    ctx.moveTo(cx + 4, cy - 4); ctx.lineTo(cx - 4, cy + 4);
    ctx.stroke();
  } else {
    // Center Pip
    ctx.fillStyle = 'rgba(0, 255, 204, 0.85)';
    ctx.fillRect(cx - 1, cy - 1, 2, 2);
  }`;

if (!html.includes(oldReticle)) {
  console.error("Could not find oldReticle in index.html");
  process.exit(1);
}
html = html.replace(oldReticle, newReticle);

// 8. Update updateHUD() to render the hearts row dynamically
const oldHpBarUpdate = `  // Health gauge & percentage
  const hpElem = document.getElementById('hud-hp');
  const hpBar = document.getElementById('hud-hp-bar');
  if (hpElem) {
    hpElem.textContent = player.hp + '%';
    hpElem.style.color = player.hp > 60 ? '#00ffcc' : (player.hp > 30 ? '#ffd700' : '#ff1744');
  }
  if (hpBar) {
    hpBar.style.width = Math.max(0, Math.min(100, player.hp)) + '%';
    hpBar.className = 'hud-gauge-fill ' + (player.hp > 60 ? 'hp-healthy' : (player.hp > 30 ? 'hp-warning' : 'hp-danger'));
  }`;

const newHpBarUpdate = `  // Health gauge, percentage & 5-heart pips
  const hpElem = document.getElementById('hud-hp');
  const hpBar = document.getElementById('hud-hp-bar');
  const heartsContainer = document.getElementById('hud-hearts');
  if (hpElem) {
    hpElem.textContent = player.hp + '%';
    hpElem.style.color = player.hp > 60 ? '#00ffcc' : (player.hp > 30 ? '#ffd700' : '#ff1744');
  }
  if (hpBar) {
    hpBar.style.width = Math.max(0, Math.min(100, player.hp)) + '%';
    hpBar.className = 'hud-gauge-fill ' + (player.hp > 60 ? 'hp-healthy' : (player.hp > 30 ? 'hp-warning' : 'hp-danger'));
  }
  if (heartsContainer) {
    const totalHearts = 5;
    const hpPerHeart = 20;
    let heartHtml = '';
    for (let i = 0; i < totalHearts; i++) {
      const heartThreshold = (i + 1) * hpPerHeart;
      const isCritical = player.hp <= 20;
      if (player.hp >= heartThreshold) {
        heartHtml += \`<span class="heart-pip heart-full \${isCritical ? 'heart-pulse' : ''}">❤️</span>\`;
      } else if (player.hp >= heartThreshold - 10) {
        heartHtml += \`<span class="heart-pip heart-half \${isCritical ? 'heart-pulse' : ''}">💖</span>\`;
      } else {
        heartHtml += \`<span class="heart-pip heart-empty">🖤</span>\`;
      }
    }
    heartsContainer.innerHTML = heartHtml;
  }`;

if (!html.includes(oldHpBarUpdate)) {
  console.error("Could not find oldHpBarUpdate in index.html");
  process.exit(1);
}
html = html.replace(oldHpBarUpdate, newHpBarUpdate);

if (hasCRLF) {
  html = html.replace(/\n/g, '\r\n');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully applied hearts, cylinder raycast, hit markers, and 3D particles to index.html!');
