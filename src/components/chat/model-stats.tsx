'use client';

import { Box, Palette } from 'lucide-react';
import { useDesignStore } from '@/stores/design-store';

export default function ModelStats() {
  const model = useDesignStore((s) => s.model);

  if (!model) return null;

  const partCount = model.parts.length;
  const uniqueColors = new Set(model.parts.map((p) => p.color)).size;

  return (
    <div className="flex items-center gap-3 border-b border-border bg-background/80 px-4 py-2 text-xs text-muted-foreground backdrop-blur-sm">
      <span className="flex items-center gap-1">
        <Box className="h-3 w-3" />
        {partCount} parts
      </span>
      <span className="flex items-center gap-1">
        <Palette className="h-3 w-3" />
        {uniqueColors} colors
      </span>
    </div>
  );
}
