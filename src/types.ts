export type BiomeId = 'vault' | 'foundry' | 'cryo' | 'citadel';

export type Difficulty = 'cadet' | 'agent' | 'veteran';

export type WeaponId = 1 | 2 | 3 | 4;

export type EnemyKind =
  | 'drone'
  | 'crawler'
  | 'guard'
  | 'enforcer'
  | 'bombBot'
  | 'turret'
  | 'bossWarden'
  | 'bossColossus'
  | 'bossCryo'
  | 'bossOverlord';

export type PickupKind =
  | 'keyGold'
  | 'keyCyan'
  | 'medkit'
  | 'shieldBoost'
  | 'ammo'
  | 'pickupScatter'
  | 'pickupPlasma'
  | 'pickupRail';

export type ProjectileKind =
  | 'orbCyan'
  | 'orbAmber'
  | 'orbFrost'
  | 'orbCrimson'
  | 'orbPlayer';

export type EntityType =
  | 'enemy'
  | 'turret'
  | 'boss'
  | 'pickup'
  | 'projectile';

export type SpriteKey =
  | `${EnemyKind}_0`
  | `${EnemyKind}_1`
  | `${EnemyKind}_atk`
  | PickupKind
  | ProjectileKind
  | 'explode_0'
  | 'explode_1'
  | 'explode_2'
  | 'explode_3';

/**
 * Tile legend:
 * 0 = Walkable floor
 * 1 = Structural Hull Wall
 * 2 = Ribbed Masonry / Server / Obsidian Wall
 * 3 = Hazard / Accent Conduit Wall
 * 4 = Standard Pneumatic Bulkhead Door
 * 5 = Gold Clearance Security Door
 * 6 = Cyan Clearance Security Door
 * 7 = Secret Push-Wall (recessed diode hint)
 * 8 = Extraction Elevator Console (Exit Switch)
 * 9 = High-Voltage Plasma Conduit Pillar
 */
export type TileType = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface DoorState {
  x: number;
  y: number;
  type: 4 | 5 | 6 | 7;
  offset: number;
  state: 'closed' | 'opening' | 'open' | 'closing';
  timer: number;
  isVertical: boolean;
  discovered?: boolean;
}

export interface Entity {
  id: number;
  x: number;
  y: number;
  type: EntityType;
  kind: EnemyKind | PickupKind | ProjectileKind;
  sprite: SpriteKey;
  active: boolean;
  hp: number;
  maxHp: number;
  speed: number;
  cooldown: number;
  // AI & Animation
  alerted: boolean;
  targetX: number;
  targetY: number;
  lastPlayerDirX: number;
  lastPlayerDirY: number;
  alertTimer: number;
  aimTimer: number;
  chaseTimer: number;
  telegraph: boolean;
  hitFlash: number;
  animTimer: number;
  attackPoseTimer: number;
  isDying: boolean;
  deathTimer: number;
  deathDuration: number;
  bossPhase: number;
  burstRemaining: number;
  burstTimer: number;
  // Projectiles
  vx: number;
  vy: number;
  dmg: number;
  life: number;
  fromPlayer?: boolean;
  // Render scratch
  distSq?: number;
}

export interface DynamicLight {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  radius: number;
  intensity: number;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface BeamTracer {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  life: number;
  maxLife: number;
}

export interface LevelSpawn {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
}

export interface BlueprintEntity {
  x: number;
  y: number;
  type: 'enemy' | 'turret' | 'boss' | 'pickup';
  kind: EnemyKind | PickupKind;
}

export interface LevelDef {
  id: number;
  code: string;
  episode: number;
  episodeTitle: string;
  name: string;
  subtitle: string;
  biome: BiomeId;
  parTimeSec: number;
  size: number;
  map: TileType[][];
  start: LevelSpawn;
  entities: BlueprintEntity[];
  secretCount: number;
  enemyCount: number;
  hasBoss: boolean;
  bossName?: string;
}

export interface BiomePalette {
  id: BiomeId;
  label: string;
  fogR: number;
  fogG: number;
  fogB: number;
  accentHex: string;
  ceilGlowR: number;
  ceilGlowG: number;
  ceilGlowB: number;
}

export interface BiomeTextureSet {
  walls: Record<number, Uint32Array>;
  floor: Uint32Array;
  ceiling: Uint32Array;
  palette: BiomePalette;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  shortName: string;
  cost: number;
  cooldown: number;
  pellets: number;
  spread: number;
  dmg: number;
  range: number;
  isProjectile: boolean;
  piercing: boolean;
  color: string;
  sfx: 'pulse' | 'scatter' | 'plasma' | 'rail';
}

export interface PlayerState {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  planeX: number;
  planeY: number;
  hp: number;
  maxHp: number;
  armor: number;
  maxArmor: number;
  ammo: number;
  maxAmmo: number;
  stamina: number;
  dashCooldown: number;
  weapon: WeaponId;
  unlockedWeapons: Record<WeaponId, boolean>;
  fireTimer: number;
  recoil: number;
  weaponSwitchAnim: number;
  keys: { gold: boolean; cyan: boolean };
}

export type GameMode =
  | 'title'
  | 'playing'
  | 'paused'
  | 'intermission'
  | 'victory'
  | 'gameover';

export type MusicMode = 'metal' | 'cheerful' | 'synth' | 'custom';

export interface GameSettings {
  difficulty: Difficulty;
  musicMode: MusicMode;
  sensitivity: number;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  showMinimap: boolean;
  scanlines: boolean;
  fovScale: number;
}

export interface SectorRecord {
  bestRank: 'S' | 'A' | 'B' | 'C';
  bestTimeSec: number;
  maxKillsPct: number;
  maxSecretsPct: number;
}

export interface SaveData {
  unlockedLevelIdx: number;
  records: Record<number, SectorRecord>;
  settings: GameSettings;
}

export interface SectorRunStats {
  elapsedSec: number;
  kills: number;
  totalEnemies: number;
  secretsFound: number;
  totalSecrets: number;
  shotsFired: number;
  shotsHit: number;
  damageTaken: number;
}
