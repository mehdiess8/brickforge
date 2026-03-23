/**
 * Designer Agent — produces architectural blueprints from user prompts.
 *
 * The Designer thinks in regions (semantic parts), NOT coordinates.
 * Its output is a Blueprint that the Sculptor converts into voxels.
 */

import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import type { Blueprint } from './types';
import type { VoxelGrid } from '@/types/voxel';

const RegionSchema = z.object({
  label: z.string(),
  shape: z.enum(['solidBox', 'hollowBox', 'cylinder', 'pyramid', 'arch', 'custom']),
  purpose: z.string(),
  xRange: z.tuple([z.number(), z.number()]),
  zRange: z.tuple([z.number(), z.number()]),
  yRange: z.tuple([z.number(), z.number()]),
  color: z.number(),
  hollow: z.boolean().optional(),
  notes: z.string().optional(),
});

export const BlueprintSchema = z.object({
  modelName: z.string(),
  description: z.string(),
  overallDimensions: z.object({
    width: z.number(),
    depth: z.number(),
    height: z.number(),
  }),
  symmetry: z.enum(['none', 'x', 'z', 'xz']),
  regions: z.array(RegionSchema),
  detailInstructions: z.string(),
  estimatedCellCount: z.number(),
});

const COLOR_PALETTE = `0:Black, 1:Blue, 2:Green, 4:Red, 5:DarkPink, 6:Brown, 7:LightGray, 14:Yellow, 15:White, 19:Tan, 22:Purple, 25:Orange, 27:Lime, 28:DarkTan, 33:TransBlue, 36:TransRed, 41:TransGreen, 46:TransYellow, 70:ReddishBrown, 71:LightBluishGray, 72:DarkBluishGray`;

function summarizeVoxelContext(grid: VoxelGrid): string {
  const cells = grid.cells;
  if (cells.length === 0) return 'Empty model.';

  let minX = 16, maxX = -1, minZ = 16, maxZ = -1, minY = 48, maxY = -1;
  const colorCounts: Record<number, number> = {};
  for (const c of cells) {
    if (c.x < minX) minX = c.x;
    if (c.x > maxX) maxX = c.x;
    if (c.z < minZ) minZ = c.z;
    if (c.z > maxZ) maxZ = c.z;
    if (c.y < minY) minY = c.y;
    if (c.y > maxY) maxY = c.y;
    colorCounts[c.color] = (colorCounts[c.color] || 0) + 1;
  }

  const colorSummary = Object.entries(colorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([c, n]) => `color ${c}: ${n} cells`)
    .join(', ');

  return `Existing model: ${cells.length} cells, bounds X[${minX}-${maxX}] Z[${minZ}-${maxZ}] Y[${minY}-${maxY}]. Colors: ${colorSummary}.`;
}

export function buildDesignerPrompt(voxelContext?: VoxelGrid): string {
  const sections: string[] = [];

  sections.push(`You are a LEGO architect. You produce BLUEPRINTS — structured plans that describe the regions and parts of a LEGO model. You do NOT output coordinates or voxels. A separate Sculptor agent will convert your blueprint into voxel data.

Your job is to think about:
- What does this model look like in real life?
- What are its major structural parts (base, body, roof, wheels, etc.)?
- What proportions and colors make it recognizable?
- What details make it distinctive?`);

  sections.push(`## Grid Constraints
- The build grid is 16×16 studs (X: 0-15, Z: 0-15) and up to 48 plates tall (Y: 0-47)
- 3 Y layers = 1 brick height. A 5-brick-tall wall = Y range [0, 14]
- Models should USE the grid. A house should be at least 10×10 studs. A car at least 8×14 studs.
- Think in stud units for width/depth and plate units for height.`);

  sections.push(`## Available Shapes for Regions
- solidBox: Filled rectangular block (foundations, floors, solid walls)
- hollowBox: Perimeter walls only (buildings with interior space)
- cylinder: Round column (towers, tree trunks, wheels)
- pyramid: Stepped shrinking layers (roofs, mountains)
- arch: U-shaped opening (doorways, bridges)
- custom: Irregular shape described in notes (the Sculptor will place cells manually)`);

  sections.push(`## Color Palette (LDraw codes)
${COLOR_PALETTE}`);

  sections.push(`## Scale & Height Guidelines
- 3 Y layers = 1 brick height. ALWAYS think in brick heights, then multiply by 3 for Y values.
- Real LEGO proportions matter! Objects should look 3D, not flat pancakes.

**Height reference (in Y plate units):**
- 1 brick = 3 plates (Y range of 3)
- A wheel = 3 plates tall (1 brick)
- A car body = 6-9 plates tall (2-3 bricks) ABOVE the wheels
- A car total = 18-24 plates tall (6-8 bricks)
- A house wall = 15-18 plates tall (5-6 bricks)
- A house total with roof = 30-42 plates tall (10-14 bricks)
- A tree trunk = 12-18 plates tall (4-6 bricks)

**Size targets:**
- Small item (tree, lamp, flower): 60-150 cells, ~4-8 studs wide, 12-24 plates tall
- Medium item (car, animal, chair): 300-500 cells, 8-14 studs, 18-30 plates tall
- Large item (house, castle, ship): 500-1000 cells, 10-16 studs, 24-42 plates tall
- CRITICAL: If your model is less than 15 plates tall, it will look flat. Make it TALLER.`);

  sections.push(`## Reference Blueprints

### House Blueprint
{
  "modelName": "Classic House",
  "description": "A two-story house with peaked roof, front door, and windows",
  "overallDimensions": { "width": 11, "depth": 11, "height": 36 },
  "symmetry": "x",
  "regions": [
    { "label": "foundation", "shape": "solidBox", "purpose": "Gray stone base slab", "xRange": [2,12], "zRange": [2,12], "yRange": [0,2], "color": 71 },
    { "label": "walls", "shape": "hollowBox", "purpose": "Red brick walls, 6 bricks tall", "xRange": [2,12], "zRange": [2,12], "yRange": [3,20], "color": 4 },
    { "label": "roof", "shape": "pyramid", "purpose": "Brown peaked roof", "xRange": [1,13], "zRange": [1,13], "yRange": [21,35], "color": 70 }
  ],
  "detailInstructions": "Add a brown door (6 plates tall, 2 studs wide) at front center starting at Y=3. Add 2 trans-blue windows (3 plates tall) on each side wall at Y=9-11. Add a yellow 1x1 chimney stack on the right side of the roof up to Y=35.",
  "estimatedCellCount": 650
}

### Car Blueprint
{
  "modelName": "Classic Car",
  "description": "A car with chassis, body, windshield cabin, and 4 wheels",
  "overallDimensions": { "width": 8, "depth": 14, "height": 21 },
  "symmetry": "x",
  "regions": [
    { "label": "wheel-fl", "shape": "cylinder", "purpose": "Front-left wheel", "xRange": [2,4], "zRange": [2,4], "yRange": [0,2], "color": 0, "notes": "cx=3, cz=3, r=1" },
    { "label": "wheel-fr", "shape": "cylinder", "purpose": "Front-right wheel", "xRange": [11,13], "zRange": [2,4], "yRange": [0,2], "color": 0, "notes": "cx=12, cz=3, r=1" },
    { "label": "wheel-rl", "shape": "cylinder", "purpose": "Rear-left wheel", "xRange": [2,4], "zRange": [11,13], "yRange": [0,2], "color": 0, "notes": "cx=3, cz=12, r=1" },
    { "label": "wheel-rr", "shape": "cylinder", "purpose": "Rear-right wheel", "xRange": [11,13], "zRange": [11,13], "yRange": [0,2], "color": 0, "notes": "cx=12, cz=12, r=1" },
    { "label": "chassis", "shape": "solidBox", "purpose": "Dark gray undercarriage between wheels", "xRange": [4,11], "zRange": [1,14], "yRange": [0,2], "color": 72 },
    { "label": "body-lower", "shape": "solidBox", "purpose": "Red car body lower section", "xRange": [4,11], "zRange": [1,14], "yRange": [3,8], "color": 4 },
    { "label": "body-upper", "shape": "solidBox", "purpose": "Red car body upper section (narrower)", "xRange": [4,11], "zRange": [2,13], "yRange": [9,11], "color": 4 },
    { "label": "windshield", "shape": "solidBox", "purpose": "Trans-blue windshield and windows", "xRange": [5,10], "zRange": [4,10], "yRange": [12,17], "color": 33 },
    { "label": "roof", "shape": "solidBox", "purpose": "Red roof over cabin", "xRange": [4,11], "zRange": [3,11], "yRange": [18,20], "color": 4 }
  ],
  "detailInstructions": "Add yellow headlights (color 14) at front face Y=6-8. Add red taillights (color 4) at rear face Y=6-8. The body should step inward at the cabin to create a visible shape change. Hood (front of body above Y=9) should be solid red, not windshield.",
  "estimatedCellCount": 450
}`);

  sections.push(`## Output Rules
1. Every region MUST have valid coordinate ranges within grid bounds (0-15 for X/Z, 0-47 for Y)
2. Regions should overlap minimally — the Sculptor will handle deduplication
3. The first region should ALWAYS be at Y=0 (touching the ground)
4. estimatedCellCount should be realistic — calculate rough volume of each region
5. detailInstructions should describe specific decorative elements the Sculptor should add as extra cells
6. Use symmetry hints to help the Sculptor mirror features`);

  if (voxelContext && voxelContext.cells.length > 0) {
    sections.push(`## Current Model (Edit Mode)
${summarizeVoxelContext(voxelContext)}

The user wants to MODIFY this existing model. Your blueprint should describe the FULL model after changes (not just the diff). Preserve parts the user didn't mention.`);
  }

  return sections.join('\n\n');
}

export async function runDesigner(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  voxelContext?: VoxelGrid,
): Promise<Blueprint> {
  const result = await generateObject({
    model: anthropic('claude-sonnet-4-20250514'),
    system: buildDesignerPrompt(voxelContext),
    messages,
    schema: BlueprintSchema,
  });
  return result.object as Blueprint;
}
