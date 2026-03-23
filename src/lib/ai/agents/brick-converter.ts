/**
 * Converts BrickGPT/StableText2Brick text format directly to BrickForgeModel.
 *
 * BrickGPT format: each line is "HxW (x,y,z)" where:
 *   H = first horizontal dimension (studs), extends along BrickGPT X
 *   W = second horizontal dimension (studs), extends along BrickGPT Y
 *   Each brick is 1 brick tall (3 plates = 24 LDU)
 *   Z = vertical layer index
 *
 * Coordinate mapping: BrickGPT X → LDraw X, BrickGPT Y → LDraw Z, BrickGPT Z → LDraw Y
 *
 * BrickGPT uses exactly 8 standard brick sizes:
 *   1×1, 1×2, 1×4, 1×6, 1×8, 2×2, 2×4, 2×6
 *
 * LDraw parts have a native orientation where the first (smaller) dimension
 * is in X and the second (larger) is in Z. When a BrickGPT brick has the
 * larger dimension in X (H > W), we rotate 90° around Y.
 */

import type { BrickForgeModel, BrickForgePart } from '@/types/ldraw';
import type { VoxelCell, VoxelGrid } from '@/types/voxel';

const STUD_LDU = 20;
const BRICK_LDU = 24; // 1 brick = 3 plates × 8 LDU

const DEFAULT_COLOR = 4; // Red

/**
 * LDraw part lookup by normalized key "minxmax".
 * nativeW = smaller dimension (X at rotation 0)
 * nativeD = larger dimension (Z at rotation 0)
 */
const PART_MAP: Record<string, { partId: string; nativeW: number; nativeD: number }> = {
  '1x1': { partId: '3005', nativeW: 1, nativeD: 1 },
  '1x2': { partId: '3004', nativeW: 1, nativeD: 2 },
  '1x4': { partId: '3010', nativeW: 1, nativeD: 4 },
  '1x6': { partId: '3009', nativeW: 1, nativeD: 6 },
  '1x8': { partId: '3008', nativeW: 1, nativeD: 8 },
  '2x2': { partId: '3003', nativeW: 2, nativeD: 2 },
  '2x4': { partId: '3001', nativeW: 2, nativeD: 4 },
  '2x6': { partId: '2456', nativeW: 2, nativeD: 6 },
};

interface ParsedBrick {
  h: number;
  w: number;
  x: number;
  y: number;
  z: number;
}

function parseBrickLine(line: string): ParsedBrick | null {
  const match = line.trim().match(/^(\d+)x(\d+)\s*\((\d+),(\d+),(\d+)\)$/);
  if (!match) return null;
  return {
    h: parseInt(match[1], 10),
    w: parseInt(match[2], 10),
    x: parseInt(match[3], 10),
    y: parseInt(match[4], 10),
    z: parseInt(match[5], 10),
  };
}

/**
 * Convert BrickGPT text directly to BrickForgeModel.
 * Preserves exact brick structure with correct LDraw orientations.
 */
export function brickGptToModel(bricksText: string, color: number = DEFAULT_COLOR, modelName?: string): BrickForgeModel {
  const lines = bricksText.split('\n').filter((l) => l.trim().length > 0);
  const bricks: ParsedBrick[] = [];

  for (const line of lines) {
    const brick = parseBrickLine(line);
    if (brick) bricks.push(brick);
  }

  // Translate to origin
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  for (const b of bricks) {
    if (b.x < minX) minX = b.x;
    if (b.y < minY) minY = b.y;
    if (b.z < minZ) minZ = b.z;
  }

  const parts: BrickForgePart[] = [];

  for (const brick of bricks) {
    const bx = brick.x - minX;
    const by = brick.y - minY;
    const bz = brick.z - minZ;

    // Normalize to "minxmax" key for part lookup
    const minDim = Math.min(brick.h, brick.w);
    const maxDim = Math.max(brick.h, brick.w);
    const key = `${minDim}x${maxDim}`;
    const part = PART_MAP[key];

    if (!part) {
      // Unknown brick size — fill with 1×1 bricks
      for (let dx = 0; dx < brick.h; dx++) {
        for (let dw = 0; dw < brick.w; dw++) {
          parts.push({
            partId: '3005',
            color,
            position: [
              (bx + dx) * STUD_LDU + STUD_LDU / 2,
              bz * BRICK_LDU,
              (by + dw) * STUD_LDU + STUD_LDU / 2,
            ],
            rotation: [0, 0, 0],
          });
        }
      }
      continue;
    }

    // Determine rotation: if H (X extent) is larger than W (Z extent),
    // the brick needs 90° rotation since LDraw parts have small dim in X natively
    const needsRotation = brick.h > brick.w;

    // Center position is always based on the BrickGPT brick's actual extent
    // H studs in X, W studs in Z — this is correct regardless of rotation
    const centerX = bx * STUD_LDU + brick.h * (STUD_LDU / 2);
    const centerZ = by * STUD_LDU + brick.w * (STUD_LDU / 2);
    const posY = bz * BRICK_LDU;

    parts.push({
      partId: part.partId,
      color,
      position: [centerX, posY, centerZ],
      rotation: needsRotation ? [0, 90, 0] : [0, 0, 0],
    });
  }

  return {
    name: modelName ?? 'AI Design',
    parts,
  };
}

/**
 * Also produce a VoxelGrid for backward compatibility (state/persistence).
 */
export function brickGptToVoxels(bricksText: string, color: number = DEFAULT_COLOR): VoxelGrid {
  const lines = bricksText.split('\n').filter((l) => l.trim().length > 0);
  const seen = new Set<string>();
  const cells: VoxelCell[] = [];

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  const bricks: ParsedBrick[] = [];
  for (const line of lines) {
    const brick = parseBrickLine(line);
    if (!brick) continue;
    bricks.push(brick);
    if (brick.x < minX) minX = brick.x;
    if (brick.y < minY) minY = brick.y;
    if (brick.z < minZ) minZ = brick.z;
  }

  for (const brick of bricks) {
    for (let dx = 0; dx < brick.h; dx++) {
      for (let dz = 0; dz < brick.w; dz++) {
        for (let dy = 0; dy < 3; dy++) {
          const x = brick.x - minX + dx;
          const y = (brick.z - minZ) * 3 + dy;
          const z = brick.y - minY + dz;

          const key = `${x},${y},${z}`;
          if (seen.has(key)) continue;
          seen.add(key);
          cells.push({ x, y, z, color });
        }
      }
    }
  }

  return { cells };
}
