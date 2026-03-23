/**
 * Voxel-level structural validation.
 *
 * Runs BEFORE brick conversion to catch and fix issues early.
 * Auto-fixes what it can (remove floaters, clamp bounds),
 * and reports issues that need LLM retry (connectivity, density).
 */

import type { VoxelCell, VoxelGrid, VoxelValidationResult } from '@/types/voxel';

const MIN_CELLS = 30;
const MAX_X = 15;
const MAX_Z = 15;
const MAX_Y = 47;

function cellKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

/**
 * Validate and auto-fix a voxel grid.
 *
 * Auto-fixes:
 * - Clamps coordinates to valid bounds
 * - Removes floating cells (no support below, unless Y=0)
 * - Deduplicates cells at the same position
 *
 * Reports (for retry):
 * - Disconnected clusters
 * - Too few cells (density)
 */
export function validateVoxelGrid(grid: VoxelGrid): VoxelValidationResult {
  const issues: string[] = [];
  let removedCount = 0;

  // Step 1: Clamp bounds and deduplicate
  const seen = new Set<string>();
  let cells: VoxelCell[] = [];
  for (const cell of grid.cells) {
    const clamped: VoxelCell = {
      x: Math.max(0, Math.min(MAX_X, Math.round(cell.x))),
      y: Math.max(0, Math.min(MAX_Y, Math.round(cell.y))),
      z: Math.max(0, Math.min(MAX_Z, Math.round(cell.z))),
      color: cell.color,
    };
    const key = cellKey(clamped.x, clamped.y, clamped.z);
    if (!seen.has(key)) {
      seen.add(key);
      cells.push(clamped);
    } else {
      removedCount++;
    }
  }

  // Step 2: Remove floating cells (no support chain to Y=0)
  // Build a set of all positions, then iteratively keep only cells
  // that are at Y=0 or have a cell directly below them.
  // We do multiple passes until stable (handles multi-layer chains).
  const posSet = new Set(cells.map(c => cellKey(c.x, c.y, c.z)));
  let changed = true;
  while (changed) {
    changed = false;
    const toRemove: string[] = [];
    for (const cell of cells) {
      if (cell.y === 0) continue;
      const below = cellKey(cell.x, cell.y - 1, cell.z);
      if (!posSet.has(below)) {
        toRemove.push(cellKey(cell.x, cell.y, cell.z));
      }
    }
    if (toRemove.length > 0) {
      changed = true;
      removedCount += toRemove.length;
      for (const k of toRemove) posSet.delete(k);
      cells = cells.filter(c => posSet.has(cellKey(c.x, c.y, c.z)));
    }
  }

  if (removedCount > 0) {
    issues.push(`Removed ${removedCount} floating/duplicate cell(s) with no support.`);
  }

  // Step 3: Connectivity check — BFS from Y=0 base cells
  const connectivity = checkConnectivity(cells);
  if (!connectivity.connected && connectivity.disconnectedCount > 0) {
    issues.push(
      `${connectivity.disconnectedCount} cell(s) in disconnected clusters (not reachable from the base). ` +
      `Make sure all parts of the model are connected to the ground structure.`
    );
  }

  // Step 4: Minimum density check
  if (cells.length < MIN_CELLS) {
    issues.push(
      `Only ${cells.length} cells — too sparse to be recognizable. ` +
      `A simple model needs at least ${MIN_CELLS} cells. Houses need 400-600, cars 300-400.`
    );
  }

  const valid = issues.length === 0 || (issues.length === 1 && removedCount > 0 && cells.length >= MIN_CELLS);

  return {
    valid,
    issues,
    fixedGrid: { cells },
    removedCount,
  };
}

/** BFS connectivity check using 6-neighbor adjacency (face-connected). */
function checkConnectivity(cells: VoxelCell[]): { connected: boolean; disconnectedCount: number } {
  if (cells.length === 0) return { connected: true, disconnectedCount: 0 };

  const posSet = new Set(cells.map(c => cellKey(c.x, c.y, c.z)));
  const visited = new Set<string>();

  // Start BFS from all Y=0 cells
  const queue: string[] = [];
  for (const cell of cells) {
    if (cell.y === 0) {
      const k = cellKey(cell.x, cell.y, cell.z);
      if (!visited.has(k)) {
        visited.add(k);
        queue.push(k);
      }
    }
  }

  // If no Y=0 cells, start from lowest Y cell
  if (queue.length === 0) {
    const minY = Math.min(...cells.map(c => c.y));
    for (const cell of cells) {
      if (cell.y === minY) {
        const k = cellKey(cell.x, cell.y, cell.z);
        if (!visited.has(k)) {
          visited.add(k);
          queue.push(k);
        }
      }
    }
  }

  // BFS with 6 neighbors
  const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  while (queue.length > 0) {
    const current = queue.shift()!;
    const [cx, cy, cz] = current.split(',').map(Number);
    for (const [dx, dy, dz] of dirs) {
      const nk = cellKey(cx + dx, cy + dy, cz + dz);
      if (posSet.has(nk) && !visited.has(nk)) {
        visited.add(nk);
        queue.push(nk);
      }
    }
  }

  const disconnectedCount = cells.length - visited.size;
  return {
    connected: disconnectedCount === 0,
    disconnectedCount,
  };
}
