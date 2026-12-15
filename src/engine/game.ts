import { generateAllSprites } from '../assets/sprites';
import { generateAllBiomeTextures } from '../assets/textures';
import { SoundEngine } from '../audio/soundEngine';
import { CAMPAIGN_LEVELS } from '../levels/campaign';
import type {
  BeamTracer,
  BiomeTextureSet,
  DoorState,
  DynamicLight,
  EnemyKind,
  Entity,
  GameMode,
  GameSettings,
  LevelDef,
  MusicMode,
  Particle,
  PickupKind,
  PlayerState,
  ProjectileKind,
  SaveData,
  SectorRunStats,
  SpriteKey,
  TileType,
  WeaponId,
} from '../types';
import { HudOverlayRenderer, type DamageIndicator } from './hudRenderer';
import { RaycasterRenderer, castRayDDA } from './raycaster';
import {
  DIFFICULTY_TABLE,
  ENEMY_STATS,
  WEAPONS,
  computeSectorRank,
  loadSaveData,
  persistSaveData,
} from './rules';

export interface GameUiCallbacks {
  onHudUpdate: (snapshot: {
    mode: GameMode;
    level: LevelDef;
    player: PlayerState;
    stats: SectorRunStats;
    remainingHostiles: number;
    musicActive: boolean;
    musicMode: MusicMode;
  }) => void;
  onModeChange: (
    mode: GameMode,
    payload?: {
      level: LevelDef;
      nextLevel?: LevelDef;
      stats: SectorRunStats;
      rank?: 'S' | 'A' | 'B' | 'C';
    }
  ) => void;
  onMessage: (text: string, tone?: 'info' | 'warn' | 'good') => void;
}

export class AegisGame {
  public readonly sfx = new SoundEngine();
  private readonly biomeTextures: Record<string, BiomeTextureSet>;
  private readonly sprites: Record<SpriteKey, Uint32Array>;
  private readonly worldRenderer: RaycasterRenderer;
  private readonly hudRenderer: HudOverlayRenderer;

  public save: SaveData;
  public mode: GameMode = 'title';
  public currentLevelIdx = 0;

  private mapGrid: TileType[][] = [];
  private mapSize = 28;
  private doors = new Map<string, DoorState>();
  private explored = new Uint8Array(28 * 28);
  private entities: Entity[] = [];
  private nextEntityId = 1;

  public player!: PlayerState;
  public runStats!: SectorRunStats;

  private particles: Particle[] = [];
  private beams: BeamTracer[] = [];
  private damageIndicators: DamageIndicator[] = [];
  private keysPressed = new Set<string>();
  private mouseFiring = false;

  private walkTimer = 0;
  private hitMarkerTimer = 0;
  private muzzleFlash = 0;
  private screenShake = 0;
  private flashColor = '#ff2e63';
  private flashAlpha = 0;
  private automapOpen = false;
  private targetLocked = false;
  private interactPrompt: string | null = null;
  private titleTourTime = 0;

  private rafId = 0;
  private lastTime = 0;
  private hudDirty = true;
  private hudTimer = 0;

  constructor(
    private worldCanvas: HTMLCanvasElement,
    private hudCanvas: HTMLCanvasElement,
    private callbacks: GameUiCallbacks
  ) {
    this.biomeTextures = generateAllBiomeTextures();
    this.sprites = generateAllSprites();
    this.worldRenderer = new RaycasterRenderer(worldCanvas);
    this.hudRenderer = new HudOverlayRenderer(hudCanvas);
    this.save = loadSaveData();
    this.sfx.setVolumes(
      this.save.settings.masterVolume,
      this.save.settings.musicVolume,
      this.save.settings.sfxVolume
    );
    this.sfx.setMusicMode(this.save.settings.musicMode);

    this.loadLevel(0, false);
    this.mode = 'title';
    this.bindInputs();
  }

  public get currentLevel(): LevelDef {
    return CAMPAIGN_LEVELS[this.currentLevelIdx];
  }

  public startLoop(): void {
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stopLoop(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  public resizeViewport(w: number, h: number): void {
    this.hudRenderer.resize(w, h);
  }

  public updateSettings(partial: Partial<GameSettings>): void {
    this.save.settings = { ...this.save.settings, ...partial };
    persistSaveData(this.save);
    this.sfx.setVolumes(
      this.save.settings.masterVolume,
      this.save.settings.musicVolume,
      this.save.settings.sfxVolume
    );
    if (partial.musicMode !== undefined) {
      this.sfx.setMusicMode(partial.musicMode);
    }
    if (partial.fovScale !== undefined && this.player) {
      this.applyCameraFov(this.save.settings.fovScale);
    }
    this.hudDirty = true;
  }

  private applyCameraFov(fovScale: number): void {
    // plane is perpendicular to dir (rotated +90 deg) scaled by fovScale
    this.player.planeX = -this.player.dirY * fovScale;
    this.player.planeY = this.player.dirX * fovScale;
  }

  public startCampaign(levelIdx = 0, preserveLoadout = false): void {
    this.sfx.init();
    this.loadLevel(levelIdx, preserveLoadout);
    this.mode = 'playing';
    this.automapOpen = false;
    this.sfx.startMusic(this.currentLevel.biome, this.currentLevel.hasBoss);
    this.callbacks.onModeChange('playing', {
      level: this.currentLevel,
      stats: this.runStats,
    });
    this.callbacks.onMessage(
      `${this.currentLevel.code} // ${this.currentLevel.subtitle}`,
      'info'
    );
    this.requestPointerLockSafe();
    this.emitHud();
  }

  public resumeGame(): void {
    if (this.mode !== 'paused') return;
    this.sfx.init();
    this.mode = 'playing';
    this.sfx.startMusic(
      this.currentLevel.biome,
      this.entities.some((e) => e.type === 'boss' && e.active && !e.isDying)
    );
    this.callbacks.onModeChange('playing', {
      level: this.currentLevel,
      stats: this.runStats,
    });
    this.requestPointerLockSafe();
    this.emitHud();
  }

  public pauseGame(): void {
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    this.mouseFiring = false;
    this.keysPressed.clear();
    if (document.pointerLockElement === this.hudCanvas) {
      document.exitPointerLock?.();
    }
    this.callbacks.onModeChange('paused', {
      level: this.currentLevel,
      stats: this.runStats,
    });
    this.emitHud();
  }

  public returnToTitle(): void {
    this.mode = 'title';
    this.automapOpen = false;
    this.mouseFiring = false;
    this.keysPressed.clear();
    this.sfx.stopMusic();
    this.loadLevel(0, false);
    this.mode = 'title';
    this.callbacks.onModeChange('title', {
      level: this.currentLevel,
      stats: this.runStats,
    });
    this.emitHud();
  }

  public toggleMusic(): boolean {
    const active = this.sfx.toggleMusicMute();
    this.callbacks.onMessage(
      active ? 'MUSIC: ONLINE' : 'MUSIC: MUTED',
      'info'
    );
    this.emitHud();
    return active;
  }

  public setMusicMode(mode: MusicMode): void {
    this.updateSettings({ musicMode: mode });
    const labels: Record<MusicMode, string> = {
      metal: 'METAL',
      cheerful: 'CHEERFUL',
      synth: 'RETRO SYNTH',
      custom: 'CUSTOM MP3',
    };
    this.callbacks.onMessage(`SOUNDTRACK: ${labels[mode]}`, 'good');
    this.emitHud();
  }

  public cycleMusicMode(): MusicMode {
    const next = this.sfx.cycleBuiltInMusicMode();
    this.updateSettings({ musicMode: next });
    const labels: Record<MusicMode, string> = {
      metal: 'METAL',
      cheerful: 'CHEERFUL',
      synth: 'RETRO SYNTH',
      custom: 'CUSTOM MP3',
    };
    this.callbacks.onMessage(`SOUNDTRACK: ${labels[next]}`, 'info');
    this.emitHud();
    return next;
  }

  public selectWeapon(id: WeaponId): void {
    if (!this.player.unlockedWeapons[id] || this.player.weapon === id) return;
    this.player.weapon = id;
    this.player.weaponSwitchAnim = 1.0;
    this.sfx.play('uiClick');
    this.emitHud();
  }

  public touchTurn(deltaYaw: number): void {
    if (this.mode === 'playing') this.rotateCamera(deltaYaw);
  }

  public setVirtualInput(code: string, active: boolean): void {
    if (active) this.keysPressed.add(code);
    else this.keysPressed.delete(code);
  }

  public requestPointerLockSafe(): void {
    try {
      this.hudCanvas.requestPointerLock?.();
    } catch {
      // Ignore in sandboxed/headless environments
    }
  }

  public loadLevel(levelIdx: number, preservePlayer: boolean): void {
    this.currentLevelIdx = Math.max(
      0,
      Math.min(CAMPAIGN_LEVELS.length - 1, levelIdx)
    );
    const lvl = this.currentLevel;
    this.mapSize = lvl.size;
    this.mapGrid = lvl.map.map((row) => row.slice());
    this.explored = new Uint8Array(lvl.size * lvl.size);
    this.doors.clear();
    this.particles = [];
    this.beams = [];
    this.damageIndicators = [];
    this.nextEntityId = 1;

    for (let y = 0; y < lvl.size; y++) {
      for (let x = 0; x < lvl.size; x++) {
        const tile = this.mapGrid[y][x];
        if (tile === 4 || tile === 5 || tile === 6 || tile === 7) {
          const isVert =
            (this.mapGrid[y - 1]?.[x] ?? 0) > 0 &&
            (this.mapGrid[y + 1]?.[x] ?? 0) > 0;
          this.doors.set(`${x},${y}`, {
            x,
            y,
            type: tile,
            offset: 0,
            state: 'closed',
            timer: 0,
            isVertical: isVert,
            discovered: tile !== 7,
          });
        }
      }
    }

    const fov = this.save.settings.fovScale;
    const prevUnlocked = preservePlayer && this.player
      ? { ...this.player.unlockedWeapons }
      : { 1: true, 2: false, 3: false, 4: false };

    // Also ensure episode-appropriate backup unlocks if player jumped directly to a later sector
    if (lvl.episode >= 2) prevUnlocked[2] = true;
    if (lvl.episode >= 3) prevUnlocked[3] = true;
    if (lvl.episode >= 4) prevUnlocked[4] = true;

    this.player = {
      x: lvl.start.x,
      y: lvl.start.y,
      dirX: lvl.start.dirX,
      dirY: lvl.start.dirY,
      planeX: -lvl.start.dirY * fov,
      planeY: lvl.start.dirX * fov,
      hp: preservePlayer && this.player ? Math.min(100, this.player.hp + 40) : 100,
      maxHp: 100,
      armor: preservePlayer && this.player ? this.player.armor : 25,
      maxArmor: 100,
      ammo: preservePlayer && this.player ? Math.max(45, this.player.ammo + 20) : 50,
      maxAmmo: 150,
      stamina: 100,
      dashCooldown: 0,
      weapon: preservePlayer && this.player ? this.player.weapon : 1,
      unlockedWeapons: prevUnlocked,
      fireTimer: 0,
      recoil: 0,
      weaponSwitchAnim: 0.4,
      keys: { gold: false, cyan: false },
    };

    const diffMult = DIFFICULTY_TABLE[this.save.settings.difficulty];
    this.entities = lvl.entities.map((bp) => {
      if (bp.type === 'pickup') {
        return {
          id: this.nextEntityId++,
          x: bp.x,
          y: bp.y,
          type: 'pickup',
          kind: bp.kind,
          sprite: bp.kind as PickupKind,
          active: true,
          hp: 1,
          maxHp: 1,
          speed: 0,
          cooldown: 0,
          alerted: false,
          targetX: bp.x,
          targetY: bp.y,
          lastPlayerDirX: 0,
          lastPlayerDirY: 0,
          alertTimer: 0,
          aimTimer: 0,
          chaseTimer: 0,
          telegraph: false,
          hitFlash: 0,
          animTimer: Math.random() * 2,
          attackPoseTimer: 0,
          isDying: false,
          deathTimer: 0,
          deathDuration: 0.5,
          bossPhase: 1,
          burstRemaining: 0,
          burstTimer: 0,
          vx: 0,
          vy: 0,
          dmg: 0,
          life: 0,
        };
      }

      const kind = bp.kind as EnemyKind;
      const stats = ENEMY_STATS[kind];
      const scaledHp = Math.round(stats.hp * diffMult.enemyHp);
      return {
        id: this.nextEntityId++,
        x: bp.x,
        y: bp.y,
        type: bp.type,
        kind,
        sprite: `${kind}_0` as SpriteKey,
        active: true,
        hp: scaledHp,
        maxHp: scaledHp,
        speed: stats.speed * diffMult.enemySpeed,
        cooldown: 0.25 + Math.random() * 0.45,
        alerted: false,
        targetX: bp.x,
        targetY: bp.y,
        lastPlayerDirX: 0,
        lastPlayerDirY: 0,
        alertTimer: 0,
        aimTimer: 0,
        chaseTimer: 0,
        telegraph: false,
        hitFlash: 0,
        animTimer: Math.random() * 2,
        attackPoseTimer: 0,
        isDying: false,
        deathTimer: 0,
        deathDuration: bp.type === 'boss' ? 1.55 : 0.46,
        bossPhase: 1,
        burstRemaining: 0,
        burstTimer: 0,
        vx: 0,
        vy: 0,
        dmg: 0,
        life: 0,
      };
    });

    this.runStats = {
      elapsedSec: 0,
      kills: 0,
      totalEnemies: lvl.enemyCount,
      secretsFound: 0,
      totalSecrets: lvl.secretCount,
      shotsFired: 0,
      shotsHit: 0,
      damageTaken: 0,
    };

    this.revealAroundPlayer();
    this.hudDirty = true;
  }

  private bindInputs(): void {
    window.addEventListener('keydown', (e) => {
      this.sfx.resume();
      this.keysPressed.add(e.code);

      if (e.code === 'Tab' && this.mode === 'playing') {
        e.preventDefault();
        this.automapOpen = !this.automapOpen;
        this.sfx.play('uiClick');
        return;
      }

      if (e.code === 'KeyP' || (e.code === 'Escape' && this.mode === 'playing')) {
        if (this.mode === 'playing') {
          e.preventDefault();
          this.pauseGame();
        } else if (this.mode === 'paused') {
          e.preventDefault();
          this.resumeGame();
        }
        return;
      }

      if (this.mode !== 'playing') return;

      if (e.code === 'Digit1') this.selectWeapon(1);
      if (e.code === 'Digit2') this.selectWeapon(2);
      if (e.code === 'Digit3') this.selectWeapon(3);
      if (e.code === 'Digit4') this.selectWeapon(4);
      if (e.code === 'KeyQ') this.cycleWeapon(1);
      if (e.code === 'KeyE' || e.code === 'KeyF') this.interactFront();
      if (e.code === 'KeyM') this.toggleMusic();
      if (e.code === 'KeyN') this.cycleMusicMode();
      if (e.code === 'Space') {
        e.preventDefault();
        this.tryFireWeapon();
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.tryDash();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysPressed.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keysPressed.clear();
      this.mouseFiring = false;
    });

    window.addEventListener(
      'wheel',
      (e) => {
        if (this.mode !== 'playing') return;
        this.cycleWeapon(e.deltaY > 0 ? 1 : -1);
      },
      { passive: true }
    );

    this.hudCanvas.addEventListener('mousedown', (e) => {
      this.sfx.resume();
      if (this.mode !== 'playing') return;
      if (document.pointerLockElement !== this.hudCanvas) {
        this.requestPointerLockSafe();
      }
      if (e.button === 0) {
        this.mouseFiring = true;
        this.tryFireWeapon();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouseFiring = false;
    });

    document.addEventListener('mousemove', (e) => {
      if (
        this.mode === 'playing' &&
        document.pointerLockElement === this.hudCanvas
      ) {
        this.rotateCamera(
          e.movementX * 0.0028 * this.save.settings.sensitivity
        );
      }
    });

    document.addEventListener('pointerlockchange', () => {
      if (
        this.mode === 'playing' &&
        document.pointerLockElement !== this.hudCanvas
      ) {
        this.pauseGame();
      }
    });
  }

  private cycleWeapon(step: 1 | -1): void {
    const owned = ([1, 2, 3, 4] as WeaponId[]).filter(
      (id) => this.player.unlockedWeapons[id]
    );
    if (owned.length <= 1) return;
    const idx = owned.indexOf(this.player.weapon);
    const next = owned[(idx + step + owned.length) % owned.length];
    this.selectWeapon(next);
  }

  private rotateCamera(angle: number): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const oldDirX = this.player.dirX;
    this.player.dirX = this.player.dirX * cos - this.player.dirY * sin;
    this.player.dirY = oldDirX * sin + this.player.dirY * cos;

    const oldPlaneX = this.player.planeX;
    this.player.planeX = this.player.planeX * cos - this.player.planeY * sin;
    this.player.planeY = oldPlaneX * sin + this.player.planeY * cos;
  }

  private tryDash(): void {
    if (this.player.dashCooldown > 0 || this.player.stamina < 35) return;
    this.player.stamina -= 35;
    this.player.dashCooldown = 0.65;
    this.sfx.play('dash');

    let dashDirX = this.player.dirX;
    let dashDirY = this.player.dirY;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) {
      dashDirX = -this.player.dirX;
      dashDirY = -this.player.dirY;
    } else if (this.keysPressed.has('KeyA')) {
      dashDirX = -this.player.planeX;
      dashDirY = -this.player.planeY;
    } else if (this.keysPressed.has('KeyD')) {
      dashDirX = this.player.planeX;
      dashDirY = this.player.planeY;
    }
    const len = Math.hypot(dashDirX, dashDirY) || 1;
    dashDirX /= len;
    dashDirY /= len;

    // 4 sub-steps for crisp wall-sliding dash without tunneling
    const dist = 1.6;
    for (let i = 0; i < 4; i++) {
      const step = dist / 4;
      if (this.canWalk(this.player.x + dashDirX * step, this.player.y)) {
        this.player.x += dashDirX * step;
      }
      if (this.canWalk(this.player.x, this.player.y + dashDirY * step)) {
        this.player.y += dashDirY * step;
      }
    }
    this.hudDirty = true;
  }

  public interactFront(): void {
    const ray = castRayDDA(
      this.mapGrid,
      this.mapSize,
      this.doors,
      this.player.x,
      this.player.y,
      this.player.dirX,
      this.player.dirY,
      1.65
    );
    if (!ray.hit) return;

    const tile = ray.tile;
    const door = this.doors.get(`${ray.mapX},${ray.mapY}`);
    if (door) {
      if (tile === 4) {
        if (door.state === 'closed') {
          door.state = 'opening';
          this.sfx.play('door');
        } else if (door.state === 'open') {
          door.state = 'closing';
          this.sfx.play('door');
        }
      } else if (tile === 5) {
        if (this.player.keys.gold) {
          if (door.state === 'closed') {
            door.state = 'opening';
            this.sfx.play('door');
            this.callbacks.onMessage('GOLD BULKHEAD UNLOCKED', 'good');
          }
        } else {
          this.sfx.play('doorLocked');
          this.callbacks.onMessage('LOCKED // GOLD KEYCARD REQUIRED', 'warn');
        }
      } else if (tile === 6) {
        if (this.player.keys.cyan) {
          if (door.state === 'closed') {
            door.state = 'opening';
            this.sfx.play('door');
            this.callbacks.onMessage('CYAN BULKHEAD UNLOCKED', 'good');
          }
        } else {
          this.sfx.play('doorLocked');
          this.callbacks.onMessage('LOCKED // CYAN KEYCARD REQUIRED', 'warn');
        }
      } else if (tile === 7 && door.state === 'closed') {
        door.state = 'opening';
        if (!door.discovered) {
          door.discovered = true;
          this.runStats.secretsFound++;
        }
        this.sfx.play('secret');
        this.callbacks.onMessage('SECRET CACHE UNLOCKED!', 'good');
        this.hudDirty = true;
      }
      return;
    }

    if (tile === 8) {
      const bossAlive = this.entities.some(
        (e) => e.type === 'boss' && e.active && !e.isDying
      );
      if (bossAlive) {
        this.sfx.play('doorLocked');
        this.callbacks.onMessage(
          'EXTRACTION LOCKED // DEFEAT SECTOR GUARDIAN FIRST',
          'warn'
        );
        return;
      }
      this.completeSector();
    }
  }

  private hasLineOfSight(
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): boolean {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.05) return true;
    const hit = castRayDDA(
      this.mapGrid,
      this.mapSize,
      this.doors,
      x1,
      y1,
      dx / dist,
      dy / dist,
      dist
    );
    return !hit.hit || hit.dist >= dist - 0.15;
  }

  private tryFireWeapon(): void {
    const w = WEAPONS[this.player.weapon];
    if (this.player.fireTimer > 0) return;

    if (this.player.ammo < w.cost) {
      this.callbacks.onMessage(
        'LOW EMP CELLS — SWITCHING TO PULSE BLASTER',
        'warn'
      );
      this.player.weapon = 1;
      this.player.weaponSwitchAnim = 0.65;
      this.hudDirty = true;
      return;
    }

    this.player.ammo = Math.max(0, this.player.ammo - w.cost);
    this.player.fireTimer = w.cooldown;
    this.muzzleFlash = 0.095;
    this.player.recoil = w.id === 2 || w.id === 4 ? 19 : 11;
    this.runStats.shotsFired++;
    this.sfx.play(w.sfx);

    // Sound alert radius for nearby hostiles
    for (const ent of this.entities) {
      if (
        !ent.active ||
        ent.isDying ||
        (ent.type !== 'enemy' && ent.type !== 'turret' && ent.type !== 'boss')
      ) {
        continue;
      }
      const d = Math.hypot(this.player.x - ent.x, this.player.y - ent.y);
      if (d < 16 && !ent.alerted) {
        ent.alerted = true;
        ent.targetX = this.player.x;
        ent.targetY = this.player.y;
        ent.lastPlayerDirX = this.player.dirX;
        ent.lastPlayerDirY = this.player.dirY;
        ent.chaseTimer = 9;
        ent.alertTimer = 0.2 + Math.random() * 0.2;
      }
    }

    if (w.isProjectile) {
      // Weapon 3: Fast Glowing Plasma Repeater Bolt
      const ang = (Math.random() - 0.5) * w.spread;
      const dx = this.player.dirX * Math.cos(ang) - this.player.dirY * Math.sin(ang);
      const dy = this.player.dirX * Math.sin(ang) + this.player.dirY * Math.cos(ang);
      this.entities.push({
        id: this.nextEntityId++,
        x: this.player.x + dx * 0.35,
        y: this.player.y + dy * 0.35,
        type: 'projectile',
        kind: 'orbPlayer',
        sprite: 'orbPlayer',
        active: true,
        hp: 1,
        maxHp: 1,
        speed: 14,
        cooldown: 0,
        alerted: false,
        targetX: 0,
        targetY: 0,
        lastPlayerDirX: 0,
        lastPlayerDirY: 0,
        alertTimer: 0,
        aimTimer: 0,
        chaseTimer: 0,
        telegraph: false,
        hitFlash: 0,
        animTimer: 0,
        attackPoseTimer: 0,
        isDying: false,
        deathTimer: 0,
        deathDuration: 0,
        bossPhase: 1,
        burstRemaining: 0,
        burstTimer: 0,
        vx: dx * 14.5,
        vy: dy * 14.5,
        dmg: w.dmg,
        life: 2.2,
        fromPlayer: true,
      });
      this.hudDirty = true;
      return;
    }

    // Exact DDA Hitscan & Piercing Rail
    let anyHit = false;
    for (let p = 0; p < w.pellets; p++) {
      const ang = (Math.random() - 0.5) * w.spread;
      const rx =
        this.player.dirX * Math.cos(ang) - this.player.dirY * Math.sin(ang);
      const ry =
        this.player.dirX * Math.sin(ang) + this.player.dirY * Math.cos(ang);

      const wallHit = castRayDDA(
        this.mapGrid,
        this.mapSize,
        this.doors,
        this.player.x,
        this.player.y,
        rx,
        ry,
        w.range
      );

      // Sort candidate hostiles along the ray up to wallHit.dist
      const hits: Array<{ ent: Entity; dist: number }> = [];
      for (const ent of this.entities) {
        if (
          !ent.active ||
          ent.isDying ||
          (ent.type !== 'enemy' && ent.type !== 'turret' && ent.type !== 'boss')
        ) {
          continue;
        }
        const toX = ent.x - this.player.x;
        const toY = ent.y - this.player.y;
        const proj = toX * rx + toY * ry;
        if (proj <= 0.1 || proj >= wallHit.dist) continue;
        const perp = Math.abs(toX * -ry + toY * rx);
        const rad = ENEMY_STATS[ent.kind as EnemyKind].radius;
        if (perp <= rad) {
          hits.push({ ent, dist: proj });
        }
      }
      hits.sort((a, b) => a.dist - b.dist);

      if (hits.length > 0) {
        const struck = w.piercing ? hits : [hits[0]];
        for (const h of struck) {
          anyHit = true;
          this.damageEnemy(h.ent, w.dmg, w.color);
        }
        const endPt = w.piercing
          ? wallHit
          : {
              x: this.player.x + rx * hits[0].dist,
              y: this.player.y + ry * hits[0].dist,
            };
        this.beams.push({
          x1: this.player.x + rx * 0.4,
          y1: this.player.y + ry * 0.4,
          x2: endPt.x,
          y2: endPt.y,
          color: w.color,
          width: w.id === 4 ? 4.2 : 1.8,
          life: w.id === 4 ? 0.16 : 0.08,
          maxLife: w.id === 4 ? 0.16 : 0.08,
        });
      } else if (wallHit.hit) {
        this.spawnSparks(wallHit.x, wallHit.y, 4, w.color, 1.8);
        if (w.id === 4 || w.id === 1) {
          this.beams.push({
            x1: this.player.x + rx * 0.4,
            y1: this.player.y + ry * 0.4,
            x2: wallHit.x,
            y2: wallHit.y,
            color: w.color,
            width: w.id === 4 ? 4.0 : 1.4,
            life: w.id === 4 ? 0.15 : 0.07,
            maxLife: w.id === 4 ? 0.15 : 0.07,
          });
        }
      }
    }

    if (anyHit) this.runStats.shotsHit++;
    this.hudDirty = true;
  }

  private damageEnemy(ent: Entity, amount: number, sparkColor: string): void {
    if (!ent.active || ent.isDying) return;
    ent.hp -= amount;
    ent.hitFlash = 0.12;
    ent.alerted = true;
    ent.targetX = this.player.x;
    ent.targetY = this.player.y;
    ent.chaseTimer = 10;
    this.hitMarkerTimer = 0.12;
    this.sfx.play('hit');
    this.spawnSparks(ent.x, ent.y, 6, sparkColor, 2.1);

    if (ent.hp <= 0) {
      this.destroyEnemy(ent);
    }
  }

  private destroyEnemy(ent: Entity): void {
    if (ent.isDying) return;
    const origKind = ent.kind as EnemyKind;
    ent.isDying = true;
    ent.deathTimer = 0;
    ent.telegraph = false;
    ent.sprite = 'explode_0';
    this.runStats.kills++;

    this.screenShake =
      ent.type === 'boss'
        ? 14
        : origKind === 'bombBot'
          ? 9
          : ent.type === 'turret'
            ? 6
            : 4;

    // BombBot EMP blast damages nearby automatons AND nearby player cleanly (bug fixed!)
    if (origKind === 'bombBot') {
      for (const other of this.entities) {
        if (
          other !== ent &&
          other.active &&
          !other.isDying &&
          (other.type === 'enemy' || other.type === 'turret' || other.type === 'boss')
        ) {
          const d = Math.hypot(other.x - ent.x, other.y - ent.y);
          if (d < 2.8) {
            this.damageEnemy(other, 85, '#fbbf24');
          }
        }
      }
    }

    const sparkCol =
      ent.type === 'boss'
        ? '#ff2e63'
        : ent.type === 'turret'
          ? '#00e5ff'
          : '#fbbf24';
    this.spawnSparks(
      ent.x,
      ent.y,
      ent.type === 'boss' ? 36 : 18,
      sparkCol,
      3.4
    );

    if (ent.type === 'boss') {
      this.sfx.play('bossRoar');
      this.sfx.play('bossExplode');
      this.sfx.setCombatIntensity(false);
      this.callbacks.onMessage(
        `${this.currentLevel.bossName || 'GUARDIAN'} DEFEATED! ELEVATOR UNLOCKED!`,
        'good'
      );
    } else {
      this.sfx.play('enemyExplode');
    }
    this.hudDirty = true;
  }

  private spawnSparks(
    x: number,
    y: number,
    count: number,
    color: string,
    speed: number
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.9);
      const maxLife = 0.24 + Math.random() * 0.24;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 0.14,
        y: y + (Math.random() - 0.5) * 0.14,
        z: 0.48 + (Math.random() - 0.5) * 0.24,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: (Math.random() - 0.15) * 2.4,
        color,
        size: 3.0,
        life: maxLife,
        maxLife,
      });
    }
  }

  private canWalk(nx: number, ny: number, radius = 0.24): boolean {
    const pts = [
      [nx - radius, ny - radius],
      [nx + radius, ny - radius],
      [nx - radius, ny + radius],
      [nx + radius, ny + radius],
    ];
    for (const [px, py] of pts) {
      const mx = Math.floor(px);
      const my = Math.floor(py);
      if (mx < 0 || mx >= this.mapSize || my < 0 || my >= this.mapSize) {
        return false;
      }
      const t = this.mapGrid[my][mx];
      if (t > 0) {
        if (t === 4 || t === 5 || t === 6 || t === 7) {
          const d = this.doors.get(`${mx},${my}`);
          if (!d || d.offset < 0.72) return false;
        } else {
          return false;
        }
      }
    }
    return true;
  }

  private applyDamageToPlayer(rawDmg: number, srcX?: number, srcY?: number): void {
    if (this.mode !== 'playing') return;
    const dmg = Math.max(
      1,
      Math.round(rawDmg * DIFFICULTY_TABLE[this.save.settings.difficulty].enemyDmg)
    );

    let absorbed = 0;
    if (this.player.armor > 0) {
      absorbed = Math.min(this.player.armor, Math.ceil(dmg * 0.5));
      this.player.armor -= absorbed;
    }
    const hpLoss = dmg - absorbed;
    this.player.hp = Math.max(0, this.player.hp - hpLoss);
    this.runStats.damageTaken += hpLoss;

    this.flashColor = '#ff2e63';
    this.flashAlpha = 0.45;
    this.screenShake = Math.max(this.screenShake, 5.5);
    this.sfx.play('hurt');

    if (srcX !== undefined && srcY !== undefined) {
      this.damageIndicators.push({
        angleRad: Math.atan2(srcY - this.player.y, srcX - this.player.x),
        alpha: 1.0,
      });
    }

    if (this.player.hp <= 0) {
      this.failSector();
    }
    this.hudDirty = true;
  }

  private revealAroundPlayer(): void {
    const gx = Math.floor(this.player.x);
    const gy = Math.floor(this.player.y);
    const N = this.mapSize;
    const rad = 6;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy > rad * rad) continue;
        const x = gx + dx;
        const y = gy + dy;
        if (x < 0 || x >= N || y < 0 || y >= N) continue;
        if (this.explored[y * N + x]) continue;
        if (this.hasLineOfSight(this.player.x, this.player.y, x + 0.5, y + 0.5)) {
          this.explored[y * N + x] = 1;
        } else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
          this.explored[y * N + x] = 1;
        }
      }
    }
  }

  public update(dt: number): void {
    if (this.mode === 'title') {
      // Gentle atmospheric patrol camera inside Sector 01 corridor
      this.titleTourTime += dt;
      const lvl = this.currentLevel;
      this.player.x = lvl.start.x + Math.sin(this.titleTourTime * 0.45) * 0.45;
      this.player.y = lvl.start.y - 1.2 + Math.cos(this.titleTourTime * 0.35) * 0.35;
      const yaw = -Math.PI * 0.5 + Math.sin(this.titleTourTime * 0.3) * 0.42;
      this.player.dirX = Math.cos(yaw);
      this.player.dirY = Math.sin(yaw);
      this.applyCameraFov(this.save.settings.fovScale);
      this.walkTimer += dt * 4;
      return;
    }

    if (this.mode !== 'playing') return;

    this.runStats.elapsedSec += dt;
    if (this.player.fireTimer > 0) {
      this.player.fireTimer = Math.max(0, this.player.fireTimer - dt);
    }
    if (this.player.recoil > 0) {
      this.player.recoil = Math.max(0, this.player.recoil - dt * 58);
    }
    if (this.player.weaponSwitchAnim > 0) {
      this.player.weaponSwitchAnim = Math.max(
        0,
        this.player.weaponSwitchAnim - dt * 4.5
      );
    }
    if (this.player.dashCooldown > 0) {
      this.player.dashCooldown = Math.max(0, this.player.dashCooldown - dt);
    }
    this.player.stamina = Math.min(100, this.player.stamina + dt * 22);

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.4);
    }
    if (this.muzzleFlash > 0) {
      this.muzzleFlash = Math.max(0, this.muzzleFlash - dt);
    }
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 26);
    }
    if (this.hitMarkerTimer > 0) {
      this.hitMarkerTimer = Math.max(0, this.hitMarkerTimer - dt);
    }

    // Hold-to-fire support (LMB or Space)
    if (this.mouseFiring || this.keysPressed.has('Space')) {
      this.tryFireWeapon();
    }

    // Update Damage Indicators
    for (let i = this.damageIndicators.length - 1; i >= 0; i--) {
      this.damageIndicators[i].alpha -= dt * 1.4;
      if (this.damageIndicators[i].alpha <= 0) {
        this.damageIndicators.splice(i, 1);
      }
    }

    // Update 3D Spark Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vz -= 6.5 * dt;
      p.life -= dt;
      if (p.life <= 0 || p.z <= 0.02) {
        this.particles.splice(i, 1);
      }
    }

    // Update Beam Tracers
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }

    // Update Doors
    for (const door of this.doors.values()) {
      if (door.state === 'opening') {
        door.offset += dt / 0.52;
        if (door.offset >= 1) {
          door.offset = 1;
          door.state = 'open';
          door.timer = 5.0;
        }
      } else if (door.state === 'closing') {
        door.offset -= dt / 0.52;
        if (door.offset <= 0) {
          door.offset = 0;
          door.state = 'closed';
        }
      } else if (door.state === 'open' && door.type !== 7) {
        door.timer -= dt;
        if (door.timer <= 0) {
          const blocked =
            Math.floor(this.player.x) === door.x &&
            Math.floor(this.player.y) === door.y;
          if (!blocked) {
            door.state = 'closing';
            this.sfx.play('door');
          } else {
            door.timer = 1.2;
          }
        }
      }
    }

    // Player Movement + Turning
    const moveSpeed = 3.9 * dt;
    const rotSpeed = 2.5 * dt;
    if (this.keysPressed.has('ArrowLeft')) this.rotateCamera(-rotSpeed);
    if (this.keysPressed.has('ArrowRight')) this.rotateCamera(rotSpeed);

    let mx = 0;
    let my = 0;
    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) {
      mx += this.player.dirX * moveSpeed;
      my += this.player.dirY * moveSpeed;
    }
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) {
      mx -= this.player.dirX * moveSpeed;
      my -= this.player.dirY * moveSpeed;
    }
    if (this.keysPressed.has('KeyA')) {
      mx -= this.player.planeX * moveSpeed;
      my -= this.player.planeY * moveSpeed;
    }
    if (this.keysPressed.has('KeyD')) {
      mx += this.player.planeX * moveSpeed;
      my += this.player.planeY * moveSpeed;
    }

    if (mx !== 0 || my !== 0) {
      this.walkTimer += dt * 10;
      if (this.canWalk(this.player.x + mx, this.player.y)) this.player.x += mx;
      if (this.canWalk(this.player.x, this.player.y + my)) this.player.y += my;
      this.revealAroundPlayer();
    }

    // Check contextual interact prompt & target lock
    this.updateContextPrompts();

    // Update Entities & AI
    this.updateEntities(dt);

    // Periodic HUD refresh
    this.hudTimer += dt;
    if (this.hudDirty || this.hudTimer >= 0.25) {
      this.emitHud();
    }
  }

  private updateContextPrompts(): void {
    const front = castRayDDA(
      this.mapGrid,
      this.mapSize,
      this.doors,
      this.player.x,
      this.player.y,
      this.player.dirX,
      this.player.dirY,
      1.65
    );
    this.interactPrompt = null;
    if (front.hit) {
      if (front.tile === 4) this.interactPrompt = '[E] OPEN BULKHEAD';
      else if (front.tile === 5) {
        this.interactPrompt = this.player.keys.gold
          ? '[E] UNLOCK GOLD BULKHEAD'
          : 'GOLD KEYCARD REQUIRED';
      } else if (front.tile === 6) {
        this.interactPrompt = this.player.keys.cyan
          ? '[E] UNLOCK CYAN BULKHEAD'
          : 'CYAN KEYCARD REQUIRED';
      } else if (front.tile === 7) {
        this.interactPrompt = '[E] EXAMINE RECESSED PANEL';
      } else if (front.tile === 8) {
        this.interactPrompt = '[E] ACTIVATE EXTRACTION LIFT';
      }
    }

    // Check if an enemy is under crosshair
    let locked = false;
    const wallRay = castRayDDA(
      this.mapGrid,
      this.mapSize,
      this.doors,
      this.player.x,
      this.player.y,
      this.player.dirX,
      this.player.dirY,
      24
    );
    for (const ent of this.entities) {
      if (
        !ent.active ||
        ent.isDying ||
        (ent.type !== 'enemy' && ent.type !== 'turret' && ent.type !== 'boss')
      ) {
        continue;
      }
      const toX = ent.x - this.player.x;
      const toY = ent.y - this.player.y;
      const proj = toX * this.player.dirX + toY * this.player.dirY;
      if (proj <= 0.1 || proj >= wallRay.dist) continue;
      const perp = Math.abs(toX * -this.player.dirY + toY * this.player.dirX);
      if (perp <= ENEMY_STATS[ent.kind as EnemyKind].radius) {
        locked = true;
        break;
      }
    }
    this.targetLocked = locked;
  }

  private updateEntities(dt: number): void {
    const pickupMult = DIFFICULTY_TABLE[this.save.settings.difficulty].pickupBonus;

    for (let i = 0; i < this.entities.length; i++) {
      const ent = this.entities[i];
      if (!ent.active) continue;

      if (ent.isDying) {
        ent.deathTimer += dt;
        const progress = ent.deathTimer / ent.deathDuration;
        const frame = Math.min(3, Math.floor(progress * 4));
        ent.sprite = `explode_${frame}` as SpriteKey;
        if (ent.type === 'boss' && Math.random() < dt * 5.5) {
          this.screenShake = 8;
          this.sfx.play('enemyExplode');
        }
        if (progress >= 1) {
          ent.active = false;
          ent.isDying = false;
        }
        continue;
      }

      const dx = this.player.x - ent.x;
      const dy = this.player.y - ent.y;
      const dist = Math.hypot(dx, dy);

      // 1. Pickups
      if (ent.type === 'pickup') {
        if (dist < 0.85) {
          const kind = ent.kind as PickupKind;
          if (kind === 'keyGold') {
            this.player.keys.gold = true;
            ent.active = false;
            this.sfx.play('keycard');
            this.flashColor = '#fbbf24';
            this.flashAlpha = 0.22;
            this.callbacks.onMessage('GOLD KEYCARD ACQUIRED', 'good');
          } else if (kind === 'keyCyan') {
            this.player.keys.cyan = true;
            ent.active = false;
            this.sfx.play('keycard');
            this.flashColor = '#00e5ff';
            this.flashAlpha = 0.22;
            this.callbacks.onMessage('CYAN KEYCARD ACQUIRED', 'good');
          } else if (kind === 'medkit' && this.player.hp < this.player.maxHp) {
            const heal = Math.round(35 * pickupMult);
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
            ent.active = false;
            this.sfx.play('pickup');
            this.flashColor = '#10b981';
            this.flashAlpha = 0.16;
            this.callbacks.onMessage(`SHIELD MATRIX +${heal}%`, 'good');
          } else if (kind === 'shieldBoost' && this.player.armor < this.player.maxArmor) {
            const boost = Math.round(35 * pickupMult);
            this.player.armor = Math.min(this.player.maxArmor, this.player.armor + boost);
            ent.active = false;
            this.sfx.play('pickup');
            this.flashColor = '#38bdf8';
            this.flashAlpha = 0.18;
            this.callbacks.onMessage(`AEGIS ARMOR +${boost}`, 'good');
          } else if (kind === 'ammo' && this.player.ammo < this.player.maxAmmo) {
            const cells = Math.round(30 * pickupMult);
            this.player.ammo = Math.min(this.player.maxAmmo, this.player.ammo + cells);
            ent.active = false;
            this.sfx.play('pickup');
            this.callbacks.onMessage(`EMP CELLS +${cells}`, 'info');
          } else if (kind === 'pickupScatter') {
            this.player.unlockedWeapons[2] = true;
            this.player.ammo = Math.min(this.player.maxAmmo, this.player.ammo + 18);
            ent.active = false;
            this.selectWeapon(2);
            this.sfx.play('keycard');
            this.callbacks.onMessage('ARC SCATTERGUN ACQUIRED [2]', 'good');
          } else if (kind === 'pickupPlasma') {
            this.player.unlockedWeapons[3] = true;
            this.player.ammo = Math.min(this.player.maxAmmo, this.player.ammo + 30);
            ent.active = false;
            this.selectWeapon(3);
            this.sfx.play('keycard');
            this.callbacks.onMessage('PLASMA REPEATER ACQUIRED [3]', 'good');
          } else if (kind === 'pickupRail') {
            this.player.unlockedWeapons[4] = true;
            this.player.ammo = Math.min(this.player.maxAmmo, this.player.ammo + 25);
            ent.active = false;
            this.selectWeapon(4);
            this.sfx.play('keycard');
            this.callbacks.onMessage('RAIL DISRUPTOR ACQUIRED [4]', 'good');
          }
          this.hudDirty = true;
        }
        continue;
      }

      // 2. Projectiles (Player Plasma or Enemy Orbs)
      if (ent.type === 'projectile') {
        ent.x += ent.vx * dt;
        ent.y += ent.vy * dt;
        ent.life -= dt;
        if (ent.life <= 0) {
          ent.active = false;
          continue;
        }
        const mx = Math.floor(ent.x);
        const my = Math.floor(ent.y);
        if (mx < 0 || mx >= this.mapSize || my < 0 || my >= this.mapSize) {
          ent.active = false;
          continue;
        }
        const t = this.mapGrid[my][mx];
        if (t > 0) {
          const d = this.doors.get(`${mx},${my}`);
          if (!d || d.offset < 0.65) {
            ent.active = false;
            this.spawnSparks(ent.x, ent.y, 4, ent.fromPlayer ? '#d946ef' : '#00e5ff', 1.6);
            continue;
          }
        }

        if (ent.fromPlayer) {
          for (const target of this.entities) {
            if (
              !target.active ||
              target.isDying ||
              (target.type !== 'enemy' && target.type !== 'turret' && target.type !== 'boss')
            ) {
              continue;
            }
            const td = Math.hypot(target.x - ent.x, target.y - ent.y);
            if (td <= ENEMY_STATS[target.kind as EnemyKind].radius + 0.14) {
              ent.active = false;
              this.runStats.shotsHit++;
              this.damageEnemy(target, ent.dmg, '#d946ef');
              break;
            }
          }
        } else if (dist < 0.44) {
          ent.active = false;
          this.applyDamageToPlayer(ent.dmg, ent.x - ent.vx, ent.y - ent.vy);
        }
        continue;
      }

      // 3. Hostile Automaton AI & Multi-Frame Sprite Animation
      const kind = ent.kind as EnemyKind;
      const stats = ENEMY_STATS[kind];
      ent.animTimer += dt * (ent.alerted ? 4.5 : 2.0);
      if (ent.hitFlash > 0) ent.hitFlash = Math.max(0, ent.hitFlash - dt);
      if (ent.cooldown > 0) ent.cooldown = Math.max(0, ent.cooldown - dt);
      if (ent.alertTimer > 0) ent.alertTimer = Math.max(0, ent.alertTimer - dt);
      if (ent.attackPoseTimer > 0) ent.attackPoseTimer = Math.max(0, ent.attackPoseTimer - dt);

      const frameSuffix =
        ent.attackPoseTimer > 0 || ent.telegraph
          ? '_atk'
          : Math.floor(ent.animTimer) % 2 === 0
            ? '_0'
            : '_1';
      ent.sprite = `${kind}${frameSuffix}` as SpriteKey;

      const hasLOS =
        dist < stats.sightDist &&
        this.hasLineOfSight(ent.x, ent.y, this.player.x, this.player.y);

      if (hasLOS) {
        if (!ent.alerted) {
          ent.alerted = true;
          ent.alertTimer = 0.3 + Math.random() * 0.2;
          this.sfx.play(ent.type === 'boss' ? 'bossRoar' : 'alert');
        }
        ent.targetX = this.player.x;
        ent.targetY = this.player.y;
        ent.lastPlayerDirX = this.player.dirX;
        ent.lastPlayerDirY = this.player.dirY;
        ent.chaseTimer = 10;
      } else if (ent.alerted) {
        ent.chaseTimer -= dt;
        if (ent.chaseTimer <= 0) {
          ent.alerted = false;
          ent.telegraph = false;
        }
      }

      // Corner pursuit movement
      if (ent.alerted && stats.speed > 0) {
        const stopDist =
          ent.type === 'boss' ? 3.2 : kind === 'bombBot' || kind === 'crawler' ? 0.85 : 2.1;
        if (!hasLOS || dist > stopDist) {
          let tdx = ent.targetX - ent.x;
          let tdy = ent.targetY - ent.y;
          let tdist = Math.hypot(tdx, tdy);
          if (tdist < 0.4 && !hasLOS) {
            ent.targetX += ent.lastPlayerDirX * 1.6;
            ent.targetY += ent.lastPlayerDirY * 1.6;
            tdx = ent.targetX - ent.x;
            tdy = ent.targetY - ent.y;
            tdist = Math.hypot(tdx, tdy);
          }
          if (tdist > 0.14) {
            const mSpd = ent.speed * dt;
            const sx = (tdx / tdist) * mSpd;
            const sy = (tdy / tdist) * mSpd;
            if (this.canWalk(ent.x + sx, ent.y + sy, 0.26)) {
              ent.x += sx;
              ent.y += sy;
            } else if (this.canWalk(ent.x + sx, ent.y, 0.26)) {
              ent.x += sx;
            } else if (this.canWalk(ent.x, ent.y + sy, 0.26)) {
              ent.y += sy;
            }
          }
        }
      }

      // Telegraph & Attack Execution
      if (ent.telegraph) {
        ent.aimTimer -= dt;
        if (!hasLOS && kind !== 'bombBot') {
          ent.telegraph = false;
          ent.cooldown = 0.4;
        } else if (ent.aimTimer <= 0) {
          ent.telegraph = false;
          ent.attackPoseTimer = 0.25;
          this.executeEnemyAttack(ent, dx, dy, dist);
        }
      } else if (
        hasLOS &&
        ent.alertTimer <= 0 &&
        ent.cooldown <= 0 &&
        dist <= stats.attackRange
      ) {
        ent.telegraph = true;
        ent.aimTimer = stats.windupSec;
        this.sfx.play('charge');
      }
    }
  }

  private spawnEnemyOrb(
    x: number,
    y: number,
    ang: number,
    speed: number,
    dmg: number,
    orbKind: ProjectileKind = 'orbCyan'
  ): void {
    this.entities.push({
      id: this.nextEntityId++,
      x,
      y,
      type: 'projectile',
      kind: orbKind,
      sprite: orbKind,
      active: true,
      hp: 1,
      maxHp: 1,
      speed,
      cooldown: 0,
      alerted: false,
      targetX: 0,
      targetY: 0,
      lastPlayerDirX: 0,
      lastPlayerDirY: 0,
      alertTimer: 0,
      aimTimer: 0,
      chaseTimer: 0,
      telegraph: false,
      hitFlash: 0,
      animTimer: 0,
      attackPoseTimer: 0,
      isDying: false,
      deathTimer: 0,
      deathDuration: 0,
      bossPhase: 1,
      burstRemaining: 0,
      burstTimer: 0,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      dmg,
      life: 4.0,
      fromPlayer: false,
    });
  }

  private executeEnemyAttack(
    ent: Entity,
    dx: number,
    dy: number,
    dist: number
  ): void {
    const kind = ent.kind as EnemyKind;
    const stats = ENEMY_STATS[kind];
    ent.cooldown = stats.cooldownSec;
    const baseAng = Math.atan2(dy, dx);

    if (kind === 'crawler') {
      if (dist <= 1.35) this.applyDamageToPlayer(9, ent.x, ent.y);
      return;
    }

    if (kind === 'bombBot') {
      this.destroyEnemy(ent);
      if (dist < 2.2) {
        this.applyDamageToPlayer(dist < 1.2 ? 32 : 16, ent.x, ent.y);
      }
      return;
    }

    if (kind === 'drone') {
      this.sfx.play('pulse');
      this.spawnEnemyOrb(ent.x, ent.y, baseAng, 5.4, 11, 'orbCyan');
      return;
    }

    if (kind === 'guard' || kind === 'turret') {
      this.sfx.play('plasma');
      this.spawnEnemyOrb(ent.x, ent.y, baseAng, 5.8, 14, 'orbCyan');
      return;
    }

    if (kind === 'enforcer') {
      this.sfx.play('scatter');
      for (const offset of [-0.09, 0.09]) {
        this.spawnEnemyOrb(ent.x, ent.y, baseAng + offset, 5.9, 14, 'orbAmber');
      }
      return;
    }

    // 4 Distinct Multi-Phase Boss Encounters
    const hpRatio = ent.hp / ent.maxHp;
    this.sfx.play('bossRoar');
    if (kind === 'bossWarden') {
      const spread = hpRatio < 0.5 ? [-0.18, 0, 0.18] : [-0.12, 0.12];
      for (const a of spread) {
        this.spawnEnemyOrb(ent.x, ent.y, baseAng + a, 6.0, 15, 'orbCyan');
      }
    } else if (kind === 'bossColossus') {
      const ring = hpRatio < 0.5 ? 6 : 4;
      for (let k = 0; k < ring; k++) {
        this.spawnEnemyOrb(
          ent.x,
          ent.y,
          baseAng + (k - (ring - 1) * 0.5) * 0.18,
          5.6,
          16,
          'orbAmber'
        );
      }
    } else if (kind === 'bossCryo') {
      const spread = hpRatio < 0.5 ? [-0.22, -0.07, 0.07, 0.22] : [-0.14, 0, 0.14];
      for (const a of spread) {
        this.spawnEnemyOrb(ent.x, ent.y, baseAng + a, 6.8, 16, 'orbFrost');
      }
    } else {
      // Final Overlord: 3 phases
      const phase = hpRatio < 0.33 ? 3 : hpRatio < 0.66 ? 2 : 1;
      const spread =
        phase === 3
          ? [-0.3, -0.15, 0, 0.15, 0.3]
          : phase === 2
            ? [-0.2, -0.07, 0.07, 0.2]
            : [-0.14, 0.14];
      for (const a of spread) {
        this.spawnEnemyOrb(
          ent.x,
          ent.y,
          baseAng + a,
          6.4 + phase * 0.4,
          17,
          'orbCrimson'
        );
      }
    }
  }

  private completeSector(): void {
    this.mode = 'intermission';
    this.mouseFiring = false;
    this.keysPressed.clear();
    if (document.pointerLockElement === this.hudCanvas) {
      document.exitPointerLock?.();
    }

    const lvl = this.currentLevel;
    const rank = computeSectorRank(this.runStats, lvl.parTimeSec);
    const killPct =
      lvl.enemyCount > 0
        ? Math.round((this.runStats.kills / lvl.enemyCount) * 100)
        : 100;
    const secPct =
      lvl.secretCount > 0
        ? Math.round((this.runStats.secretsFound / lvl.secretCount) * 100)
        : 100;

    // Persist progression & best record
    const rankOrder: Record<'S' | 'A' | 'B' | 'C', number> = {
      S: 4,
      A: 3,
      B: 2,
      C: 1,
    };
    const prev = this.save.records[lvl.id];
    this.save.records[lvl.id] = {
      bestRank:
        prev && rankOrder[prev.bestRank] > rankOrder[rank]
          ? prev.bestRank
          : rank,
      bestTimeSec: prev
        ? Math.min(prev.bestTimeSec, Math.round(this.runStats.elapsedSec))
        : Math.round(this.runStats.elapsedSec),
      maxKillsPct: prev ? Math.max(prev.maxKillsPct, killPct) : killPct,
      maxSecretsPct: prev ? Math.max(prev.maxSecretsPct, secPct) : secPct,
    };

    const nextIdx = this.currentLevelIdx + 1;
    if (nextIdx < CAMPAIGN_LEVELS.length) {
      this.save.unlockedLevelIdx = Math.max(
        this.save.unlockedLevelIdx,
        nextIdx
      );
      persistSaveData(this.save);
      this.sfx.play('levelClear');
      this.callbacks.onModeChange('intermission', {
        level: lvl,
        nextLevel: CAMPAIGN_LEVELS[nextIdx],
        stats: this.runStats,
        rank,
      });
    } else {
      persistSaveData(this.save);
      this.sfx.stopMusic();
      this.sfx.play('levelClear');
      this.mode = 'victory';
      this.callbacks.onModeChange('victory', {
        level: lvl,
        stats: this.runStats,
        rank,
      });
    }
    this.emitHud();
  }

  private failSector(): void {
    this.mode = 'gameover';
    this.mouseFiring = false;
    this.keysPressed.clear();
    if (document.pointerLockElement === this.hudCanvas) {
      document.exitPointerLock?.();
    }
    this.sfx.stopMusic();
    this.callbacks.onModeChange('gameover', {
      level: this.currentLevel,
      stats: this.runStats,
    });
    this.emitHud();
  }

  private emitHud(): void {
    this.hudDirty = false;
    this.hudTimer = 0;
    const remainingHostiles = this.entities.filter(
      (e) =>
        e.active &&
        !e.isDying &&
        (e.type === 'enemy' || e.type === 'turret' || e.type === 'boss')
    ).length;

    this.callbacks.onHudUpdate({
      mode: this.mode,
      level: this.currentLevel,
      player: this.player,
      stats: this.runStats,
      remainingHostiles,
      musicActive: this.sfx.isMusicActive(),
      musicMode: this.sfx.getMusicMode(),
    });
  }

  public render(): void {
    const texSet = this.biomeTextures[this.currentLevel.biome];
    const lights: DynamicLight[] = [];

    if (this.muzzleFlash > 0) {
      lights.push({
        x: this.player.x,
        y: this.player.y,
        r: 100,
        g: 220,
        b: 255,
        radius: 4.5,
        intensity: this.muzzleFlash * 6,
      });
    }

    for (const ent of this.entities) {
      if (!ent.active) continue;
      if (ent.isDying) {
        lights.push({
          x: ent.x,
          y: ent.y,
          r: 255,
          g: 165,
          b: 40,
          radius: 4.2,
          intensity: 0.9,
        });
      } else if (ent.type === 'projectile') {
        const isAmber = ent.kind === 'orbAmber';
        const isCrimson = ent.kind === 'orbCrimson';
        const isPlayer = ent.kind === 'orbPlayer';
        lights.push({
          x: ent.x,
          y: ent.y,
          r: isAmber || isCrimson ? 255 : isPlayer ? 215 : 40,
          g: isAmber ? 160 : isCrimson ? 45 : isPlayer ? 70 : 230,
          b: isPlayer || !isAmber ? 255 : 25,
          radius: 3.0,
          intensity: 0.65,
        });
      }
    }

    const activeEntities = this.worldRenderer.renderWorld({
      player: this.player,
      mapGrid: this.mapGrid,
      mapSize: this.mapSize,
      doors: this.doors,
      entities: this.entities,
      textures: texSet,
      sprites: this.sprites,
      lights,
      muzzleFlash: this.muzzleFlash,
      walkTimer: this.walkTimer,
    });

    if (this.mode === 'title') {
      // Clear overlay on title screen so the 3D scene acts as a crisp scenic backdrop
      const ctx = this.hudCanvas.getContext('2d');
      ctx?.clearRect(0, 0, this.hudCanvas.width, this.hudCanvas.height);
      return;
    }

    this.hudRenderer.renderOverlay({
      player: this.player,
      level: this.currentLevel,
      mapGrid: this.mapGrid,
      doors: this.doors,
      explored: this.explored,
      activeEntities,
      particles: this.particles,
      beams: this.beams,
      zBuffer: this.worldRenderer.zBuffer,
      walkTimer: this.walkTimer,
      hitMarkerTimer: this.hitMarkerTimer,
      flashColor: this.flashColor,
      flashAlpha: this.flashAlpha,
      damageIndicators: this.damageIndicators,
      interactPrompt: this.interactPrompt,
      showMinimap: this.save.settings.showMinimap,
      showAutomap: this.automapOpen,
      targetLocked: this.targetLocked,
      kills: this.runStats.kills,
      secretsFound: this.runStats.secretsFound,
    });

    // Subtle camera kick shake on canvas container
    if (this.screenShake > 0.2) {
      const sx = (Math.random() - 0.5) * this.screenShake * 1.1;
      const sy = (Math.random() - 0.5) * this.screenShake * 1.1;
      this.worldCanvas.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
    } else if (this.worldCanvas.style.transform !== '') {
      this.worldCanvas.style.transform = '';
    }
  }
}
