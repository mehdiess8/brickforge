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

      // Fix null materials from missing sub-parts before merging
      (model as unknown as THREE.Group).traverse((child: THREE.Object3D) => {
        if (child instanceof THREE.Mesh) {
          if (!child.material) {
            child.material = new THREE.MeshBasicMaterial({ color: 0xff00ff });
          } else if (Array.isArray(child.material)) {
            child.material = child.material.map(
              (m) => m ?? new THREE.MeshBasicMaterial({ color: 0xff00ff })
            );
          }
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
