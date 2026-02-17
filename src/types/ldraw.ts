/**
 * TypeScript types for the BrickForge model format and LDraw viewer.
 */

/** The canonical BrickForge model format — a named model with placed parts. */
export interface BrickForgeModel {
  name: string;
  parts: BrickForgePart[];
}

/** Individual part placement within a model. */
export interface BrickForgePart {
  partId: string;
  color: number;
  position: [number, number, number];
  rotation: [number, number, number];
}

/** Parts list entry for display in the parts list panel. */
export interface PartEntry {
  partNumber: string;
  name: string;
  colorCode: number;
  colorName: string;
  colorHex: string;
  quantity: number;
}

/** Error states for the 3D viewer. */
export interface ViewerError {
  type: 'load' | 'webgl' | 'unknown';
  message: string;
}
