'use client';

import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AlertCircle, Box } from 'lucide-react';
import LoadingBar from '@/components/viewer/loading-bar';
import ViewerToolbar from '@/components/viewer/viewer-toolbar';
import PartsListPanel from '@/components/viewer/parts-list-panel';
import { useViewerStore } from '@/stores/viewer-store';
import { VIEWER_BG_COLOR } from '@/lib/ldraw/constants';

const LegoCanvas = dynamic(() => import('@/components/viewer/lego-canvas'), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-3"
      style={{ backgroundColor: VIEWER_BG_COLOR }}
    >
      <Box className="h-8 w-8 animate-pulse text-gray-400" />
      <span className="text-sm text-gray-400">Loading viewer...</span>
    </div>
  ),
});

interface LegoViewerProps {
  modelUrl?: string;
}

export default function LegoViewer({ modelUrl }: LegoViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const error = useViewerStore((s) => s.error);
  const setError = useViewerStore((s) => s.setError);
  const [canvasKey, setCanvasKey] = useState(0);

  const handleRetry = () => {
    setError(null);
    setCanvasKey((k) => k + 1);
  };

  return (
    <div
      ref={viewerRef}
      data-viewer-container
      className="relative h-full w-full"
      style={{ backgroundColor: VIEWER_BG_COLOR }}
    >
      <LoadingBar />
      <LegoCanvas key={canvasKey} modelUrl={modelUrl} />
      <ViewerToolbar />
      <PartsListPanel />

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-white/90 backdrop-blur-sm">
          <AlertCircle className="h-10 w-10 text-red-500" />
          <p className="max-w-sm text-center text-sm text-gray-700">
            {error.message}
          </p>
          <button
            onClick={handleRetry}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
