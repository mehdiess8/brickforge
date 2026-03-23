/**
 * Reverse converter: BrickForgeModel → VoxelGrid.
 *
 * For each part, look up dimensions, compute occupied stud cells from
 * center-based position, and fill the grid at plate-height resolution
 * (a brick fills 3 Y layers, a plate fills 1).
 */

import type { BrickForgeModel } from '@/types/ldraw';
import type { VoxelGrid, VoxelCell } from '@/types/voxel';
import { getPartDimensions } from '@/lib/validation/dimensions';

const STUD_LDU = 20;
const PLATE_LDU = 8;

export function bricksToVoxels(model: BrickForgeModel): VoxelGrid {
  const cellMap = new Map<string, VoxelCell>();

  for (const part of model.parts) {
    const dim = getPartDimensions(part.partId);

    // Position is center on X/Z, bottom on Y
    const widthStuds = Math.round(dim.width / STUD_LDU);
    const depthStuds = Math.round(dim.depth / STUD_LDU);
    const heightPlates = Math.round(dim.height / PLATE_LDU);

    // Convert center position to grid origin (top-left corner in stud space)
    const centerX = part.position[0];
    const centerZ = part.position[2];
    const startX = Math.round((centerX - dim.width / 2) / STUD_LDU);
    const startZ = Math.round((centerZ - dim.depth / 2) / STUD_LDU);
    const startY = Math.round(part.position[1] / PLATE_LDU);

    for (let dx = 0; dx < widthStuds; dx++) {
      for (let dz = 0; dz < depthStuds; dz++) {
        for (let dy = 0; dy < heightPlates; dy++) {
          const x = startX + dx;
          const y = startY + dy;
          const z = startZ + dz;
          const key = `${x},${y},${z}`;

          // First writer wins — don't overwrite existing cells
          if (!cellMap.has(key)) {
            cellMap.set(key, { x, y, z, color: part.color });
          }
        }
      }
    }
  }

  return { cells: [...cellMap.values()] };
}
