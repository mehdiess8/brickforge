'use client';

import { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { BrickForgeModel } from '@/types/ldraw';
import { LDRAW_COLORS } from '@/lib/ldraw/colors';

const STUD_SIZE = 20;
const PLATE_HEIGHT = 8;

const PART_DIMS: Record<string, [number, number, number]> = {
  '3005': [1, 1, 3], '3004': [1, 2, 3], '3622': [1, 3, 3], '3010': [1, 4, 3],
  '3009': [1, 6, 3], '3008': [1, 8, 3], '3003': [2, 2, 3], '3002': [2, 3, 3],
  '3001': [2, 4, 3], '2456': [2, 6, 3], '3007': [2, 8, 3],
  '3024': [1, 1, 1], '3023': [1, 2, 1], '3623': [1, 3, 1], '3710': [1, 4, 1],
  '3666': [1, 6, 1], '3460': [1, 8, 1], '3022': [2, 2, 1], '3021': [2, 3, 1],
  '3020': [2, 4, 1], '3795': [2, 6, 1], '3034': [2, 8, 1],
};

const DEFAULT_DIM: [number, number, number] = [1, 1, 3];
const FALLBACK_HEX = '#FF00FF';

function Scene({ model }: { model: BrickForgeModel }) {
  const { boxes, center, cameraDistance } = useMemo(() => {
    const bboxMin = new THREE.Vector3(Infinity, Infinity, Infinity);
    const bboxMax = new THREE.Vector3(-Infinity, -Infinity, -Infinity);

    const items = model.parts.map((part) => {
      const [w, d, h] = PART_DIMS[part.partId] ?? DEFAULT_DIM;
      const sizeX = w * STUD_SIZE;
      const sizeZ = d * STUD_SIZE;
      const sizeY = h * PLATE_HEIGHT;

      const cx = part.position[0];
      const cy = part.position[1] + sizeY / 2;
      const cz = part.position[2];

      bboxMin.min(new THREE.Vector3(cx - sizeX / 2, cy - sizeY / 2, cz - sizeZ / 2));
      bboxMax.max(new THREE.Vector3(cx + sizeX / 2, cy + sizeY / 2, cz + sizeZ / 2));

      const hex = (LDRAW_COLORS[part.color] ?? { hex: FALLBACK_HEX }).hex;
      return { cx, cy, cz, sizeX, sizeY, sizeZ, hex };
    });

    const center = new THREE.Vector3().addVectors(bboxMin, bboxMax).multiplyScalar(0.5);
    const size = new THREE.Vector3().subVectors(bboxMax, bboxMin);
    const dist = Math.max(size.x, size.y, size.z) * 1.2;

    return { boxes: items, center, cameraDistance: dist || 200 };
  }, [model]);

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[1, 2, 1]} intensity={0.8} />
      <group position={[-center.x, -center.y, -center.z]}>
        {boxes.map((b, i) => (
          <mesh key={i} position={[b.cx, b.cy, b.cz]}>
            <boxGeometry args={[b.sizeX, b.sizeY, b.sizeZ]} />
            <meshStandardMaterial color={b.hex} />
          </mesh>
        ))}
      </group>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={2}
        target={[0, 0, 0]}
      />
    </>
  );
}

interface DesignPreviewProps {
  model: BrickForgeModel;
}

export function DesignPreview({ model }: DesignPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '100px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cameraDistance = useMemo(() => {
    if (model.parts.length === 0) return 200;
    const bboxMin = new THREE.Vector3(Infinity, Infinity, Infinity);
    const bboxMax = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (const part of model.parts) {
      const [w, d, h] = PART_DIMS[part.partId] ?? DEFAULT_DIM;
      const sizeX = w * STUD_SIZE;
      const sizeZ = d * STUD_SIZE;
      const sizeY = h * PLATE_HEIGHT;
      const cx = part.position[0];
      const cy = part.position[1] + sizeY / 2;
      const cz = part.position[2];
      bboxMin.min(new THREE.Vector3(cx - sizeX / 2, cy - sizeY / 2, cz - sizeZ / 2));
      bboxMax.max(new THREE.Vector3(cx + sizeX / 2, cy + sizeY / 2, cz + sizeZ / 2));
    }
    const size = new THREE.Vector3().subVectors(bboxMax, bboxMin);
    return Math.max(size.x, size.y, size.z) * 1.2 || 200;
  }, [model]);

  if (model.parts.length === 0) return null;

  return (
    <div ref={containerRef} className="absolute inset-0">
      {visible && (
        <Canvas
          camera={{
            position: [cameraDistance * 0.7, cameraDistance * 0.5, cameraDistance * 0.7],
            fov: 40,
            near: 1,
            far: cameraDistance * 10,
          }}
          style={{ background: 'transparent' }}
          gl={{ antialias: true, alpha: true }}
        >
          <Scene model={model} />
        </Canvas>
      )}
    </div>
  );
}
