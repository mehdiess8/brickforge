/**
 * Voxel grid types for the two-stage AI design pipeline.
 *
 * Resolution: 1 stud XZ (20 LDU) × 1 plate height Y (8 LDU).
 * Grid bounds: X 0–15, Z 0–15, Y 0–47 (16 studs × 16 studs × 48 plate layers).
 */

/** A single filled cell in the voxel grid. */
export interface VoxelCell {
  /** X position in stud units (0–15). */
  x: number;
  /** Y position in plate-height units (0–47). 3 consecutive Y = 1 brick height. */
  y: number;
  /** Z position in stud units (0–15). */
  z: number;
  /** LDraw color code. */
  color: number;
}

/** Sparse voxel grid — only filled cells are stored. */
export interface VoxelGrid {
  cells: VoxelCell[];
}

/** A shape template call that the LLM can use instead of enumerating cells. */
export interface VoxelTemplate {
  /** Template function name: solidBox, hollowBox, cylinder, pyramid, arch */
  shape: 'solidBox' | 'hollowBox' | 'cylinder' | 'pyramid' | 'arch';
  /** Parameters depend on shape type. All coordinates in stud/plate units. */
  params: Record<string, number>;
}

/** Extended voxel output that supports both templates and raw cells. */
export interface VoxelGridWithTemplates {
  templates?: VoxelTemplate[];
  extraCells?: VoxelCell[];
  cells?: VoxelCell[];
}

/** Result of voxel structural validation. */
export interface VoxelValidationResult {
  valid: boolean;
  issues: string[];
  /** The cleaned grid after auto-fixes (removed floaters, clamped bounds). */
  fixedGrid: VoxelGrid;
  /** Number of cells removed during auto-fix. */
  removedCount: number;
}
