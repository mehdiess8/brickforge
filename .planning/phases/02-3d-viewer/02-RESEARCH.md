# Phase 2: 3D Viewer - Research

**Researched:** 2026-02-16
**Domain:** Three.js + React Three Fiber + LDraw parts library, 3D LEGO model rendering
**Confidence:** HIGH

## Summary

This phase builds an interactive 3D viewer for LEGO models using **Three.js** (latest: 0.182.0/r182) with **React Three Fiber** (v9.5.0) as the React binding and **@react-three/drei** (v10.7.7) for camera controls and helpers. The LDraw file format is the industry standard for LEGO CAD, and Three.js ships with a built-in `LDrawLoader` that parses `.dat`, `.ldr`, and `.mpd` files natively. The LDraw official parts library contains 11,000+ parts with accurate geometry data, released under CC BY 2.0.

The architecture requires careful integration with Next.js App Router since Three.js/WebGL components cannot render server-side. The standard pattern is wrapping all 3D components in client-only boundaries using `next/dynamic` with `{ ssr: false }` or the `'use client'` directive. For parts loading, the LDrawLoader supports two modes: packed models (all parts bundled into a single `.mpd` file) and unpacked loading (individual part files resolved from a parts library path). For a web app serving curated parts, the unpacked approach with parts hosted on a CDN or static file server is more flexible than pre-packing.

The LEGO instruction aesthetic (flat/matte materials, light background, clean lines) maps directly to the `LDrawLoader`'s flat color mode, which converts materials to `MeshBasicMaterial` -- removing lighting complexity and matching the official LEGO instruction look.

**Primary recommendation:** Use Three.js LDrawLoader via React Three Fiber with unpacked parts loading from a self-hosted static parts library. Render in flat-color instruction style. Use Zustand for viewer state management. Host the curated LDraw parts subset (500-1000 parts) as static files served from the Next.js public directory or a CDN.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- LEGO instruction style: light background with subtle grid, reminiscent of official LEGO digital instructions
- Default camera angle: isometric 3/4 view (classic LEGO instruction angle)
- Grid toggle: on/off toggle for the LEGO grid (8mm), hidden by default for clean view
- No ground shadow -- model floats cleanly for instruction-manual aesthetic
- Always light viewer -- does not follow app dark mode; stays light regardless of theme
- Left-click drag to orbit (standard OrbitControls behavior)
- No click-to-select on parts -- viewer is view-only, no part interaction
- Single reset button that returns to isometric view AND fits model in frame (combined reset + zoom-to-fit)
- Clamped zoom with min/max limits -- can't zoom inside model or lose it in space
- No parts library browsing in this phase -- viewer renders whatever model it's given, browsing comes with Phase 3
- Full parts list panel: expandable panel listing every part type, quantity, and color in the current model
- Target model complexity: medium models (~500 parts) -- small house, vehicle, or character
- Online only -- no offline caching of parts

### Claude's Discretion
- Part rendering style (realistic plastic vs flat/matte CAD)
- Stud rendering strategy (full geometry vs simplified at distance)
- Touch gesture support (based on 3D library capabilities)
- Keyboard shortcuts for camera control
- Orbit rotation constraints (whether user can orbit below ground plane)
- Color source (LDraw palette vs BrickLink)
- Edge line rendering on parts
- Transparent/translucent part support
- Parts list panel position (right sidebar vs bottom drawer)
- Parts list cross-highlighting on hover
- Color name display in parts list
- Demo model on first visit
- Parts library loading strategy (pre-bundled vs on-demand CDN)
- Loading indicator style (progress bar vs spinner)
- Error handling for failed model loads
- Frame rate target
- WebGL version requirement
- Viewer layout (full page vs embedded card)
- Fullscreen mode support
- Part curation strategy for the 500-1000 subset

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| three | 0.182.0 (r182) | 3D rendering engine | Built-in LDrawLoader, industry standard for WebGL, massive ecosystem |
| @react-three/fiber | 9.5.0 | React renderer for Three.js | Declarative 3D scenes, React lifecycle integration, useLoader hook for LDraw |
| @react-three/drei | 10.7.7 | R3F helpers and controls | OrbitControls, Environment, useProgress, camera helpers, all pre-built |
| zustand | 5.x (already installed pattern) | 3D viewer state management | Works across React DOM and R3F renderers (Redux context cannot be shared between renderers) |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| three/addons (LDrawLoader) | bundled with three | Parse LDraw .dat/.ldr/.mpd files | Loading LEGO part geometries into Three.js scenes |
| three/addons (LDrawUtils) | bundled with three | Geometry merging by material | Performance optimization: merge geometries to reduce draw calls |
| three/addons (LDrawConditionalLineMaterial) | bundled with three | Conditional edge line rendering | Optional edge lines on parts for instruction-style look |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Three.js LDrawLoader | Babylon.js | No built-in LDraw support; would need custom parser |
| React Three Fiber | Raw Three.js | Lose React declarative patterns, harder state management, manual cleanup |
| Unpacked parts loading | Pre-packed .mpd files | Packed files are simpler but inflexible; unpacked allows dynamic model composition from individual parts |
| Static file hosting | GitHub raw CDN (gkjohnson/ldraw-parts-library) | GitHub raw has rate limits and no caching control; self-hosted is more reliable for production |

**Installation:**
```bash
npm install three @react-three/fiber @react-three/drei zustand
npm install -D @types/three
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   └── viewer/
│       ├── lego-viewer.tsx           # Main viewer component (client-only wrapper)
│       ├── lego-canvas.tsx           # R3F Canvas with scene setup
│       ├── lego-model.tsx            # Model loading + rendering component
│       ├── viewer-controls.tsx       # OrbitControls + camera config
│       ├── viewer-grid.tsx           # Optional LEGO grid overlay
│       ├── viewer-toolbar.tsx        # Reset button, grid toggle (React DOM)
│       └── parts-list-panel.tsx      # Expandable parts list (React DOM)
├── lib/
│   └── ldraw/
│       ├── loader.ts                 # LDrawLoader singleton factory + configuration
│       ├── materials.ts              # Flat color material conversion utilities
│       ├── colors.ts                 # LDraw color palette mapping + names
│       └── constants.ts              # Grid dimensions, camera defaults, zoom limits
├── stores/
│   └── viewer-store.ts              # Zustand store for viewer state
├── types/
│   └── ldraw.ts                     # TypeScript types for LDraw models, parts
└── public/
    └── ldraw/
        ├── parts/                   # Curated .dat part files (500-1000)
        ├── p/                       # LDraw primitives (required by parts)
        └── LDConfig.ldr             # Color definitions file
```

### Pattern 1: Client-Only 3D Viewer in Next.js App Router
**What:** Wrap the entire 3D viewer in a dynamic import with SSR disabled to prevent WebGL errors during server rendering.
**When to use:** Always -- Three.js and R3F cannot run on the server.
**Example:**
```typescript
// src/components/viewer/lego-viewer.tsx
'use client';

import dynamic from 'next/dynamic';

const LegoCanvas = dynamic(() => import('./lego-canvas'), {
  ssr: false,
  loading: () => <ViewerSkeleton />,
});

export function LegoViewer({ modelData }: { modelData: LegoModelData }) {
  return (
    <div className="relative h-full w-full bg-[#f0f2f5]">
      <LegoCanvas modelData={modelData} />
      <ViewerToolbar />
      <PartsListPanel parts={modelData.parts} />
    </div>
  );
}
```

### Pattern 2: LDrawLoader with useLoader Hook
**What:** Use R3F's useLoader to load LDraw models, with preloadMaterials for color support.
**When to use:** Loading any LDraw model or individual part.
**Example:**
```typescript
// src/components/viewer/lego-model.tsx
'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useLoader } from '@react-three/fiber';
import { LDrawLoader } from 'three/addons/loaders/LDrawLoader.js';
import { LDrawUtils } from 'three/addons/utils/LDrawUtils.js';

export function LegoModel({ modelUrl }: { modelUrl: string }) {
  const model = useLoader(LDrawLoader, modelUrl, (loader) => {
    // Configure parts library path for resolving sub-parts
    loader.setPartsLibraryPath('/ldraw/');
    // Preload materials from LDConfig.ldr for color definitions
    loader.preloadMaterials('/ldraw/LDConfig.ldr');
  });

  const processedModel = useMemo(() => {
    if (!model) return null;
    // Merge geometries by material for performance
    const merged = LDrawUtils.mergeObject(model);
    // LDraw uses Y-up with inverted Z; rotate to Three.js convention
    merged.rotation.x = Math.PI;
    return merged;
  }, [model]);

  return processedModel ? <primitive object={processedModel} /> : null;
}
```

### Pattern 3: Flat Color Material Conversion (Instruction Style)
**What:** Convert LDraw materials to flat MeshBasicMaterial for LEGO instruction look.
**When to use:** Always for this project -- matches the locked "instruction style" decision.
**Example:**
```typescript
// src/lib/ldraw/materials.ts
import * as THREE from 'three';

export function convertToFlatColors(object: THREE.Object3D): void {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material) {
      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];

      child.material = materials.map((mat) => {
        if (mat instanceof THREE.MeshBasicMaterial) return mat;
        const flatMat = new THREE.MeshBasicMaterial({
          color: (mat as THREE.MeshStandardMaterial).color,
          polygonOffset: mat.polygonOffset,
          polygonOffsetUnits: mat.polygonOffsetUnits,
          polygonOffsetFactor: mat.polygonOffsetFactor,
          opacity: mat.opacity,
          transparent: mat.transparent,
          depthWrite: mat.depthWrite,
        });
        flatMat.toneMapped = false;
        return flatMat;
      });
      if (!Array.isArray(child.material) && materials.length === 1) {
        child.material = child.material[0];
      }
    }
  });
}
```

### Pattern 4: Zustand Viewer State Store
**What:** Centralized state for viewer settings that both React DOM components and R3F scene can access.
**When to use:** Sharing state between toolbar (DOM) and 3D scene (R3F renderer).
**Example:**
```typescript
// src/stores/viewer-store.ts
import { create } from 'zustand';

interface ViewerState {
  showGrid: boolean;
  isPartsListOpen: boolean;
  isLoading: boolean;
  loadingProgress: number;
  toggleGrid: () => void;
  togglePartsList: () => void;
  setLoading: (loading: boolean) => void;
  setLoadingProgress: (progress: number) => void;
}

export const useViewerStore = create<ViewerState>((set) => ({
  showGrid: false, // Hidden by default per user decision
  isPartsListOpen: false,
  isLoading: false,
  loadingProgress: 0,
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  togglePartsList: () => set((s) => ({ isPartsListOpen: !s.isPartsListOpen })),
  setLoading: (loading) => set({ isLoading: loading }),
  setLoadingProgress: (progress) => set({ loadingProgress: progress }),
}));
```

### Pattern 5: Isometric Camera with Reset + Zoom-to-Fit
**What:** Set up an isometric-like 3/4 view and a combined reset function.
**When to use:** Default camera position and the reset button.
**Example:**
```typescript
// src/lib/ldraw/constants.ts
import * as THREE from 'three';

// LEGO grid dimensions in LDraw units (LDU)
// 1 LDU = 0.4mm, so 8mm = 20 LDU, 3.2mm plate height = 8 LDU
export const LEGO_GRID = {
  STUD_SPACING: 20,   // 8mm = 20 LDU
  PLATE_HEIGHT: 8,     // 3.2mm = 8 LDU
  BRICK_HEIGHT: 24,    // 9.6mm = 24 LDU (3 plates)
  STUD_DIAMETER: 12,   // 4.8mm = 12 LDU
};

// Classic isometric 3/4 view angle
export const DEFAULT_CAMERA = {
  position: new THREE.Vector3(150, 200, 150), // Adjust based on model size
  fov: 45,
};

// Zoom limits
export const ZOOM_LIMITS = {
  minDistance: 50,   // Can't zoom inside model
  maxDistance: 2000, // Can't lose model in space
};
```

```typescript
// Reset camera to isometric view + fit model in frame
function resetCamera(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControlsImpl,
  model: THREE.Object3D
) {
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const fov = camera.fov * (Math.PI / 180);
  const distance = maxDim / (2 * Math.tan(fov / 2)) * 1.5;

  // Isometric-like 3/4 angle
  const angle = Math.PI / 4; // 45 degrees
  const elevation = Math.PI / 6; // 30 degrees
  camera.position.set(
    center.x + distance * Math.cos(elevation) * Math.sin(angle),
    center.y + distance * Math.sin(elevation),
    center.z + distance * Math.cos(elevation) * Math.cos(angle)
  );

  controls.target.copy(center);
  controls.update();
}
```

### Anti-Patterns to Avoid
- **Importing Three.js in Server Components:** Three.js requires `window`, `document`, and WebGL. Any component using Three.js must be client-only. Use `'use client'` directive or `next/dynamic` with `{ ssr: false }`.
- **Creating a new LDrawLoader per render:** LDrawLoader caches parsed parts internally. Create one instance and reuse it. Recreating it loses the cache and re-downloads parts.
- **Not merging geometries:** Without `LDrawUtils.mergeObject()`, each sub-part is a separate draw call. A 500-part model could mean 2000+ draw calls. Merging by material reduces this dramatically (60x improvement reported).
- **Loading the full LDraw library in the browser:** The complete LDraw library is ~500MB uncompressed. Only serve the curated 500-1000 part subset plus required primitives.
- **Using RoomEnvironment/lighting with flat colors:** If using instruction-style flat MeshBasicMaterial, you don't need environment maps or complex lighting. MeshBasicMaterial ignores lights entirely. Adding unnecessary lighting wastes performance.
- **Forgetting coordinate system conversion:** LDraw uses Y-up with Z pointing toward the viewer (left-handed). Three.js uses Y-up right-handed. The standard fix is `model.rotation.x = Math.PI` after loading.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| LDraw file parsing | Custom .dat/.ldr parser | Three.js LDrawLoader | LDraw format is complex (conditionals, sub-parts, BFC winding); loader handles all edge cases |
| LEGO color system | Manual color hex mapping | LDrawLoader.preloadMaterials() + LDConfig.ldr | LDConfig.ldr has 200+ colors with edge colors, alpha, luminance; auto-parsed |
| Camera orbit controls | Custom mouse/touch handlers | @react-three/drei OrbitControls | Handles touch, mouse, keyboard; damping; min/max; polar angle limits |
| Geometry merging | Manual BufferGeometry merge | LDrawUtils.mergeObject() | Handles materials, groups, transforms correctly for LDraw hierarchies |
| Model bounding box / fit | Manual vertex iteration | THREE.Box3.setFromObject() | Handles nested transforms, all geometry types |
| React + Three.js lifecycle | Manual scene/renderer cleanup | React Three Fiber | Automatic disposal, re-render on state change, hooks for frame loop |
| Progress tracking during load | Custom XHR progress events | drei's useProgress + THREE.LoadingManager | Built-in progress reporting for all assets |

**Key insight:** The Three.js LDraw ecosystem (LDrawLoader + LDrawUtils + LDrawConditionalLineMaterial) handles parsing, materials, colors, geometry merging, and conditional lines. Rebuilding any of these would take weeks and miss edge cases. Use the built-in tooling.

## Common Pitfalls

### Pitfall 1: WebGL Context Loss on Navigation
**What goes wrong:** Navigating away from the viewer page and back causes a blank canvas or WebGL errors.
**Why it happens:** WebGL contexts are limited per browser tab. If the canvas is destroyed and recreated, context may not be available.
**How to avoid:** Use React Three Fiber's automatic cleanup. Ensure the Canvas component properly unmounts. Avoid creating multiple Canvas instances. Consider keeping a single persistent Canvas if the viewer appears on multiple pages.
**Warning signs:** Black canvas, "WebGL context lost" console errors, GPU memory warnings.

### Pitfall 2: LDraw Coordinate System Mismatch
**What goes wrong:** Models appear upside-down or mirrored.
**Why it happens:** LDraw uses a left-handed coordinate system with Y-up and Z toward the viewer. Three.js uses right-handed Y-up with Z toward the viewer being negative Z.
**How to avoid:** After loading, rotate the root model object by `Math.PI` around the X axis: `model.rotation.x = Math.PI;`
**Warning signs:** Models appearing inverted or with incorrect part orientations.

### Pitfall 3: Massive Bundle Size from Three.js
**What goes wrong:** Initial page load is 500KB+ just for the 3D viewer JavaScript.
**Why it happens:** Three.js core is large (~600KB unminified). LDrawLoader and addons add more. Tree-shaking doesn't work well with Three.js.
**How to avoid:** Dynamic import the entire viewer with `next/dynamic({ ssr: false })` so it's a separate chunk loaded only when needed. The viewer page loads the 3D code on demand, not on every page of the app.
**Warning signs:** Large initial bundle, slow first load on non-viewer pages.

### Pitfall 4: Missing Primitives When Loading Parts
**What goes wrong:** Parts render with missing faces, holes, or errors. Console shows 404s for files like `p/stud.dat` or `p/4-4disc.dat`.
**Why it happens:** LDraw parts reference shared primitive files (studs, cylinders, discs). If only the `.dat` part files are included without the `/p/` primitives directory, sub-parts can't be resolved.
**How to avoid:** Always include the `/p/` (primitives) and `/p/48/` (hi-res primitives) directories alongside the part files. The LDrawLoader resolves these relative to the parts library path.
**Warning signs:** 404 network errors for paths under `/ldraw/p/`, parts with missing geometry.

### Pitfall 5: Preloaded Materials Discarded on Unpacked Load
**What goes wrong:** After calling `preloadMaterials()`, colors still appear wrong when loading unpacked models.
**Why it happens:** Known Three.js issue (#31149): when loading non-packed models, the `load()` call can discard previously preloaded materials, causing "missing material" warnings.
**How to avoid:** Ensure `preloadMaterials()` completes fully (await the promise) before calling `load()`. If the issue persists, use the packed model approach or apply a workaround from the GitHub issue discussion.
**Warning signs:** "Missing material" console warnings, parts rendering in default gray.

### Pitfall 6: Performance Cliff at High Part Counts
**What goes wrong:** Frame rate drops below 30fps for models with 500+ parts.
**Why it happens:** Without geometry merging, each sub-part is a separate Three.js object with its own draw call. A 500-part model can have 2000+ draw calls.
**How to avoid:** Always use `LDrawUtils.mergeObject()` after loading. This merges all geometry by material into a minimal set of draw calls. With merging, most models load in <1 second and render at 60fps.
**Warning signs:** Dropping frame rate, GPU utilization spikes, janky orbit controls.

### Pitfall 7: useLoader Suspense Boundary Needed
**What goes wrong:** App crashes with "A component suspended while responding to synchronous input."
**Why it happens:** R3F's `useLoader` uses React Suspense. Without a Suspense boundary, React can't handle the loading state.
**How to avoid:** Wrap the model component in `<Suspense fallback={<LoadingIndicator />}>`.
**Warning signs:** React error boundary triggered, unhandled promise rejection.

## Discretion Recommendations

### Part Rendering Style: Flat/Matte Instruction Style
**Recommendation:** Use flat `MeshBasicMaterial` conversion (instruction style), not realistic plastic.
**Rationale:** The locked decision specifies "LEGO instruction style" with light background and no shadows. Flat materials match this perfectly, are simpler (no lighting needed), and render faster. The Three.js LDraw example includes this exact conversion function. Realistic plastic shading can be added as an option in a future phase if desired.

### Stud Rendering Strategy: Full Geometry Always
**Recommendation:** Render studs with full geometry at all zoom levels. No LOD simplification.
**Rationale:** For the target complexity (~500 parts), full stud geometry is well within performance budgets after geometry merging. LOD adds significant complexity. Studs are visually important for the LEGO aesthetic.

### Touch Gesture Support: Yes, Built-In
**Recommendation:** Enable touch support via drei OrbitControls (enabled by default).
**Rationale:** OrbitControls from drei supports touch gestures natively: one-finger orbit, two-finger pinch-to-zoom, two-finger pan. No extra code needed.

### Keyboard Shortcuts: Minimal
**Recommendation:** Add `R` key for reset view, `G` key for grid toggle. No complex keyboard controls.
**Rationale:** Keeps it discoverable. The viewer is mouse/touch primary. Power users can discover shortcuts.

### Orbit Rotation Constraints: Clamp Below Ground
**Recommendation:** Set `maxPolarAngle` to `Math.PI * 0.85` (just past horizontal) to prevent orbiting fully underneath the model.
**Rationale:** Looking underneath a LEGO model is disorienting and breaks the instruction aesthetic. Allowing slight below-horizontal is fine but full inversion should be prevented.

### Color Source: LDraw Palette (LDConfig.ldr)
**Recommendation:** Use the LDraw official color palette via `LDConfig.ldr`.
**Rationale:** LDConfig.ldr is what Three.js LDrawLoader expects. It includes 200+ colors with RGB values, edge colors, alpha values, and luminance. It covers all standard LEGO colors and maps to LEGO color IDs. BrickLink colors are a naming system, not a rendering system; they reference the same underlying colors.

### Edge Line Rendering: Enabled by Default
**Recommendation:** Enable edge lines (dark outlines on part edges) for the instruction look. Use `LDrawConditionalLineMaterial` for conditional lines.
**Rationale:** Edge lines are a defining feature of LEGO instruction illustrations. They make parts visually distinct, especially with flat colors. The LDrawLoader supports this natively.

### Transparent/Translucent Part Support: Yes
**Recommendation:** Support transparent parts (windows, windshields, etc.) using LDrawLoader's built-in transparency handling.
**Rationale:** LDConfig.ldr already defines transparent colors (codes 33-47). LDrawLoader applies correct alpha values. Many common LEGO models include transparent elements.

### Parts List Panel Position: Right Sidebar
**Recommendation:** Collapsible right sidebar panel, expanding to ~300px width.
**Rationale:** Right sidebar keeps the viewer centered and doesn't interfere with the toolbar at the top. Bottom drawer competes with mobile keyboards and reduces the 3D viewport significantly. The sidebar can collapse to an icon button when closed.

### Parts List Cross-Highlighting: Defer to Phase 3
**Recommendation:** No hover-to-highlight in the 3D view for Phase 2. Parts list shows information only.
**Rationale:** Cross-highlighting requires non-merged geometry (individual part meshes) which conflicts with the geometry merging needed for performance. This becomes relevant in Phase 3 when part selection is needed for editing.

### Color Name Display: Show LDraw Color Name
**Recommendation:** Display the LDraw color name (e.g., "Red", "Dark Bluish Gray") alongside the color swatch in the parts list.
**Rationale:** Color names are embedded in LDConfig.ldr and parsed by LDrawLoader. Showing them helps users identify parts for future shopping list features (Phase 5).

### Demo Model on First Visit: Yes, Include a Small Demo
**Recommendation:** Bundle one pre-packed demo model (e.g., a simple house or vehicle, ~100-200 parts) that loads automatically when the viewer is first opened or when no design is selected.
**Rationale:** Users need to see the viewer working immediately. An empty viewer communicates nothing. A demo model showcases the rendering quality and controls. Use one of the official LDraw models from the Official Model Repository.

### Parts Library Loading Strategy: Pre-bundled Static Files
**Recommendation:** Host the curated 500-1000 part files in the Next.js `/public/ldraw/` directory as static files. Load on demand as the LDrawLoader resolves part references.
**Rationale:** Static files from the same origin avoid CORS issues, have predictable latency, and can be CDN-cached. On-demand loading means only parts referenced by the current model are fetched. The full curated set (~50-100MB of .dat files) doesn't need to be downloaded upfront. GitHub raw CDN (gkjohnson/ldraw-parts-library) is good for prototyping but unreliable for production due to rate limits.

### Loading Indicator: Progress Bar
**Recommendation:** Use a thin progress bar at the top of the viewer area (similar to YouTube/NProgress style) driven by `THREE.LoadingManager` progress events.
**Rationale:** Progress bar shows determinate progress and feels more informative than a spinner. drei's `useProgress` hook provides this data from the LoadingManager automatically.

### Error Handling: Fallback with Retry
**Recommendation:** On load failure, show a centered error message in the viewer area with a "Try Again" button. Log the error for debugging.
**Rationale:** Network failures and 404s for missing parts are the most likely errors. A clear message and retry button is the simplest UX. Don't silently fail.

### Frame Rate Target: 60fps
**Recommendation:** Target 60fps. With geometry merging and flat materials, this is easily achievable for 500-part models on modern hardware.
**Rationale:** R3F renders at requestAnimationFrame rate (typically 60fps). With merged geometry and MeshBasicMaterial (no lighting calculations), even mid-range GPUs handle this easily.

### WebGL Version: WebGL 2 (default)
**Recommendation:** Use WebGL 2 (Three.js default since r118). No WebGPU needed for this phase.
**Rationale:** WebGL 2 is supported by 97%+ of browsers. WebGPU is still maturing. Three.js defaults to WebGL 2. The instruction-style rendering doesn't need WebGPU features.

### Viewer Layout: Embedded in Design Page
**Recommendation:** The 3D viewer is a component embedded in the design page, taking up the main content area with toolbar overlay and optional sidebar.
**Rationale:** In Phase 2, the viewer shows a model associated with a saved design. It should be part of the design detail page (`/dashboard/designs/[id]`), not a standalone full-page app. Fullscreen toggle can be added as a nice-to-have.

### Fullscreen Mode: Yes, Simple Toggle
**Recommendation:** Add a fullscreen toggle button using the browser Fullscreen API on the viewer container.
**Rationale:** Low implementation cost (one browser API call), high user value for reviewing models in detail.

### Part Curation Strategy
**Recommendation:** Use Rebrickable's downloadable CSV database to identify the most common parts. Cross-reference with LDraw part availability. Prioritize:
1. Top 200 most common parts by set inclusion (Brick Architect analysis shows plates, tiles, bricks dominate)
2. All basic bricks (1x1 through 2x4), plates (1x1 through 2x6), and tiles
3. Common slopes, curves, and specialty connectors
4. All Technic pins and axles in the top 500
5. Ensure every part has its primitive dependencies included

The curated list should be a JSON manifest mapping part numbers to file paths, enabling the app to know which parts are available without scanning the filesystem.

## Code Examples

### Complete Canvas Setup with Instruction Styling
```typescript
// src/components/viewer/lego-canvas.tsx
'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense } from 'react';
import { useViewerStore } from '@/stores/viewer-store';
import { LegoModel } from './lego-model';
import { ViewerGrid } from './viewer-grid';
import { ZOOM_LIMITS, DEFAULT_CAMERA } from '@/lib/ldraw/constants';

export default function LegoCanvas({ modelUrl }: { modelUrl: string }) {
  const showGrid = useViewerStore((s) => s.showGrid);

  return (
    <Canvas
      camera={{
        position: [DEFAULT_CAMERA.position.x, DEFAULT_CAMERA.position.y, DEFAULT_CAMERA.position.z],
        fov: DEFAULT_CAMERA.fov,
        near: 1,
        far: 10000,
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      style={{ background: '#f0f2f5' }}
      flat // Disables tone mapping (important for flat colors)
    >
      <Suspense fallback={null}>
        <LegoModel modelUrl={modelUrl} />
      </Suspense>

      {showGrid && <ViewerGrid />}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.1}
        minDistance={ZOOM_LIMITS.minDistance}
        maxDistance={ZOOM_LIMITS.maxDistance}
        maxPolarAngle={Math.PI * 0.85}
        mouseButtons={{
          LEFT: 0, // ROTATE
          MIDDLE: 1, // DOLLY
          RIGHT: 2, // PAN
        }}
      />
    </Canvas>
  );
}
```

### LEGO Grid Component
```typescript
// src/components/viewer/viewer-grid.tsx
'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { LEGO_GRID } from '@/lib/ldraw/constants';

export function ViewerGrid() {
  const gridHelper = useMemo(() => {
    // Grid of 40x40 studs (covers a large baseplate area)
    const size = LEGO_GRID.STUD_SPACING * 40;
    const divisions = 40;
    return new THREE.GridHelper(
      size,
      divisions,
      '#cccccc', // Center line color
      '#e0e0e0'  // Grid line color
    );
  }, []);

  return <primitive object={gridHelper} />;
}
```

### Parts List Extraction from Loaded Model
```typescript
// src/lib/ldraw/parts.ts
import * as THREE from 'three';

export interface PartEntry {
  partNumber: string;
  name: string;
  colorCode: number;
  colorName: string;
  colorHex: string;
  quantity: number;
}

export function extractPartsList(model: THREE.Group): PartEntry[] {
  const partMap = new Map<string, PartEntry>();

  model.traverse((child) => {
    if (child.userData?.partNumber && child.userData?.colorCode !== undefined) {
      const key = `${child.userData.partNumber}-${child.userData.colorCode}`;
      const existing = partMap.get(key);
      if (existing) {
        existing.quantity++;
      } else {
        partMap.set(key, {
          partNumber: child.userData.partNumber,
          name: child.userData.partName || child.userData.partNumber,
          colorCode: child.userData.colorCode,
          colorName: child.userData.colorName || 'Unknown',
          colorHex: child.userData.colorHex || '#888888',
          quantity: 1,
        });
      }
    }
  });

  return Array.from(partMap.values()).sort((a, b) =>
    a.partNumber.localeCompare(b.partNumber)
  );
}
```

**Note on parts list extraction:** The LDrawLoader populates `userData` on loaded objects with part metadata. Extract this information BEFORE calling `LDrawUtils.mergeObject()`, because merging destroys the individual part objects. Store the parts list in state, then merge for rendering.

### Design Page Integration
```typescript
// src/app/(app)/dashboard/designs/[id]/page.tsx
import { createClient } from '@/lib/supabase/server';
import { LegoViewer } from '@/components/viewer/lego-viewer';
import { notFound } from 'next/navigation';

export default async function DesignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: design, error } = await supabase
    .from('designs')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !design) notFound();

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="flex-1">
        <LegoViewer modelData={design.data} />
      </div>
    </div>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Packed .mpd files only | unpacked loading via setPartsLibraryPath + preloadMaterials | Three.js LDrawLoader updates | Dynamic model composition possible without pre-packing |
| Manual Three.js scene management | React Three Fiber declarative scenes | R3F v8+ (2022) | React devs can build 3D UIs without imperative Three.js code |
| Custom orbit controls | drei OrbitControls with touch, damping, limits | drei v9+ | Full-featured controls with one component |
| WebGL 1 fallback needed | WebGL 2 default, 97%+ browser support | Three.js r118+ (2020) | No need for WebGL 1 fallback code |
| @types/three separate install | Types bundled with three since r155 | Three.js r155 (2023) | Still install @types/three for better IDE support with R3F |
| WebGPURenderer experimental | WebGPURenderer production-ready since r171 | Three.js r171 (Sep 2025) | Not needed for this phase but available for future |

**Deprecated/outdated:**
- `drei` (standalone, not `@react-three/drei`): The old package name. Always use `@react-three/drei`.
- `react-three-fiber` (without @react-three scope): Old package name. Use `@react-three/fiber`.
- Manual `useFrame` for camera updates: OrbitControls from drei handles this automatically.
- `THREE.Geometry`: Removed in r125. Only `BufferGeometry` exists now (this is what LDrawLoader uses).

## Open Questions

1. **LDrawLoader userData Population for Unpacked Models**
   - What we know: LDrawLoader populates `userData` with part information for packed models. The official example demonstrates this.
   - What's unclear: Whether `userData` is fully populated when using `setPartsLibraryPath` + unpacked loading, especially for sub-parts and color codes.
   - Recommendation: Test this early in implementation. If userData is incomplete, extract part information from the model file format before loading, or parse the loaded hierarchy differently. LOW confidence on userData completeness for unpacked models.

2. **Curated Parts Subset Size on Disk**
   - What we know: The full LDraw library is ~500MB. Individual `.dat` files are 1-50KB each. 1000 parts would be ~5-50MB of .dat files plus primitives.
   - What's unclear: Exact size after including all required primitives (/p/ directory dependencies).
   - Recommendation: Start with the full primitives directory (~15MB) plus curated parts. Measure actual size. May need to filter primitives too. MEDIUM confidence.

3. **BrickForge Model Data Format**
   - What we know: Phase 3 will have AI generate models as structured data (JSON with part positions, rotations, colors). Phase 2 needs to render "whatever model it's given."
   - What's unclear: The exact model format that bridges Phase 2 (viewer) and Phase 3 (AI generation).
   - Recommendation: For Phase 2, define a simple JSON model format: `{ parts: [{ partId: string, color: number, position: [x,y,z], rotation: [rx,ry,rz] }] }`. The viewer constructs an LDraw-compatible scene from this. In Phase 3, the AI outputs this format. This decouples the viewer from needing actual .ldr files from the start.

4. **Demo Model Licensing**
   - What we know: LDraw Official Model Repository models are CC BY 2.0. The LDraw parts library is CC BY 2.0.
   - What's unclear: Whether bundling a packed demo model in the app's public directory complies with the license.
   - Recommendation: CC BY 2.0 requires attribution. Include LDraw attribution in the app (footer or about page). This is standard practice. HIGH confidence this is fine.

## Sources

### Primary (HIGH confidence)
- [Three.js LDrawLoader Official Example](https://github.com/mrdoob/three.js/blob/master/examples/webgl_loader_ldraw.html) - Full implementation reference with flat colors, geometry merging, camera setup
- [Three.js npm (v0.182.0)](https://www.npmjs.com/package/three) - Latest stable version
- [@react-three/fiber npm (v9.5.0)](https://www.npmjs.com/package/@react-three/fiber) - Latest stable, React 19 compatible
- [@react-three/drei npm (v10.7.7)](https://www.npmjs.com/package/@react-three/drei) - OrbitControls, helpers
- [Drei Controls Documentation](https://drei.docs.pmnd.rs/controls/introduction) - OrbitControls API and features
- [R3F Installation Guide](https://r3f.docs.pmnd.rs/getting-started/installation) - Next.js integration patterns
- [LDraw.org Colour Definition Reference](https://www.ldraw.org/article/547.html) - Official color code specification
- [LDraw.org Library](https://library.ldraw.org/) - Official parts library downloads
- [gkjohnson/ldraw-parts-library](https://github.com/gkjohnson/ldraw-parts-library) - Static file hosting reference for web-based LDraw loading

### Secondary (MEDIUM confidence)
- [Digitize your Lego with BrickLink Studio & ThreeJS](https://blog.kperath.com/posts/lego-model-with-threejs/) - Practical tutorial on LDraw + Three.js pipeline, gotchas
- [pmndrs/react-three-next](https://github.com/pmndrs/react-three-next) - Official R3F + Next.js starter architecture patterns
- [Brick Architect - Most Common LEGO Parts](https://brickarchitect.com/most-common-lego-parts/) - Data for curating part subset
- [Rebrickable Downloads](https://rebrickable.com/downloads/) - CSV database for parts analysis
- [LDrawLoader Issue #31149](https://github.com/mrdoob/three.js/issues/31149) - Preloaded materials bug with unpacked models
- [What Changed in Three.js 2026](https://www.utsubo.com/blog/threejs-2026-what-changed) - WebGPU status, recent changes

### Tertiary (LOW confidence)
- [buildinginstructions.js](https://github.com/LasseD/buildinginstructions.js/) - Browser LEGO instruction renderer (older, but useful reference)
- [nfriend/ldraw-visualizer](https://github.com/nfriend/ldraw-visualizer) - In-browser LDraw viewer (reference implementation)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Three.js LDrawLoader is the established solution; R3F v9 is stable; all verified via npm and official docs
- Architecture: HIGH - Patterns from official Three.js example + R3F documentation + react-three-next starter
- Pitfalls: HIGH - Most verified via GitHub issues and official Three.js example code
- Discretion items: MEDIUM - Recommendations based on research and best practices, but involve tradeoffs that may need adjustment during implementation

**Research date:** 2026-02-16
**Valid until:** 2026-03-16 (stable stack, 30-day validity)
