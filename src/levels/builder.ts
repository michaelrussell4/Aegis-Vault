import type {
  BiomeId,
  BlueprintEntity,
  EnemyKind,
  LevelDef,
  LevelSpawn,
  PickupKind,
  TileType,
} from '../types';

export const MAP_SIZE = 28;

export interface LevelMeta {
  id: number;
  code: string;
  episode: number;
  episodeTitle: string;
  name: string;
  subtitle: string;
  biome: BiomeId;
  parTimeSec: number;
  bossName?: string;
}

const WALL_CHARS: Record<string, TileType> = {
  '#': 1,
  '=': 2,
  '!': 3,
  D: 4,
  G: 5,
  C: 6,
  S: 7,
  X: 8,
  P: 9,
  '.': 0,
};

const SPAWN_DIRS: Record<string, { dirX: number; dirY: number }> = {
  '@': { dirX: 0, dirY: -1 },
  '^': { dirX: 0, dirY: -1 },
  v: { dirX: 0, dirY: 1 },
  '<': { dirX: -1, dirY: 0 },
  '>': { dirX: 1, dirY: 0 },
};

const PICKUP_CHARS: Record<string, PickupKind> = {
  g: 'keyGold',
  c: 'keyCyan',
  h: 'medkit',
  b: 'shieldBoost',
  a: 'ammo',
  '2': 'pickupScatter',
  '3': 'pickupPlasma',
  '4': 'pickupRail',
};

const ENEMY_CHARS: Record<
  string,
  { type: 'enemy' | 'turret' | 'boss'; kind: EnemyKind }
> = {
  d: { type: 'enemy', kind: 'drone' },
  k: { type: 'enemy', kind: 'crawler' },
  s: { type: 'enemy', kind: 'guard' },
  e: { type: 'enemy', kind: 'enforcer' },
  o: { type: 'enemy', kind: 'bombBot' },
  t: { type: 'turret', kind: 'turret' },
  W: { type: 'boss', kind: 'bossWarden' },
  O: { type: 'boss', kind: 'bossColossus' },
  F: { type: 'boss', kind: 'bossCryo' },
  A: { type: 'boss', kind: 'bossOverlord' },
};

export function parseAsciiLevel(meta: LevelMeta, rows: string[]): LevelDef {
  if (rows.length !== MAP_SIZE) {
    throw new Error(
      `Level ${meta.code} (${meta.name}) expected ${MAP_SIZE} rows, got ${rows.length}`
    );
  }

  const map: TileType[][] = [];
  const entities: BlueprintEntity[] = [];
  let start: LevelSpawn | null = null;
  let secretCount = 0;
  let enemyCount = 0;
  let hasBoss = false;

  for (let y = 0; y < MAP_SIZE; y++) {
    const rowStr = rows[y];
    if (rowStr.length !== MAP_SIZE) {
      throw new Error(
        `Level ${meta.code} row ${y} expected length ${MAP_SIZE}, got ${rowStr.length}`
      );
    }
    const row: TileType[] = [];
    for (let x = 0; x < MAP_SIZE; x++) {
      const ch = rowStr[x];
      if (ch in WALL_CHARS) {
        const tile = WALL_CHARS[ch];
        row.push(tile);
        if (tile === 7) secretCount++;
      } else if (ch in SPAWN_DIRS) {
        if (start) {
          throw new Error(`Level ${meta.code} defines multiple player spawns`);
        }
        const d = SPAWN_DIRS[ch];
        start = { x: x + 0.5, y: y + 0.5, dirX: d.dirX, dirY: d.dirY };
        row.push(0);
      } else if (ch in PICKUP_CHARS) {
        row.push(0);
        entities.push({
          x: x + 0.5,
          y: y + 0.5,
          type: 'pickup',
          kind: PICKUP_CHARS[ch],
        });
      } else if (ch in ENEMY_CHARS) {
        row.push(0);
        const info = ENEMY_CHARS[ch];
        entities.push({
          x: x + 0.5,
          y: y + 0.5,
          type: info.type,
          kind: info.kind,
        });
        enemyCount++;
        if (info.type === 'boss') hasBoss = true;
      } else {
        throw new Error(
          `Level ${meta.code} has unknown ASCII tile '${ch}' at (${x},${y})`
        );
      }
    }
    map.push(row);
  }

  if (!start) {
    throw new Error(`Level ${meta.code} missing player spawn (@,^,v,<,>)`);
  }

  return {
    ...meta,
    size: MAP_SIZE,
    map,
    start,
    entities,
    secretCount,
    enemyCount,
    hasBoss,
  };
}

export interface VerificationResult {
  solvable: boolean;
  errors: string[];
  reachableFloorTiles: number;
  junctionCount: number;
  cycleCount: number;
  mapSignature: string;
}

/**
 * Verifies map integrity, labyrinthine topology (loops + branching junctions),
 * and full key-progression solvability using iterative BFS.
 */
export function verifyLevelSolvability(level: LevelDef): VerificationResult {
  const errors: string[] = [];
  const { map, size, start, entities } = level;

  // 1. Closed perimeter check
  for (let i = 0; i < size; i++) {
    if (map[0][i] === 0 || map[size - 1][i] === 0 || map[i][0] === 0 || map[i][size - 1] === 0) {
      errors.push(`Open border tile detected on edge index ${i}`);
      break;
    }
  }

  const startX = Math.floor(start.x);
  const startY = Math.floor(start.y);
  if (map[startY]?.[startX] !== 0) {
    errors.push(`Player spawn (${startX},${startY}) is not on floor tile 0`);
  }

  // Build entity lookup by grid cell
  const keysAt = new Map<string, Array<'gold' | 'cyan'>>();
  const exitCells: Array<[number, number]> = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (map[y][x] === 8) exitCells.push([x, y]);
    }
  }
  if (exitCells.length === 0) {
    errors.push('Missing Extraction Elevator Switch (tile 8 / X)');
  }

  for (const ent of entities) {
    const gx = Math.floor(ent.x);
    const gy = Math.floor(ent.y);
    if (map[gy]?.[gx] !== 0) {
      errors.push(`Entity ${ent.kind} at (${gx},${gy}) overlaps solid tile`);
    }
    if (ent.kind === 'keyGold') {
      const k = `${gx},${gy}`;
      keysAt.set(k, [...(keysAt.get(k) ?? []), 'gold']);
    } else if (ent.kind === 'keyCyan') {
      const k = `${gx},${gy}`;
      keysAt.set(k, [...(keysAt.get(k) ?? []), 'cyan']);
    }
  }

  // 2. Iterative key-progression BFS
  let hasGold = false;
  let hasCyan = false;
  let visited = new Set<string>();
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  const isPassable = (tile: TileType, g: boolean, c: boolean): boolean => {
    if (tile === 0 || tile === 4 || tile === 7) return true;
    if (tile === 5) return g;
    if (tile === 6) return c;
    return false;
  };

  for (let pass = 0; pass < 6; pass++) {
    const seen = new Set<string>([`${startX},${startY}`]);
    const queue: Array<[number, number]> = [[startX, startY]];
    let gainedKey = false;

    while (queue.length > 0) {
      const [cx, cy] = queue.shift()!;
      const cellKeys = keysAt.get(`${cx},${cy}`);
      if (cellKeys) {
        for (const ck of cellKeys) {
          if (ck === 'gold' && !hasGold) {
            hasGold = true;
            gainedKey = true;
          }
          if (ck === 'cyan' && !hasCyan) {
            hasCyan = true;
            gainedKey = true;
          }
        }
      }

      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
        const key = `${nx},${ny}`;
        if (seen.has(key)) continue;
        if (isPassable(map[ny][nx], hasGold, hasCyan)) {
          seen.add(key);
          queue.push([nx, ny]);
        }
      }
    }

    visited = seen;
    if (!gainedKey) break;
  }

  // Check exit switch is adjacent to at least one reachable cell
  const exitReachable = exitCells.some(([ex, ey]) =>
    dirs.some(([dx, dy]) => visited.has(`${ex + dx},${ey + dy}`))
  );
  if (!exitReachable) {
    errors.push('Extraction Exit Console (X) is not reachable with available key progression');
  }

  // Check every entity is reachable
  for (const ent of entities) {
    const key = `${Math.floor(ent.x)},${Math.floor(ent.y)}`;
    if (!visited.has(key)) {
      errors.push(`Unreachable entity ${ent.kind} at (${key})`);
    }
  }

  // 3. Labyrinth complexity metrics (reachable floor tiles, junctions >= 3 neighbors, cycles = E - V + 1)
  let reachableFloorTiles = 0;
  let junctionCount = 0;
  let edgeHalfCount = 0;
  for (const cell of visited) {
    const [cx, cy] = cell.split(',').map(Number);
    if (map[cy][cx] !== 0) continue;
    reachableFloorTiles++;
    let degree = 0;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (visited.has(`${nx},${ny}`)) {
        degree++;
        edgeHalfCount++;
      }
    }
    if (degree >= 3) junctionCount++;
  }
  const edges = Math.floor(edgeHalfCount / 2);
  const vertices = visited.size;
  const cycleCount = Math.max(0, edges - vertices + 1);

  const mapSignature = map.map((r) => r.join('')).join('|');

  return {
    solvable: errors.length === 0,
    errors,
    reachableFloorTiles,
    junctionCount,
    cycleCount,
    mapSignature,
  };
}
