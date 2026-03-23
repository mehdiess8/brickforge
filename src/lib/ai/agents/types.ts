/**
 * Shared types for the multi-agent voxel design pipeline.
 *
 * Designer → Sculptor → Critic orchestration.
 */

/** A semantic region in the blueprint — one logical part of the model. */
export interface Region {
  label: string;
  shape: 'solidBox' | 'hollowBox' | 'cylinder' | 'pyramid' | 'arch' | 'custom';
  purpose: string;
  xRange: [number, number];
  zRange: [number, number];
  yRange: [number, number];
  color: number;
  hollow?: boolean;
  notes?: string;
}

/** Designer agent output — architectural blueprint, NOT coordinates. */
export interface Blueprint {
  modelName: string;
  description: string;
  overallDimensions: { width: number; depth: number; height: number };
  symmetry: 'none' | 'x' | 'z' | 'xz';
  regions: Region[];
  detailInstructions: string;
  estimatedCellCount: number;
}

/** A single issue found by the Critic. */
export interface CriticIssue {
  severity: 'error' | 'warning' | 'suggestion';
  category: 'density' | 'connectivity' | 'proportion' | 'symmetry' | 'completeness' | 'color';
  description: string;
  suggestedFix: string;
}

/** Critic agent output — approval or feedback for the Sculptor. */
export interface CriticFeedback {
  approved: boolean;
  overallScore: number;
  issues: CriticIssue[];
  summary: string;
}

/** Summary stats computed deterministically from the voxel grid for the Critic. */
export interface GridStats {
  totalCells: number;
  expectedCells: number;
  boundingBox: { minX: number; maxX: number; minZ: number; maxZ: number; minY: number; maxY: number };
  layerDensity: Record<number, number>;
  colorDistribution: Record<number, number>;
  connectivityValid: boolean;
  symmetryScore: number;
}
