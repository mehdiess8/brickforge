import { describe, it, expect } from 'vitest';
import { validateModel } from '../validator';
import type { BrickForgeModel, BrickForgePart } from '@/types/ldraw';

function makePart(
  overrides: Partial<BrickForgePart> & { position: [number, number, number] }
): BrickForgePart {
  return {
    partId: '3001',
    color: 15,
    rotation: [0, 0, 0],
    ...overrides,
  };
}

function makeModel(parts: BrickForgePart[]): BrickForgeModel {
  return { name: 'Test Model', parts };
}

describe('validateModel', () => {
  it('returns valid for empty model', () => {
    const result = validateModel(makeModel([]));
    expect(result.valid).toBe(true);
    expect(result.connectivity).toBeDefined();
    expect(result.collisions).toBeDefined();
    expect(result.stability).toBeDefined();
  });

  it('returns valid for well-formed model', () => {
    const model = makeModel([
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 24, 0] }),
    ]);
    const result = validateModel(model);
    expect(result.valid).toBe(true);
    expect(result.connectivity.valid).toBe(true);
    expect(result.collisions.valid).toBe(true);
    expect(result.stability.valid).toBe(true);
  });

  it('returns invalid when connectivity fails (floating part)', () => {
    const model = makeModel([
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 48, 0] }), // gap at Y=24
    ]);
    const result = validateModel(model);
    expect(result.valid).toBe(false);
    expect(result.connectivity.valid).toBe(false);
  });

  it('returns invalid when collision detected', () => {
    const model = makeModel([
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [0, 0, 0] }), // same position
    ]);
    const result = validateModel(model);
    expect(result.valid).toBe(false);
    expect(result.collisions.valid).toBe(false);
  });

  it('returns invalid when stability fails', () => {
    const model = makeModel([
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [200, 24, 0] }),
      makePart({ position: [200, 48, 0] }),
      makePart({ position: [200, 72, 0] }),
    ]);
    const result = validateModel(model);
    // Stability should fail since CoG is far from base
    expect(result.valid).toBe(false);
    expect(result.stability.valid).toBe(false);
  });

  it('model is valid only if all three checks pass', () => {
    const model = makeModel([
      makePart({ position: [0, 0, 0] }),
      makePart({ position: [80, 0, 0] }),
      makePart({ position: [40, 24, 0] }), // centered, connected, no collisions
    ]);
    const result = validateModel(model);
    expect(result.valid).toBe(true);
  });
});
