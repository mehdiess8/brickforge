/**
 * Greedy largest-first brick placement algorithm with interlocking.
 *
 * Converts a sparse VoxelGrid into a BrickForgeModel by:
 * 1. Building a 3D occupancy grid (Y in plate units)
 * 2. Processing layers bottom-up, cells sorted by X then Z (raster order)
 * 3. At each unplaced cell, trying brick (height 3 plates) first, then plate (height 1)
 * 4. For each height, trying largest footprint that fits (all cells same color, unplaced)
 * 5. Alternating preferred orientation per brick layer for interlocking
 *
 * Interlocking: Even brick layers (Y=0-2, 6-8, ...) prefer wide-first (8×2),
 * odd brick layers (Y=3-5, 9-11, ...) prefer deep-first (2×8).
 * This creates natural masonry-style offset bonding for structural integrity.
 */

import type { VoxelGrid } from '@/types/voxel';
import type { BrickForgeModel, BrickForgePart } from '@/types/ldraw';

const BRICK_IDS: Record<string, string> = {
  '1,1': '3005',
  '2,1': '3004', '1,2': '3004',
  '3,1': '3622', '1,3': '3622',
  '4,1': '3010', '1,4': '3010',
  '6,1': '3009', '1,6': '3009',
  '8,1': '3008', '1,8': '3008',
  '2,2': '3003',
  '3,2': '3002', '2,3': '3002',
  '4,2': '3001', '2,4': '3001',
  '6,2': '2456', '2,6': '2456',
  '8,2': '3007', '2,8': '3007',
};

const PLATE_IDS: Record<string, string> = {
  '1,1': '3024',
  '2,1': '3023', '1,2': '3023',
  '3,1': '3623', '1,3': '3623',
  '4,1': '3710', '1,4': '3710',
  '6,1': '3666', '1,6': '3666',
  '8,1': '3460', '1,8': '3460',
  '2,2': '3022',
  '3,2': '3021', '2,3': '3021',
  '4,2': '3020', '2,4': '3020',
  '6,2': '3795', '2,6': '3795',
  '8,2': '3034', '2,8': '3034',
};

/**
 * Two footprint orderings for interlocking:
 * - Wide-first: prefers bricks wider in X (8×2 before 2×8)
 * - Deep-first: prefers bricks deeper in Z (2×8 before 8×2)
 */
const FOOTPRINTS_WIDE_FIRST: [number, number][] = [
  [8, 2], [2, 8],
  [6, 2], [2, 6],
  [4, 2], [2, 4],
  [3, 2], [2, 3],
  [2, 2],
  [8, 1], [1, 8],
  [6, 1], [1, 6],
  [4, 1], [1, 4],
  [3, 1], [1, 3],
  [2, 1], [1, 2],
  [1, 1],
];

const FOOTPRINTS_DEEP_FIRST: [number, number][] = [
  [2, 8], [8, 2],
  [2, 6], [6, 2],
  [2, 4], [4, 2],
  [2, 3], [3, 2],
  [2, 2],
  [1, 8], [8, 1],
  [1, 6], [6, 1],
  [1, 4], [4, 1],
  [1, 3], [3, 1],
  [1, 2], [2, 1],
  [1, 1],
];

const STUD_LDU = 20;
const PLATE_LDU = 8;
const BRICK_PLATES = 3;

function cellKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

export function voxelToBricks(grid: VoxelGrid, modelName?: string): BrickForgeModel {
  const colorAt = new Map<string, number>();
  for (const cell of grid.cells) {
    colorAt.set(cellKey(cell.x, cell.y, cell.z), cell.color);
  }

  const placed = new Set<string>();
  const parts: BrickForgePart[] = [];

  // Group cells by Y layer
  const layerCells = new Map<number, { x: number; z: number; color: number }[]>();
  for (const cell of grid.cells) {
    if (!layerCells.has(cell.y)) layerCells.set(cell.y, []);
    layerCells.get(cell.y)!.push({ x: cell.x, z: cell.z, color: cell.color });
  }

  const sortedY = [...layerCells.keys()].sort((a, b) => a - b);

  for (const y of sortedY) {
    const cells = layerCells.get(y)!;
    cells.sort((a, b) => a.x !== b.x ? a.x - b.x : a.z - b.z);

    // Determine brick layer for interlocking: which "brick layer" this Y belongs to
    // Y=0-2 → brick layer 0 (wide-first), Y=3-5 → brick layer 1 (deep-first), etc.
    const brickLayer = Math.floor(y / BRICK_PLATES);
    const footprints = brickLayer % 2 === 0 ? FOOTPRINTS_WIDE_FIRST : FOOTPRINTS_DEEP_FIRST;

    for (const cell of cells) {
      const k = cellKey(cell.x, y, cell.z);
      if (placed.has(k)) continue;

      const color = cell.color;

      if (!tryAllFootprints(cell.x, y, cell.z, true, color, colorAt, placed, parts, footprints)) {
        if (!tryAllFootprints(cell.x, y, cell.z, false, color, colorAt, placed, parts, footprints)) {
          emitPart(cell.x, y, cell.z, 1, 1, false, color, placed, parts);
        }
      }
    }
  }

  return {
    name: modelName ?? 'AI Design',
    parts,
  };
}

function tryAllFootprints(
  startX: number, y: number, startZ: number,
  isBrick: boolean,
  color: number,
  colorAt: Map<string, number>,
  placed: Set<string>,
  parts: BrickForgePart[],
  footprints: [number, number][],
): boolean {
  const heightLayers = isBrick ? BRICK_PLATES : 1;
  const ids = isBrick ? BRICK_IDS : PLATE_IDS;

  for (const [w, d] of footprints) {
    const partId = ids[`${w},${d}`];
    if (!partId) continue;

    if (checkFootprint(startX, y, startZ, w, d, heightLayers, color, colorAt, placed)) {
      emitPart(startX, y, startZ, w, d, isBrick, color, placed, parts);
      return true;
    }
  }

  return false;
}

function checkFootprint(
  startX: number, y: number, startZ: number,
  w: number, d: number, heightLayers: number,
  color: number,
  colorAt: Map<string, number>,
  placed: Set<string>,
): boolean {
  for (let dx = 0; dx < w; dx++) {
    for (let dz = 0; dz < d; dz++) {
      for (let dy = 0; dy < heightLayers; dy++) {
        const k = cellKey(startX + dx, y + dy, startZ + dz);
        if (placed.has(k) || colorAt.get(k) !== color) return false;
      }
    }
  }
  return true;
}

function emitPart(
  startX: number, y: number, startZ: number,
  w: number, d: number,
  isBrick: boolean,
  color: number,
  placed: Set<string>,
  parts: BrickForgePart[],
): void {
  const heightLayers = isBrick ? BRICK_PLATES : 1;
  const ids = isBrick ? BRICK_IDS : PLATE_IDS;
  const partId = ids[`${w},${d}`] ?? (isBrick ? '3005' : '3024');

  for (let dx = 0; dx < w; dx++) {
    for (let dz = 0; dz < d; dz++) {
      for (let dy = 0; dy < heightLayers; dy++) {
        placed.add(cellKey(startX + dx, y + dy, startZ + dz));
      }
    }
  }

  const centerX = startX * STUD_LDU + w * (STUD_LDU / 2);
  const centerZ = startZ * STUD_LDU + d * (STUD_LDU / 2);
  const posY = y * PLATE_LDU;

  parts.push({
    partId,
    color,
    position: [centerX, posY, centerZ],
    rotation: [0, 0, 0],
  });
}
