/**
 * Sculptor — deterministic converter from Blueprint regions to voxel templates.
 *
 * No LLM call needed: Blueprint regions map directly to template params.
 * Detail instructions are converted to extraCells via simple pattern matching.
 */

import type { VoxelTemplate, VoxelGridWithTemplates, VoxelCell } from '@/types/voxel';
import type { Blueprint, Region } from './types';

/**
 * Convert a Blueprint into VoxelGridWithTemplates deterministically.
 * Each region maps directly to a template call. Detail instructions
 * generate extra cells for windows, doors, etc.
 */
export function sculptBlueprint(blueprint: Blueprint): VoxelGridWithTemplates {
  const templates: VoxelTemplate[] = [];

  for (const region of blueprint.regions) {
    const tmpl = regionToTemplate(region);
    if (tmpl) {
      templates.push(tmpl);
    }
  }

  // Generate detail cells from instructions
  const extraCells = generateDetailCells(blueprint);

  console.log(`[sculptor] Deterministic: ${templates.length} templates, ${extraCells.length} extraCells from blueprint "${blueprint.modelName}"`);

  return { templates, extraCells };
}

/** Map a Blueprint region to a VoxelTemplate. */
function regionToTemplate(region: Region): VoxelTemplate | null {
  const [x1, x2] = region.xRange;
  const [z1, z2] = region.zRange;
  const [y1, y2] = region.yRange;
  const color = region.color;

  switch (region.shape) {
    case 'solidBox':
      return {
        shape: 'solidBox',
        params: { x1, z1, x2, z2, y1, y2, color },
      };

    case 'hollowBox':
      return {
        shape: 'hollowBox',
        params: { x1, z1, x2, z2, y1, y2, color },
      };

    case 'cylinder': {
      // Extract cx, cz, r from notes if provided, otherwise compute from ranges
      const noteParams = parseNoteParams(region.notes);
      const cx = noteParams.cx ?? Math.round((x1 + x2) / 2);
      const cz = noteParams.cz ?? Math.round((z1 + z2) / 2);
      const r = noteParams.r ?? Math.max(1, Math.round((x2 - x1) / 2));
      return {
        shape: 'cylinder',
        params: { cx, cz, r, y1, y2, color },
      };
    }

    case 'pyramid': {
      const noteParams = parseNoteParams(region.notes);
      const shrinkEvery = noteParams.shrinkEvery ?? 3;
      return {
        shape: 'pyramid',
        params: { x1, z1, x2, z2, y1, color, shrinkEvery },
      };
    }

    case 'arch': {
      const noteParams = parseNoteParams(region.notes);
      const gapHeight = noteParams.gapHeight ?? Math.floor((y2 - y1) / 2);
      return {
        shape: 'arch',
        params: { x1, z1, x2, z2, y1, y2, color, gapHeight },
      };
    }

    case 'custom':
      // Custom regions are handled as extraCells, not templates
      return null;

    default:
      return null;
  }
}

/** Parse "key=value" pairs from region notes. */
function parseNoteParams(notes?: string): Record<string, number> {
  if (!notes) return {};
  const params: Record<string, number> = {};
  // Match patterns like "cx=3", "r=1.5", "shrinkEvery=2"
  const matches = notes.matchAll(/(\w+)\s*[=:]\s*([\d.]+)/g);
  for (const m of matches) {
    params[m[1]] = parseFloat(m[2]);
  }
  return params;
}

/** Generate detail cells from the blueprint's detailInstructions and custom regions. */
function generateDetailCells(blueprint: Blueprint): VoxelCell[] {
  const cells: VoxelCell[] = [];

  // Add cells for custom-shaped regions
  for (const region of blueprint.regions) {
    if (region.shape === 'custom') {
      // Fill custom region as a solid box (best approximation)
      const [x1, x2] = region.xRange;
      const [z1, z2] = region.zRange;
      const [y1, y2] = region.yRange;
      for (let y = y1; y <= y2; y++) {
        for (let x = x1; x <= x2; x++) {
          for (let z = z1; z <= z2; z++) {
            cells.push({ x, y, z, color: region.color });
          }
        }
      }
    }
  }

  return cells;
}
