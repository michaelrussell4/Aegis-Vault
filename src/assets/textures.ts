import type { BiomeId, BiomePalette, BiomeTextureSet } from '../types';

export const TEX_SIZE = 64;

export function packRGBA(r: number, g: number, b: number, a = 255): number {
  return (
    ((a & 0xff) << 24) |
    ((b & 0xff) << 16) |
    ((g & 0xff) << 8) |
    (r & 0xff)
  ) >>> 0;
}

export const BIOME_PALETTES: Record<BiomeId, BiomePalette> = {
  vault: {
    id: 'vault',
    label: 'EP I // SECURITY VAULT',
    fogR: 6,
    fogG: 12,
    fogB: 22,
    accentHex: '#00f5d4',
    ceilGlowR: 0,
    ceilGlowG: 225,
    ceilGlowB: 210,
  },
  foundry: {
    id: 'foundry',
    label: 'EP II // REACTOR FOUNDRY',
    fogR: 22,
    fogG: 10,
    fogB: 4,
    accentHex: '#ff9e00',
    ceilGlowR: 255,
    ceilGlowG: 145,
    ceilGlowB: 25,
  },
  cryo: {
    id: 'cryo',
    label: 'EP III // CRYO-NEURAL LABS',
    fogR: 4,
    fogG: 16,
    fogB: 28,
    accentHex: '#38bdf8',
    ceilGlowR: 80,
    ceilGlowG: 225,
    ceilGlowB: 255,
  },
  citadel: {
    id: 'citadel',
    label: 'EP IV // APEX CITADEL',
    fogR: 16,
    fogG: 4,
    fogB: 14,
    accentHex: '#ff2e63',
    ceilGlowR: 255,
    ceilGlowG: 45,
    ceilGlowB: 100,
  },
};

function hashNoise(x: number, y: number, seed = 1): number {
  const n = Math.imul(x * 374761393 + y * 668265263 + seed * 1442695041, 1274126177);
  return ((n ^ (n >>> 13)) & 15) - 7;
}

function clamp(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function makeWallSet(biome: BiomeId): Record<number, Uint32Array> {
  const walls: Record<number, Uint32Array> = {};
  const pal = BIOME_PALETTES[biome];

  // Biome base tint profiles
  const hullBase =
    biome === 'vault'
      ? [64, 82, 102]
      : biome === 'foundry'
        ? [82, 64, 52]
        : biome === 'cryo'
          ? [68, 96, 124]
          : [48, 38, 56];

  const trimCol =
    biome === 'vault'
      ? [0, 235, 205]
      : biome === 'foundry'
        ? [255, 165, 20]
        : biome === 'cryo'
          ? [95, 235, 255]
          : [255, 55, 105];

  for (let t = 1; t <= 9; t++) {
    const data = new Uint32Array(TEX_SIZE * TEX_SIZE);
    for (let y = 0; y < TEX_SIZE; y++) {
      for (let x = 0; x < TEX_SIZE; x++) {
        const border = x < 2 || x > 61 || y < 2 || y > 61;
        const innerBevel = x === 2 || x === 61 || y === 2 || y === 61;
        const n = hashNoise(x, y, t + biome.length * 7);
        let r = hullBase[0] + n;
        let g = hullBase[1] + n;
        let b = hullBase[2] + n;

        if (t === 1) {
          // Primary Beveled Armor Hull with Rivets & Recessed Seam
          if (border) {
            r = 18;
            g = 24;
            b = 32;
          } else if (innerBevel) {
            r += 24;
            g += 28;
            b += 34;
          }
          if (y === 32 || x === 32) {
            r -= 28;
            g -= 30;
            b -= 32;
          }
          // Glowing corner diodes
          if ((x === 6 || x === 57) && (y === 6 || y === 57)) {
            r = trimCol[0];
            g = trimCol[1];
            b = trimCol[2];
          }
          // Horizontal vent louvres at bottom
          if (x >= 14 && x <= 49 && y >= 42 && y <= 54 && y % 3 === 0) {
            r = 16;
            g = 20;
            b = 26;
          }
          // Status pulse bar at top
          if (x >= 22 && x <= 41 && y >= 10 && y <= 13) {
            r = (trimCol[0] * 0.85) | 0;
            g = (trimCol[1] * 0.85) | 0;
            b = (trimCol[2] * 0.85) | 0;
          }
        } else if (t === 2) {
          // Biome Architectural Secondary Wall (Brick / Furnace Plate / Server Rack / Obsidian Trim)
          if (biome === 'cryo') {
            // Glowing Ice-Lab Server Rack with blinking LEDs & frosted rails
            r = 36 + n;
            g = 58 + n;
            b = 88 + n;
            if (x < 6 || x > 57 || y < 4 || y > 59) {
              r = 95;
              g = 148;
              b = 185;
            } else if (x === 6 || x === 57) {
              r = 80;
              g = 235;
              b = 255;
            } else if (y % 6 === 0) {
              r = 16;
              g = 28;
              b = 42;
            } else if (x >= 12 && x <= 51 && y % 6 === 3 && x % 4 === 0) {
              const hot = ((x * 7 + y * 13) & 7) === 0;
              r = hot ? 255 : 70;
              g = hot ? 225 : 240;
              b = hot ? 95 : 255;
            }
          } else if (biome === 'citadel') {
            // Carved Obsidian Monolith with Gold Filigree
            const panel = (y >> 4) & 1;
            const seamX = (x + panel * 16) & 31;
            const mortar = (y & 15) === 0 || seamX === 0;
            r = mortar ? 14 : 36 + n;
            g = mortar ? 10 : 26 + n;
            b = mortar ? 20 : 44 + n;
            if (y === 8 || y === 55) {
              r = 225;
              g = 175;
              b = 45;
            }
            if (x >= 28 && x <= 35 && y >= 24 && y <= 39) {
              r = 210;
              g = 35;
              b = 85;
            }
          } else {
            // Reinforced Masonry / Blast Plates
            const row = y >> 3;
            const bx = (x + (row & 1) * 16) & 31;
            const mortar = (y & 7) === 0 || bx === 0;
            if (mortar) {
              r = 20;
              g = 22;
              b = 28;
            } else if (biome === 'foundry') {
              r = 104 + n;
              g = 62 + n;
              b = 44 + n;
            } else {
              r = 78 + n;
              g = 86 + n;
              b = 98 + n;
            }
          }
        } else if (t === 3) {
          // Hazard / Accent Containment Wall
          const band = (x + y) >> 3;
          if (y >= 46 && y <= 56) {
            const stripe = band & 1;
            r = stripe ? 235 : 22;
            g = stripe ? 175 : 22;
            b = stripe ? 18 : 26;
          } else {
            r = hullBase[0] - 8 + n;
            g = hullBase[1] - 8 + n;
            b = hullBase[2] - 8 + n;
            if (border) {
              r = 18;
              g = 20;
              b = 26;
            }
            // Energy conduit band
            if (y >= 24 && y <= 31) {
              const core = y >= 26 && y <= 29;
              r = core ? trimCol[0] : (trimCol[0] * 0.4) | 0;
              g = core ? trimCol[1] : (trimCol[1] * 0.4) | 0;
              b = core ? trimCol[2] : (trimCol[2] * 0.4) | 0;
            }
          }
        } else if (t === 4) {
          // Standard Sliding Bulkhead Door with Viewport & Hydraulics
          r = 48 + n;
          g = 78 + n;
          b = 88 + n;
          if (x > 29 && x < 34) {
            r = 18;
            g = 28;
            b = 34;
          }
          if (border) {
            r = 20;
            g = 32;
            b = 40;
          }
          // Glowing cyan viewport grill
          if (y >= 16 && y <= 28 && x >= 14 && x <= 49) {
            if (x === 14 || x === 49 || y === 16 || y === 28 || x % 5 === 0) {
              r = 20;
              g = 30;
              b = 38;
            } else {
              r = 20;
              g = 220;
              b = 240;
            }
          }
          // Center lock indicator
          if (x >= 26 && x <= 37 && y >= 38 && y <= 46) {
            r = 0;
            g = 245;
            b = 180;
          }
        } else if (t === 5) {
          // Gold Clearance Door
          r = 148 + n;
          g = 112 + n;
          b = 24;
          if (border || x === 31 || x === 32) {
            r = 255;
            g = 215;
            b = 35;
          }
          if (x >= 20 && x <= 43 && y >= 20 && y <= 43) {
            const inner = x >= 26 && x <= 37 && y >= 26 && y <= 37;
            r = inner ? 48 : 255;
            g = inner ? 36 : 225;
            b = inner ? 8 : 55;
          }
        } else if (t === 6) {
          // Cyan Clearance Door
          r = 18;
          g = 118 + n;
          b = 158 + n;
          if (border || x === 31 || x === 32) {
            r = 65;
            g = 245;
            b = 255;
          }
          if (x >= 20 && x <= 43 && y >= 20 && y <= 43) {
            const inner = x >= 26 && x <= 37 && y >= 26 && y <= 37;
            r = inner ? 8 : 40;
            g = inner ? 34 : 245;
            b = inner ? 48 : 255;
          }
        } else if (t === 7) {
          // Secret Push-Wall (looks like Wall 1 with a subtle seam & tiny glowing corner hairline)
          r = hullBase[0] + n;
          g = hullBase[1] + n;
          b = hullBase[2] + n;
          if (border) {
            r = 22;
            g = 28;
            b = 38;
          } else if (innerBevel) {
            r += 20;
            g += 24;
            b += 30;
          }
          if (y === 32 || x === 32) {
            r -= 24;
            g -= 26;
            b -= 28;
          }
          // Subtle secret visual tell: faint emerald diagonal seam mark
          if ((x === 6 || x === 57) && (y === 6 || y === 57)) {
            r = 40;
            g = 255;
            b = 160;
          }
          if (x >= 26 && x <= 37 && y === 50) {
            r = 35;
            g = 220;
            b = 140;
          }
        } else if (t === 8) {
          // Extraction Elevator Switch Console
          r = 36 + n;
          g = 46 + n;
          b = 58 + n;
          if (border) {
            r = 18;
            g = 24;
            b = 32;
          }
          if (x >= 12 && x <= 51 && y >= 12 && y <= 51) {
            if (x <= 15 || x >= 48 || y <= 15 || y >= 48) {
              r = 250;
              g = 200;
              b = 30;
            } else if (x >= 20 && x <= 43 && y >= 18 && y <= 38) {
              // Glowing green chevron pad
              const dx = Math.abs(x - 31.5);
              const chev = Math.abs(y - (23 + dx * 0.7)) < 2.2;
              r = chev ? 220 : 12;
              g = chev ? 255 : 195;
              b = chev ? 235 : 95;
            } else {
              r = 24;
              g = 34;
              b = 42;
            }
          }
        } else if (t === 9) {
          // High-Voltage Plasma Conduit Pillar
          r = 34 + n;
          g = 42 + n;
          b = 54 + n;
          if (border) {
            r = 16;
            g = 20;
            b = 28;
          }
          if (x >= 21 && x <= 42) {
            const inner = x >= 27 && x <= 36;
            const pulse = y % 8 < 2;
            r = inner ? (pulse ? 255 : trimCol[0]) : (trimCol[0] * 0.55) | 0;
            g = inner ? (pulse ? 255 : trimCol[1]) : (trimCol[1] * 0.55) | 0;
            b = inner ? (pulse ? 255 : trimCol[2]) : (trimCol[2] * 0.55) | 0;
          }
        }

        data[y * TEX_SIZE + x] = packRGBA(clamp(r), clamp(g), clamp(b));
      }
    }
    walls[t] = data;
  }

  void pal;
  return walls;
}

function makeFloorTexture(biome: BiomeId): Uint32Array {
  const data = new Uint32Array(TEX_SIZE * TEX_SIZE);
  const base =
    biome === 'vault'
      ? [34, 42, 54]
      : biome === 'foundry'
        ? [44, 34, 28]
        : biome === 'cryo'
          ? [32, 48, 66]
          : [28, 22, 34];

  const accent = BIOME_PALETTES[biome];

  for (let y = 0; y < TEX_SIZE; y++) {
    for (let x = 0; x < TEX_SIZE; x++) {
      const n = hashNoise(x, y, 42);
      const seam = x === 0 || y === 0 || x === 32 || y === 32;
      const diamond = ((x + y) & 7) === 0 || ((x - y) & 7) === 0;
      let r = base[0] + (n >> 1) + (diamond ? 4 : 0);
      let g = base[1] + (n >> 1) + (diamond ? 5 : 0);
      let b = base[2] + (n >> 1) + (diamond ? 6 : 0);

      if (seam) {
        r -= 14;
        g -= 14;
        b -= 14;
      }

      // Corner tile rivets with tiny glowing micro-dot
      const tx = x & 31;
      const ty = y & 31;
      if ((tx === 4 || tx === 27) && (ty === 4 || ty === 27)) {
        r = (accent.ceilGlowR * 0.45 + 30) | 0;
        g = (accent.ceilGlowG * 0.45 + 30) | 0;
        b = (accent.ceilGlowB * 0.45 + 30) | 0;
      }

      data[y * TEX_SIZE + x] = packRGBA(clamp(r), clamp(g), clamp(b));
    }
  }
  return data;
}

function makeCeilingTexture(biome: BiomeId): Uint32Array {
  const data = new Uint32Array(TEX_SIZE * TEX_SIZE);
  const pal = BIOME_PALETTES[biome];
  const base =
    biome === 'vault'
      ? [18, 24, 34]
      : biome === 'foundry'
        ? [28, 18, 14]
        : biome === 'cryo'
          ? [16, 28, 42]
          : [18, 12, 22];

  for (let y = 0; y < TEX_SIZE; y++) {
    for (let x = 0; x < TEX_SIZE; x++) {
      const n = hashNoise(x, y, 91) >> 1;
      const beam = x < 4 || x > 59 || y < 4 || y > 59 || x === 32 || y === 32;
      let r = base[0] + n;
      let g = base[1] + n;
      let b = base[2] + n;

      if (beam) {
        r -= 8;
        g -= 8;
        b -= 8;
      }

      // Recessed overhead light panel in center of each ceiling tile
      if (x >= 20 && x <= 43 && y >= 22 && y <= 41) {
        const inner = x >= 24 && x <= 39 && y >= 26 && y <= 37;
        if (inner) {
          r = (pal.ceilGlowR * 0.72 + 45) | 0;
          g = (pal.ceilGlowG * 0.72 + 45) | 0;
          b = (pal.ceilGlowB * 0.72 + 45) | 0;
        } else {
          r = (pal.ceilGlowR * 0.28 + 14) | 0;
          g = (pal.ceilGlowG * 0.28 + 14) | 0;
          b = (pal.ceilGlowB * 0.28 + 14) | 0;
        }
      }

      data[y * TEX_SIZE + x] = packRGBA(clamp(r), clamp(g), clamp(b));
    }
  }
  return data;
}

export function generateAllBiomeTextures(): Record<BiomeId, BiomeTextureSet> {
  const biomes: BiomeId[] = ['vault', 'foundry', 'cryo', 'citadel'];
  const out = {} as Record<BiomeId, BiomeTextureSet>;
  for (const b of biomes) {
    out[b] = {
      walls: makeWallSet(b),
      floor: makeFloorTexture(b),
      ceiling: makeCeilingTexture(b),
      palette: BIOME_PALETTES[b],
    };
  }
  return out;
}
