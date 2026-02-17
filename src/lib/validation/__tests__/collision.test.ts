import { describe, it, expect } from 'vitest';
import { checkCollisions } from '../collision';
import type { BrickForgePart } from '@/types/ldraw';

function makePart(
  overrides: Partial<BrickForgePart> & { position: [number, number, number] }
): BrickForgePart {
  return {
    partId: '3001', // 2x4 brick: 80w x 24h x 40d
    color: 15,
    rotation: [0, 0, 0],
    ...overrides,
  };
}

describe('checkCollisions', () => {
  it('returns valid for empty array', () => {
    const result = checkCollisions([]);
    expect(result.valid).toBe(true);
    expect(result.collisions).toEqual([]);
  });

  it('returns valid for single part', () => {
    const result = checkCollisions([makePart({ position: [0, 0, 0] })]);
    expect(result.valid).toBe(true);
    expect(result.collisions).toEqual([]);
  });

  it('detects two bricks at the same position', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 0, 0] }),
    ];
    const result = checkCollisions(parts);
    expect(result.valid).toBe(false);
    expect(result.collisions).toHaveLength(1);
    expect(result.collisions[0]).toEqual([0, 1]);
  });

  it('passes for two bricks side by side (no overlap)', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [80, 0, 0] }), // exactly adjacent (width of 2x4 = 80)
    ];
    const result = checkCollisions(parts);
    expect(result.valid).toBe(true);
    expect(result.collisions).toEqual([]);
  });

  it('passes for two bricks at same X/Z but different Y (no vertical overlap)', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 24, 0] }), // stacked, no overlap (height = 24)
    ];
    const result = checkCollisions(parts);
    expect(result.valid).toBe(true);
    expect(result.collisions).toEqual([]);
  });

  it('detects partial overlap', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [40, 0, 0] }), // overlaps by 40 LDU in X
    ];
    const result = checkCollisions(parts);
    expect(result.valid).toBe(false);
    expect(result.collisions).toHaveLength(1);
  });

  it('detects multiple collisions', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 0, 0] }),
    ];
    const result = checkCollisions(parts);
    expect(result.valid).toBe(false);
    // 3 parts all overlapping: [0,1], [0,2], [1,2]
    expect(result.collisions).toHaveLength(3);
  });
});
