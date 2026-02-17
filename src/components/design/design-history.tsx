'use client';

import { useEffect, useCallback } from 'react';
import { useStore } from 'zustand';
import { Undo2, Redo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDesignStore } from '@/stores/design-store';

export default function DesignHistory() {
  const temporalStore = useDesignStore.temporal;
  const past = useStore(temporalStore, (s) => s.pastStates);
  const future = useStore(temporalStore, (s) => s.futureStates);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;
  const position = past.length + 1;
  const total = past.length + 1 + future.length;

  const handleUndo = useCallback(() => {
    temporalStore.getState().undo();
  }, [temporalStore]);

  const handleRedo = useCallback(() => {
    temporalStore.getState().redo();
  }, [temporalStore]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) handleUndo();
      }
      if (mod && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        if (canRedo) handleRedo();
      }
    },
    [handleUndo, handleRedo, canUndo, canRedo],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Only show when there is history to navigate
  if (!canUndo && !canRedo) return null;

  return (
    <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-background/80 px-2 py-1 shadow-md backdrop-blur-sm">
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={handleUndo}
        disabled={!canUndo}
        aria-label="Undo"
      >
        <Undo2 className="h-3.5 w-3.5" />
      </Button>

      <span className="min-w-[3rem] text-center text-[11px] tabular-nums text-muted-foreground">
        {position} / {total}
      </span>

      <Button
        variant="ghost"
        size="icon-xs"
        onClick={handleRedo}
        disabled={!canRedo}
        aria-label="Redo"
      >
        <Redo2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
