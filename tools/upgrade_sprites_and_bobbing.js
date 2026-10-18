const fs = require('fs');

let raw = fs.readFileSync('index.html', 'utf8');
const hasCRLF = raw.includes('\r\n');
let html = raw.replace(/\r\n/g, '\n');

// 1. Upgrade pickup sprites (keyGold, keyCyan, medkit, ammo)
const oldPickupSprites = `  // Gold Keycard
  sprites.keyGold = makeSprite((x, y) => {
    if (x >= 22 && x <= 42 && y >= 28 && y <= 52) {
      if (y < 34 || (x + y) % 7 === 0) return packRGB(255, 235, 120);
      return packRGB(235, 185, 15);
    }
    return 0;
  });

  // Cyan Keycard
  sprites.keyCyan = makeSprite((x, y) => {
    if (x >= 22 && x <= 42 && y >= 28 && y <= 52) {
      if (y < 34 || (x + y) % 7 === 0) return packRGB(180, 255, 255);
      return packRGB(0, 200, 235);
    }
    return 0;
  });

  // Shield Repair Kit
  sprites.medkit = makeSprite((x, y) => {
    if (x >= 18 && x <= 46 && y >= 34 && y <= 56) {
      const cx = Math.abs(x - 32), cy = Math.abs(y - 45);
      if ((cx < 3 && cy < 8) || (cy < 3 && cx < 8)) return packRGB(0, 255, 170);
      return packRGB(220, 230, 235);
    }
    return 0;
  });

  // EMP Ammo Cell
  sprites.ammo = makeSprite((x, y) => {
    if (x >= 22 && x <= 42 && y >= 36 && y <= 56) {
      if (y > 42 && y < 50 && x > 25 && x < 39) return packRGB(255, 215, 0);
      return packRGB(50, 75, 95);
    }
    return 0;
  });`;

const newPickupSprites = `  // Gold Clearance Keycard (Beveled metallic security badge with microchip)
  sprites.keyGold = makeSprite((x, y) => {
    if (x >= 19 && x <= 45 && y >= 25 && y <= 55) {
      const border = (x === 19 || x === 45 || y === 25 || y === 55);
      if (border) return packRGB(255, 240, 160);
      // Diagonal holographic sheen
      const shine = (x + y >= 56 && x + y <= 60);
      if (shine) return packRGB(255, 255, 230);
      // Security microchip & circuits
      if (x >= 28 && x <= 36 && y >= 33 && y <= 41) {
        const chipBorder = (x === 28 || x === 36 || y === 33 || y === 41);
        if (chipBorder) return packRGB(70, 50, 10);
        return (x + y) % 2 === 0 ? packRGB(255, 255, 255) : packRGB(255, 215, 0);
      }
      // Magnetic data track
      if (y >= 46 && y <= 49) return packRGB(90, 70, 15);
      return packRGB(225, 175, 20);
    }
    return 0;
  });

  // Cyan Cryo Keycard (Crystalline access card with illuminated circuits)
  sprites.keyCyan = makeSprite((x, y) => {
    if (x >= 19 && x <= 45 && y >= 25 && y <= 55) {
      const border = (x === 19 || x === 45 || y === 25 || y === 55);
      if (border) return packRGB(200, 255, 255);
      const shine = (x + y >= 56 && x + y <= 60);
      if (shine) return packRGB(245, 255, 255);
      if (x >= 28 && x <= 36 && y >= 33 && y <= 41) {
        const chipBorder = (x === 28 || x === 36 || y === 33 || y === 41);
        if (chipBorder) return packRGB(10, 45, 65);
        return (x + y) % 2 === 0 ? packRGB(255, 255, 255) : packRGB(0, 229, 255);
      }
      if (y >= 46 && y <= 49) return packRGB(12, 70, 95);
      return packRGB(0, 190, 230);
    }
    return 0;
  });

  // Shield Repair Kit (Nanite Regeneration Capsule with glowing medical cross)
  sprites.medkit = makeSprite((x, y) => {
    const dx = x - 32, dy = y - 41;
    const dist = Math.hypot(dx, dy * 0.85);
    if (dist > 15) return 0;

    // Metallic protective caps
    if (y < 31 || y > 51) {
      const edge = (Math.abs(dx) > 11 || y === 26 || y === 56);
      return edge ? packRGB(28, 38, 48) : packRGB(85, 102, 120);
    }
    // Glowing emerald green nanite chamber
    if (Math.abs(dx) <= 12) {
      const cx = Math.abs(dx), cy = Math.abs(y - 41);
      // Bright white core of the cross
      if ((cx < 3 && cy < 7) || (cy < 3 && cx < 7)) return packRGB(245, 255, 250);
      // Luminous emerald cross border
      if ((cx < 4 && cy < 8) || (cy < 4 && cx < 8)) return packRGB(0, 255, 180);
      // Glowing nanite suspension fluid
      const bubble = ((x * 19 + y * 23) % 13 === 0);
      return bubble ? packRGB(120, 255, 210) : packRGB(0, 170, 105);
    }
    return packRGB(45, 55, 68);
  });

  // EMP Ammo Cell (Cylindrical battery with glowing plasma coil & lightning icon)
  sprites.ammo = makeSprite((x, y) => {
    const dx = x - 32, dy = y - 42;
    // Top terminal connector
    if (Math.abs(dx) <= 4 && y >= 24 && y < 28) return packRGB(0, 229, 255);

    // Battery chassis
    if (Math.abs(dx) <= 12 && y >= 28 && y <= 56) {
      // Chrome caps
      if (y < 33 || y > 51) {
        const shine = (dx >= -8 && dx <= -5);
        return shine ? packRGB(165, 180, 200) : packRGB(50, 60, 75);
      }
      // Glowing plasma core
      if (Math.abs(dx) <= 9) {
        const ly = y - 42;
        // Lightning bolt icon ⚡
        const isBolt = (ly === -5 && dx >= -2 && dx <= 2) ||
                       (ly === -4 && dx >= -1 && dx <= 3) ||
                       (ly === -3 && dx >= 0 && dx <= 4) ||
                       (ly === -2 && dx >= -3 && dx <= 4) ||
                       (ly === -1 && dx >= -4 && dx <= 1) ||
                       (ly === 0 && dx >= -3 && dx <= 0) ||
                       (ly === 1 && dx >= -2 && dx <= 1) ||
                       (ly === 2 && dx >= -1 && dx <= 0) ||
                       (ly === 3 && dx === 0);
        if (isBolt) return packRGB(255, 255, 255);
        // Golden plasma coil
        const rib = (y % 4 === 0);
        return rib ? packRGB(200, 140, 0) : packRGB(255, 205, 30);
      }
      return packRGB(36, 44, 55);
    }
    return 0;
  });`;

if (!html.includes(oldPickupSprites)) {
  console.error("Could not find oldPickupSprites in index.html");
  process.exit(1);
}
html = html.replace(oldPickupSprites, newPickupSprites);

// 2. Add floating bobbing to pickups in the 3D raycaster sprite pass
const oldSpriteDrawLoop = `    const spriteScreenX = ((SCREEN_W >> 1) * (1 + transformX / transformY)) | 0;
    const scale = ent.type === 'boss' ? (ent.isDying ? 1.85 : 1.55) : (ent.isDying ? 1.35 : 1.0);
    const spriteHeight = Math.abs((SCREEN_H / transformY * scale) | 0);
    const spriteWidth = spriteHeight;

    let drawStartY = ((-spriteHeight) >> 1) + (SCREEN_H >> 1);
    let drawEndY = (spriteHeight >> 1) + (SCREEN_H >> 1);`;

const newSpriteDrawLoop = `    const spriteScreenX = ((SCREEN_W >> 1) * (1 + transformX / transformY)) | 0;
    const scale = ent.type === 'boss' ? (ent.isDying ? 1.85 : 1.55) : (ent.isDying ? 1.35 : 1.0);
    const spriteHeight = Math.abs((SCREEN_H / transformY * scale) | 0);
    const spriteWidth = spriteHeight;

    // Hovering bob for floating item pickups
    let vOffset = 0;
    if (ent.type === 'keyGold' || ent.type === 'keyCyan' || ent.type === 'medkit' || ent.type === 'ammo') {
      vOffset = (Math.sin(walkTimer * 0.28 + ent.x * 3.5 + ent.y * 2.1) * (spriteHeight * 0.12)) | 0;
    }

    let drawStartY = ((-spriteHeight) >> 1) + (SCREEN_H >> 1) + vOffset;
    let drawEndY = (spriteHeight >> 1) + (SCREEN_H >> 1) + vOffset;`;

if (!html.includes(oldSpriteDrawLoop)) {
  console.error("Could not find oldSpriteDrawLoop in index.html");
  process.exit(1);
}
html = html.replace(oldSpriteDrawLoop, newSpriteDrawLoop);

if (hasCRLF) {
  html = html.replace(/\n/g, '\r\n');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully applied enhanced pickup artwork and hovering bobbing animation!');
