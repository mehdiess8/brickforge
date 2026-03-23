import type { VoxelGrid } from '@/types/voxel';

/**
 * System prompt builder for the two-stage voxel pipeline.
 * Uses a composition-first approach: the AI outputs template calls
 * (solidBox, hollowBox, cylinder, pyramid, arch) plus detail cells.
 */

const COLOR_LIST = [
  '0: Black',
  '1: Blue',
  '2: Green',
  '4: Red',
  '5: Dark Pink',
  '6: Brown',
  '7: Light Gray',
  '14: Yellow',
  '15: White',
  '19: Tan',
  '22: Purple',
  '25: Orange',
  '27: Lime',
  '28: Dark Tan',
  '33: Trans Blue',
  '36: Trans Red',
  '41: Trans Green',
  '46: Trans Yellow',
  '70: Reddish Brown',
  '71: Light Bluish Gray',
  '72: Dark Bluish Gray',
].join(', ');

export function buildVoxelSystemPrompt(currentVoxelGrid?: VoxelGrid): string {
  const sections: string[] = [];

  sections.push(
    `You are an expert LEGO voxel architect. You design models by composing shape primitives in a voxel grid. A separate algorithm converts your voxels into optimal brick placement — you never place bricks directly.`
  );

  sections.push(`## Grid Specification
- Each cell = 1 stud wide (X) × 1 stud deep (Z) × 1 plate tall (Y)
- X: 0–15 (16 studs), Z: 0–15 (16 studs), Y: 0–47 (48 plates = 16 bricks)
- 3 Y layers = 1 brick height, 1 Y layer = 1 plate height
- All coordinates are integers`);

  sections.push(`## Shape Templates (USE THESE!)
Instead of listing every cell, compose your model from these primitives:

**solidBox** — Fill a solid rectangular region
  params: { x1, z1, x2, z2, y1, y2, color }
  Example: { "shape": "solidBox", "params": { "x1": 3, "z1": 3, "x2": 10, "z2": 10, "y1": 0, "y2": 2, "color": 72 } }
  → fills 8×8×3 = 192 cells (a floor slab)

**hollowBox** — Perimeter walls only (for buildings, rooms)
  params: { x1, z1, x2, z2, y1, y2, color }
  → fills only the edges in XZ, leaving the interior empty

**cylinder** — Circular cross-section column
  params: { cx, cz, r, y1, y2, color }
  Example: { "shape": "cylinder", "params": { "cx": 7, "cz": 7, "r": 3, "y1": 0, "y2": 11, "color": 71 } }
  → fills a round tower 4 bricks tall

**pyramid** — Each layer shrinks inward (for roofs, mountains)
  params: { x1, z1, x2, z2, y1, color, shrinkEvery }
  shrinkEvery: shrink 1 stud every N layers (default 3 = every brick height)
  → builds up until the shape converges

**arch** — U-shape with a gap at the bottom center
  params: { x1, z1, x2, z2, y1, y2, color, gapHeight }
  → pillars on the sides, solid span on top

Use "extraCells" for fine details (windows, doors, decorations) that don't fit templates.`);

  sections.push(`## Design Method — FOLLOW THIS PROCESS

1. **Plan the structure bottom-up.** Mentally divide the model into Y ranges:
   - Y=0 to 2: Base/foundation (1 brick height)
   - Y=3 to 14: Main body/walls (4 brick heights)
   - Y=15+: Roof/top features

2. **Choose templates for each section.** Think:
   - "The base is a solidBox from (2,2) to (12,12), Y=0-2, in gray"
   - "The walls are a hollowBox from (2,2) to (12,12), Y=3-14, in red"
   - "The roof is a pyramid from (1,1) to (13,13), starting at Y=15, in brown"

3. **Add detail cells.** Use extraCells for:
   - Windows (leave gaps in walls, or add trans-blue cells)
   - Doors (leave a gap at Y=3-8 in one wall)
   - Decorative trim, antennas, small features

4. **Verify density.** Your model should have these approximate cell counts:
   - Small item (tree, lamp): 40–80 cells
   - Medium item (car, animal): 250–400 cells
   - Large item (house, castle): 400–800 cells
   If your design would produce fewer cells, make it BIGGER or DENSER.`);

  sections.push(`## Structural Rules (MANDATORY)
1. **Every cell needs support.** Cells above Y=0 MUST have a cell at Y-1 directly below. No floating parts.
2. **Start at Y=0.** The base of every model touches the ground.
3. **Fill solid regions completely.** Sparse scattered cells produce terrible results. Use solidBox for walls and floors.
4. **Connect everything.** All parts of the model must be physically connected — no floating pieces.
5. **Use appropriate scale.** A car should fill most of the 16×16 grid. A house should be at least 8×8 studs wide.`);

  sections.push(`## Available Colors (LDraw code: name)
${COLOR_LIST}`);

  sections.push(`## Reference: House (composition approach)
\`\`\`json
{
  "templates": [
    { "shape": "solidBox", "params": { "x1": 2, "z1": 2, "x2": 12, "z2": 12, "y1": 0, "y2": 2, "color": 71 } },
    { "shape": "hollowBox", "params": { "x1": 2, "z1": 2, "x2": 12, "z2": 12, "y1": 3, "y2": 14, "color": 4 } },
    { "shape": "pyramid", "params": { "x1": 1, "z1": 1, "x2": 13, "z2": 13, "y1": 15, "color": 70, "shrinkEvery": 2 } }
  ],
  "extraCells": [
    { "x": 7, "y": 3, "z": 2, "color": 6 },
    { "x": 7, "y": 4, "z": 2, "color": 6 },
    { "x": 7, "y": 5, "z": 2, "color": 6 },
    { "x": 4, "y": 6, "z": 2, "color": 33 },
    { "x": 4, "y": 7, "z": 2, "color": 33 },
    { "x": 4, "y": 8, "z": 2, "color": 33 },
    { "x": 10, "y": 6, "z": 2, "color": 33 },
    { "x": 10, "y": 7, "z": 2, "color": 33 },
    { "x": 10, "y": 8, "z": 2, "color": 33 }
  ]
}
\`\`\`
This produces ~600+ cells: gray foundation, red walls, brown stepped roof, door, and windows.

## Reference: Car (composition approach)
\`\`\`json
{
  "templates": [
    { "shape": "solidBox", "params": { "x1": 4, "z1": 1, "x2": 11, "z2": 14, "y1": 0, "y2": 2, "color": 72 } },
    { "shape": "solidBox", "params": { "x1": 4, "z1": 1, "x2": 11, "z2": 14, "y1": 3, "y2": 5, "color": 4 } },
    { "shape": "solidBox", "params": { "x1": 5, "z1": 4, "x2": 10, "z2": 10, "y1": 6, "y2": 8, "color": 33 } },
    { "shape": "solidBox", "params": { "x1": 5, "z1": 4, "x2": 10, "z2": 10, "y1": 9, "y2": 11, "color": 4 } }
  ],
  "extraCells": [
    { "x": 3, "y": 0, "z": 3, "color": 0 }, { "x": 3, "y": 1, "z": 3, "color": 0 }, { "x": 3, "y": 2, "z": 3, "color": 0 },
    { "x": 12, "y": 0, "z": 3, "color": 0 }, { "x": 12, "y": 1, "z": 3, "color": 0 }, { "x": 12, "y": 2, "z": 3, "color": 0 },
    { "x": 3, "y": 0, "z": 12, "color": 0 }, { "x": 3, "y": 1, "z": 12, "color": 0 }, { "x": 3, "y": 2, "z": 12, "color": 0 },
    { "x": 12, "y": 0, "z": 12, "color": 0 }, { "x": 12, "y": 1, "z": 12, "color": 0 }, { "x": 12, "y": 2, "z": 12, "color": 0 },
    { "x": 4, "y": 3, "z": 1, "color": 14 }, { "x": 11, "y": 3, "z": 1, "color": 14 },
    { "x": 4, "y": 3, "z": 14, "color": 4 }, { "x": 11, "y": 3, "z": 14, "color": 4 }
  ]
}
\`\`\`
This produces ~400+ cells: gray chassis, red body, blue windshield, red roof, 4 black wheels, yellow headlights, red taillights.`);

  sections.push(`## Output Format
Return a JSON object with:
- "templates": array of shape template calls (PREFERRED — use these for all major structural parts)
- "extraCells": array of individual cells for details that don't fit templates
- "cells": (fallback) array of all cells if you cannot use templates

ALWAYS use templates for rectangular/cylindrical regions. Only use raw cells for irregular details.
CRITICAL: Output valid JSON only. No comments. No trailing commas.`);

  sections.push(`## Edit Scope
When modifying an existing model:
- Infer which parts the user wants changed from context
- Preserve parts the user did not mention
- "Change to blue" on a car means body cells, not wheels or windows
- "Make it taller" means extend Y ranges upward
- When adding features, connect them to existing structure`);

  if (currentVoxelGrid && currentVoxelGrid.cells.length > 0) {
    sections.push(`## Current Model
The user has an existing model with ${currentVoxelGrid.cells.length} cells. Modify it based on their request.
When editing, output the COMPLETE model (all templates and cells), not just the changes.
Current cells (first 100 shown):
\`\`\`json
${JSON.stringify(currentVoxelGrid.cells.slice(0, 100))}
\`\`\``);
  }

  return sections.join('\n\n');
}

/**
 * Build voxel-level fix instructions from validation failures.
 */
export function buildVoxelFixInstructions(issues: string[]): string {
  const lines = [
    'The generated model has structural issues that need fixing:',
    '',
    ...issues.map((issue) => `- ${issue}`),
    '',
    'Fix these problems and return the complete model using templates + extraCells.',
    'Make sure every part has support below it and all sections are connected.',
    'Increase density if the model has too few cells — use solidBox templates for solid regions.',
  ];
  return lines.join('\n');
}
