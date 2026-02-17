'use client';

import { forwardRef, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { LDrawLoader } from 'three/addons/loaders/LDrawLoader.js';
import { LDrawUtils } from 'three/addons/utils/LDrawUtils.js';
import { LDrawConditionalLineMaterial } from 'three/addons/materials/LDrawConditionalLineMaterial.js';
import { convertToFlatColors } from '@/lib/ldraw/materials';
import { extractPartsList } from '@/lib/ldraw/parts';
import { snapToGrid } from '@/lib/ldraw/grid-snap';
import { useViewerStore } from '@/stores/viewer-store';
import { useDesignStore } from '@/stores/design-store';
import { generateLdr } from '@/lib/ai/ldr-generator';

interface LegoModelProps {
  modelUrl?: string;
}

const LegoModel = forwardRef<THREE.Group, LegoModelProps>(
  function LegoModel({ modelUrl }, ref) {
    const setPartsList = useViewerStore((s) => s.setPartsList);
    const setLoading = useViewerStore((s) => s.setLoading);
    const setLoadingProgress = useViewerStore((s) => s.setLoadingProgress);
    const setError = useViewerStore((s) => s.setError);
    const [processedModel, setProcessedModel] = useState<THREE.Group | null>(null);

    // Design store — AI-generated models take priority over URL
    const storeModel = useDesignStore((s) => s.model);

    // Generate a blob URL from the design store model
    const storeBlobUrl = useMemo(() => {
      if (!storeModel) return null;
      const ldrText = generateLdr(storeModel);
      const blob = new Blob([ldrText], { type: 'text/plain' });
      return URL.createObjectURL(blob);
    }, [storeModel]);

    // Clean up blob URLs on change
    useEffect(() => {
      return () => {
        if (storeBlobUrl) URL.revokeObjectURL(storeBlobUrl);
      };
    }, [storeBlobUrl]);

    // Resolve which URL to load: store model takes priority
    const resolvedUrl = storeBlobUrl ?? modelUrl;

    useEffect(() => {
      if (!resolvedUrl) return;

      let cancelled = false;

      async function loadModel() {
        setLoading(true);
        setLoadingProgress(5);

        try {
          const loader = new LDrawLoader();
          loader.setPartsLibraryPath('/ldraw/');
          loader.setConditionalLineMaterial(LDrawConditionalLineMaterial);

          // Preload color materials from LDConfig.ldr — MUST happen before model load
          await loader.preloadMaterials('/ldraw/LDConfig.ldr');
          setLoadingProgress(20);

          const model = await new Promise<THREE.Group>((resolve, reject) => {
            loader.load(
              resolvedUrl!,
              (group) => resolve(group),
              undefined,
              (err) => reject(err)
            );
          });

          if (cancelled) return;
          setLoadingProgress(60);

          // Extract parts list BEFORE merging — merging destroys metadata
          const parts = await extractPartsList(model);
          setPartsList(parts);
          setLoadingProgress(80);

          // Snap part positions to LEGO grid before merge
          snapToGrid(model);

          // Merge geometry for rendering performance
          const merged = LDrawUtils.mergeObject(model);

          // Apply flat instruction-style colors
          convertToFlatColors(merged);
          setLoadingProgress(100);

          // Fix coordinate system: LDraw Y-up inverted to Three.js
          merged.rotation.x = Math.PI;

          if (!cancelled) {
            setProcessedModel(merged as unknown as THREE.Group);
            setLoading(false);
          }
        } catch (err) {
          if (!cancelled) {
            console.error('Failed to load LDraw model:', err);
            setError({
              type: 'load',
              message: `Failed to load model: ${err instanceof Error ? err.message : 'Unknown error'}`,
            });
            setLoading(false);
          }
        }
      }

      loadModel();
      return () => { cancelled = true; };
    }, [resolvedUrl, setPartsList, setLoading, setLoadingProgress, setError]);

    // Expose model ref for camera reset bounding box computation
    useEffect(() => {
      if (ref && processedModel) {
        if (typeof ref === 'function') {
          ref(processedModel);
        } else {
          (ref as React.MutableRefObject<THREE.Group | null>).current = processedModel;
        }
      }
    }, [ref, processedModel]);

    if (!processedModel) return null;

    return <primitive object={processedModel} />;
  }
);

export default LegoModel;
