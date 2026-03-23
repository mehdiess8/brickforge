# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-16)

**Core value:** Anyone can describe something they imagine and get a professionally-produced, physically buildable LEGO instruction book with real parts.
**Current focus:** Phase 3 - AI Design Engine

## Current Position

Phase: 3 of 5 (AI Design Engine)
Plan: 5 of 5 (Chat Persistence + Forking - COMPLETE)
Status: Phase 3 execution complete — awaiting verification
Last activity: 2026-02-17 — Completed 03-05 (Chat Persistence, Auto-Save, Forking)

Progress: [██████████] 100% (Phase 3)

## Performance Metrics

**Velocity:**
- Total plans completed: 13
- Average duration: 4min
- Total execution time: 0.83 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01-foundation | 5/5 | 27min | 5min |
| 02-3d-viewer | 6/6 | 26min | 4min |
| 03-ai-design-engine | 5/5 | 22min | 4min |

**Recent Trend:**
- Last 5 plans: 03-01 (3min), 03-02 (4min), 03-03 (5min), 03-04 (4min), 03-05 (6min)
- Trend: Consistent

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- LDraw/BrickLink as brick data source (provides real parts library with accurate dimensions)
- Chat-based design iteration (simplest UX for broad audience, AI-native interaction)
- 3D viewer for review + 2D renders for PDF (interactive review plus professional output)
- Parts list only, no purchase links in v1 (reduces complexity)
- Inter font for warmer LEGO aesthetic (01-01)
- getUser() exclusively on server, never getSession() (01-01)
- Admin client with runtime browser guard (01-01)
- LEGO red primary via oklch, yellow/blue/green as named CSS custom properties (01-03)
- Server component app layout with defense-in-depth auth redirect (01-03)
- Server actions for admin-privileged operations like account deletion (01-03)
- [Phase 01-04]: DashboardContent client wrapper for dialog state while page.tsx stays server component
- [Phase 01-04]: Welcome modal via localStorage key instead of database flag
- [Phase 01-05]: Multi-colored LEGO accent bar across all layouts for visual consistency
- [Phase 02-01]: 21 LDraw colors in initial palette covering most common LEGO colors
- [Phase 02-01]: Grid hidden by default per user design decision
- [Phase 02-01]: resetView uses counter-based trigger pattern for viewer reactivity
- [Phase 02-02]: Full LDraw library download + curated subset over individual file fetching
- [Phase 02-02]: Demo model stored in scripts/ldraw-models/ for version control, generated assets gitignored
- [Phase 02-02]: Entire primitives directory (p/) included for complete part geometry resolution
- [Phase 02-03]: Parts extracted BEFORE geometry merge (merging destroys LDraw metadata)
- [Phase 02-03]: No lights in scene — MeshBasicMaterial for instruction-style flat rendering
- [Phase 02-03]: Dynamic import with ssr: false for Canvas (WebGL requires browser)
- [Phase 02-04]: Manual async model loading (not useLoader) to await LDConfig.ldr preload
- [Phase 02-04]: Parts extraction filters colorCode 16 (inherit) — only top-level placements
- [Phase 02-04]: Demo model loads for all designs until Phase 3 adds AI pipeline
- [Phase 02-05]: 534 part IDs curated, 488 found in official LDraw library (46 invalid/alias numbers)
- [Phase 02-06]: Grid snap applied BEFORE geometry merge so individual part positions are quantized
- [Phase 02-06]: Milestone progress over simulated continuous progress for honest UX
- [Phase 03-01]: Y*X*Z Euler rotation order for LDraw matrix conversion
- [Phase 03-01]: Module-level caching for parts context (single build per server lifecycle)
- [Phase 03-01]: Identity matrix fast-path for zero rotation parts in LDR generator
- [Phase 03-01]: Category parsing from first word of part description with compound pattern overrides
- [Phase 03-02]: Strict AABB overlap (< not <=) prevents false positives for adjacent bricks
- [Phase 03-02]: Connectivity uses dimension-based height check rather than hardcoded Y gaps
- [Phase 03-02]: Stability uses volume-weighted CoG for accurate heavy-part influence
- [Phase 03-03]: streamText with Output.object() for structured BrickForgeModel extraction
- [Phase 03-03]: Auto-fix retry loop (max 2) validates models before returning to client
- [Phase 03-03]: Blob URL approach for store-based rendering through existing LDrawLoader pipeline
- [Phase 03-04]: Custom fetch-based chat instead of useChat (API returns JSON not stream)
- [Phase 03-04]: useStore from zustand for zundo temporal subscription (StoreApi not UseBoundStore)
- [Phase 03-05]: Fetch-and-update pattern for iteration_count increment (no RPC needed)
- [Phase 03-05]: Browser client for all persistence functions (runs client-side after AI response)

### Roadmap Evolution

- Phase 03.1 inserted after Phase 3: AI Design Quality - Two-Stage Voxel Generation (URGENT)

### Pending Todos

None yet.

### Blockers/Concerns

None yet.

## Session Continuity

Last session: 2026-02-17 (plan execution)
Stopped at: Completed 03-05-PLAN.md — all plans done, awaiting verification
Resume file: .planning/phases/03-ai-design-engine/03-05-SUMMARY.md
