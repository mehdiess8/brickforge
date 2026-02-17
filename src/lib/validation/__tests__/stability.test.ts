import { describe, it, expect } from 'vitest';
import { checkStability } from '../stability';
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

describe('checkStability', () => {
  it('returns stable for empty array', () => {
    const result = checkStability([]);
    expect(result.valid).toBe(true);
  });

  it('returns stable for single part at origin', () => {
    const result = checkStability([makePart({ position: [0, 0, 0] })]);
    expect(result.valid).toBe(true);
    expect(result.centerOfGravity).toBeDefined();
    expect(result.supportFootprint).toBeDefined();
  });

  it('returns stable for tall tower on centered base', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 24, 0] }),
      makePart({ position: [0, 48, 0] }),
      makePart({ position: [0, 72, 0] }),
    ];
    const result = checkStability(parts);
    expect(result.valid).toBe(true);
  });

  it('returns unstable for heavy overhang with no counterbalance', () => {
    // Single base brick at origin, 3 bricks extending far to the right
    const parts = [
      makePart({ position: [0, 0, 0] }),       // base
      makePart({ position: [200, 24, 0] }),     // overhang far right
      makePart({ position: [200, 48, 0] }),     // more weight far right
      makePart({ position: [200, 72, 0] }),     // even more weight far right
    ];
    const result = checkStability(parts);
    expect(result.valid).toBe(false);
  });

  it('returns stable for wide base with small top', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [80, 0, 0] }),
      makePart({ position: [160, 0, 0] }),
      makePart({ position: [80, 24, 0] }), // centered on top of wide base
    ];
    const result = checkStability(parts);
    expect(result.valid).toBe(true);
  });

  it('provides centerOfGravity as [x, z] tuple', () => {
    const parts = [makePart({ position: [100, 0, 50] })];
    const result = checkStability(parts);
    expect(result.centerOfGravity).toEqual(expect.arrayContaining([
      expect.any(Number),
      expect.any(Number),
    ]));
    expect(result.centerOfGravity).toHaveLength(2);
  });

  it('provides supportFootprint with min/max X/Z', () => {
    const parts = [
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [80, 0, 40] }),
    ];
    const result = checkStability(parts);
    expect(result.supportFootprint).toHaveProperty('minX');
    expect(result.supportFootprint).toHaveProperty('maxX');
    expect(result.supportFootprint).toHaveProperty('minZ');
    expect(result.supportFootprint).toHaveProperty('maxZ');
  });
});
