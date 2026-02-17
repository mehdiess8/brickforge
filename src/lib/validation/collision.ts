/**
 * AABB collision detection for BrickForge models.
 * Detects overlapping bricks using axis-aligned bounding box intersection.
 *
 * For each pair of parts, computes AABB from position + dimensions.
 * If AABBs overlap in all three axes, reports a collision pair.
 * O(n^2) is acceptable for models with 10-50 parts.
 */
import type { BrickForgePart } from '@/types/ldraw';
import { getPartDimensions } from './dimensions';

export interface CollisionResult {
  valid: boolean;
  collisions: [number, number][];
}

interface AABB {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

/**
 * Compute the axis-aligned bounding box for a part.
 */
function getAABB(part: BrickForgePart): AABB {
  const dim = getPartDimensions(part.partId);
  // Position is the CENTER of the part on X/Z, but top-of-stud on Y
  const halfW = dim.width / 2;
  const halfD = dim.depth / 2;
  return {
    minX: part.position[0] - halfW,
    maxX: part.position[0] + halfW,
    minY: part.position[1],
    maxY: part.position[1] + dim.height,
    minZ: part.position[2] - halfD,
    maxZ: part.position[2] + halfD,
  };
}

/**
 * Check if two AABBs overlap (strictly, not just touching).
 */
function aabbOverlap(a: AABB, b: AABB): boolean {
  return (
    a.minX < b.maxX && b.minX < a.maxX &&
    a.minY < b.maxY && b.minY < a.maxY &&
    a.minZ < b.maxZ && b.minZ < a.maxZ
  );
}

/**
 * Check all pairs of parts for collisions.
 */
export function checkCollisions(parts: BrickForgePart[]): CollisionResult {
  const collisions: [number, number][] = [];

  for (let i = 0; i < parts.length; i++) {
    for (let j = i + 1; j < parts.length; j++) {
      const aabbA = getAABB(parts[i]);
      const aabbB = getAABB(parts[j]);
      if (aabbOverlap(aabbA, aabbB)) {
        collisions.push([i, j]);
      }
    }
  }

  return {
    valid: collisions.length === 0,
    collisions,
  };
}
