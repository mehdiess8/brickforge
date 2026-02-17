import * as THREE from 'three';

/**
 * LEGO grid dimensions in LDraw units (LDU).
 * 1 LDU = 0.4mm, so 20 LDU = 8mm = one stud spacing.
 */
export const LEGO_GRID = {
  /** Stud center-to-center spacing: 8mm = 20 LDU */
  STUD_SPACING: 20,
  /** Plate height: 3.2mm = 8 LDU */
  PLATE_HEIGHT: 8,
  /** Brick height (3 plates): 9.6mm = 24 LDU */
  BRICK_HEIGHT: 24,
  /** Stud diameter: 4.8mm = 12 LDU */
  STUD_DIAMETER: 12,
} as const;

/** Default camera configuration for the 3D viewer. */
export const DEFAULT_CAMERA = {
  position: new THREE.Vector3(150, 200, 150),
  fov: 45,
} as const;

/** Orbit controls zoom limits. */
export const ZOOM_LIMITS = {
  minDistance: 50,
  maxDistance: 2000,
} as const;

/** Light instruction-style background color. */
export const VIEWER_BG_COLOR = '#f0f2f5';
