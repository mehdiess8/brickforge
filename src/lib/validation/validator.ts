/**
 * Unified validation orchestrator for BrickForge models.
 * Runs connectivity, collision, and stability checks.
 */
import type { BrickForgeModel } from '@/types/ldraw';
import type { ConnectivityResult } from './connectivity';
import type { CollisionResult } from './collision';
import type { StabilityResult } from './stability';

export interface ValidationResult {
  valid: boolean;
  connectivity: ConnectivityResult;
  collisions: CollisionResult;
  stability: StabilityResult;
}

export function validateModel(_model: BrickForgeModel): ValidationResult {
  // TODO: implement
  throw new Error('Not implemented');
}
