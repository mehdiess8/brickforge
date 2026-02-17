import * as THREE from 'three';
import { LEGO_GRID } from './constants';

/**
 * Snaps all direct child positions in a group to the LEGO grid.
 * X and Z snap to stud spacing (20 LDU = 8mm).
 * Y snaps to plate height (8 LDU = 3.2mm).
 *
 * This ensures all parts align to the standard LEGO grid even if
 * the source file has slightly off-grid coordinates.
 */
export function snapToGrid(group: THREE.Group): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Group) {
      if (child === group) return; // skip root

      const pos = child.position;
      pos.x = Math.round(pos.x / LEGO_GRID.STUD_SPACING) * LEGO_GRID.STUD_SPACING;
      pos.y = Math.round(pos.y / LEGO_GRID.PLATE_HEIGHT) * LEGO_GRID.PLATE_HEIGHT;
      pos.z = Math.round(pos.z / LEGO_GRID.STUD_SPACING) * LEGO_GRID.STUD_SPACING;
    }
  });
}
