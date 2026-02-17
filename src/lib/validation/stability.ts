/**
 * Center-of-gravity stability check for BrickForge models.
 * Flags models where CoG falls outside the support footprint.
 */
import type { BrickForgePart } from '@/types/ldraw';

export interface StabilityResult {
  valid: boolean;
  centerOfGravity: [number, number];
  supportFootprint: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export function checkStability(_parts: BrickForgePart[]): StabilityResult {
  // TODO: implement
  throw new Error('Not implemented');
}
