'use client';

import { useCallback, useEffect, useRef } from 'react';
import { RotateCcw, Grid3X3, List, Maximize2, Minimize2 } from 'lucide-react';
import { useViewerStore } from '@/stores/viewer-store';

export default function ViewerToolbar() {
  const showGrid = useViewerStore((s) => s.showGrid);
  const isPartsListOpen = useViewerStore((s) => s.isPartsListOpen);
  const toggleGrid = useViewerStore((s) => s.toggleGrid);
  const togglePartsList = useViewerStore((s) => s.togglePartsList);
  const resetView = useViewerStore((s) => s.resetView);
  const isFullscreen = useRef(false);

  const handleFullscreen = useCallback(() => {
    const container = document.querySelector('[data-viewer-container]');
    if (!container) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
      isFullscreen.current = false;
    } else {
      container.requestFullscreen();
      isFullscreen.current = true;
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;

      switch (e.key.toLowerCase()) {
        case 'r':
          resetView();
          break;
        case 'g':
          toggleGrid();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resetView, toggleGrid]);

  const btnBase =
    'h-8 w-8 rounded-md flex items-center justify-center hover:bg-gray-200 transition-colors';
  const btnActive = 'bg-gray-200';

  return (
    <div className="absolute top-3 left-3 z-10 flex gap-1 rounded-lg bg-white/80 p-1 backdrop-blur-sm shadow-sm">
      <button
        onClick={resetView}
        className={btnBase}
        title="Reset View (R)"
        aria-label="Reset View"
      >
        <RotateCcw className="h-4 w-4" />
      </button>
      <button
        onClick={toggleGrid}
        className={`${btnBase} ${showGrid ? btnActive : ''}`}
        title="Toggle Grid (G)"
        aria-label="Toggle Grid"
      >
        <Grid3X3 className="h-4 w-4" />
      </button>
      <button
        onClick={togglePartsList}
        className={`${btnBase} ${isPartsListOpen ? btnActive : ''}`}
        title="Toggle Parts List"
        aria-label="Toggle Parts List"
      >
        <List className="h-4 w-4" />
      </button>
      <button
        onClick={handleFullscreen}
        className={btnBase}
        title="Fullscreen"
        aria-label="Toggle Fullscreen"
      >
        {isFullscreen.current ? (
          <Minimize2 className="h-4 w-4" />
        ) : (
          <Maximize2 className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
