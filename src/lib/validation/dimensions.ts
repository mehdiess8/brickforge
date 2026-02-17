/**
 * Part dimension lookup table for collision detection and connectivity validation.
 * All dimensions in LDraw Units (LDU).
 *
 * Reference:
 * - 1 stud = 20 LDU
 * - 1 brick height = 24 LDU
 * - 1 plate height = 8 LDU
 */

/** Dimensions of a part in LDU. */
export interface PartDimensions {
  /** Width in LDU (along X axis). */
  width: number;
  /** Height in LDU (along Y axis). */
  height: number;
  /** Depth in LDU (along Z axis). */
  depth: number;
}

/**
 * Hardcoded dimensions for the most common LDraw parts.
 * Format: partId -> { width, height, depth } in LDU.
 *
 * Naming convention for bricks/plates: "NxM" means N studs deep, M studs wide.
 * Width = M * 20 LDU, Depth = N * 20 LDU.
 */
const KNOWN_DIMENSIONS: Record<string, PartDimensions> = {
  // === Bricks (height: 24 LDU) ===
  '3005': { width: 20, height: 24, depth: 20 },    // Brick 1x1
  '3004': { width: 40, height: 24, depth: 20 },    // Brick 1x2
  '3622': { width: 60, height: 24, depth: 20 },    // Brick 1x3
  '3010': { width: 80, height: 24, depth: 20 },    // Brick 1x4
  '3009': { width: 120, height: 24, depth: 20 },   // Brick 1x6
  '3008': { width: 160, height: 24, depth: 20 },   // Brick 1x8
  '3003': { width: 40, height: 24, depth: 40 },    // Brick 2x2
  '3002': { width: 60, height: 24, depth: 40 },    // Brick 2x3
  '3001': { width: 80, height: 24, depth: 40 },    // Brick 2x4
  '2456': { width: 120, height: 24, depth: 40 },   // Brick 2x6
  '3007': { width: 160, height: 24, depth: 40 },   // Brick 2x8

  // === Plates (height: 8 LDU) ===
  '3024': { width: 20, height: 8, depth: 20 },     // Plate 1x1
  '3023': { width: 40, height: 8, depth: 20 },     // Plate 1x2
  '3623': { width: 60, height: 8, depth: 20 },     // Plate 1x3
  '3710': { width: 80, height: 8, depth: 20 },     // Plate 1x4
  '3666': { width: 120, height: 8, depth: 20 },    // Plate 1x6
  '3460': { width: 160, height: 8, depth: 20 },    // Plate 1x8
  '3022': { width: 40, height: 8, depth: 40 },     // Plate 2x2
  '3021': { width: 60, height: 8, depth: 40 },     // Plate 2x3
  '3020': { width: 80, height: 8, depth: 40 },     // Plate 2x4
  '3795': { width: 120, height: 8, depth: 40 },    // Plate 2x6
  '3034': { width: 160, height: 8, depth: 40 },    // Plate 2x8
  '3832': { width: 40, height: 8, depth: 200 },    // Plate 2x10 (Baseplate-like)
  '3030': { width: 80, height: 8, depth: 80 },     // Plate 4x4 (estimated — if exists)
  '3035': { width: 80, height: 8, depth: 160 },    // Plate 4x8

  // === Tiles (height: 8 LDU, same as plate for collision) ===
  '3070b': { width: 20, height: 8, depth: 20 },    // Tile 1x1
  '3069b': { width: 40, height: 8, depth: 20 },    // Tile 1x2
  '63864': { width: 60, height: 8, depth: 20 },    // Tile 1x3
  '2431': { width: 80, height: 8, depth: 20 },     // Tile 1x4
  '6636': { width: 120, height: 8, depth: 20 },    // Tile 1x6
  '3068b': { width: 40, height: 8, depth: 40 },    // Tile 2x2

  // === Slopes (height: 24 LDU for 45-degree, varies for others) ===
  '3040': { width: 40, height: 24, depth: 20 },    // Slope 45 2x1
  '3039': { width: 40, height: 24, depth: 40 },    // Slope 45 2x2
  '3037': { width: 80, height: 24, depth: 40 },    // Slope 45 2x4
  '3298': { width: 60, height: 24, depth: 40 },    // Slope 33 3x2
  '3038': { width: 60, height: 24, depth: 40 },    // Slope 45 2x3
  '3665': { width: 40, height: 24, depth: 20 },    // Slope 45 2x1 Inverted
  '3660': { width: 40, height: 24, depth: 40 },    // Slope 45 2x2 Inverted

  // === Round parts ===
  '3062b': { width: 20, height: 24, depth: 20 },   // Brick 1x1 Round
  '553':   { width: 40, height: 24, depth: 40 },   // Brick 2x2 Round Dome Top
  '3941':  { width: 40, height: 24, depth: 40 },   // Brick 2x2 Round
  '6143':  { width: 40, height: 24, depth: 40 },   // Brick 2x2 Round

  // === Misc / Special ===
  '3957':  { width: 40, height: 8, depth: 20 },    // Antenna 4H (approximate)
  '2335':  { width: 40, height: 8, depth: 40 },    // Flag 2x2
  '4070':  { width: 20, height: 24, depth: 20 },   // Brick 1x1 with Headlight
};

/** Default dimensions for unknown parts (1x1 brick). */
const DEFAULT_DIMENSIONS: PartDimensions = { width: 20, height: 24, depth: 20 };

/**
 * Returns the dimensions of a part by its LDraw part ID.
 * Falls back to 1x1 brick dimensions (20x24x20 LDU) for unknown parts.
 */
export function getPartDimensions(partId: string): PartDimensions {
  return KNOWN_DIMENSIONS[partId] ?? DEFAULT_DIMENSIONS;
}
