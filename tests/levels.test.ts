import { describe, expect, it } from 'vitest';
import { CAMPAIGN_LEVELS } from '../src/levels/campaign';
import { MAP_SIZE, verifyLevelSolvability } from '../src/levels/builder';

describe('Aegis Vault Campaign Labyrinths', () => {
  it('defines 12 unique 28x28 sectors across 4 episodes', () => {
    expect(CAMPAIGN_LEVELS).toHaveLength(12);
    const signatures = new Set<string>();

    for (const lvl of CAMPAIGN_LEVELS) {
      expect(lvl.size).toBe(MAP_SIZE);
      expect(lvl.map).toHaveLength(MAP_SIZE);
      const res = verifyLevelSolvability(lvl);
      signatures.add(res.mapSignature);
    }

    expect(signatures.size).toBe(12);
  });

  it('passes full key-progression BFS solvability and labyrinth complexity on every sector', () => {
    const allErrors: string[] = [];
    for (const lvl of CAMPAIGN_LEVELS) {
      const res = verifyLevelSolvability(lvl);
      for (const err of res.errors) {
        allErrors.push(`${lvl.code}: ${err}`);
      }
      if (res.reachableFloorTiles < 160) {
        allErrors.push(`${lvl.code}: reachableFloorTiles=${res.reachableFloorTiles} < 160`);
      }
      if (res.junctionCount < 8) {
        allErrors.push(`${lvl.code}: junctionCount=${res.junctionCount} < 8`);
      }
      if (res.cycleCount < 4) {
        allErrors.push(`${lvl.code}: cycleCount=${res.cycleCount} < 4`);
      }
    }
    expect(allErrors).toEqual([]);
  });

  it('places an episode boss on sectors 3, 6, 9, and 12', () => {
    const bossIndices = CAMPAIGN_LEVELS.map((l, idx) => (l.hasBoss ? idx : -1)).filter(
      (i) => i >= 0
    );
    expect(bossIndices).toEqual([2, 5, 8, 11]);
  });
});
