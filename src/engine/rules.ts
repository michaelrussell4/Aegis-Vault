import type {
  Difficulty,
  EnemyKind,
  SaveData,
  SectorRunStats,
  WeaponDef,
  WeaponId,
} from '../types';

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  1: {
    id: 1,
    name: 'PULSE BLASTER',
    shortName: 'PULSE',
    cost: 0, // Infinite emergency sidearm — impossible to softlock on empty ammo
    cooldown: 0.22,
    pellets: 1,
    spread: 0.015,
    dmg: 32,
    range: 24,
    isProjectile: false,
    piercing: false,
    color: '#00f5d4',
    sfx: 'pulse',
  },
  2: {
    id: 2,
    name: 'ARC SCATTERGUN',
    shortName: 'SCATTER',
    cost: 3,
    cooldown: 0.56,
    pellets: 7,
    spread: 0.145,
    dmg: 19,
    range: 14,
    isProjectile: false,
    piercing: false,
    color: '#fbbf24',
    sfx: 'scatter',
  },
  3: {
    id: 3,
    name: 'PLASMA REPEATER',
    shortName: 'PLASMA',
    cost: 1,
    cooldown: 0.13,
    pellets: 1,
    spread: 0.025,
    dmg: 38,
    range: 26,
    isProjectile: true,
    piercing: false,
    color: '#d946ef',
    sfx: 'plasma',
  },
  4: {
    id: 4,
    name: 'RAIL DISRUPTOR',
    shortName: 'RAIL',
    cost: 5,
    cooldown: 0.72,
    pellets: 1,
    spread: 0.002,
    dmg: 145,
    range: 34,
    isProjectile: false,
    piercing: true,
    color: '#38bdf8',
    sfx: 'rail',
  },
};

export interface DifficultyMultipliers {
  enemyHp: number;
  enemyDmg: number;
  enemySpeed: number;
  pickupBonus: number;
}

export const DIFFICULTY_TABLE: Record<Difficulty, DifficultyMultipliers> = {
  cadet: { enemyHp: 0.78, enemyDmg: 0.72, enemySpeed: 0.88, pickupBonus: 1.25 },
  agent: { enemyHp: 1.0, enemyDmg: 1.0, enemySpeed: 1.0, pickupBonus: 1.0 },
  veteran: { enemyHp: 1.28, enemyDmg: 1.32, enemySpeed: 1.12, pickupBonus: 0.85 },
};

export interface EnemyBaseStats {
  hp: number;
  speed: number;
  radius: number;
  sightDist: number;
  attackRange: number;
  windupSec: number;
  cooldownSec: number;
}

export const ENEMY_STATS: Record<EnemyKind, EnemyBaseStats> = {
  drone: {
    hp: 65,
    speed: 2.35,
    radius: 0.42,
    sightDist: 13,
    attackRange: 6.5,
    windupSec: 0.28,
    cooldownSec: 1.15,
  },
  crawler: {
    hp: 58,
    speed: 3.15,
    radius: 0.4,
    sightDist: 13,
    attackRange: 1.05,
    windupSec: 0.16,
    cooldownSec: 0.78,
  },
  guard: {
    hp: 115,
    speed: 1.75,
    radius: 0.44,
    sightDist: 14,
    attackRange: 10.5,
    windupSec: 0.3,
    cooldownSec: 1.25,
  },
  enforcer: {
    hp: 195,
    speed: 1.4,
    radius: 0.48,
    sightDist: 15,
    attackRange: 12.5,
    windupSec: 0.32,
    cooldownSec: 1.32,
  },
  bombBot: {
    hp: 52,
    speed: 2.8,
    radius: 0.42,
    sightDist: 13,
    attackRange: 1.25,
    windupSec: 0.16,
    cooldownSec: 0.5,
  },
  turret: {
    hp: 125,
    speed: 0,
    radius: 0.46,
    sightDist: 15,
    attackRange: 14.5,
    windupSec: 0.36,
    cooldownSec: 1.35,
  },
  bossWarden: {
    hp: 560,
    speed: 1.45,
    radius: 0.75,
    sightDist: 20,
    attackRange: 18,
    windupSec: 0.34,
    cooldownSec: 1.15,
  },
  bossColossus: {
    hp: 760,
    speed: 1.35,
    radius: 0.78,
    sightDist: 20,
    attackRange: 18,
    windupSec: 0.34,
    cooldownSec: 1.1,
  },
  bossCryo: {
    hp: 920,
    speed: 1.55,
    radius: 0.76,
    sightDist: 22,
    attackRange: 20,
    windupSec: 0.3,
    cooldownSec: 1.02,
  },
  bossOverlord: {
    hp: 1250,
    speed: 1.5,
    radius: 0.82,
    sightDist: 24,
    attackRange: 22,
    windupSec: 0.3,
    cooldownSec: 0.95,
  },
};

export function computeSectorRank(
  stats: SectorRunStats,
  parTimeSec: number
): 'S' | 'A' | 'B' | 'C' {
  const killPct =
    stats.totalEnemies > 0 ? stats.kills / stats.totalEnemies : 1;
  const secretPct =
    stats.totalSecrets > 0 ? stats.secretsFound / stats.totalSecrets : 1;
  const underPar = stats.elapsedSec <= parTimeSec;

  let pts = 0;
  if (killPct >= 0.99) pts += 40;
  else if (killPct >= 0.8) pts += 30;
  else if (killPct >= 0.55) pts += 18;
  else pts += 8;

  if (secretPct >= 0.99) pts += 25;
  else if (secretPct >= 0.5) pts += 14;

  if (underPar) pts += 25;
  else if (stats.elapsedSec <= parTimeSec * 1.35) pts += 15;
  else pts += 6;

  if (stats.damageTaken <= 40) pts += 10;
  else if (stats.damageTaken <= 100) pts += 5;

  if (pts >= 88) return 'S';
  if (pts >= 68) return 'A';
  if (pts >= 45) return 'B';
  return 'C';
}

export const SAVE_STORAGE_KEY = 'aegis_vault_save_v2';

export const DEFAULT_SAVE: SaveData = {
  unlockedLevelIdx: 0,
  records: {},
  settings: {
    difficulty: 'agent',
    musicMode: 'metal',
    sensitivity: 1.0,
    masterVolume: 0.8,
    musicVolume: 0.45,
    sfxVolume: 0.7,
    showMinimap: true,
    scanlines: true,
    fovScale: 0.66,
  },
};

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const rawMode = parsed.settings?.musicMode;
    const validMode =
      rawMode === 'metal' || rawMode === 'cheerful' || rawMode === 'synth'
        ? rawMode
        : DEFAULT_SAVE.settings.musicMode;
    return {
      unlockedLevelIdx: Math.max(0, Math.min(11, parsed.unlockedLevelIdx ?? 0)),
      records: parsed.records ?? {},
      settings: {
        ...DEFAULT_SAVE.settings,
        ...(parsed.settings ?? {}),
        musicMode: validMode,
      },
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function persistSaveData(save: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore storage quota failures
  }
}
