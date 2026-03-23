/**
 * Shape template library for voxel grid composition.
 *
 * Each function generates VoxelCell arrays for common 3D primitives.
 * The LLM outputs template calls instead of enumerating every cell,
 * and the API route expands them before brick conversion.
 */

import type { VoxelCell, VoxelTemplate, VoxelGridWithTemplates, VoxelGrid } from '@/types/voxel';

/** Clamp a value to grid bounds. */
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Fill a solid rectangular region. */
function solidBox(p: Record<string, number>): VoxelCell[] {
  const x1 = clamp(p.x1 ?? 0, 0, 15);
  const x2 = clamp(p.x2 ?? x1, 0, 15);
  const z1 = clamp(p.z1 ?? 0, 0, 15);
  const z2 = clamp(p.z2 ?? z1, 0, 15);
  const y1 = clamp(p.y1 ?? 0, 0, 47);
  const y2 = clamp(p.y2 ?? y1, 0, 47);
  const color = p.color ?? 15;

  const cells: VoxelCell[] = [];
  for (let y = y1; y <= y2; y++) {
    for (let x = x1; x <= x2; x++) {
      for (let z = z1; z <= z2; z++) {
        cells.push({ x, y, z, color });
      }
    }
  }
  return cells;
}

/** Fill only the perimeter walls of a box (hollow interior). */
function hollowBox(p: Record<string, number>): VoxelCell[] {
  const x1 = clamp(p.x1 ?? 0, 0, 15);
  const x2 = clamp(p.x2 ?? x1, 0, 15);
  const z1 = clamp(p.z1 ?? 0, 0, 15);
  const z2 = clamp(p.z2 ?? z1, 0, 15);
  const y1 = clamp(p.y1 ?? 0, 0, 47);
  const y2 = clamp(p.y2 ?? y1, 0, 47);
  const color = p.color ?? 15;

  const cells: VoxelCell[] = [];
  for (let y = y1; y <= y2; y++) {
    for (let x = x1; x <= x2; x++) {
      for (let z = z1; z <= z2; z++) {
        // Only include if on the perimeter (any edge of XZ)
        if (x === x1 || x === x2 || z === z1 || z === z2) {
          cells.push({ x, y, z, color });
        }
      }
    }
  }
  return cells;
}

/** Generate a cylinder with circular cross-section. */
function cylinder(p: Record<string, number>): VoxelCell[] {
  const cx = p.cx ?? 7;
  const cz = p.cz ?? 7;
  const r = p.r ?? 3;
  const y1 = clamp(p.y1 ?? 0, 0, 47);
  const y2 = clamp(p.y2 ?? y1, 0, 47);
  const color = p.color ?? 15;

  const cells: VoxelCell[] = [];
  const rSq = (r + 0.5) * (r + 0.5); // +0.5 for better rasterization
  for (let y = y1; y <= y2; y++) {
    for (let x = 0; x <= 15; x++) {
      for (let z = 0; z <= 15; z++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= rSq) {
          cells.push({ x, y, z, color });
        }
      }
    }
  }
  return cells;
}

/** Generate a pyramid/slope — each Y layer shrinks inward by 1 stud. */
function pyramid(p: Record<string, number>): VoxelCell[] {
  const x1 = clamp(p.x1 ?? 0, 0, 15);
  const x2 = clamp(p.x2 ?? x1, 0, 15);
  const z1 = clamp(p.z1 ?? 0, 0, 15);
  const z2 = clamp(p.z2 ?? z1, 0, 15);
  const y1 = clamp(p.y1 ?? 0, 0, 47);
  const color = p.color ?? 15;
  // Shrink rate: how many studs to shrink per Y layer (default 1 per 3 plates = 1 brick)
  const shrinkEvery = p.shrinkEvery ?? 3;

  const cells: VoxelCell[] = [];
  let curX1 = x1, curX2 = x2, curZ1 = z1, curZ2 = z2;
  let y = y1;

  while (curX1 <= curX2 && curZ1 <= curZ2 && y <= 47) {
    for (let x = curX1; x <= curX2; x++) {
      for (let z = curZ1; z <= curZ2; z++) {
        cells.push({ x, y, z, color });
      }
    }
    y++;
    // Shrink every N layers
    if ((y - y1) % shrinkEvery === 0) {
      curX1++;
      curX2--;
      curZ1++;
      curZ2--;
    }
  }
  return cells;
}

/** Generate an arch — U-shape with a gap at the bottom center. */
function arch(p: Record<string, number>): VoxelCell[] {
  const x1 = clamp(p.x1 ?? 0, 0, 15);
  const x2 = clamp(p.x2 ?? x1, 0, 15);
  const z1 = clamp(p.z1 ?? 0, 0, 15);
  const z2 = clamp(p.z2 ?? z1, 0, 15);
  const y1 = clamp(p.y1 ?? 0, 0, 47);
  const y2 = clamp(p.y2 ?? y1, 0, 47);
  const color = p.color ?? 15;
  // Gap in the center along the longer axis
  const gapHeight = clamp(p.gapHeight ?? Math.floor((y2 - y1) / 2), 0, y2 - y1);

  const cells: VoxelCell[] = [];
  const midX = Math.floor((x1 + x2) / 2);
  const pillarWidth = Math.max(1, Math.floor((x2 - x1) / 4));

  for (let y = y1; y <= y2; y++) {
    for (let x = x1; x <= x2; x++) {
      for (let z = z1; z <= z2; z++) {
        // Below gap height: only fill pillars (left and right edges)
        if (y - y1 < gapHeight) {
          const isLeftPillar = x <= x1 + pillarWidth;
          const isRightPillar = x >= x2 - pillarWidth;
          if (isLeftPillar || isRightPillar) {
            cells.push({ x, y, z, color });
          }
        } else {
          // Above gap: fill the full span (the arch top)
          cells.push({ x, y, z, color });
        }
      }
    }
  }
  return cells;
}

const TEMPLATE_FUNCTIONS: Record<string, (p: Record<string, number>) => VoxelCell[]> = {
  solidBox,
  hollowBox,
  cylinder,
  pyramid,
  arch,
};

/**
 * Expand a template-based output into a flat VoxelGrid.
 * Handles both pure-template and mixed (templates + extraCells + raw cells) formats.
 */
export function expandTemplates(input: VoxelGridWithTemplates): VoxelGrid {
  const allCells: VoxelCell[] = [];
  const seen = new Set<string>();

  function addCell(cell: VoxelCell) {
    const key = `${cell.x},${cell.y},${cell.z}`;
    if (!seen.has(key)) {
      seen.add(key);
      allCells.push(cell);
    }
  }

  // Expand templates
  if (input.templates) {
    for (const tmpl of input.templates) {
      const fn = TEMPLATE_FUNCTIONS[tmpl.shape];
      if (fn) {
        for (const cell of fn(tmpl.params)) {
          addCell(cell);
        }
      }
    }
  }

  // Add extra detail cells
  if (input.extraCells) {
    for (const cell of input.extraCells) {
      addCell(cell);
    }
  }

  // Add raw cells (backward compat)
  if (input.cells) {
    for (const cell of input.cells) {
      addCell(cell);
    }
  }

  return { cells: allCells };
}
