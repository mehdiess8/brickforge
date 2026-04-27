import { describe, it, expect } from 'vitest';
import { validateVoxelGrid } from '../voxel-validation';
import type { VoxelGrid } from '@/types/voxel';

function grid(cells: Array<{ x: number; y: number; z: number; color: number }>): VoxelGrid {
  return { cells };
}

describe('validateVoxelGrid', () => {
  it('returns valid for a well-formed grid', () => {
    // 6x6 base layer = 36 cells (above MIN_CELLS threshold of 30)
    const cells = [];
    for (let x = 0; x < 6; x++) {
      for (let z = 0; z < 6; z++) {
        cells.push({ x, y: 0, z, color: 4 });
      }
    }
    const result = validateVoxelGrid(grid(cells));
    expect(result.valid).toBe(true);
    expect(result.removedCount).toBe(0);
    expect(result.fixedGrid.cells).toHaveLength(36);
  });

  it('removes floating cells with no support', () => {
    const cells = [
      { x: 0, y: 0, z: 0, color: 4 },  // on ground
      { x: 5, y: 5, z: 5, color: 4 },  // floating — no support chain to Y=0
    ];
    const result = validateVoxelGrid(grid(cells));
    expect(result.removedCount).toBe(1);
    expect(result.fixedGrid.cells).toHaveLength(1);
    expect(result.fixedGrid.cells[0].y).toBe(0);
  });

  it('keeps cells with full support chain to ground', () => {
    // Stack of 3 cells: Y=0, Y=1, Y=2 — all supported
    const cells = [
      { x: 0, y: 0, z: 0, color: 4 },
      { x: 0, y: 1, z: 0, color: 4 },
      { x: 0, y: 2, z: 0, color: 4 },
    ];
    const result = validateVoxelGrid(grid(cells));
    expect(result.removedCount).toBe(0);
    expect(result.fixedGrid.cells).toHaveLength(3);
  });

  it('removes entire unsupported column (cascade)', () => {
    // Y=0 exists, but Y=3, Y=4, Y=5 have a gap at Y=1,2
    const cells = [
      { x: 0, y: 0, z: 0, color: 4 },
      { x: 0, y: 3, z: 0, color: 4 },  // floating — gap at Y=1,2
      { x: 0, y: 4, z: 0, color: 4 },  // floating — depends on Y=3
      { x: 0, y: 5, z: 0, color: 4 },  // floating — depends on Y=4
    ];
    const result = validateVoxelGrid(grid(cells));
    expect(result.removedCount).toBe(3);
    expect(result.fixedGrid.cells).toHaveLength(1);
  });

  it('clamps coordinates to grid bounds', () => {
    const cells = [
      { x: -5, y: -2, z: 20, color: 4 },
      { x: 100, y: 100, z: 100, color: 4 },
    ];
    const result = validateVoxelGrid(grid(cells));
    // Both should be clamped to valid ranges
    for (const cell of result.fixedGrid.cells) {
      expect(cell.x).toBeGreaterThanOrEqual(0);
      expect(cell.x).toBeLessThanOrEqual(15);
      expect(cell.y).toBeGreaterThanOrEqual(0);
      expect(cell.y).toBeLessThanOrEqual(47);
      expect(cell.z).toBeGreaterThanOrEqual(0);
      expect(cell.z).toBeLessThanOrEqual(15);
    }
  });

  it('deduplicates cells at the same position', () => {
    const cells = [
      { x: 0, y: 0, z: 0, color: 4 },
      { x: 0, y: 0, z: 0, color: 14 }, // duplicate position
    ];
    const result = validateVoxelGrid(grid(cells));
    expect(result.fixedGrid.cells).toHaveLength(1);
    expect(result.removedCount).toBeGreaterThanOrEqual(1);
  });

  it('reports too few cells as invalid', () => {
    // Only 4 cells — below MIN_CELLS (30)
    const cells = [
      { x: 0, y: 0, z: 0, color: 4 },
      { x: 1, y: 0, z: 0, color: 4 },
      { x: 2, y: 0, z: 0, color: 4 },
      { x: 3, y: 0, z: 0, color: 4 },
    ];
    const result = validateVoxelGrid(grid(cells));
    expect(result.valid).toBe(false);
    expect(result.issues.some(i => i.includes('too sparse'))).toBe(true);
  });

  it('handles empty grid', () => {
    const result = validateVoxelGrid(grid([]));
    expect(result.fixedGrid.cells).toHaveLength(0);
    expect(result.valid).toBe(false);
  });

  it('rounds fractional coordinates', () => {
    const cells = [{ x: 2.7, y: 0.4, z: 3.5, color: 4 }];
    const result = validateVoxelGrid(grid(cells));
    const cell = result.fixedGrid.cells[0];
    expect(cell.x).toBe(3);  // rounded from 2.7
    expect(cell.y).toBe(0);  // rounded from 0.4
    expect(cell.z).toBe(4);  // rounded from 3.5
  });
});
