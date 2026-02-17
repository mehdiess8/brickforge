'use client';

import * as THREE from 'three';
import type { PartEntry } from '@/types/ldraw';
import { getColorName, getColorHex } from '@/lib/ldraw/colors';

// Cache for parts manifest (loaded once)
let manifestCache: Map<string, string> | null = null;

async function getManifest(): Promise<Map<string, string>> {
  if (manifestCache) return manifestCache;
  try {
    const res = await fetch('/ldraw/parts-manifest.json');
    const data: Array<{ partId: string; description: string }> = await res.json();
    manifestCache = new Map(data.map((p) => [p.partId, p.description]));
  } catch {
    manifestCache = new Map();
  }
  return manifestCache;
}

/**
 * Extracts a deduplicated parts list from a loaded LDraw model.
 * MUST be called BEFORE geometry merging — merging destroys part metadata.
 *
 * LDrawLoader stores: userData.fileName, userData.colorCode
 * Color 16 = "inherit from parent" — these are sub-parts, not top-level placements.
 */
export async function extractPartsList(model: THREE.Group): Promise<PartEntry[]> {
  const manifest = await getManifest();
  const partsMap = new Map<string, PartEntry>();

  model.traverse((child: THREE.Object3D) => {
    const userData = child.userData;
    if (!userData) return;

    const fileName = userData.fileName;
    if (!fileName || typeof fileName !== 'string') return;
    if (!fileName.endsWith('.dat')) return;

    // Skip sub-parts with color 16 (inherit) — only count top-level placements
    const colorCode = userData.colorCode;
    if (colorCode === undefined || colorCode === 16) return;

    // Extract part number from filename
    const partNumber = fileName.replace(/\.dat$/i, '').replace(/^.*[/\\]/, '');

    const key = `${partNumber}_${colorCode}`;

    if (partsMap.has(key)) {
      partsMap.get(key)!.quantity += 1;
    } else {
      const description = manifest.get(partNumber) ?? partNumber;
      partsMap.set(key, {
        partNumber,
        name: description,
        colorCode,
        colorName: getColorName(colorCode),
        colorHex: getColorHex(colorCode),
        quantity: 1,
      });
    }
  });

  return Array.from(partsMap.values()).sort((a, b) =>
    a.partNumber.localeCompare(b.partNumber, undefined, { numeric: true })
  );
}
