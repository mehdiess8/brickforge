---
phase: 02-3d-viewer
plan: 03
subsystem: ui
tags: [react-three-fiber, ldraw, 3d-viewer, components, orbit-controls]
---

## Summary

Built the complete 3D LEGO viewer: R3F Canvas with LDraw model loading via Three.js LDrawLoader, flat instruction-style rendering (MeshBasicMaterial, no lights), OrbitControls with damping/zoom limits/polar angle clamp, toolbar (reset view, grid toggle, fullscreen, parts list), collapsible right sidebar showing parts with color swatches and quantities, YouTube-style loading progress bar, and error overlay with retry.

## Key Files

### Created
- `src/lib/ldraw/parts.ts` — Parts list extraction from loaded LDraw model (before geometry merge)
- `src/components/viewer/lego-model.tsx` — LDraw model loader with useLoader, geometry merge, flat colors
- `src/components/viewer/viewer-controls.tsx` — OrbitControls wrapper with damping, zoom limits, reset camera
- `src/components/viewer/viewer-grid.tsx` — LEGO grid overlay (40x40 studs)
- `src/components/viewer/lego-canvas.tsx` — R3F Canvas with scene, camera, controls (default export for dynamic import)
- `src/components/viewer/loading-bar.tsx` — Thin LEGO-red progress bar at top of viewer
- `src/components/viewer/viewer-toolbar.tsx` — Reset/grid/fullscreen/parts-list buttons with keyboard shortcuts
- `src/components/viewer/parts-list-panel.tsx` — Collapsible right sidebar with color swatches and quantities
- `src/components/viewer/lego-viewer.tsx` — Main wrapper with dynamic import (ssr: false), error overlay

## Decisions

- Parts extracted BEFORE geometry merge (merging destroys LDraw metadata)
- No lights in scene — MeshBasicMaterial doesn't need them (instruction-style)
- Dynamic import with ssr: false for Canvas (WebGL requires browser)
- Keyboard shortcuts R (reset) and G (grid toggle) with input field exclusion
- Fullscreen targets `[data-viewer-container]` via Fullscreen API

## Deviations

None — plan executed as written.

## Self-Check: PASSED
- [x] All 9 viewer component files created
- [x] TypeScript compiles without errors
- [x] Production build succeeds
- [x] LegoViewer uses dynamic import with ssr: false
- [x] Parts list extracted before merging
- [x] OrbitControls has zoom limits and polar angle clamp
