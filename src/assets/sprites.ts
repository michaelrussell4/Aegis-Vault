import type { EnemyKind, SpriteKey } from '../types';
import { TEX_SIZE, packRGBA } from './textures';

function makeSprite(drawFn: (x: number, y: number) => number): Uint32Array {
  const data = new Uint32Array(TEX_SIZE * TEX_SIZE);
  for (let y = 0; y < TEX_SIZE; y++) {
    for (let x = 0; x < TEX_SIZE; x++) {
      data[y * TEX_SIZE + x] = drawFn(x, y) >>> 0;
    }
  }
  return data;
}

function addOutline(src: Uint32Array, outlineColor = packRGBA(14, 18, 26)): Uint32Array {
  const out = new Uint32Array(src);
  for (let y = 1; y < TEX_SIZE - 1; y++) {
    for (let x = 1; x < TEX_SIZE - 1; x++) {
      const idx = y * TEX_SIZE + x;
      if (src[idx] !== 0) continue;
      if (
        src[idx - 1] !== 0 ||
        src[idx + 1] !== 0 ||
        src[idx - TEX_SIZE] !== 0 ||
        src[idx + TEX_SIZE] !== 0
      ) {
        out[idx] = outlineColor;
      }
    }
  }
  return out;
}

function drawDroneFrame(frame: 0 | 1 | 2): Uint32Array {
  const bob = frame === 1 ? 2 : frame === 2 ? -1 : 0;
  const eyeGlow = frame === 2 ? packRGBA(255, 240, 80) : packRGBA(255, 50, 70);
  const jetLen = frame === 1 ? 47 : 44;

  return addOutline(
    makeSprite((x, y0) => {
      const y = y0 - bob;
      const dx = x - 32;
      const dy = y - 28;
      const dist = Math.hypot(dx, dy);

      // Upper antenna fins
      if (y >= 11 && y <= 17 && (Math.abs(dx) === 9 || Math.abs(dx) === 10)) {
        return y < 13 ? packRGBA(0, 235, 255) : packRGBA(95, 110, 128);
      }

      // Central armored sphere
      if (dist < 15) {
        if (dist < 5) return eyeGlow;
        if (dist < 8) return packRGBA(36, 16, 24);
        const shade = Math.max(70, 165 - dist * 4);
        if (dx + dy < -6) return packRGBA(shade + 30, shade + 35, shade + 45);
        return packRGBA(shade - 10, shade, shade + 14);
      }

      // Twin side thruster pods
      if (y >= 21 && y <= 37 && ((x >= 10 && x <= 17) || (x >= 47 && x <= 54))) {
        return x < 14 || x > 50 ? packRGBA(78, 92, 108) : packRGBA(112, 128, 145);
      }

      // Ion exhaust flames
      if (y > 37 && y <= jetLen && ((x >= 12 && x <= 15) || (x >= 49 && x <= 52))) {
        return (x + y + frame) % 2 === 0
          ? packRGBA(180, 255, 255)
          : packRGBA(0, 195, 255);
      }
      return 0;
    })
  );
}

function drawCrawlerFrame(frame: 0 | 1 | 2): Uint32Array {
  const legLift = frame === 1 ? -3 : 0;
  const mandibleHot = frame === 2;
  return addOutline(
    makeSprite((x, y) => {
      const dx = x - 32;
      const dy = y - 35;
      const dist = Math.hypot(dx, dy * 1.05);

      // 6 articulated spider legs (alternating phase)
      const absX = Math.abs(dx);
      if (absX >= 11 && absX <= 29) {
        const outerY = y - (absX > 20 ? legLift : -legLift);
        const upperStrut =
          outerY >= 26 && outerY <= 30 && absX >= 12 && absX <= 23;
        const midStrut =
          outerY >= 36 && outerY <= 40 && absX >= 14 && absX <= 28;
        const shin =
          absX >= 23 && absX <= 26 && y >= 28 + legLift && y <= 52;
        const outerShin =
          absX >= 27 && absX <= 29 && y >= 38 - legLift && y <= 57;
        if (upperStrut || midStrut || shin || outerShin) {
          return y > 49 ? packRGBA(0, 220, 255) : packRGBA(74, 88, 104);
        }
      }

      // Carapace dome
      if (dist < 13) {
        if (dist < 4.5 && y <= 36) {
          return mandibleHot ? packRGBA(255, 255, 110) : packRGBA(255, 45, 70);
        }
        if (dist < 7) return packRGBA(42, 22, 34);
        return y < 32 ? packRGBA(118, 134, 152) : packRGBA(76, 90, 106);
      }

      // Twin shock mandibles
      if (y >= 44 && y <= 55 && absX >= 3 && absX <= 8) {
        if (y >= 50 || mandibleHot) {
          return (x + y + frame) % 2 === 0
            ? packRGBA(180, 255, 255)
            : packRGBA(0, 210, 255);
        }
        return packRGBA(135, 150, 168);
      }
      return 0;
    })
  );
}

function drawGuardFrame(frame: 0 | 1 | 2): Uint32Array {
  const stepL = frame === 1 ? -3 : 0;
  const stepR = frame === 1 ? 0 : frame === 0 ? -2 : 0;
  const firing = frame === 2;
  return addOutline(
    makeSprite((x, y) => {
      // Head & Helmet
      if (y >= 9 && y <= 21 && x >= 23 && x <= 41) {
        if (y >= 13 && y <= 17 && x >= 25 && x <= 39) {
          return firing ? packRGBA(255, 255, 130) : packRGBA(255, 175, 20);
        }
        return x < 28 ? packRGBA(120, 136, 155) : packRGBA(86, 102, 120);
      }

      // Armored torso & reactor chest
      if (y > 21 && y <= 43 && x >= 18 && x <= 46) {
        const cdist = Math.hypot(x - 32, y - 31);
        if (cdist < 5) {
          return firing ? packRGBA(255, 255, 255) : packRGBA(0, 235, 255);
        }
        if (cdist < 7) return packRGBA(20, 50, 70);
        return x < 26 ? packRGBA(98, 114, 132) : packRGBA(68, 82, 98);
      }

      // Pauldrons & Plasma Carbine arm
      if (y >= 22 && y <= 41 && ((x >= 10 && x < 18) || (x > 46 && x <= 54))) {
        if (firing && x > 46 && y >= 28 && y <= 35) {
          return packRGBA(0, 245, 255);
        }
        return y < 28 ? packRGBA(108, 122, 138) : packRGBA(56, 68, 82);
      }

      // Hydraulic Legs
      if (x >= 20 && x <= 29 && y > 43 && y <= 59 + stepL) {
        return y > 54 + stepL ? packRGBA(36, 44, 54) : packRGBA(64, 76, 90);
      }
      if (x >= 35 && x <= 44 && y > 43 && y <= 59 + stepR) {
        return y > 54 + stepR ? packRGBA(36, 44, 54) : packRGBA(64, 76, 90);
      }
      return 0;
    })
  );
}

function drawEnforcerFrame(frame: 0 | 1 | 2): Uint32Array {
  const stepL = frame === 1 ? -3 : 0;
  const stepR = frame === 0 ? -3 : 0;
  const firing = frame === 2;
  return addOutline(
    makeSprite((x, y) => {
      // Heavy Legs
      if (x >= 14 && x <= 24 && y >= 45 && y <= 61 + stepL) {
        return y >= 55 + stepL ? packRGBA(34, 42, 54) : packRGBA(78, 90, 106);
      }
      if (x >= 40 && x <= 50 && y >= 45 && y <= 61 + stepR) {
        return y >= 55 + stepR ? packRGBA(34, 42, 54) : packRGBA(78, 90, 106);
      }

      // Armored Heavy Torso & Amber Reactor
      if (y >= 15 && y <= 45 && x >= 16 && x <= 48) {
        const cd = Math.hypot(x - 32, y - 30);
        if (cd < 6) return firing ? packRGBA(255, 255, 190) : packRGBA(255, 165, 20);
        if (cd < 8) return packRGBA(88, 42, 12);
        if (y === 18 || y === 42) return packRGBA(240, 170, 30);
        return x < 24 ? packRGBA(106, 120, 138) : packRGBA(76, 88, 104);
      }

      // Sensor Head
      if (y >= 7 && y <= 15 && x >= 24 && x <= 40) {
        if (y >= 10 && y <= 12 && x >= 26 && x <= 38) return packRGBA(255, 220, 50);
        return packRGBA(64, 76, 92);
      }

      // Dual Heavy Arm Cannons
      if (y >= 20 && y <= 48 && ((x >= 6 && x <= 14) || (x >= 50 && x <= 58))) {
        if (y >= 41) {
          return firing ? packRGBA(255, 240, 120) : packRGBA(0, 235, 255);
        }
        return packRGBA(50, 60, 74);
      }
      return 0;
    })
  );
}

function drawBombBotFrame(frame: 0 | 1 | 2): Uint32Array {
  const pulse = frame === 1 || frame === 2;
  return addOutline(
    makeSprite((x, y) => {
      const dx = x - 32;
      const dy = y - 38;
      const dist = Math.hypot(dx, dy);

      // Top Warning Strobe
      if (y >= 14 && y <= 24 && Math.abs(dx) <= 5) {
        if (y <= 20) {
          return pulse ? packRGBA(255, 245, 110) : packRGBA(255, 25, 55);
        }
        return packRGBA(78, 22, 28);
      }

      // Spherical Explosive Chassis with Hazard Chevron Belt
      if (dist < 15) {
        if (Math.abs(dy) <= 5) {
          const stripe = ((x + y + frame * 2) >> 2) & 1;
          return stripe ? packRGBA(255, 215, 20) : packRGBA(24, 24, 30);
        }
        if (dist < 5) return packRGBA(255, 95, 30);
        return packRGBA(94, 106, 122);
      }

      // Dual All-Terrain Treads
      if (y >= 44 && y <= 59 && ((x >= 11 && x <= 18) || (x >= 46 && x <= 53))) {
        return (y + frame) % 3 === 0 ? packRGBA(22, 24, 30) : packRGBA(56, 64, 76);
      }
      return 0;
    })
  );
}

function drawTurretFrame(frame: 0 | 1 | 2): Uint32Array {
  const recoil = frame === 2 ? 3 : 0;
  return addOutline(
    makeSprite((x, y) => {
      // Heavy Tripod Base
      if (y >= 46 && y <= 60) {
        if (x >= 11 && x <= 53 && y >= 54) return packRGBA(44, 54, 66);
        if (
          (x >= 16 && x <= 24) ||
          (x >= 40 && x <= 48) ||
          (x >= 29 && x <= 35)
        ) {
          return packRGBA(64, 76, 92);
        }
      }

      // Central Swivel Pod
      const dist = Math.hypot(x - 32, y - 36);
      if (dist < 14) {
        if (dist < 5) {
          return frame === 2 ? packRGBA(255, 255, 210) : packRGBA(0, 255, 225);
        }
        if (dist < 8) return packRGBA(18, 72, 86);
        return packRGBA(82, 96, 114);
      }

      // Twin Vertical Plasma Barrels
      if (
        y >= 11 + recoil &&
        y <= 32 &&
        ((x >= 21 && x <= 26) || (x >= 38 && x <= 43))
      ) {
        if (y <= 15 + recoil) {
          return frame === 2 ? packRGBA(255, 255, 180) : packRGBA(0, 240, 255);
        }
        return packRGBA(56, 68, 82);
      }
      return 0;
    })
  );
}

function drawBossFrame(
  kind: 'bossWarden' | 'bossColossus' | 'bossCryo' | 'bossOverlord',
  frame: 0 | 1 | 2
): Uint32Array {
  const firing = frame === 2;
  const hoverShift = frame === 1 ? 1 : 0;

  const palette =
    kind === 'bossWarden'
      ? {
          armor: [74, 92, 118],
          accent: [0, 235, 210],
          core: [255, 195, 30],
          visor: [0, 255, 240],
        }
      : kind === 'bossColossus'
        ? {
            armor: [110, 62, 46],
            accent: [255, 165, 20],
            core: [255, 80, 20],
            visor: [255, 225, 60],
          }
        : kind === 'bossCryo'
          ? {
              armor: [72, 108, 138],
              accent: [120, 240, 255],
              core: [210, 255, 255],
              visor: [90, 235, 255],
            }
          : {
              armor: [58, 44, 68],
              accent: [255, 45, 95],
              core: [255, 215, 45],
              visor: [255, 20, 75],
            };

  return addOutline(
    makeSprite((x, y0) => {
      const y = y0 - hoverShift;

      // Heavy Tracked Treads
      if (y >= 49 && y <= 62) {
        if ((x >= 6 && x <= 22) || (x >= 42 && x <= 58)) {
          return (x + y + frame) % 4 === 0
            ? packRGBA(28, 30, 38)
            : packRGBA(72, 80, 92);
        }
        if (x > 22 && x < 42 && y >= 53) return packRGBA(44, 52, 62);
      }

      // Crown / Shoulder Pods
      if (y >= 10 && y <= 24 && ((x >= 10 && x <= 20) || (x >= 44 && x <= 54))) {
        if (y >= 13 && y <= 17) {
          return packRGBA(palette.accent[0], palette.accent[1], palette.accent[2]);
        }
        return packRGBA(
          palette.armor[0] - 12,
          palette.armor[1] - 12,
          palette.armor[2] - 12
        );
      }

      // Main Citadel Torso & Core Furnace
      if (y >= 17 && y <= 49 && x >= 14 && x <= 50) {
        const cd = Math.hypot(x - 32, y - 33);
        if (cd < 7) {
          return firing
            ? packRGBA(255, 255, 235)
            : packRGBA(palette.core[0], palette.core[1], palette.core[2]);
        }
        if (cd < 9.5) {
          return packRGBA(palette.accent[0], palette.accent[1], palette.accent[2]);
        }
        if (x === 14 || x === 50 || y === 17 || y === 49) {
          return packRGBA(palette.accent[0], palette.accent[1], palette.accent[2]);
        }
        return packRGBA(palette.armor[0], palette.armor[1], palette.armor[2]);
      }

      // Boss Head & Visor
      if (y >= 6 && y <= 17 && x >= 23 && x <= 41) {
        if (y >= 10 && y <= 14 && x >= 25 && x <= 39) {
          return firing
            ? packRGBA(255, 255, 255)
            : packRGBA(palette.visor[0], palette.visor[1], palette.visor[2]);
        }
        return packRGBA(
          palette.armor[0] + 14,
          palette.armor[1] + 14,
          palette.armor[2] + 14
        );
      }

      // Twin Heavy Arm Cannons
      if (y >= 25 && y <= 46 && ((x >= 4 && x <= 13) || (x >= 51 && x <= 60))) {
        if (y >= 41) {
          return firing
            ? packRGBA(255, 255, 220)
            : packRGBA(palette.visor[0], palette.visor[1], palette.visor[2]);
        }
        return packRGBA(48, 56, 68);
      }
      return 0;
    })
  );
}

function makeOrb(core: number, mid: number, halo: number): Uint32Array {
  return makeSprite((x, y) => {
    const dist = Math.hypot(x - 32, y - 32);
    if (dist < 4.5) return packRGBA(255, 255, 255);
    if (dist < 8) return core;
    if (dist < 11.5) return mid;
    if (dist < 14 && ((x + y) & 1) === 0) return halo;
    return 0;
  });
}

function makeKeycard(
  edge: number,
  body: number,
  stripe: number,
  chip: number
): Uint32Array {
  return addOutline(
    makeSprite((x, y) => {
      if (x >= 18 && x <= 46 && y >= 24 && y <= 54) {
        if (x === 18 || x === 46 || y === 24 || y === 54) return edge;
        if (x + y >= 56 && x + y <= 60) return packRGBA(255, 255, 240);
        if (x >= 27 && x <= 37 && y >= 32 && y <= 41) {
          return (x + y) % 2 === 0 ? packRGBA(255, 255, 255) : chip;
        }
        if (y >= 45 && y <= 48) return stripe;
        return body;
      }
      return 0;
    })
  );
}

function makeWeaponCrate(accent: [number, number, number], glyph: 'scatter' | 'plasma' | 'rail'): Uint32Array {
  return addOutline(
    makeSprite((x, y) => {
      if (x >= 14 && x <= 50 && y >= 32 && y <= 56) {
        const border = x <= 16 || x >= 48 || y <= 34 || y >= 54;
        if (border) return packRGBA(accent[0], accent[1], accent[2]);
        // Center weapon silhouette icon
        const dx = x - 32;
        const dy = y - 44;
        if (glyph === 'scatter') {
          if (dy >= -3 && dy <= 2 && dx >= -11 && dx <= 11) {
            return packRGBA(255, 235, 130);
          }
          if (dy >= 2 && dy <= 6 && dx >= -10 && dx <= -4) {
            return packRGBA(210, 150, 40);
          }
        } else if (glyph === 'plasma') {
          if (Math.hypot(dx, dy) < 5) return packRGBA(230, 180, 255);
          if (Math.abs(dy) <= 2 && Math.abs(dx) <= 11) {
            return packRGBA(accent[0], accent[1], accent[2]);
          }
        } else {
          // Rail long barrel
          if (Math.abs(dy) <= 2 && Math.abs(dx) <= 13) {
            return packRGBA(180, 255, 255);
          }
          if (Math.abs(dx) <= 4 && Math.abs(dy) <= 5) {
            return packRGBA(accent[0], accent[1], accent[2]);
          }
        }
        return packRGBA(30, 40, 52);
      }
      return 0;
    })
  );
}

export function generateAllSprites(): Record<SpriteKey, Uint32Array> {
  const sprites = {} as Record<SpriteKey, Uint32Array>;

  const kinds: Array<{
    kind: EnemyKind;
    fn: (f: 0 | 1 | 2) => Uint32Array;
  }> = [
    { kind: 'drone', fn: drawDroneFrame },
    { kind: 'crawler', fn: drawCrawlerFrame },
    { kind: 'guard', fn: drawGuardFrame },
    { kind: 'enforcer', fn: drawEnforcerFrame },
    { kind: 'bombBot', fn: drawBombBotFrame },
    { kind: 'turret', fn: drawTurretFrame },
    { kind: 'bossWarden', fn: (f) => drawBossFrame('bossWarden', f) },
    { kind: 'bossColossus', fn: (f) => drawBossFrame('bossColossus', f) },
    { kind: 'bossCryo', fn: (f) => drawBossFrame('bossCryo', f) },
    { kind: 'bossOverlord', fn: (f) => drawBossFrame('bossOverlord', f) },
  ];

  for (const { kind, fn } of kinds) {
    sprites[`${kind}_0`] = fn(0);
    sprites[`${kind}_1`] = fn(1);
    sprites[`${kind}_atk`] = fn(2);
  }

  // Projectiles
  sprites.orbCyan = makeOrb(
    packRGBA(0, 255, 240),
    packRGBA(0, 175, 255),
    packRGBA(40, 80, 210)
  );
  sprites.orbAmber = makeOrb(
    packRGBA(255, 220, 70),
    packRGBA(255, 130, 20),
    packRGBA(200, 45, 10)
  );
  sprites.orbFrost = makeOrb(
    packRGBA(185, 250, 255),
    packRGBA(75, 205, 255),
    packRGBA(40, 120, 220)
  );
  sprites.orbCrimson = makeOrb(
    packRGBA(255, 95, 145),
    packRGBA(255, 25, 75),
    packRGBA(160, 10, 55)
  );
  sprites.orbPlayer = makeOrb(
    packRGBA(225, 135, 255),
    packRGBA(170, 50, 255),
    packRGBA(0, 220, 255)
  );

  // Pickups
  sprites.keyGold = makeKeycard(
    packRGBA(255, 245, 165),
    packRGBA(230, 175, 20),
    packRGBA(90, 65, 12),
    packRGBA(255, 215, 0)
  );
  sprites.keyCyan = makeKeycard(
    packRGBA(205, 255, 255),
    packRGBA(0, 195, 235),
    packRGBA(10, 70, 95),
    packRGBA(0, 245, 255)
  );

  sprites.medkit = addOutline(
    makeSprite((x, y) => {
      const dx = x - 32;
      const dy = y - 41;
      if (Math.hypot(dx, dy * 0.85) > 14.5) return 0;
      if (y < 31 || y > 51) return packRGBA(85, 104, 122);
      const cx = Math.abs(dx);
      const cy = Math.abs(dy);
      if ((cx < 3 && cy < 7) || (cy < 3 && cx < 7)) return packRGBA(250, 255, 250);
      if ((cx < 4 && cy < 8) || (cy < 4 && cx < 8)) return packRGBA(0, 255, 175);
      return packRGBA(0, 170, 110);
    })
  );

  sprites.shieldBoost = addOutline(
    makeSprite((x, y) => {
      const dx = Math.abs(x - 32);
      const dy = y - 40;
      if (dy < -13 || dy > 14 || dx > 12 - Math.max(0, dy - 2) * 0.65) return 0;
      if (dy < -9 || dx > 10 - Math.max(0, dy - 2) * 0.6) {
        return packRGBA(120, 235, 255);
      }
      if (dx < 4 && Math.abs(dy) < 5) return packRGBA(255, 255, 255);
      return packRGBA(0, 155, 245);
    })
  );

  sprites.ammo = addOutline(
    makeSprite((x, y) => {
      const dx = x - 32;
      if (Math.abs(dx) <= 4 && y >= 24 && y < 28) return packRGBA(0, 235, 255);
      if (Math.abs(dx) <= 11 && y >= 28 && y <= 55) {
        if (y < 33 || y > 50) return packRGBA(64, 78, 94);
        const ly = y - 42;
        const isBolt =
          (ly >= -5 && ly <= -1 && Math.abs(dx + ly * 0.4) < 2.2) ||
          (ly >= 0 && ly <= 4 && Math.abs(dx - (ly - 2) * 0.4) < 2.0);
        if (isBolt) return packRGBA(255, 255, 255);
        return y % 4 === 0 ? packRGBA(210, 145, 0) : packRGBA(255, 210, 35);
      }
      return 0;
    })
  );

  sprites.pickupScatter = makeWeaponCrate([255, 195, 30], 'scatter');
  sprites.pickupPlasma = makeWeaponCrate([215, 70, 255], 'plasma');
  sprites.pickupRail = makeWeaponCrate([0, 245, 255], 'rail');

  // 4-Stage Short-Circuit / Energy Explosions
  sprites.explode_0 = makeSprite((x, y) => {
    const dx = x - 32;
    const dy = y - 32;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) return packRGBA(255, 255, 255);
    if (dist < 14) return packRGBA(255, 235, 75);
    if (dist < 20) return packRGBA(255, 130, 20);
    if (
      dist < 27 &&
      (Math.abs(dx) <= 2 ||
        Math.abs(dy) <= 2 ||
        Math.abs(dx - dy) <= 2 ||
        Math.abs(dx + dy) <= 2)
    ) {
      return packRGBA(0, 245, 255);
    }
    return 0;
  });

  sprites.explode_1 = makeSprite((x, y) => {
    const dist = Math.hypot(x - 32, y - 32);
    const n = (x * 47 + y * 23) & 15;
    if (dist < 10) return packRGBA(255, 255, 220);
    if (dist < 19) return packRGBA(255, 165 + n * 4, 25);
    if (dist < 26) return packRGBA(240 - n * 5, 75, 15);
    if (dist < 31 && (x + y) % 5 === 0) return packRGBA(0, 230, 255);
    return 0;
  });

  sprites.explode_2 = makeSprite((x, y) => {
    const dist = Math.hypot(x - 32, y - 32);
    const n = (x * 31 + y * 19) & 15;
    if (dist < 12) return packRGBA(255, 130, 20);
    if (dist < 22) return packRGBA(185 - n * 4, 55, 20);
    if (dist < 28) return packRGBA(65 + n * 2, 60, 72);
    if (dist < 31 && (x * 7 + y * 13) % 8 === 0) return packRGBA(255, 200, 30);
    return 0;
  });

  sprites.explode_3 = makeSprite((x, y) => {
    const dist = Math.hypot(x - 32, y - 32);
    const n = (x * 17 + y * 37) & 15;
    if (dist < 10) return packRGBA(120, 60, 20);
    if (dist < 25 && n > 6) return packRGBA(52 + n, 54 + n, 64 + n);
    if (dist < 29 && (x + y) % 10 === 0) return packRGBA(0, 215, 255);
    return 0;
  });

  return sprites;
}
