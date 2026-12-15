import type {
  BeamTracer,
  DoorState,
  Entity,
  LevelDef,
  Particle,
  PlayerState,
  TileType,
} from '../types';
import { RENDER_W } from './raycaster';

export interface DamageIndicator {
  angleRad: number;
  alpha: number;
}

export class HudOverlayRenderer {
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable on HUD overlay canvas');
    this.ctx = ctx;
  }

  resize(width: number, height: number): void {
    const w = Math.max(320, Math.floor(width));
    const h = Math.max(180, Math.floor(height));
    if (this.width !== w || this.height !== h) {
      this.width = w;
      this.height = h;
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  renderOverlay(params: {
    player: PlayerState;
    level: LevelDef;
    mapGrid: TileType[][];
    doors: Map<string, DoorState>;
    explored: Uint8Array;
    activeEntities: Entity[];
    particles: Particle[];
    beams: BeamTracer[];
    zBuffer: Float64Array;
    walkTimer: number;
    hitMarkerTimer: number;
    flashColor: string;
    flashAlpha: number;
    damageIndicators: DamageIndicator[];
    interactPrompt: string | null;
    showMinimap: boolean;
    showAutomap: boolean;
    targetLocked: boolean;
    kills: number;
    secretsFound: number;
  }): void {
    const {
      player,
      level,
      mapGrid,
      doors,
      explored,
      activeEntities,
      particles,
      beams,
      zBuffer,
      walkTimer,
      hitMarkerTimer,
      flashColor,
      flashAlpha,
      damageIndicators,
      interactPrompt,
      showMinimap,
      showAutomap,
      targetLocked,
      kills,
      secretsFound,
    } = params;

    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    ctx.clearRect(0, 0, W, H);

    const det = player.planeX * player.dirY - player.dirX * player.planeY;
    const invDet = Math.abs(det) > 1e-6 ? 1 / det : 1;

    // 1. Z-Occluded 3D Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const sx = p.x - player.x;
      const sy = p.y - player.y;
      const ty = invDet * (-player.planeY * sx + player.planeX * sy);
      if (ty <= 0.14) continue;
      const tx = invDet * (player.dirY * sx - player.dirX * sy);
      const normX = 0.5 * (1 + tx / ty);
      const colIdx = (normX * RENDER_W) | 0;
      if (colIdx < 0 || colIdx >= RENDER_W || ty >= zBuffer[colIdx]) continue;

      const scrX = normX * W;
      const sprH = H / ty;
      const scrY = H * 0.5 - (p.z - 0.5) * sprH;
      if (scrY < 0 || scrY >= H) continue;

      const alpha = Math.max(0.15, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      const sz = Math.max(2, (p.size * (W / RENDER_W)) / Math.sqrt(ty));
      ctx.fillRect(scrX - sz * 0.5, scrY - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;

    // 2. Weapon Beam Tracers
    for (let i = 0; i < beams.length; i++) {
      const b = beams[i];
      const p1 = this.projectWorldPoint(player, invDet, b.x1, b.y1, 0.44);
      const p2 = this.projectWorldPoint(player, invDet, b.x2, b.y2, 0.5);
      if (!p2) continue;
      const startPt = p1 ?? { x: W * 0.5, y: H * 0.72, ty: 0.2 };
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = Math.max(1.5, b.width * (W / RENDER_W));
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(startPt.x, startPt.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, ctx.lineWidth * 0.4);
      ctx.beginPath();
      ctx.moveTo(startPt.x, startPt.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Telegraph Warning Markers above aiming enemies
    ctx.save();
    ctx.font = `700 ${Math.max(10, (W * 0.01) | 0)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    for (const ent of activeEntities) {
      if (!ent.telegraph || ent.isDying) continue;
      const sx = ent.x - player.x;
      const sy = ent.y - player.y;
      const ty = invDet * (-player.planeY * sx + player.planeX * sy);
      if (ty <= 0.25) continue;
      const tx = invDet * (player.dirY * sx - player.dirX * sy);
      const normX = 0.5 * (1 + tx / ty);
      const col = (normX * RENDER_W) | 0;
      if (col < 4 || col >= RENDER_W - 4 || ty >= zBuffer[col]) continue;
      const scrX = normX * W;
      const sprH = H / ty;
      const topY = Math.max(24, H * 0.5 - sprH * 0.52);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('! LOCKING !', scrX, topY);
    }
    ctx.restore();

    // 4. First-Person Weapon Viewmodel
    this.drawViewmodel(player, walkTimer);

    // 5. Tactical Reticle + Hitmarker
    this.drawReticle(player, hitMarkerTimer, targetLocked);

    // 6. Directional Damage Indicators
    this.drawDamageIndicators(player, damageIndicators);

    // 7. Context Interact Prompt
    if (interactPrompt && !showAutomap) {
      ctx.save();
      const py = H * 0.62;
      ctx.font = `700 ${Math.max(12, (W * 0.0125) | 0)}px "JetBrains Mono", monospace`;
      const metrics = ctx.measureText(interactPrompt);
      const boxW = metrics.width + 26;
      const boxH = 28;
      ctx.fillStyle = 'rgba(6, 12, 22, 0.84)';
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(W * 0.5 - boxW * 0.5, py - boxH * 0.5, boxW, boxH, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2f8ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(interactPrompt, W * 0.5, py);
      ctx.restore();
    }

    // 8. Boss Health Bar
    const boss = activeEntities.find((e) => e.type === 'boss' && e.active && !e.isDying);
    if (boss) {
      this.drawBossBar(boss, level.bossName || 'SECTOR GUARDIAN');
    }

    // 9. Mini-Radar OR Full Tactical Automap
    if (showAutomap) {
      this.drawFullAutomap(
        player,
        level,
        mapGrid,
        doors,
        explored,
        activeEntities,
        kills,
        secretsFound
      );
    } else if (showMinimap) {
      this.drawMinimap(player, level, mapGrid, doors, explored, activeEntities);
    }

    // 10. Screen Hit/Pickup Flash
    if (flashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = flashColor;
      ctx.globalAlpha = Math.min(0.55, flashAlpha);
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  private projectWorldPoint(
    player: PlayerState,
    invDet: number,
    wx: number,
    wy: number,
    wz: number
  ): { x: number; y: number; ty: number } | null {
    const sx = wx - player.x;
    const sy = wy - player.y;
    const ty = invDet * (-player.planeY * sx + player.planeX * sy);
    if (ty <= 0.1) return null;
    const tx = invDet * (player.dirY * sx - player.dirX * sy);
    return {
      x: this.width * 0.5 * (1 + tx / ty),
      y: this.height * 0.5 - (wz - 0.5) * (this.height / ty),
      ty,
    };
  }

  private drawViewmodel(player: PlayerState, walkTimer: number): void {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    const sc = W / 480; // scale cleanly relative to 480x270 baseline

    const bobX = Math.cos(walkTimer) * 5 * sc;
    const bobY =
      (Math.abs(Math.sin(walkTimer)) * 5 +
        player.recoil * 1.1 +
        player.weaponSwitchAnim * 48) *
      sc;

    const wx = W * 0.5 + bobX;
    const wy = H + bobY;

    ctx.save();

    // Armored Tactical Gloves
    ctx.fillStyle = '#121923';
    ctx.fillRect(wx - 44 * sc, wy - 20 * sc, 18 * sc, 28 * sc);
    ctx.fillRect(wx + 24 * sc, wy - 22 * sc, 20 * sc, 30 * sc);
    ctx.fillStyle = '#253244';
    ctx.fillRect(wx - 42 * sc, wy - 18 * sc, 14 * sc, 6 * sc);
    ctx.fillRect(wx + 26 * sc, wy - 20 * sc, 16 * sc, 6 * sc);

    // Muzzle Flash Starburst
    if (player.recoil > 4) {
      const flashCol =
        player.weapon === 1
          ? '#00f5d4'
          : player.weapon === 2
            ? '#fbbf24'
            : player.weapon === 3
              ? '#d946ef'
              : '#38bdf8';
      ctx.save();
      ctx.fillStyle = flashCol;
      ctx.shadowColor = flashCol;
      ctx.shadowBlur = 28 * sc;
      const rad = (player.weapon === 2 ? 22 : player.weapon === 4 ? 26 : 15) * sc;
      const fy = wy - 56 * sc;
      ctx.beginPath();
      ctx.arc(wx, fy, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(wx, fy, rad * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (player.weapon === 1) {
      // Weapon 1: Pulse Blaster
      ctx.fillStyle = '#17212e';
      ctx.fillRect(wx - 18 * sc, wy - 44 * sc, 36 * sc, 48 * sc);
      ctx.fillStyle = '#2b3b4e';
      ctx.fillRect(wx - 14 * sc, wy - 52 * sc, 28 * sc, 44 * sc);
      ctx.fillStyle = '#435a75';
      ctx.fillRect(wx - 8 * sc, wy - 55 * sc, 16 * sc, 30 * sc);
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(wx - 4 * sc, wy - 51 * sc, 8 * sc, 26 * sc);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(wx - 1.5 * sc, wy - 49 * sc, 3 * sc, 22 * sc);
    } else if (player.weapon === 2) {
      // Weapon 2: Arc Scattergun
      ctx.fillStyle = '#1b1f29';
      ctx.fillRect(wx - 25 * sc, wy - 42 * sc, 50 * sc, 46 * sc);
      ctx.fillStyle = '#303949';
      ctx.fillRect(wx - 19 * sc, wy - 52 * sc, 38 * sc, 42 * sc);
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(wx - 15 * sc, wy - 56 * sc, 12 * sc, 34 * sc);
      ctx.fillRect(wx + 3 * sc, wy - 56 * sc, 12 * sc, 34 * sc);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(wx - 11.5 * sc, wy - 46 * sc, 5 * sc, 18 * sc);
      ctx.fillRect(wx + 6.5 * sc, wy - 46 * sc, 5 * sc, 18 * sc);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(wx - 10 * sc, wy - 44 * sc, 2 * sc, 14 * sc);
      ctx.fillRect(wx + 8 * sc, wy - 44 * sc, 2 * sc, 14 * sc);
    } else if (player.weapon === 3) {
      // Weapon 3: Plasma Repeater
      ctx.fillStyle = '#151a28';
      ctx.fillRect(wx - 22 * sc, wy - 50 * sc, 44 * sc, 54 * sc);
      ctx.fillStyle = '#252f44';
      ctx.fillRect(wx - 13 * sc, wy - 60 * sc, 26 * sc, 48 * sc);
      ctx.fillStyle = '#d946ef';
      ctx.fillRect(wx - 11 * sc, wy - 58 * sc, 4.5 * sc, 38 * sc);
      ctx.fillRect(wx + 6.5 * sc, wy - 58 * sc, 4.5 * sc, 38 * sc);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(wx - 4 * sc, wy - 55 * sc, 8 * sc, 34 * sc);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(wx - 1.5 * sc, wy - 53 * sc, 3 * sc, 28 * sc);
    } else {
      // Weapon 4: Rail Disruptor
      ctx.fillStyle = '#101824';
      ctx.fillRect(wx - 24 * sc, wy - 54 * sc, 48 * sc, 58 * sc);
      ctx.fillStyle = '#1e2c3f';
      ctx.fillRect(wx - 14 * sc, wy - 68 * sc, 28 * sc, 56 * sc);
      // Twin magnetic rails
      ctx.fillStyle = '#64748b';
      ctx.fillRect(wx - 13 * sc, wy - 70 * sc, 6 * sc, 46 * sc);
      ctx.fillRect(wx + 7 * sc, wy - 70 * sc, 6 * sc, 46 * sc);
      // Superheated core coils
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(wx - 5 * sc, wy - 66 * sc, 10 * sc, 40 * sc);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(wx - 2 * sc, wy - 64 * sc, 4 * sc, 36 * sc);
    }

    ctx.restore();
  }

  private drawReticle(
    player: PlayerState,
    hitMarkerTimer: number,
    targetLocked: boolean
  ): void {
    const ctx = this.ctx;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const sc = Math.max(1, this.width / 640);
    const spread =
      (player.weapon === 2 ? 11 : 7) * sc + Math.min(8, player.recoil * 0.5) * sc;
    const arm = 5 * sc;

    ctx.save();
    ctx.strokeStyle =
      hitMarkerTimer > 0
        ? '#ff2e63'
        : targetLocked
          ? '#fbbf24'
          : 'rgba(0, 245, 212, 0.8)';
    ctx.lineWidth = hitMarkerTimer > 0 ? 2.2 : 1.6;

    ctx.beginPath();
    ctx.moveTo(cx - spread, cy - arm);
    ctx.lineTo(cx - spread, cy - spread);
    ctx.lineTo(cx - arm, cy - spread);

    ctx.moveTo(cx + spread, cy - arm);
    ctx.lineTo(cx + spread, cy - spread);
    ctx.lineTo(cx + arm, cy - spread);

    ctx.moveTo(cx - spread, cy + arm);
    ctx.lineTo(cx - spread, cy + spread);
    ctx.lineTo(cx - arm, cy + spread);

    ctx.moveTo(cx + spread, cy + arm);
    ctx.lineTo(cx + spread, cy + spread);
    ctx.lineTo(cx + arm, cy + spread);
    ctx.stroke();

    if (hitMarkerTimer > 0) {
      ctx.strokeStyle = '#ff2e63';
      ctx.lineWidth = 2.4;
      const m = 6 * sc;
      ctx.beginPath();
      ctx.moveTo(cx - m, cy - m);
      ctx.lineTo(cx + m, cy + m);
      ctx.moveTo(cx + m, cy - m);
      ctx.lineTo(cx - m, cy + m);
      ctx.stroke();
    } else {
      ctx.fillStyle = targetLocked ? '#fbbf24' : '#00f5d4';
      ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
    }
    ctx.restore();
  }

  private drawDamageIndicators(
    player: PlayerState,
    indicators: DamageIndicator[]
  ): void {
    if (indicators.length === 0) return;
    const ctx = this.ctx;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const playerYaw = Math.atan2(player.dirY, player.dirX);
    const radius = Math.min(this.width, this.height) * 0.16;

    for (const ind of indicators) {
      if (ind.alpha <= 0) continue;
      const rel = ind.angleRad - playerYaw - Math.PI * 0.5;
      ctx.save();
      ctx.globalAlpha = Math.min(0.9, ind.alpha);
      ctx.strokeStyle = '#ff2e63';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, rel - 0.35, rel + 0.35);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawBossBar(boss: Entity, bossName: string): void {
    const ctx = this.ctx;
    const barW = Math.min(460, this.width * 0.42);
    const barH = 11;
    const barX = (this.width - barW) * 0.5;
    const barY = 28;

    ctx.save();
    ctx.fillStyle = 'rgba(7, 11, 18, 0.85)';
    ctx.strokeStyle = 'rgba(255, 46, 99, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(barX - 12, 8, barW + 24, 38, 7);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#ff5c8a';
    ctx.textAlign = 'center';
    ctx.fillText(bossName, this.width * 0.5, 22);

    ctx.fillStyle = '#290c18';
    ctx.fillRect(barX, barY, barW, barH);

    const pct = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
    const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    grad.addColorStop(0, '#ff2e63');
    grad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = grad;
    ctx.fillRect(barX, barY, barW * pct, barH);

    // Phase markers at 33% & 66%
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(barX + barW * 0.33, barY, 1.5, barH);
    ctx.fillRect(barX + barW * 0.66, barY, 1.5, barH);

    ctx.strokeStyle = 'rgba(255, 160, 185, 0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);
    ctx.restore();
  }

  private drawMinimap(
    player: PlayerState,
    level: LevelDef,
    mapGrid: TileType[][],
    doors: Map<string, DoorState>,
    explored: Uint8Array,
    activeEntities: Entity[]
  ): void {
    const ctx = this.ctx;
    const N = level.size;
    const tilePx = Math.max(4, Math.min(6, Math.floor((this.height * 0.24) / N)));
    const boxSize = N * tilePx;
    const ox = 14;
    const oy = 14;

    ctx.save();
    ctx.fillStyle = 'rgba(6, 11, 18, 0.78)';
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(ox - 5, oy - 5, boxSize + 10, boxSize + 10, 6);
    ctx.fill();
    ctx.stroke();

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (!explored[y * N + x]) continue;
        const t = mapGrid[y][x];
        if (t === 0) {
          ctx.fillStyle = 'rgba(22, 34, 48, 0.75)';
        } else if (t === 5) {
          ctx.fillStyle = '#fbbf24';
        } else if (t === 6) {
          ctx.fillStyle = '#00e5ff';
        } else if (t === 8) {
          ctx.fillStyle = '#22c55e';
        } else if (t === 4) {
          const d = doors.get(`${x},${y}`);
          ctx.fillStyle = d && d.offset > 0.7 ? '#134e4a' : '#2dd4bf';
        } else if (t === 7) {
          const d = doors.get(`${x},${y}`);
          ctx.fillStyle = d && d.discovered ? '#a855f7' : '#4b5f73';
        } else if (t === 9) {
          ctx.fillStyle = '#38bdf8';
        } else {
          ctx.fillStyle = '#53677d';
        }
        ctx.fillRect(ox + x * tilePx, oy + y * tilePx, tilePx, tilePx);
      }
    }

    // Active blips inside explored cells
    for (const ent of activeEntities) {
      if (!ent.active || ent.isDying || ent.type === 'projectile') continue;
      const gx = Math.floor(ent.x);
      const gy = Math.floor(ent.y);
      if (!explored[gy * N + gx]) continue;
      const ex = ox + ent.x * tilePx;
      const ey = oy + ent.y * tilePx;

      if (ent.type === 'boss') {
        ctx.fillStyle = '#ff2e63';
        ctx.fillRect(ex - 2.5, ey - 2.5, 5, 5);
      } else if (ent.type === 'enemy' || ent.type === 'turret') {
        ctx.fillStyle = ent.alerted ? '#ff4d6d' : '#c0566a';
        ctx.fillRect(ex - 1.5, ey - 1.5, 3, 3);
      } else if (ent.kind === 'keyGold') {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(ex - 1.5, ey - 1.5, 3, 3);
      } else if (ent.kind === 'keyCyan') {
        ctx.fillStyle = '#00e5ff';
        ctx.fillRect(ex - 1.5, ey - 1.5, 3, 3);
      }
    }

    // Player cone & marker
    const px = ox + player.x * tilePx;
    const py = oy + player.y * tilePx;
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + player.dirX * tilePx * 2.2, py + player.dirY * tilePx * 2.2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2, tilePx * 0.45), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawFullAutomap(
    player: PlayerState,
    level: LevelDef,
    mapGrid: TileType[][],
    doors: Map<string, DoorState>,
    explored: Uint8Array,
    activeEntities: Entity[],
    kills: number,
    secretsFound: number
  ): void {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    const N = level.size;

    ctx.save();
    ctx.fillStyle = 'rgba(5, 9, 16, 0.9)';
    ctx.fillRect(0, 0, W, H);

    const tilePx = Math.floor(Math.min(W * 0.72, H * 0.72) / N);
    const mapW = N * tilePx;
    const ox = (W - mapW) * 0.5;
    const oy = (H - mapW) * 0.5 + 10;

    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillStyle = '#00f5d4';
    ctx.textAlign = 'center';
    ctx.fillText(
      `TACTICAL AUTOMAP // ${level.name.toUpperCase()}`,
      W * 0.5,
      oy - 26
    );
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(
      `KILLS ${kills}/${level.enemyCount}   |   SECRETS ${secretsFound}/${level.secretCount}   |   PRESS [TAB] TO CLOSE`,
      W * 0.5,
      oy - 9
    );

    ctx.strokeStyle = 'rgba(0, 245, 212, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(ox - 4, oy - 4, mapW + 8, mapW + 8);

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (!explored[y * N + x]) continue;
        const t = mapGrid[y][x];
        if (t === 0) ctx.fillStyle = 'rgba(24, 38, 56, 0.88)';
        else if (t === 5) ctx.fillStyle = '#fbbf24';
        else if (t === 6) ctx.fillStyle = '#00e5ff';
        else if (t === 8) ctx.fillStyle = '#22c55e';
        else if (t === 4) {
          const d = doors.get(`${x},${y}`);
          ctx.fillStyle = d && d.offset > 0.7 ? '#115e59' : '#2dd4bf';
        } else if (t === 7) {
          const d = doors.get(`${x},${y}`);
          ctx.fillStyle = d && d.discovered ? '#c084fc' : '#53677d';
        } else if (t === 9) ctx.fillStyle = '#38bdf8';
        else ctx.fillStyle = '#64748b';
        ctx.fillRect(ox + x * tilePx, oy + y * tilePx, tilePx - 0.5, tilePx - 0.5);
      }
    }

    for (const ent of activeEntities) {
      if (!ent.active || ent.isDying || ent.type === 'projectile') continue;
      const gx = Math.floor(ent.x);
      const gy = Math.floor(ent.y);
      if (!explored[gy * N + gx]) continue;
      const ex = ox + ent.x * tilePx;
      const ey = oy + ent.y * tilePx;
      if (ent.type === 'boss') ctx.fillStyle = '#ff2e63';
      else if (ent.type === 'enemy' || ent.type === 'turret') ctx.fillStyle = '#fb7185';
      else if (ent.kind === 'keyGold') ctx.fillStyle = '#fbbf24';
      else if (ent.kind === 'keyCyan') ctx.fillStyle = '#00e5ff';
      else ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(ex, ey, Math.max(2.5, tilePx * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }

    const px = ox + player.x * tilePx;
    const py = oy + player.y * tilePx;
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + player.dirX * tilePx * 1.8, py + player.dirY * tilePx * 1.8);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, Math.max(3.5, tilePx * 0.34), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
