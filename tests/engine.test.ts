import { describe, expect, it } from 'vitest';
import { generateAllSprites } from '../src/assets/sprites';
import { generateAllBiomeTextures, TEX_SIZE } from '../src/assets/textures';
import { SoundEngine } from '../src/audio/soundEngine';
import { castRayDDA } from '../src/engine/raycaster';
import {
  computeSectorRank,
  DEFAULT_SAVE,
  DIFFICULTY_TABLE,
  ENEMY_STATS,
  WEAPONS,
} from '../src/engine/rules';
import type { DoorState, EnemyKind, TileType } from '../src/types';

function makeSimpleGrid(): TileType[][] {
  return [
    [1, 1, 1, 1, 1, 1],
    [1, 0, 0, 4, 0, 1],
    [1, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1],
  ];
}

describe('Aegis Vault Raycaster & Simulation Rules', () => {
  it('castRayDDA accurately detects walls, closed doors, and open doors', () => {
    const grid = makeSimpleGrid();
    const doors = new Map<string, DoorState>();
    doors.set('3,1', {
      x: 3,
      y: 1,
      type: 4,
      offset: 0,
      state: 'closed',
      timer: 0,
      isVertical: true,
    });

    // Ray looking east from (1.5, 1.5) hits closed door slab at x = 3.5 -> dist = 2.0
    const closedHit = castRayDDA(grid, 6, doors, 1.5, 1.5, 1, 0, 20);
    expect(closedHit.hit).toBe(true);
    expect(closedHit.tile).toBe(4);
    expect(closedHit.dist).toBeCloseTo(2.0, 2);

    // Open the door fully -> ray passes through to east wall at x = 5.0 -> dist = 3.5
    doors.get('3,1')!.offset = 1.0;
    const openHit = castRayDDA(grid, 6, doors, 1.5, 1.5, 1, 0, 20);
    expect(openHit.hit).toBe(true);
    expect(openHit.tile).toBe(1);
    expect(openHit.dist).toBeCloseTo(3.5, 2);

    // maxDist cap prevents hit when wall is beyond range
    const shortHit = castRayDDA(grid, 6, doors, 1.5, 1.5, 1, 0, 1.2);
    expect(shortHit.hit).toBe(false);
  });

  it('guarantees zero-cost infinite Pulse Blaster backup and balanced weapon specs', () => {
    expect(WEAPONS[1].cost).toBe(0);
    expect(WEAPONS[2].pellets).toBeGreaterThan(1);
    expect(WEAPONS[3].isProjectile).toBe(true);
    expect(WEAPONS[4].piercing).toBe(true);
    for (const id of [1, 2, 3, 4] as const) {
      expect(WEAPONS[id].dmg).toBeGreaterThan(0);
      expect(WEAPONS[id].cooldown).toBeGreaterThan(0);
    }
  });

  it('scales difficulty strictly Cadet < Agent < Veteran for threats', () => {
    expect(DIFFICULTY_TABLE.cadet.enemyHp).toBeLessThan(DIFFICULTY_TABLE.agent.enemyHp);
    expect(DIFFICULTY_TABLE.agent.enemyHp).toBeLessThan(DIFFICULTY_TABLE.veteran.enemyHp);
    expect(DIFFICULTY_TABLE.cadet.enemyDmg).toBeLessThan(DIFFICULTY_TABLE.agent.enemyDmg);
    expect(DIFFICULTY_TABLE.agent.enemyDmg).toBeLessThan(DIFFICULTY_TABLE.veteran.enemyDmg);
    expect(DIFFICULTY_TABLE.cadet.pickupBonus).toBeGreaterThan(
      DIFFICULTY_TABLE.veteran.pickupBonus
    );
  });

  it('grades sector runs accurately across S/A/B/C ranks', () => {
    expect(
      computeSectorRank(
        {
          elapsedSec: 75,
          kills: 10,
          totalEnemies: 10,
          secretsFound: 2,
          totalSecrets: 2,
          shotsFired: 40,
          shotsHit: 32,
          damageTaken: 15,
        },
        100
      )
    ).toBe('S');

    expect(
      computeSectorRank(
        {
          elapsedSec: 90,
          kills: 8,
          totalEnemies: 10,
          secretsFound: 1,
          totalSecrets: 2,
          shotsFired: 50,
          shotsHit: 30,
          damageTaken: 70,
        },
        100
      )
    ).toBe('A');

    expect(
      computeSectorRank(
        {
          elapsedSec: 250,
          kills: 1,
          totalEnemies: 10,
          secretsFound: 0,
          totalSecrets: 2,
          shotsFired: 50,
          shotsHit: 5,
          damageTaken: 180,
        },
        100
      )
    ).toBe('C');
  });

  it('generates valid 64x64 procedural textures and multi-frame sprites for all biomes and enemies', () => {
    const texSets = generateAllBiomeTextures();
    for (const biome of ['vault', 'foundry', 'cryo', 'citadel'] as const) {
      const set = texSets[biome];
      expect(set.floor).toHaveLength(TEX_SIZE * TEX_SIZE);
      expect(set.ceiling).toHaveLength(TEX_SIZE * TEX_SIZE);
      for (let t = 1; t <= 9; t++) {
        expect(set.walls[t]).toHaveLength(TEX_SIZE * TEX_SIZE);
        expect(set.walls[t].some((px) => px !== 0)).toBe(true);
      }
    }

    const sprites = generateAllSprites();
    const kinds = Object.keys(ENEMY_STATS) as EnemyKind[];
    for (const kind of kinds) {
      for (const suffix of ['_0', '_1', '_atk'] as const) {
        const key = `${kind}${suffix}` as keyof typeof sprites;
        expect(sprites[key]).toHaveLength(TEX_SIZE * TEX_SIZE);
        expect(sprites[key].some((px) => px !== 0)).toBe(true);
      }
    }
    for (const exp of ['explode_0', 'explode_1', 'explode_2', 'explode_3'] as const) {
      expect(sprites[exp].some((px) => px !== 0)).toBe(true);
    }
  });

  it('defaults soundtrack to metal and cycles cleanly across metal, cheerful, and synth', () => {
    expect(DEFAULT_SAVE.settings.musicMode).toBe('metal');
    const engine = new SoundEngine();
    expect(engine.getMusicMode()).toBe('metal');
    expect(engine.cycleBuiltInMusicMode()).toBe('cheerful');
    expect(engine.cycleBuiltInMusicMode()).toBe('synth');
    expect(engine.cycleBuiltInMusicMode()).toBe('metal');
    engine.setMusicMode('cheerful');
    expect(engine.getMusicMode()).toBe('cheerful');
  });
});
