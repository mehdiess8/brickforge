import { create } from 'zustand';
import { temporal } from 'zundo';
import type { BrickForgeModel } from '@/types/ldraw';
import type { VoxelGrid } from '@/types/voxel';

interface DesignState {
  /** Current design ID from the database. */
  designId: string | null;
  /** The current BrickForge model (AI-generated or loaded). */
  model: BrickForgeModel | null;
  /** The current voxel grid (used for iterative AI edits). */
  voxelGrid: VoxelGrid | null;
  /** Whether the AI is currently generating a model. */
  isGenerating: boolean;

  // Actions
  setModel: (model: BrickForgeModel | null) => void;
  setVoxelGrid: (grid: VoxelGrid | null) => void;
  setDesignId: (id: string | null) => void;
  setGenerating: (generating: boolean) => void;
  clear: () => void;
}

export const useDesignStore = create<DesignState>()(
  temporal(
    (set) => ({
      designId: null,
      model: null,
      voxelGrid: null,
      isGenerating: false,

      setModel: (model) => set({ model }),
      setVoxelGrid: (grid) => set({ voxelGrid: grid }),
      setDesignId: (id) => set({ designId: id }),
      setGenerating: (generating) => set({ isGenerating: generating }),
      clear: () => {
        set({ designId: null, model: null, voxelGrid: null, isGenerating: false });
        // Clear undo/redo history when switching designs
        useDesignStore.temporal.getState().clear();
      },
    }),
    {
      // Track model + voxelGrid changes for undo/redo
      partialize: (state) => ({ model: state.model, voxelGrid: state.voxelGrid }),
      limit: 50,
      // Skip recording when tracked state hasn't actually changed
      equality: (past, current) => past.model === current.model && past.voxelGrid === current.voxelGrid,
    },
  ),
);
