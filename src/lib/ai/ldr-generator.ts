import type { BrickForgeModel, BrickForgePart } from '@/types/ldraw';

/**
 * Converts a BrickForgeModel JSON to LDraw .ldr text format.
 * The output can be loaded by the existing LDrawLoader pipeline via a Blob URL.
 */

/**
 * Converts Euler angles (in degrees) to a 3x3 rotation matrix.
 * Returns the 9 matrix values [a, b, c, d, e, f, g, h, i] for the LDraw type 1 line.
 *
 * LDraw rotation matrix layout:
 *   | a b c |
 *   | d e f |
 *   | g h i |
 */
function eulerToMatrix(rx: number, ry: number, rz: number): number[] {
  const toRad = Math.PI / 180;
  const cx = Math.cos(rx * toRad);
  const sx = Math.sin(rx * toRad);
  const cy = Math.cos(ry * toRad);
  const sy = Math.sin(ry * toRad);
  const cz = Math.cos(rz * toRad);
  const sz = Math.sin(rz * toRad);

  // Rotation order: Y * X * Z (standard LDraw convention)
  const a = cy * cz + sy * sx * sz;
  const b = -cy * sz + sy * sx * cz;
  const c = sy * cx;
  const d = cx * sz;
  const e = cx * cz;
  const f = -sx;
  const g = -sy * cz + cy * sx * sz;
  const h = sy * sz + cy * sx * cz;
  const i = cy * cx;

  return [a, b, c, d, e, f, g, h, i];
}

/**
 * Rounds a number, snapping values very close to 0 to exactly 0.
 * Prevents floating point artifacts like "-0" or "0.0000001" in output.
 */
function cleanNum(n: number): string {
  const rounded = Math.round(n * 1e6) / 1e6;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

/**
 * Generates a single LDraw type 1 line for a part placement.
 *
 * Format: 1 <color> <x> <y> <z> <a> <b> <c> <d> <e> <f> <g> <h> <i> <partfile>
 */
function partToLine(part: BrickForgePart): string {
  const [rx, ry, rz] = part.rotation;
  const [x, rawY, z] = part.position;
  // BrickForge uses Y-up (positive = higher), LDraw uses Y-down (negative = higher).
  // Negate Y here so the viewer's Math.PI X-rotation renders the model right-side up.
  const y = -rawY;

  // Use identity matrix for zero rotation (common case, avoids floating point noise)
  const isZeroRotation = rx === 0 && ry === 0 && rz === 0;
  const matrix = isZeroRotation
    ? [1, 0, 0, 0, 1, 0, 0, 0, 1]
    : eulerToMatrix(rx, ry, rz);

  const matrixStr = matrix.map(cleanNum).join(' ');

  return `1 ${part.color} ${cleanNum(x)} ${cleanNum(y)} ${cleanNum(z)} ${matrixStr} ${part.partId}.dat`;
}

/**
 * Converts a BrickForgeModel to LDraw .ldr text format.
 * The output is loadable by the existing LDrawLoader pipeline.
 */
export function generateLdr(model: BrickForgeModel): string {
  const lines: string[] = [];

  // LDraw file header
  lines.push(`0 FILE ${model.name}.ldr`);
  lines.push(`0 ${model.name}`);
  lines.push(`0 Author: BrickForge AI`);
  lines.push('');

  // Part placement lines
  for (const part of model.parts) {
    lines.push(partToLine(part));
  }

  // End of file marker
  lines.push('');

  return lines.join('\n');
}
