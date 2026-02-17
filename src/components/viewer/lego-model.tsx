'use client';

import { forwardRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';
import { LDrawLoader } from 'three/addons/loaders/LDrawLoader.js';
import { LDrawUtils } from 'three/addons/utils/LDrawUtils.js';
import { LDrawConditionalLineMaterial } from 'three/addons/materials/LDrawConditionalLineMaterial.js';
import { convertToFlatColors } from '@/lib/ldraw/materials';
import { extractPartsList } from '@/lib/ldraw/parts';
import { useViewerStore } from '@/stores/viewer-store';

interface LegoModelProps {
  modelUrl: string;
}

const LegoModel = forwardRef<THREE.Group, LegoModelProps>(
  function LegoModel({ modelUrl }, ref) {
    const setPartsList = useViewerStore((s) => s.setPartsList);
    const setLoading = useViewerStore((s) => s.setLoading);

    const model = useLoader(LDrawLoader, modelUrl, (loader) => {
      loader.setPartsLibraryPath('/ldraw/');
      loader.setConditionalLineMaterial(LDrawConditionalLineMaterial);
    });

    const mergedModel = useMemo(() => {
      if (!model) return null;

      // CRITICAL: Extract parts list BEFORE merging — merging destroys metadata
      const parts = extractPartsList(model as unknown as THREE.Group);
      setPartsList(parts);

      // Fix null materials from missing sub-parts before merging.
      // LDrawUtils.mergeObject accesses mat.uuid on all object types
      // (Mesh, LineSegments, Line2, etc.), so patch every object with .material.
      const fallbackMat = new THREE.MeshBasicMaterial({ color: 0xff00ff });
      const fallbackLineMat = new THREE.LineBasicMaterial({ color: 0x000000 });
      (model as unknown as THREE.Group).traverse((child: THREE.Object3D) => {
        const obj = child as THREE.Object3D & { material?: THREE.Material | THREE.Material[] | null };
        if (!('material' in obj)) return;

        if (!obj.material) {
          obj.material = child instanceof THREE.Mesh ? fallbackMat.clone() : fallbackLineMat.clone();
        } else if (Array.isArray(obj.material)) {
          obj.material = obj.material.map(
            (m) => m ?? (child instanceof THREE.Mesh ? fallbackMat.clone() : fallbackLineMat.clone())
          );
        }
      });

      // Merge geometry for rendering performance
      const merged = LDrawUtils.mergeObject(model);

      // Apply flat instruction-style colors
      convertToFlatColors(merged);

      // Fix coordinate system: LDraw Y-up inverted to Three.js
      merged.rotation.x = Math.PI;

      return merged;
    }, [model, setPartsList]);

    // Update loading state
    useEffect(() => {
      setLoading(true);
      return () => setLoading(false);
    }, [setLoading]);

    useEffect(() => {
      if (mergedModel) {
        setLoading(false);
      }
    }, [mergedModel, setLoading]);

    // Expose model ref for camera reset bounding box computation
    useEffect(() => {
      if (ref && mergedModel) {
        if (typeof ref === 'function') {
          ref(mergedModel as unknown as THREE.Group);
        } else {
          (ref as React.MutableRefObject<THREE.Group | null>).current =
            mergedModel as unknown as THREE.Group;
        }
      }
    }, [ref, mergedModel]);

    if (!mergedModel) return null;

    return <primitive object={mergedModel} />;
  }
);

export default LegoModel;
