'use client';

import { useViewerStore } from '@/stores/viewer-store';

export default function LoadingBar() {
  const isLoading = useViewerStore((s) => s.isLoading);
  const progress = useViewerStore((s) => s.loadingProgress);

  if (!isLoading) return null;

  return (
    <div className="absolute top-0 left-0 right-0 z-20 h-[3px]">
      <div
        className="h-full bg-[oklch(0.55_0.24_27)] transition-all duration-300 ease-out"
        style={{ width: `${Math.max(progress, 10)}%` }}
      />
    </div>
  );
}
