---
phase: 02-3d-viewer
plan: 02
subsystem: assets
tags: [ldraw, lego-parts, static-files, curation-script]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: Next.js project structure with public/ directory
provides:
  - Curated LDraw parts library (~135 parts) as static files in public/ldraw/
  - LDraw primitives directory (2786 primitive files) for part sub-references
  - LDConfig.ldr color definitions file
  - Parts manifest JSON (parts-manifest.json) indexing all available parts
  - Demo house model (85 parts) for first-visit viewer experience
  - Curation script for regenerating the parts library
affects: [02-03, 02-04, 03-chat-design]

# Tech tracking
tech-stack:
  added: []
  patterns: [ldraw-parts-curation, static-asset-generation-script]

key-files:
  created:
    - scripts/curate-ldraw-parts.ts
    - scripts/ldraw-models/demo-house.ldr
  modified:
    - .gitignore

key-decisions:
  - "Download full LDraw official library and curate subset rather than fetching individual files"
  - "Store demo model in scripts/ldraw-models/ for version control, copied to public/ by curation script"
  - "Include entire primitives directory (p/) since parts have cross-dependencies"

patterns-established:
  - "Asset generation scripts in scripts/ directory with tsx runner"
  - "Generated static assets in public/ldraw/ excluded from git, regenerated via curation script"

# Metrics
duration: 4min
completed: 2026-02-17
---

# Phase 2 Plan 2: LDraw Parts Library Summary

**Curated LDraw parts library with 135 common LEGO parts, 2786 primitives, and a demo house model for first-visit rendering**

## Performance

- **Duration:** 4 min
- **Started:** 2026-02-17T04:58:19Z
- **Completed:** 2026-02-17T05:02:36Z
- **Tasks:** 2
- **Files modified:** 3 (tracked) + generated static assets in public/ldraw/

## Accomplishments
- Curated 135 of the most common LEGO parts from the official LDraw library covering bricks, plates, tiles, slopes, round pieces, modified bricks, windows, doors, technic, and specialty parts
- Copied 2786 primitive files (p/ directory) required for part geometry resolution
- Created a demo house model with 85 part placements using 13 different part types and 8 colors (white, red, green, blue, yellow, dark tan, light gray, black)
- Built a reusable curation script that downloads, extracts, filters, and manifests the LDraw library

## Task Commits

Each task was committed atomically:

1. **Task 1: Download LDraw library and curate parts subset** - `022f79a` (feat)
2. **Task 2: Create demo LDraw model for first-visit experience** - `2d65106` (feat)

## Files Created/Modified
- `scripts/curate-ldraw-parts.ts` - Node.js script that downloads LDraw library, curates ~135 common parts, copies primitives, generates manifest
- `scripts/ldraw-models/demo-house.ldr` - Hand-authored LDraw model of a simple house (tracked in git)
- `.gitignore` - Added /public/ldraw/ and /.ldraw-temp/ exclusions

### Generated (not tracked in git)
- `public/ldraw/LDConfig.ldr` - Official LDraw color definitions (200+ colors)
- `public/ldraw/parts/*.dat` - 135 curated part geometry files
- `public/ldraw/parts/s/*.dat` - 43 sub-part files referenced by curated parts
- `public/ldraw/p/**/*.dat` - 2786 primitive files (studs, cylinders, discs, etc.)
- `public/ldraw/parts-manifest.json` - JSON index of all curated parts with IDs and descriptions
- `public/ldraw/models/demo-house.ldr` - Copy of demo model for serving

## Decisions Made
- **Full library download over individual file fetching:** The official LDraw complete.zip (~128MB) is reliable and contains all parts/primitives. Downloading individual files would require tracking dependencies manually.
- **Demo model in scripts/ not public/:** Since public/ldraw/ is gitignored (large generated assets), the demo model source is stored in scripts/ldraw-models/ and copied during curation. This keeps the model version-controlled.
- **Entire primitives directory included:** Parts reference shared primitives (studs, cylinders, discs). Including all primitives avoids 404s when loading parts. The p/ directory is ~15MB which is acceptable for static serving.
- **1 missing part accepted (60616.dat):** Door with stud handle not in official library; the door frame (60596.dat) is available and sufficient for the demo.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed import.meta.dirname unavailability**
- **Found during:** Task 1 (running curation script)
- **Issue:** `import.meta.dirname` was undefined in the tsx execution context
- **Fix:** Changed to `new URL(".", import.meta.url).pathname` for cross-compatible directory resolution
- **Files modified:** scripts/curate-ldraw-parts.ts
- **Verification:** Script ran successfully after fix
- **Committed in:** 022f79a (Task 1 commit)

**2. [Rule 2 - Missing Critical] Added sub-parts copying to curation script**
- **Found during:** Task 1 (implementing curation logic)
- **Issue:** Plan didn't mention parts/s/ sub-directory, but many curated parts reference sub-parts stored there
- **Fix:** Added logic to scan curated .dat files for s/ references and copy matching sub-parts
- **Files modified:** scripts/curate-ldraw-parts.ts
- **Verification:** 43 sub-parts copied; parts can resolve their sub-references
- **Committed in:** 022f79a (Task 1 commit)

**3. [Rule 2 - Missing Critical] Added demo model version control strategy**
- **Found during:** Task 2 (creating demo model)
- **Issue:** Demo model in public/ldraw/models/ would be gitignored along with all LDraw assets, but it's a hand-authored source file
- **Fix:** Stored source in scripts/ldraw-models/, updated curation script to copy models to public/ldraw/models/
- **Files modified:** scripts/curate-ldraw-parts.ts, scripts/ldraw-models/demo-house.ldr
- **Verification:** Model exists in both tracked (scripts/) and generated (public/) locations
- **Committed in:** 2d65106 (Task 2 commit)

---

**Total deviations:** 3 auto-fixed (1 blocking, 2 missing critical)
**Impact on plan:** All fixes necessary for correctness and developer workflow. No scope creep.

## Issues Encountered
- 1 of 136 curated parts (60616.dat - Door with Stud Handle) not found in the official library. This is a minor gap; the door frame part (60596.dat) is available and used in the demo model.

## User Setup Required
None - no external service configuration required. Run `npx tsx scripts/curate-ldraw-parts.ts` to generate the LDraw library after cloning.

## Next Phase Readiness
- LDraw parts library is ready for the 3D viewer (Plan 02-03) to load and render
- Demo model available at `/ldraw/models/demo-house.ldr` for first-visit experience
- Parts manifest at `/ldraw/parts-manifest.json` provides programmatic part index
- LDConfig.ldr at `/ldraw/LDConfig.ldr` provides color definitions for the LDrawLoader

## Self-Check: PASSED

All files verified present. All commit hashes verified in git log.

---
*Phase: 02-3d-viewer*
*Completed: 2026-02-17*
