import { create } from 'zustand';
import { temporal } from 'zundo';
import type { BrickForgeModel } from '@/types/ldraw';

interface DesignState {
  /** Current design ID from the database. */
  designId: string | null;
  /** The current BrickForge model (AI-generated or loaded). */
  model: BrickForgeModel | null;
  /** Whether the AI is currently generating a model. */
  isGenerating: boolean;

  // Actions
  setModel: (model: BrickForgeModel | null) => void;
  setDesignId: (id: string | null) => void;
  setGenerating: (generating: boolean) => void;
  clear: () => void;
}

export const useDesignStore = create<DesignState>()(
  temporal(
    (set) => ({
      designId: null,
      model: null,
      isGenerating: false,

      setModel: (model) => set({ model }),
      setDesignId: (id) => set({ designId: id }),
      setGenerating: (generating) => set({ isGenerating: generating }),
      clear: () => {
        set({ designId: null, model: null, isGenerating: false });
        // Clear undo/redo history when switching designs
        useDesignStore.temporal.getState().clear();
      },
    }),
    {
      // Only track model changes for undo/redo — not designId or isGenerating
      partialize: (state) => ({ model: state.model }),
      limit: 50,
      // Skip recording when model hasn't actually changed (e.g. setDesignId, setGenerating)
      equality: (past, current) => past.model === current.model,
    },
  ),
);
