import { TEX_SIZE, packRGBA } from '../assets/textures';
import type {
  BiomeTextureSet,
  DoorState,
  DynamicLight,
  Entity,
  PlayerState,
  SpriteKey,
  TileType,
} from '../types';

export const RENDER_W = 480;
export const RENDER_H = 270;

export interface RayHit {
  hit: boolean;
  tile: TileType;
  dist: number;
  side: 0 | 1;
  wallX: number;
  mapX: number;
  mapY: number;
  x: number;
  y: number;
}

/**
 * Shared exact DDA raycaster against walls and recessed sliding doors.
 * Used for 3D rendering, hitscan weapons, and enemy line-of-sight.
 */
export function castRayDDA(
  mapGrid: TileType[][],
  mapSize: number,
  doors: Map<string, DoorState>,
  startX: number,
  startY: number,
  rayDirX: number,
  rayDirY: number,
  maxDist = 36
): RayHit {
  let mapX = Math.floor(startX);
  let mapY = Math.floor(startY);

  const deltaDistX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
  const deltaDistY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);

  let stepX = 1;
  let sideDistX = 0;
  if (rayDirX < 0) {
    stepX = -1;
    sideDistX = (startX - mapX) * deltaDistX;
  } else {
    stepX = 1;
    sideDistX = (mapX + 1 - startX) * deltaDistX;
  }

  let stepY = 1;
  let sideDistY = 0;
  if (rayDirY < 0) {
    stepY = -1;
    sideDistY = (startY - mapY) * deltaDistY;
  } else {
    stepY = 1;
    sideDistY = (mapY + 1 - startY) * deltaDistY;
  }

  let side: 0 | 1 = 0;
  for (let iter = 0; iter < 96; iter++) {
    if (sideDistX < sideDistY) {
      sideDistX += deltaDistX;
      mapX += stepX;
      side = 0;
    } else {
      sideDistY += deltaDistY;
      mapY += stepY;
      side = 1;
    }

    if (mapX < 0 || mapX >= mapSize || mapY < 0 || mapY >= mapSize) {
      return {
        hit: false,
        tile: 0,
        dist: maxDist,
        side,
        wallX: 0,
        mapX,
        mapY,
        x: startX + rayDirX * maxDist,
        y: startY + rayDirY * maxDist,
      };
    }

    const tile = mapGrid[mapY][mapX];
    if (tile <= 0) continue;

    if (tile === 4 || tile === 5 || tile === 6 || tile === 7) {
      const door = doors.get(`${mapX},${mapY}`);
      if (door) {
        if (door.offset >= 0.99) continue;
        if (door.isVertical && rayDirX !== 0) {
          const distToSlab = (mapX + 0.5 - startX) / rayDirX;
          if (distToSlab > 0.01 && distToSlab <= maxDist) {
            const hitY = startY + distToSlab * rayDirY;
            if (Math.floor(hitY) === mapY) {
              const u = hitY - mapY;
              if (u >= door.offset) {
                return {
                  hit: true,
                  tile,
                  dist: distToSlab,
                  side: 0,
                  wallX: u - door.offset,
                  mapX,
                  mapY,
                  x: startX + rayDirX * distToSlab,
                  y: hitY,
                };
              }
            }
          }
          continue;
        } else if (!door.isVertical && rayDirY !== 0) {
          const distToSlab = (mapY + 0.5 - startY) / rayDirY;
          if (distToSlab > 0.01 && distToSlab <= maxDist) {
            const hitX = startX + distToSlab * rayDirX;
            if (Math.floor(hitX) === mapX) {
              const u = hitX - mapX;
              if (u >= door.offset) {
                return {
                  hit: true,
                  tile,
                  dist: distToSlab,
                  side: 1,
                  wallX: u - door.offset,
                  mapX,
                  mapY,
                  x: hitX,
                  y: startY + rayDirY * distToSlab,
                };
              }
            }
          }
          continue;
        }
      }
    }

    const dist =
      side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
    if (dist > maxDist) {
      return {
        hit: false,
        tile: 0,
        dist: maxDist,
        side,
        wallX: 0,
        mapX,
        mapY,
        x: startX + rayDirX * maxDist,
        y: startY + rayDirY * maxDist,
      };
    }

    let wallX =
      side === 0 ? startY + dist * rayDirY : startX + dist * rayDirX;
    wallX -= Math.floor(wallX);

    return {
      hit: true,
      tile,
      dist: Math.max(0.05, dist),
      side,
      wallX,
      mapX,
      mapY,
      x: startX + rayDirX * dist,
      y: startY + rayDirY * dist,
    };
  }

  return {
    hit: false,
    tile: 0,
    dist: maxDist,
    side,
    wallX: 0,
    mapX,
    mapY,
    x: startX + rayDirX * maxDist,
    y: startY + rayDirY * maxDist,
  };
}

export class RaycasterRenderer {
  private ctx: CanvasRenderingContext2D;
  private imgData: ImageData;
  private buf32: Uint32Array;
  public readonly zBuffer = new Float64Array(RENDER_W);

  constructor(private canvas: HTMLCanvasElement) {
    this.canvas.width = RENDER_W;
    this.canvas.height = RENDER_H;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable on game canvas');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.imgData = this.ctx.createImageData(RENDER_W, RENDER_H);
    this.buf32 = new Uint32Array(this.imgData.data.buffer);
  }

  renderWorld(params: {
    player: PlayerState;
    mapGrid: TileType[][];
    mapSize: number;
    doors: Map<string, DoorState>;
    entities: Entity[];
    textures: BiomeTextureSet;
    sprites: Record<SpriteKey, Uint32Array>;
    lights: DynamicLight[];
    muzzleFlash: number;
    walkTimer: number;
  }): Entity[] {
    const {
      player,
      mapGrid,
      mapSize,
      doors,
      entities,
      textures,
      sprites,
      lights,
      muzzleFlash,
      walkTimer,
    } = params;

    const pal = textures.palette;
    const fr = pal.fogR;
    const fg = pal.fogG;
    const fb = pal.fogB;
    const halfH = RENDER_H >> 1;
    const flashBoost = muzzleFlash > 0 ? 1 + muzzleFlash * 6.5 : 1.0;

    // ----------------------------------------------------------------------
    // 1. Perspective-Correct Textured Floor & Ceiling Casting
    // ----------------------------------------------------------------------
    const rayDirX0 = player.dirX - player.planeX;
    const rayDirY0 = player.dirY - player.planeY;
    const rayDirX1 = player.dirX + player.planeX;
    const rayDirY1 = player.dirY + player.planeY;
    const stepDiffX = (rayDirX1 - rayDirX0) / RENDER_W;
    const stepDiffY = (rayDirY1 - rayDirY0) / RENDER_W;
    const posZ = 0.5 * RENDER_H;

    const floorTex = textures.floor;
    const ceilTex = textures.ceiling;
    const buf = this.buf32;

    for (let y = halfH + 1; y < RENDER_H; y++) {
      const p = y - halfH;
      const rowDist = posZ / p;
      const fog = Math.min(1, (1.42 * flashBoost) / (1 + rowDist * 0.2));
      const invFog = 1 - fog;

      let floorX = player.x + rowDist * rayDirX0;
      let floorY = player.y + rowDist * rayDirY0;
      const floorStepX = rowDist * stepDiffX;
      const floorStepY = rowDist * stepDiffY;

      const rowFloorOffset = y * RENDER_W;
      const rowCeilOffset = (RENDER_H - y - 1) * RENDER_W;

      for (let x = 0; x < RENDER_W; x++) {
        const tx = Math.floor(floorX * TEX_SIZE) & (TEX_SIZE - 1);
        const ty = Math.floor(floorY * TEX_SIZE) & (TEX_SIZE - 1);
        floorX += floorStepX;
        floorY += floorStepY;

        const texIdx = ty * TEX_SIZE + tx;

        const fCol = floorTex[texIdx];
        const fR = (((fCol & 0xff) * fog + fr * invFog) | 0) & 0xff;
        const fG = ((((fCol >> 8) & 0xff) * fog + fg * invFog) | 0) & 0xff;
        const fB = ((((fCol >> 16) & 0xff) * fog + fb * invFog) | 0) & 0xff;
        buf[rowFloorOffset + x] =
          (255 << 24) | (fB << 16) | (fG << 8) | fR;

        const cCol = ceilTex[texIdx];
        const cR = (((cCol & 0xff) * fog + fr * invFog) | 0) & 0xff;
        const cG = ((((cCol >> 8) & 0xff) * fog + fg * invFog) | 0) & 0xff;
        const cB = ((((cCol >> 16) & 0xff) * fog + fb * invFog) | 0) & 0xff;
        buf[rowCeilOffset + x] =
          (255 << 24) | (cB << 16) | (cG << 8) | cR;
      }
    }

    // Horizon seam line
    const horizonCol = packRGBA(fr, fg, fb);
    buf.fill(horizonCol, halfH * RENDER_W, (halfH + 1) * RENDER_W);

    // ----------------------------------------------------------------------
    // 2. Textured Walls & Sliding Doors with Dynamic Point Lights
    // ----------------------------------------------------------------------
    for (let x = 0; x < RENDER_W; x++) {
      const cameraX = (2 * x) / RENDER_W - 1;
      const rayDirX = player.dirX + player.planeX * cameraX;
      const rayDirY = player.dirY + player.planeY * cameraX;

      const hit = castRayDDA(
        mapGrid,
        mapSize,
        doors,
        player.x,
        player.y,
        rayDirX,
        rayDirY,
        36
      );

      this.zBuffer[x] = hit.dist;
      const lineHeight = Math.max(1, (RENDER_H / hit.dist) | 0);
      let drawStart = ((-lineHeight) >> 1) + halfH;
      let drawEnd = (lineHeight >> 1) + halfH;
      if (drawStart < 0) drawStart = 0;
      if (drawEnd >= RENDER_H) drawEnd = RENDER_H - 1;

      let texX = (hit.wallX * TEX_SIZE) | 0;
      if (
        (hit.side === 0 && rayDirX > 0) ||
        (hit.side === 1 && rayDirY < 0)
      ) {
        texX = TEX_SIZE - texX - 1;
      }
      texX &= TEX_SIZE - 1;

      const tex = textures.walls[hit.tile] || textures.walls[1];
      const step = TEX_SIZE / lineHeight;
      let texPos = (drawStart - halfH + (lineHeight >> 1)) * step;

      const sideShade = hit.side === 1 ? 0.74 : 1.0;
      const baseFog =
        Math.min(1.0, (1.42 * flashBoost) / (1 + hit.dist * 0.145)) *
        sideShade;

      // Dynamic light boost at wall hit position
      let addR = 0;
      let addG = 0;
      let addB = 0;
      for (let li = 0; li < lights.length; li++) {
        const L = lights[li];
        const ldx = hit.x - L.x;
        const ldy = hit.y - L.y;
        const dSq = ldx * ldx + ldy * ldy;
        const rSq = L.radius * L.radius;
        if (dSq < rSq) {
          const att = (1 - Math.sqrt(dSq) / L.radius) * L.intensity;
          addR += L.r * att;
          addG += L.g * att;
          addB += L.b * att;
        }
      }

      const invFog = 1 - baseFog;
      for (let y = drawStart; y <= drawEnd; y++) {
        const texY = (texPos | 0) & (TEX_SIZE - 1);
        texPos += step;
        const c = tex[texY * TEX_SIZE + texX];
        let r = (c & 0xff) * baseFog + fr * invFog + addR;
        let g = ((c >> 8) & 0xff) * baseFog + fg * invFog + addG;
        let b = ((c >> 16) & 0xff) * baseFog + fb * invFog + addB;
        if (r > 255) r = 255;
        if (g > 255) g = 255;
        if (b > 255) b = 255;
        buf[y * RENDER_W + x] =
          (255 << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
      }
    }

    // ----------------------------------------------------------------------
    // 3. Z-Buffered Animated Sprites & Pickups
    // ----------------------------------------------------------------------
    const activeEntities = entities.filter((e) => e.active);
    for (const e of activeEntities) {
      e.distSq = (player.x - e.x) ** 2 + (player.y - e.y) ** 2;
    }
    activeEntities.sort((a, b) => (b.distSq ?? 0) - (a.distSq ?? 0));

    const det = player.planeX * player.dirY - player.dirX * player.planeY;
    const invDet = Math.abs(det) > 1e-6 ? 1.0 / det : 1.0;

    for (const ent of activeEntities) {
      const sx = ent.x - player.x;
      const sy = ent.y - player.y;
      const tx = invDet * (player.dirY * sx - player.dirX * sy);
      const ty = invDet * (-player.planeY * sx + player.planeX * sy);
      if (ty <= 0.14) continue;

      const screenX = ((RENDER_W >> 1) * (1 + tx / ty)) | 0;
      const isBoss = ent.type === 'boss';
      const scale = isBoss
        ? ent.isDying
          ? 1.85
          : 1.55
        : ent.isDying
          ? 1.32
          : ent.type === 'projectile'
            ? 0.55
            : 1.0;

      const sprH = Math.max(1, (RENDER_H / ty) * scale) | 0;
      const sprW = sprH;

      let vOffset = 0;
      if (ent.type === 'pickup') {
        vOffset =
          (Math.sin(walkTimer * 0.25 + ent.x * 3.1 + ent.y * 2.3) *
            (sprH * 0.1)) |
          0;
      }

      let startY = ((-sprH) >> 1) + halfH + vOffset;
      let endY = (sprH >> 1) + halfH + vOffset;
      if (startY < 0) startY = 0;
      if (endY >= RENDER_H) endY = RENDER_H - 1;

      let startX = ((-sprW) >> 1) + screenX;
      let endX = (sprW >> 1) + screenX;
      if (startX < 0) startX = 0;
      if (endX >= RENDER_W) endX = RENDER_W - 1;

      // Grounded shadow beneath physical actors & pickups
      if (ent.type !== 'projectile' && !ent.isDying) {
        const shH = Math.max(2, (sprH * 0.06) | 0);
        const shW = (sprW * 0.36) | 0;
        const shY = Math.min(RENDER_H - 2, halfH + (sprH >> 1) + vOffset - 1);
        for (let py = shY - shH; py <= shY + shH; py++) {
          if (py <= halfH || py >= RENDER_H) continue;
          for (let px = screenX - shW; px <= screenX + shW; px++) {
            if (px < 0 || px >= RENDER_W || ty >= this.zBuffer[px]) continue;
            const idx = py * RENDER_W + px;
            const c = buf[idx];
            const dr = ((c & 0xff) * 0.56) | 0;
            const dg = (((c >> 8) & 0xff) * 0.56) | 0;
            const db = (((c >> 16) & 0xff) * 0.56) | 0;
            buf[idx] = (255 << 24) | (db << 16) | (dg << 8) | dr;
          }
        }
      }

      const sprData = sprites[ent.sprite] || sprites.drone_0;
      const fog = Math.min(1.0, (1.45 * flashBoost) / (1 + ty * 0.14));
      const invFog = 1 - fog;
      const isGlowing = ent.isDying || ent.type === 'projectile';

      for (let stripe = startX; stripe <= endX; stripe++) {
        if (ty >= this.zBuffer[stripe]) continue;
        const texX =
          (((stripe - ((-sprW >> 1) + screenX)) * TEX_SIZE) / sprW) | 0;
        if (texX < 0 || texX >= TEX_SIZE) continue;

        for (let y = startY; y <= endY; y++) {
          const d = (y - vOffset) * 256 - RENDER_H * 128 + sprH * 128;
          const texY = (((d * TEX_SIZE) / sprH) / 256) | 0;
          if (texY < 0 || texY >= TEX_SIZE) continue;
          const c = sprData[texY * TEX_SIZE + texX];
          if (c === 0) continue;

          if (isGlowing) {
            buf[y * RENDER_W + stripe] = c;
          } else if (ent.hitFlash > 0) {
            buf[y * RENDER_W + stripe] = packRGBA(255, 255, 255);
          } else {
            let r = (c & 0xff) * fog + fr * invFog;
            let g = ((c >> 8) & 0xff) * fog + fg * invFog;
            let b = ((c >> 16) & 0xff) * fog + fb * invFog;
            if (ent.telegraph) {
              r = Math.min(255, r + 65);
              g = Math.min(255, g + 30);
            }
            buf[y * RENDER_W + stripe] =
              (255 << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
          }
        }
      }
    }

    this.ctx.putImageData(this.imgData, 0, 0);
    return activeEntities;
  }
}
