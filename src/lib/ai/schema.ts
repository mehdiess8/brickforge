import { z } from 'zod';

/**
 * Zod schemas for BrickForge AI structured output.
 * Mirrors the BrickForgeModel/BrickForgePart interfaces from src/types/ldraw.ts.
 */

/** Schema for a single part placement within a model. */
export const BrickForgePartSchema = z.object({
  partId: z.string(),
  color: z.number(),
  position: z.array(z.number()).describe('x, y, z coordinates in LDU'),
  rotation: z.array(z.number()).describe('rx, ry, rz Euler angles in degrees'),
});

/** Schema for a complete BrickForge model. */
export const BrickForgeModelSchema = z.object({
  name: z.string(),
  parts: z.array(BrickForgePartSchema),
});

/** Inferred type for a single part — matches BrickForgePart interface. */
export type BrickForgePartOutput = z.infer<typeof BrickForgePartSchema>;

/** Inferred type for a complete model — matches BrickForgeModel interface. */
export type BrickForgeModelOutput = z.infer<typeof BrickForgeModelSchema>;
