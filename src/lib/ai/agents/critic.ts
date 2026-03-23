/**
 * Critic Agent — reviews voxel grids for structural and aesthetic quality.
 *
 * Uses Haiku for cost efficiency. Receives deterministic GridStats (not raw cells)
 * to keep input tokens low. Returns approval or actionable feedback.
 */

import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import type { Blueprint, CriticFeedback, GridStats } from './types';
import type { VoxelGrid } from '@/types/voxel';

const CriticIssueSchema = z.object({
  severity: z.enum(['error', 'warning', 'suggestion']),
  category: z.enum(['density', 'connectivity', 'proportion', 'symmetry', 'completeness', 'color']),
  description: z.string(),
  suggestedFix: z.string(),
});

export const CriticFeedbackSchema = z.object({
  approved: z.boolean(),
  overallScore: z.number(),
  issues: z.array(CriticIssueSchema),
  summary: z.string(),
});

/** Compute deterministic summary stats from a voxel grid and blueprint. */
export function computeGridStats(grid: VoxelGrid, blueprint: Blueprint): GridStats {
  const cells = grid.cells;

  // Bounding box
  let minX = 16, maxX = -1, minZ = 16, maxZ = -1, minY = 48, maxY = -1;
  const layerDensity: Record<number, number> = {};
  const colorDistribution: Record<number, number> = {};

  for (const c of cells) {
    if (c.x < minX) minX = c.x;
    if (c.x > maxX) maxX = c.x;
    if (c.z < minZ) minZ = c.z;
    if (c.z > maxZ) maxZ = c.z;
    if (c.y < minY) minY = c.y;
    if (c.y > maxY) maxY = c.y;
    layerDensity[c.y] = (layerDensity[c.y] || 0) + 1;
    colorDistribution[c.color] = (colorDistribution[c.color] || 0) + 1;
  }

  // Connectivity check (simplified — check Y=0 has cells)
  const hasBase = cells.some(c => c.y === 0);

  // Symmetry score (X-axis) — compare left half to mirrored right half
  let symmetryScore = 0;
  if (cells.length > 0) {
    const midX = (minX + maxX) / 2;
    const posSet = new Set(cells.map(c => `${c.x},${c.y},${c.z}`));
    let matched = 0;
    let total = 0;
    for (const c of cells) {
      const mirroredX = Math.round(2 * midX - c.x);
      if (mirroredX >= 0 && mirroredX <= 15) {
        total++;
        if (posSet.has(`${mirroredX},${c.y},${c.z}`)) matched++;
      }
    }
    symmetryScore = total > 0 ? Math.round((matched / total) * 100) / 100 : 0;
  }

  return {
    totalCells: cells.length,
    expectedCells: blueprint.estimatedCellCount,
    boundingBox: { minX, maxX, minZ, maxZ, minY, maxY },
    layerDensity,
    colorDistribution,
    connectivityValid: hasBase,
    symmetryScore,
  };
}

function statsToMessage(stats: GridStats, blueprint: Blueprint): string {
  const lines: string[] = [];
  lines.push(`## Model: "${blueprint.modelName}"`);
  lines.push(`Description: ${blueprint.description}`);
  lines.push(`Expected regions: ${blueprint.regions.map(r => r.label).join(', ')}`);
  lines.push('');
  lines.push('## Grid Statistics:');
  lines.push(`- Total cells: ${stats.totalCells} (expected: ~${stats.expectedCells})`);
  lines.push(`- Bounding box: X[${stats.boundingBox.minX}-${stats.boundingBox.maxX}] Z[${stats.boundingBox.minZ}-${stats.boundingBox.maxZ}] Y[${stats.boundingBox.minY}-${stats.boundingBox.maxY}]`);
  lines.push(`- Has base at Y=0: ${stats.connectivityValid}`);
  lines.push(`- X-symmetry score: ${stats.symmetryScore} (1.0 = perfectly symmetric)`);

  // Layer density histogram (grouped by brick heights)
  lines.push('- Layer density (cells per Y level, grouped by brick height):');
  const maxLayer = Math.max(...Object.keys(stats.layerDensity).map(Number));
  for (let y = 0; y <= maxLayer; y += 3) {
    const count = (stats.layerDensity[y] || 0) + (stats.layerDensity[y + 1] || 0) + (stats.layerDensity[y + 2] || 0);
    if (count > 0) {
      lines.push(`  Y[${y}-${y + 2}]: ${count} cells`);
    }
  }

  // Color distribution
  lines.push('- Colors used:');
  const sortedColors = Object.entries(stats.colorDistribution)
    .sort((a, b) => b[1] - a[1]);
  for (const [color, count] of sortedColors) {
    const pct = Math.round((count / stats.totalCells) * 100);
    lines.push(`  Color ${color}: ${count} cells (${pct}%)`);
  }

  // Check which blueprint regions might be missing
  const regionChecks: string[] = [];
  for (const region of blueprint.regions) {
    const regionColor = region.color;
    const hasColor = stats.colorDistribution[regionColor] > 0;
    if (!hasColor) {
      regionChecks.push(`"${region.label}" (color ${regionColor}) — NO cells found with this color!`);
    }
  }
  if (regionChecks.length > 0) {
    lines.push('');
    lines.push('## Potentially Missing Regions:');
    for (const check of regionChecks) {
      lines.push(`- ${check}`);
    }
  }

  return lines.join('\n');
}

export function buildCriticPrompt(): string {
  return `You are a LEGO design critic. You review voxel models by analyzing their statistics (NOT raw cells). You check for quality issues and decide whether the model is good enough to show the user.

## Evaluation Criteria
1. **Density**: Total cells should be close to expected count (within 30%). Too few = sparse/ugly. Too many = probably fine.
2. **Connectivity**: Must have a base at Y=0. Layer density should not have empty gaps (missing Y levels between filled ones).
3. **Proportion**: Bounding box should roughly match the blueprint's overallDimensions. Tall/thin when it should be wide/flat = bad.
4. **Symmetry**: If blueprint says symmetry is "x" or "xz", symmetry score should be > 0.6.
5. **Completeness**: All blueprint regions should be represented (check color distribution against region colors).
6. **Color**: Color distribution should make sense — main structural color dominant, accent colors present but not overwhelming.

## Scoring
- 8-10: Approve — model is good
- 5-7: Minor issues — approve with suggestions
- 1-4: Reject — needs significant fixes

## Rules
- Set approved=true if overallScore >= 5
- Set approved=false if overallScore < 5
- Keep issues actionable — tell the Sculptor exactly what to fix
- Focus on the biggest problems (max 4 issues)
- Do NOT be overly critical of small imperfections — LEGO models are inherently blocky`;
}

export async function runCritic(
  blueprint: Blueprint,
  gridStats: GridStats,
): Promise<CriticFeedback> {
  const result = await generateObject({
    model: anthropic('claude-sonnet-4-20250514'),
    system: buildCriticPrompt(),
    messages: [
      { role: 'user', content: statsToMessage(gridStats, blueprint) },
    ],
    schema: CriticFeedbackSchema,
  });
  return result.object as CriticFeedback;
}
