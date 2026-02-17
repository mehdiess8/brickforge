/**
 * Center-of-gravity stability check for BrickForge models.
 * Flags models where the center of gravity falls outside the support footprint.
 *
 * Algorithm:
 * 1. Compute CoG as volume-weighted average of part center positions (X, Z).
 * 2. Compute support footprint as bounding box of base-layer parts in X/Z.
 * 3. CoG must fall within support footprint (with small margin) for stability.
 */
import type { BrickForgePart } from '@/types/ldraw';
import { getPartDimensions } from './dimensions';

export interface StabilityResult {
  valid: boolean;
  centerOfGravity: [number, number];
  supportFootprint: { minX: number; maxX: number; minZ: number; maxZ: number };
}

/**
 * Check whether the model's center of gravity falls within its support footprint.
 */
export function checkStability(parts: BrickForgePart[]): StabilityResult {
  if (parts.length === 0) {
    return {
      valid: true,
      centerOfGravity: [0, 0],
      supportFootprint: { minX: 0, maxX: 0, minZ: 0, maxZ: 0 },
    };
  }

  // Compute volume-weighted center of gravity (X, Z)
  let totalVolume = 0;
  let weightedX = 0;
  let weightedZ = 0;

  for (const part of parts) {
    const dim = getPartDimensions(part.partId);
    const volume = dim.width * dim.height * dim.depth;
    // Position IS the center of the part in X and Z
    const centerX = part.position[0];
    const centerZ = part.position[2];

    weightedX += centerX * volume;
    weightedZ += centerZ * volume;
    totalVolume += volume;
  }

  const cogX = weightedX / totalVolume;
  const cogZ = weightedZ / totalVolume;

  // Find base layer (lowest Y)
  const minY = Math.min(...parts.map((p) => p.position[1]));
  const baseParts = parts.filter((p) => p.position[1] === minY);

  // Compute support footprint from base layer parts
  let footprintMinX = Infinity;
  let footprintMaxX = -Infinity;
  let footprintMinZ = Infinity;
  let footprintMaxZ = -Infinity;

  for (const part of baseParts) {
    const dim = getPartDimensions(part.partId);
    // Position is CENTER of part
    footprintMinX = Math.min(footprintMinX, part.position[0] - dim.width / 2);
    footprintMaxX = Math.max(footprintMaxX, part.position[0] + dim.width / 2);
    footprintMinZ = Math.min(footprintMinZ, part.position[2] - dim.depth / 2);
    footprintMaxZ = Math.max(footprintMaxZ, part.position[2] + dim.depth / 2);
  }

  // Check if CoG is within support footprint
  const valid =
    cogX >= footprintMinX &&
    cogX <= footprintMaxX &&
    cogZ >= footprintMinZ &&
    cogZ <= footprintMaxZ;

  return {
    valid,
    centerOfGravity: [cogX, cogZ],
    supportFootprint: {
      minX: footprintMinX,
      maxX: footprintMaxX,
      minZ: footprintMinZ,
      maxZ: footprintMaxZ,
    },
  };
}
