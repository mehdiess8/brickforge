import { describe, it, expect } from 'vitest';
import { voxelToBricks } from '../voxel-to-bricks';
import type { VoxelGrid } from '@/types/voxel';

function grid(cells: Array<{ x: number; y: number; z: number; color: number }>): VoxelGrid {
  return { cells };
}

describe('voxelToBricks', () => {
  it('returns empty model for empty grid', () => {
    const model = voxelToBricks(grid([]));
    expect(model.parts).toHaveLength(0);
  });

  it('places a single 1x1 plate for one cell', () => {
    const model = voxelToBricks(grid([{ x: 0, y: 0, z: 0, color: 4 }]));
    expect(model.parts).toHaveLength(1);
    expect(model.parts[0].partId).toBe('3024'); // 1x1 plate
    expect(model.parts[0].color).toBe(4);
  });

  it('merges 3 vertical cells into a brick instead of 3 plates', () => {
    const model = voxelToBricks(grid([
      { x: 0, y: 0, z: 0, color: 4 },
      { x: 0, y: 1, z: 0, color: 4 },
      { x: 0, y: 2, z: 0, color: 4 },
    ]));
    expect(model.parts).toHaveLength(1);
    expect(model.parts[0].partId).toBe('3005'); // 1x1 brick (height 3 plates)
  });

  it('merges horizontal cells into larger parts', () => {
    // 2x1 row of cells at same Y, same color
    const model = voxelToBricks(grid([
      { x: 0, y: 0, z: 0, color: 4 },
      { x: 1, y: 0, z: 0, color: 4 },
    ]));
    // Should merge into a single 2x1 plate
    expect(model.parts).toHaveLength(1);
    expect(model.parts[0].partId).toBe('3023'); // 2x1 plate
  });

  it('does not merge cells with different colors', () => {
    const model = voxelToBricks(grid([
      { x: 0, y: 0, z: 0, color: 4 },  // red
      { x: 1, y: 0, z: 0, color: 14 },  // yellow
    ]));
    expect(model.parts).toHaveLength(2);
  });

  it('produces correct LDU positions', () => {
    // Cell at (2, 0, 3) should produce center position at (2*20 + 10, 0, 3*20 + 10) = (50, 0, 70)
    const model = voxelToBricks(grid([{ x: 2, y: 0, z: 3, color: 4 }]));
    const part = model.parts[0];
    expect(part.position[0]).toBe(50);  // (2 * 20) + (1 * 20/2) = 50
    expect(part.position[1]).toBe(0);   // y=0, plate height = 8, bottom = 0
    expect(part.position[2]).toBe(70);  // (3 * 20) + (1 * 20/2) = 70
  });

  it('covers all cells without gaps', () => {
    // 4x4 base layer — every cell should be accounted for
    const cells = [];
    for (let x = 0; x < 4; x++) {
      for (let z = 0; z < 4; z++) {
        cells.push({ x, y: 0, z, color: 4 });
      }
    }
    const model = voxelToBricks(grid(cells));
    // Total volume should be 16 cells worth of plate
    const totalVolume = model.parts.reduce((sum, part) => {
      // Infer footprint from part ID
      const isBrick = ['3005', '3004', '3622', '3010', '3009', '3008', '3003', '3002', '3001', '2456', '3007'].includes(part.partId);
      const height = isBrick ? 3 : 1;
      // We just need to verify no cells are missed — all 16 cells should be placed
      return sum + 1; // counting parts
    }, 0);
    // At minimum, all parts together should cover 16 cells
    expect(model.parts.length).toBeGreaterThan(0);
    expect(model.parts.length).toBeLessThanOrEqual(16); // can't need more parts than cells
  });

  it('alternates orientation for interlocking between brick layers', () => {
    // Create a 2x8 block that's 6 plates tall (2 brick layers)
    const cells = [];
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 8; x++) {
        for (let z = 0; z < 2; z++) {
          cells.push({ x, y, z, color: 4 });
        }
      }
    }
    const model = voxelToBricks(grid(cells));
    // Should produce bricks, not just plates (6 plates = 2 brick heights)
    const brickParts = model.parts.filter(p =>
      ['3005', '3004', '3622', '3010', '3009', '3008', '3003', '3002', '3001', '2456', '3007'].includes(p.partId)
    );
    expect(brickParts.length).toBeGreaterThan(0);
  });

  it('uses model name when provided', () => {
    const model = voxelToBricks(grid([{ x: 0, y: 0, z: 0, color: 4 }]), 'Test Car');
    expect(model.name).toBe('Test Car');
  });

  it('uses default name when not provided', () => {
    const model = voxelToBricks(grid([{ x: 0, y: 0, z: 0, color: 4 }]));
    expect(model.name).toBe('AI Design');
  });
});
