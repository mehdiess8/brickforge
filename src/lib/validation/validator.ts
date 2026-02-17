/**
 * Unified validation orchestrator for BrickForge models.
 * Runs connectivity, collision, and stability checks sequentially.
 * A model is valid only if all three checks pass.
 */
import type { BrickForgeModel } from '@/types/ldraw';
import { checkConnectivity, type ConnectivityResult } from './connectivity';
import { checkCollisions, type CollisionResult } from './collision';
import { checkStability, type StabilityResult } from './stability';

export interface ValidationResult {
  valid: boolean;
  connectivity: ConnectivityResult;
  collisions: CollisionResult;
  stability: StabilityResult;
}

/**
 * Validate a BrickForge model for physical buildability.
 * Checks connectivity (no floating parts), collisions (no overlapping bricks),
 * and stability (center of gravity within support footprint).
 */
export function validateModel(model: BrickForgeModel): ValidationResult {
  const connectivity = checkConnectivity(model.parts);
  const collisions = checkCollisions(model.parts);
  const stability = checkStability(model.parts);

  return {
    valid: connectivity.valid && collisions.valid && stability.valid,
    connectivity,
    collisions,
    stability,
  };
}
