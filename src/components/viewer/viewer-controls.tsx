'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ZOOM_LIMITS } from '@/lib/ldraw/constants';
import { useViewerStore } from '@/stores/viewer-store';

interface ViewerControlsProps {
  modelRef: React.RefObject<THREE.Group | null>;
}

export default function ViewerControls({ modelRef }: ViewerControlsProps) {
  const controlsRef = useRef<any>(null);
  const { camera } = useThree();
  const resetTrigger = useViewerStore((s) => s.resetTrigger);

  // Reset camera to isometric 3/4 view when resetTrigger changes
  useEffect(() => {
    if (resetTrigger === 0) return; // Skip initial mount
    if (!modelRef.current || !controlsRef.current) return;

    const box = new THREE.Box3().setFromObject(modelRef.current);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
    const distance = maxDim / (2 * Math.tan(fov / 2)) * 1.5;

    // Isometric 3/4 view: 45° azimuth, 30° elevation
    const azimuth = Math.PI / 4;
    const elevation = Math.PI / 6;
    camera.position.set(
      center.x + distance * Math.cos(elevation) * Math.sin(azimuth),
      center.y + distance * Math.sin(elevation),
      center.z + distance * Math.cos(elevation) * Math.cos(azimuth)
    );
    camera.lookAt(center);

    controlsRef.current.target.copy(center);
    controlsRef.current.update();
  }, [resetTrigger, camera, modelRef]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.1}
      minDistance={ZOOM_LIMITS.minDistance}
      maxDistance={ZOOM_LIMITS.maxDistance}
      maxPolarAngle={Math.PI * 0.85}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
    />
  );
}
