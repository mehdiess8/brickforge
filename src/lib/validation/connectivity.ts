/**
 * Graph-based connectivity validation for BrickForge models.
 * Detects floating (unconnected) parts via BFS from the base layer.
 *
 * Two parts are "connected" if they are vertically adjacent (Y difference
 * equals one brick or plate height) AND horizontally overlapping (X/Z ranges
 * intersect). All parts on the base layer (lowest Y) are considered grounded.
 */
import type { BrickForgePart } from '@/types/ldraw';
import { getPartDimensions } from './dimensions';

export interface ConnectivityResult {
  valid: boolean;
  floatingParts: number[];
}

/** Valid vertical separations for connected parts (brick height, plate height). */
const VALID_Y_GAPS = [8, 24];

/**
 * Check whether two axis-aligned ranges overlap (strictly, not just touching).
 */
function rangesOverlap(
  aMin: number,
  aMax: number,
  bMin: number,
  bMax: number,
): boolean {
  return aMin < bMax && bMin < aMax;
}

/**
 * Determine if two parts are connected: vertically adjacent with horizontal overlap.
 */
function areConnected(a: BrickForgePart, b: BrickForgePart): boolean {
  const dimA = getPartDimensions(a.partId);
  const dimB = getPartDimensions(b.partId);

  // Check vertical adjacency: one sits directly on top of the other
  const yDiff = Math.abs(a.position[1] - b.position[1]);

  // The gap between them must equal one of the valid heights.
  // When a is below b: top of a (a.y + a.height) should equal b.y
  // So yDiff should equal the height of the lower part.
  const lowerHeight =
    a.position[1] < b.position[1] ? dimA.height : dimB.height;

  if (yDiff !== lowerHeight) {
    return false;
  }

  // Check horizontal overlap in X and Z
  const aMinX = a.position[0];
  const aMaxX = a.position[0] + dimA.width;
  const aMinZ = a.position[2];
  const aMaxZ = a.position[2] + dimA.depth;

  const bMinX = b.position[0];
  const bMaxX = b.position[0] + dimB.width;
  const bMinZ = b.position[2];
  const bMaxZ = b.position[2] + dimB.depth;

  return rangesOverlap(aMinX, aMaxX, bMinX, bMaxX) &&
         rangesOverlap(aMinZ, aMaxZ, bMinZ, bMaxZ);
}

/**
 * Check connectivity of all parts in a model.
 * Uses BFS from base-layer parts. Any unreachable part is "floating."
 */
export function checkConnectivity(parts: BrickForgePart[]): ConnectivityResult {
  if (parts.length === 0) {
    return { valid: true, floatingParts: [] };
  }

  // Find the lowest Y value (base layer)
  const minY = Math.min(...parts.map((p) => p.position[1]));

  // Build adjacency list
  const adjacency: number[][] = parts.map(() => []);
  for (let i = 0; i < parts.length; i++) {
    for (let j = i + 1; j < parts.length; j++) {
      if (areConnected(parts[i], parts[j])) {
        adjacency[i].push(j);
        adjacency[j].push(i);
      }
    }
  }

  // BFS from all base-layer parts
  const visited = new Set<number>();
  const queue: number[] = [];

  for (let i = 0; i < parts.length; i++) {
    if (parts[i].position[1] === minY) {
      visited.add(i);
      queue.push(i);
    }
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const neighbor of adjacency[current]) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  // Any unvisited parts are floating
  const floatingParts: number[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (!visited.has(i)) {
      floatingParts.push(i);
    }
  }

  return {
    valid: floatingParts.length === 0,
    floatingParts,
  };
}
