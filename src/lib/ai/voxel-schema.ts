import { z } from 'zod';

/**
 * Zod schema for AI voxel grid structured output.
 * Supports two output modes:
 * 1. Template-based: LLM outputs shape primitives + detail cells (preferred)
 * 2. Raw cells: LLM enumerates every cell directly (backward compat)
 *
 * Note: Avoid .describe() on arrays — Anthropic structured output API rejects it.
 */

export const VoxelCellSchema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number(),
  color: z.number(),
});

const VoxelTemplateSchema = z.object({
  shape: z.enum(['solidBox', 'hollowBox', 'cylinder', 'pyramid', 'arch']),
  params: z.record(z.string(), z.number()),
});

export const VoxelGridSchema = z.object({
  templates: z.array(VoxelTemplateSchema).optional(),
  extraCells: z.array(VoxelCellSchema).optional(),
  cells: z.array(VoxelCellSchema).optional(),
});

/** Schema for the Sculptor agent — templates + extraCells only, no raw cells field. */
export const SculptorOutputSchema = z.object({
  templates: z.array(VoxelTemplateSchema),
  extraCells: z.array(VoxelCellSchema).optional(),
});

export type VoxelGridOutput = z.infer<typeof VoxelGridSchema>;
