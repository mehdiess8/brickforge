import { create } from 'zustand';
import type { PartEntry, ViewerError } from '@/types/ldraw';

interface ViewerState {
  /** Whether the LEGO grid overlay is visible (hidden by default). */
  showGrid: boolean;
  /** Whether the parts list panel is open. */
  isPartsListOpen: boolean;
  /** Whether a model is currently loading. */
  isLoading: boolean;
  /** Loading progress from 0 to 100. */
  loadingProgress: number;
  /** Current viewer error, if any. */
  error: ViewerError | null;
  /** Parts list for the current model. */
  partsList: PartEntry[];
  /** Counter that increments to trigger camera reset in the viewer. */
  resetTrigger: number;

  // Actions
  toggleGrid: () => void;
  togglePartsList: () => void;
  setLoading: (loading: boolean) => void;
  setLoadingProgress: (progress: number) => void;
  setError: (error: ViewerError | null) => void;
  setPartsList: (parts: PartEntry[]) => void;
  resetView: () => void;
}

export const useViewerStore = create<ViewerState>((set) => ({
  showGrid: false,
  isPartsListOpen: false,
  isLoading: false,
  loadingProgress: 0,
  error: null,
  partsList: [],
  resetTrigger: 0,

  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  togglePartsList: () =>
    set((state) => ({ isPartsListOpen: !state.isPartsListOpen })),
  setLoading: (loading) =>
    set({ isLoading: loading, ...(loading ? { loadingProgress: 0 } : {}) }),
  setLoadingProgress: (progress) => set({ loadingProgress: progress }),
  setError: (error) => set({ error }),
  setPartsList: (parts) => set({ partsList: parts }),
  resetView: () => set((state) => ({ resetTrigger: state.resetTrigger + 1 })),
}));
