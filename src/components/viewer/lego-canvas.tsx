'use client';

import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import LegoModel from '@/components/viewer/lego-model';
import ViewerControls from '@/components/viewer/viewer-controls';
import ViewerGrid from '@/components/viewer/viewer-grid';
import { DEFAULT_CAMERA, VIEWER_BG_COLOR } from '@/lib/ldraw/constants';
import { useViewerStore } from '@/stores/viewer-store';

interface LegoCanvasProps {
  modelUrl: string;
}

export default function LegoCanvas({ modelUrl }: LegoCanvasProps) {
  const modelRef = useRef<THREE.Group>(null);
  const showGrid = useViewerStore((s) => s.showGrid);

  return (
    <Canvas
      camera={{
        position: [
          DEFAULT_CAMERA.position.x,
          DEFAULT_CAMERA.position.y,
          DEFAULT_CAMERA.position.z,
        ],
        fov: DEFAULT_CAMERA.fov,
        near: 1,
        far: 10000,
      }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      flat
      scene={{ background: new THREE.Color(VIEWER_BG_COLOR) }}
      style={{ background: VIEWER_BG_COLOR }}
    >
      <Suspense fallback={null}>
        <LegoModel ref={modelRef} modelUrl={modelUrl} />
      </Suspense>
      <ViewerControls modelRef={modelRef} />
      {showGrid && <ViewerGrid />}
    </Canvas>
  );
}
