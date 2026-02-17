import { describe, it, expect } from 'vitest';
import { checkConnectivity } from '../connectivity';
import type { BrickForgePart } from '@/types/ldraw';

/** Helper to create a part with defaults. */
function makePart(
  overrides: Partial<BrickForgePart> & { position: [number, number, number] }
): BrickForgePart {
  return {
    partId: '3001', // 2x4 brick: 80w x 24h x 40d in LDU
    color: 15,
    rotation: [0, 0, 0],
    ...overrides,
  };
}

describe('checkConnectivity', () => {
  it('returns valid for empty array', () => {
    const result = checkConnectivity([]);
    expect(result.valid).toBe(true);
    expect(result.floatingParts).toEqual([]);
  });

  it('returns valid for single part at base (Y=0)', () => {
    const result = checkConnectivity([makePart({ position: [0, 0, 0] })]);
    expect(result.valid).toBe(true);
    expect(result.floatingParts).toEqual([]);
  });

  it('returns valid for two stacked bricks with overlapping X/Z', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 24, 0] }), // one brick height above
    ];
    const result = checkConnectivity(parts);
    expect(result.valid).toBe(true);
    expect(result.floatingParts).toEqual([]);
  });

  it('returns valid for two bricks at same Y (both on base)', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [200, 0, 0] }), // far apart but both on base
    ];
    const result = checkConnectivity(parts);
    expect(result.valid).toBe(true);
    expect(result.floatingParts).toEqual([]);
  });

  it('detects floating brick at Y=48 with nothing at Y=24', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 48, 0] }), // gap at Y=24
    ];
    const result = checkConnectivity(parts);
    expect(result.valid).toBe(false);
    expect(result.floatingParts).toContain(1);
  });

  it('validates L-shaped build (base + column + overhang)', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),   // base
      makePart({ position: [0, 24, 0] }),   // column on top of base
      makePart({ position: [40, 48, 0] }),  // overhang on top of column, partially overlapping
    ];
    const result = checkConnectivity(parts);
    expect(result.valid).toBe(true);
    expect(result.floatingParts).toEqual([]);
  });

  it('detects floating brick with no connection to any base-reachable part', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 24, 0] }),
      makePart({ position: [500, 48, 500] }), // isolated, floating
    ];
    const result = checkConnectivity(parts);
    expect(result.valid).toBe(false);
    expect(result.floatingParts).toContain(2);
  });

  it('handles plate height connections (Y difference = 8)', () => {
    const parts = [
      makePart({ partId: '3020', position: [0, 0, 0] }),   // 2x4 plate
      makePart({ partId: '3020', position: [0, 8, 0] }),   // stacked plate
    ];
    const result = checkConnectivity(parts);
    expect(result.valid).toBe(true);
    expect(result.floatingParts).toEqual([]);
  });
});
