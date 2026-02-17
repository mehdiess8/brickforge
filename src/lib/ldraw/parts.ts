'use client';

import * as THREE from 'three';
import type { PartEntry } from '@/types/ldraw';
import { getColorName, getColorHex } from '@/lib/ldraw/colors';

/**
 * Extracts a deduplicated parts list from a loaded LDraw model.
 * MUST be called BEFORE geometry merging — merging destroys part metadata.
 */
export function extractPartsList(model: THREE.Group): PartEntry[] {
  const partsMap = new Map<string, PartEntry>();

  model.traverse((child: THREE.Object3D) => {
    // LDrawLoader stores part metadata in userData
    const userData = child.userData;
    if (!userData || !userData.partNumber) return;

    const partNumber = String(userData.partNumber);
    const colorCode = typeof userData.colorCode === 'number' ? userData.colorCode : 0;
    const key = `${partNumber}_${colorCode}`;

    if (partsMap.has(key)) {
      partsMap.get(key)!.quantity += 1;
    } else {
      partsMap.set(key, {
        partNumber,
        name: userData.partName || partNumber,
        colorCode,
        colorName: getColorName(colorCode),
        colorHex: getColorHex(colorCode),
        quantity: 1,
      });
    }
  });

  return Array.from(partsMap.values()).sort((a, b) =>
    a.partNumber.localeCompare(b.partNumber)
  );
}
