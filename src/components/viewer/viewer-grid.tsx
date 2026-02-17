'use client';

import { LEGO_GRID } from '@/lib/ldraw/constants';

const GRID_STUDS = 40;
const GRID_SIZE = LEGO_GRID.STUD_SPACING * GRID_STUDS; // 800 LDU

export default function ViewerGrid() {
  return (
    <gridHelper
      args={[GRID_SIZE, GRID_STUDS, '#cccccc', '#e0e0e0']}
    />
  );
}
