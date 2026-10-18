with open("index.html", "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update fireWeapon alert logic
old_fire_alert = """  // Doom Mechanic: Gunfire alerts nearby automatons within sound range
  for (const ent of entities) {
    if (!ent.active || (ent.type !== 'enemy' && ent.type !== 'turret' && ent.type !== 'boss')) continue;
    const d = Math.hypot(player.x - ent.x, player.y - ent.y);
    if (d < 15.0 && !ent.alerted) {
      ent.alerted = true;
      ent.targetX = player.x;
      ent.targetY = player.y;
      ent.chaseTimer = 8.5;
      ent.alertTimer = 0.8 + Math.random() * 0.4;
    }
  }"""

new_fire_alert = """  // Doom Mechanic: Gunfire alerts nearby automatons within sound range
  for (const ent of entities) {
    if (!ent.active || (ent.type !== 'enemy' && ent.type !== 'turret' && ent.type !== 'boss')) continue;
    const d = Math.hypot(player.x - ent.x, player.y - ent.y);
    if (d < 16.0 && !ent.alerted) {
      ent.alerted = true;
      ent.targetX = player.x;
      ent.targetY = player.y;
      ent.lastPlayerDirX = player.dirX;
      ent.lastPlayerDirY = player.dirY;
      ent.chaseTimer = 9.5;
      ent.alertTimer = 0.2 + Math.random() * 0.2;
    }
  }"""

assert old_fire_alert in content, "old_fire_alert not found"
content = content.replace(old_fire_alert, new_fire_alert)

# 2. Update AI tracking and combat in update()
old_ai_block = """    // Sight & Alert Tracking
    const maxSightDist = ent.type === 'boss' ? 18.0 : (ent.type === 'turret' ? 13.0 : 12.0);
    const hasLOS = (dist < maxSightDist && hasLineOfSight(ent.x, ent.y, player.x, player.y));

    if (hasLOS) {
      if (!ent.alerted) {
        ent.alerted = true;
        // Human reaction window before enemy begins aiming: 0.75s to 1.1s
        ent.alertTimer = (ent.type === 'turret' ? 0.9 : 0.75) + Math.random() * 0.35;
        sfx.play('alert');
      }
      ent.targetX = player.x;
      ent.targetY = player.y;
      ent.chaseTimer = 9.0;
    } else if (ent.alerted) {
      ent.chaseTimer -= dt;
      if (ent.chaseTimer <= 0) {
        ent.alerted = false;
        ent.telegraph = false;
      }
    }

    // Corner Pursuit / Labyrinth Hunting (Doom behavior)
    if (ent.alerted && ent.type !== 'turret') {
      const stopDist = ent.type === 'boss' ? 2.2 : (ent.sprite === 'guard' ? 1.8 : 1.1);
      const needMove = !hasLOS || dist > stopDist;

      if (needMove) {
        const tdx = ent.targetX - ent.x;
        const tdy = ent.targetY - ent.y;
        const tdist = Math.hypot(tdx, tdy);
        if (tdist > 0.25) {
          const mSpeed = ent.speed * dt;
          const stepX = (tdx / tdist) * mSpeed;
          const stepY = (tdy / tdist) * mSpeed;

          if (canWalk(ent.x + stepX, ent.y + stepY)) {
            ent.x += stepX;
            ent.y += stepY;
          } else if (canWalk(ent.x + stepX, ent.y)) {
            ent.x += stepX;
          } else if (canWalk(ent.x, ent.y + stepY)) {
            ent.y += stepY;
          } else {
            // Slide around 90-degree corners
            if (Math.abs(tdx) > Math.abs(tdy)) {
              const altY = Math.sign(tdy || 1) * mSpeed;
              if (canWalk(ent.x, ent.y + altY)) ent.y += altY;
            } else {
              const altX = Math.sign(tdx || 1) * mSpeed;
              if (canWalk(ent.x + altX, ent.y)) ent.x += altX;
            }
          }
        }
      }
    }

    // Attack Windup / Telegraphing & Execution
    if (ent.telegraph) {
      ent.aimTimer -= dt;
      if (!hasLOS) {
        // Player broke line-of-sight around a corner! Attack canceled/dodged!
        ent.telegraph = false;
        ent.cooldown = 0.55;
      } else if (ent.aimTimer <= 0) {
        ent.telegraph = false;

        if (ent.type === 'turret') {
          ent.cooldown = 2.1;
          sfx.play('turretShoot');
          entities.push({
            x: ent.x, y: ent.y,
            type: 'projectile', sprite: 'plasma',
            vx: (dx / dist) * 4.6, vy: (dy / dist) * 4.6,
            dmg: 12, life: 3.5, active: true
          });
        } else if (ent.type === 'boss') {
          ent.cooldown = 1.6;
          sfx.play('bossShoot');
          const baseAng = Math.atan2(dy, dx);
          for (const spread of [-0.14, 0.14]) {
            const a = baseAng + spread;
            entities.push({
              x: ent.x, y: ent.y,
              type: 'projectile', sprite: 'plasma',
              vx: Math.cos(a) * 4.8, vy: Math.sin(a) * 4.8,
              dmg: 14, life: 4.0, active: true
            });
          }
        } else if (ent.sprite === 'guard') {
          ent.cooldown = 2.0;
          sfx.play('turretShoot');
          entities.push({
            x: ent.x, y: ent.y,
            type: 'projectile', sprite: 'plasma',
            vx: (dx / dist) * 4.4, vy: (dy / dist) * 4.4,
            dmg: 10, life: 3.0, active: true
          });
        } else if (ent.sprite === 'drone') {
          ent.cooldown = 1.9;
          player.hp = Math.max(0, player.hp - 8);
          flashColor = '#ff0044';
          flashAlpha = 0.45;
          sfx.play('hurt');
          updateHUD();
          if (player.hp <= 0) endGame(false);
        }
      }
    } else if (hasLOS && ent.alertTimer <= 0 && ent.cooldown <= 0) {
      const attackRange = ent.type === 'boss' ? 16.0 : (ent.type === 'turret' ? 12.0 : (ent.sprite === 'guard' ? 8.5 : 2.8));
      if (dist <= attackRange) {
        ent.telegraph = true;
        ent.aimTimer = ent.type === 'boss' ? 0.4 : (ent.type === 'turret' ? 0.45 : 0.35);
        sfx.play('charge');
      }
    }"""

new_ai_block = """    // Sight & Alert Tracking
    const maxSightDist = ent.type === 'boss' ? 18.0 : (ent.type === 'turret' ? 13.0 : 12.0);
    const hasLOS = (dist < maxSightDist && hasLineOfSight(ent.x, ent.y, player.x, player.y));

    if (hasLOS) {
      if (!ent.alerted) {
        ent.alerted = true;
        // Responsive reaction window before enemy begins aiming: 0.35s to 0.55s
        ent.alertTimer = (ent.type === 'turret' ? 0.45 : 0.35) + Math.random() * 0.2;
        sfx.play('alert');
      }
      ent.targetX = player.x;
      ent.targetY = player.y;
      ent.lastPlayerDirX = player.dirX;
      ent.lastPlayerDirY = player.dirY;
      ent.chaseTimer = 10.0;
    } else if (ent.alerted) {
      ent.chaseTimer -= dt;
      if (ent.chaseTimer <= 0) {
        ent.alerted = false;
        ent.telegraph = false;
      }
    }

    // Corner Pursuit / Labyrinth Hunting (Doom behavior)
    if (ent.alerted && ent.type !== 'turret') {
      const stopDist = ent.type === 'boss' ? 2.5 : (ent.sprite === 'guard' ? 2.0 : 1.1);
      const needMove = !hasLOS || dist > stopDist;

      if (needMove) {
        let tdx = ent.targetX - ent.x;
        let tdy = ent.targetY - ent.y;
        let tdist = Math.hypot(tdx, tdy);

        // If reached the corner where player broke LOS, aggressively step around the corner into the room!
        if (tdist < 0.4 && !hasLOS && ent.lastPlayerDirX !== undefined) {
          ent.targetX += ent.lastPlayerDirX * 1.8;
          ent.targetY += ent.lastPlayerDirY * 1.8;
          tdx = ent.targetX - ent.x;
          tdy = ent.targetY - ent.y;
          tdist = Math.hypot(tdx, tdy);
        }

        if (tdist > 0.15) {
          const mSpeed = ent.speed * dt;
          const stepX = (tdx / tdist) * mSpeed;
          const stepY = (tdy / tdist) * mSpeed;

          if (canWalk(ent.x + stepX, ent.y + stepY)) {
            ent.x += stepX;
            ent.y += stepY;
          } else if (canWalk(ent.x + stepX, ent.y)) {
            ent.x += stepX;
          } else if (canWalk(ent.x, ent.y + stepY)) {
            ent.y += stepY;
          } else {
            // Slide around 90-degree corners
            if (Math.abs(tdx) > Math.abs(tdy)) {
              const altY = Math.sign(tdy || 1) * mSpeed;
              if (canWalk(ent.x, ent.y + altY)) ent.y += altY;
            } else {
              const altX = Math.sign(tdx || 1) * mSpeed;
              if (canWalk(ent.x + altX, ent.y)) ent.x += altX;
            }
          }
        }
      }
    }

    // Attack Windup / Telegraphing & Execution
    if (ent.telegraph) {
      ent.aimTimer -= dt;
      if (!hasLOS) {
        // Player broke line-of-sight around a corner! Attack canceled/dodged!
        ent.telegraph = false;
        ent.cooldown = 0.45;
      } else if (ent.aimTimer <= 0) {
        ent.telegraph = false;

        if (ent.type === 'turret') {
          ent.cooldown = 1.35;
          sfx.play('turretShoot');
          entities.push({
            x: ent.x, y: ent.y,
            type: 'projectile', sprite: 'plasma',
            vx: (dx / dist) * 4.8, vy: (dy / dist) * 4.8,
            dmg: 16, life: 3.5, active: true
          });
        } else if (ent.type === 'boss') {
          ent.cooldown = 1.1;
          sfx.play('bossShoot');
          const baseAng = Math.atan2(dy, dx);
          for (const spread of [-0.15, 0.15]) {
            const a = baseAng + spread;
            entities.push({
              x: ent.x, y: ent.y,
              type: 'projectile', sprite: 'plasma',
              vx: Math.cos(a) * 5.2, vy: Math.sin(a) * 5.2,
              dmg: 18, life: 4.0, active: true
            });
          }
        } else if (ent.sprite === 'guard') {
          ent.cooldown = 1.3;
          sfx.play('turretShoot');
          entities.push({
            x: ent.x, y: ent.y,
            type: 'projectile', sprite: 'plasma',
            vx: (dx / dist) * 4.6, vy: (dy / dist) * 4.6,
            dmg: 14, life: 3.0, active: true
          });
        } else if (ent.sprite === 'drone') {
          ent.cooldown = 1.15;
          player.hp = Math.max(0, player.hp - 14);
          flashColor = '#ff0044';
          flashAlpha = 0.5;
          sfx.play('hurt');
          updateHUD();
          if (player.hp <= 0) endGame(false);
        }
      }
    } else if (hasLOS && ent.alertTimer <= 0 && ent.cooldown <= 0) {
      const attackRange = ent.type === 'boss' ? 16.0 : (ent.type === 'turret' ? 12.0 : (ent.sprite === 'guard' ? 9.0 : 2.8));
      if (dist <= attackRange) {
        ent.telegraph = true;
        ent.aimTimer = ent.type === 'boss' ? 0.32 : (ent.type === 'turret' ? 0.38 : 0.28);
        sfx.play('charge');
      }
    }"""

assert old_ai_block in content, "old_ai_block not found"
content = content.replace(old_ai_block, new_ai_block)

with open("index.html", "w", encoding="utf-8") as f:
    f.write(content)

print("Enemy AI and pursuit tuned successfully!")
