'use client';

import * as THREE from 'three';
import type { PartEntry } from '@/types/ldraw';
import { getColorName, getColorHex } from '@/lib/ldraw/colors';

/**
 * Extracts a deduplicated parts list from a loaded LDraw model.
 * MUST be called BEFORE geometry merging — merging destroys part metadata.
 *
 * LDrawLoader stores: userData.fileName, userData.colorCode
 */
export function extractPartsList(model: THREE.Group): PartEntry[] {
  const partsMap = new Map<string, PartEntry>();

  model.traverse((child: THREE.Object3D) => {
    const userData = child.userData;
    if (!userData) return;

    // LDrawLoader uses fileName (e.g. "3001.dat") and colorCode
    const fileName = userData.fileName;
    if (!fileName || typeof fileName !== 'string') return;
    // Skip non-part references (directories, the model itself)
    if (!fileName.endsWith('.dat')) return;

    const colorCode = typeof userData.colorCode === 'number' ? userData.colorCode : 0;

    // Extract part number from filename (e.g. "3001.dat" -> "3001")
    const partNumber = fileName.replace(/\.dat$/i, '').replace(/^.*[/\\]/, '');

    const key = `${partNumber}_${colorCode}`;

    if (partsMap.has(key)) {
      partsMap.get(key)!.quantity += 1;
    } else {
      partsMap.set(key, {
        partNumber,
        name: partNumber, // LDrawLoader doesn't provide display names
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
