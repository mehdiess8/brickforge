---
phase: 03-ai-design-engine
plan: 01
subsystem: ai
tags: [zod, ldraw, ldr, ai-prompt, parts-catalog, structured-output]

# Dependency graph
requires:
  - phase: 02-3d-viewer
    provides: BrickForgeModel/BrickForgePart types, LDraw color palette, LEGO_GRID constants, parts-manifest.json
provides:
  - Zod schemas for AI structured output (BrickForgeModelSchema, BrickForgePartSchema)
  - System prompt builder with coordinate system, structural rules, color/parts context
  - LDR text generator converting BrickForgeModel JSON to loadable .ldr format
  - Parts context builder grouping manifest by category for prompt budget
  - Part dimensions lookup table for collision/connectivity validation
  - Chat message and design iteration types
affects: [03-02, 03-03, 03-04, 03-05]

# Tech tracking
tech-stack:
  added: []
  patterns: [zod-structured-output, euler-to-matrix-rotation, ldr-text-generation, cached-parts-context]

key-files:
  created:
    - src/lib/ai/schema.ts
    - src/lib/ai/prompts.ts
    - src/lib/ai/parts-context.ts
    - src/lib/ai/ldr-generator.ts
    - src/types/chat.ts
    - src/lib/validation/dimensions.ts
  modified: []

key-decisions:
  - "Y*X*Z Euler rotation order for LDraw matrix conversion"
  - "Module-level caching for parts context (single build per server lifecycle)"
  - "Category parsing from first word of part description with compound pattern overrides"
  - "Identity matrix fast-path for zero rotation parts in LDR generator"

patterns-established:
  - "Zod schema mirrors TypeScript interface: BrickForgeModelSchema matches BrickForgeModel"
  - "LDR generator uses cleanNum() to prevent floating point artifacts in output"
  - "Parts context groups by category with ~5KB budget for prompt inclusion"

# Metrics
duration: 3min
completed: 2026-02-17
---

# Phase 03 Plan 01: AI Foundation Layer Summary

**Zod structured output schemas, system prompt with LDraw coordinate system and structural rules, Euler-to-matrix LDR generator, and condensed parts catalog builder**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-17T17:18:03Z
- **Completed:** 2026-02-17T17:20:44Z
- **Tasks:** 2
- **Files created:** 6

## Accomplishments
- Zod 4 schemas (BrickForgeModelSchema, BrickForgePartSchema) mirroring the existing TypeScript interfaces for AI structured output
- System prompt builder covering LDU coordinate system, structural rules, 21 LDraw colors, edit scope inference, and smart clarifying question policy
- LDR text generator with Euler-to-matrix rotation conversion producing valid LDraw type 1 lines loadable by the existing LDrawLoader pipeline
- Condensed parts catalog builder that groups manifest entries by category with module-level caching
- Part dimensions lookup for ~50 common brick/plate/tile/slope parts in LDU
- Chat message and design iteration types for the conversation UI

## Task Commits

Each task was committed atomically:

1. **Task 1: AI schemas, types, and parts context** - `6b59ae5` (feat)
2. **Task 2: System prompt, LDR generator, and dimensions table** - `128e8dd` (feat)

## Files Created/Modified
- `src/lib/ai/schema.ts` - Zod 4 schemas for BrickForgeModel/BrickForgePart structured output
- `src/lib/ai/prompts.ts` - System prompt builder with coordinate system, structural rules, colors, parts
- `src/lib/ai/parts-context.ts` - Condensed parts catalog builder with category grouping and caching
- `src/lib/ai/ldr-generator.ts` - BrickForgeModel JSON to LDraw .ldr text converter with Euler rotation
- `src/types/chat.ts` - ChatMessage and DesignIteration types
- `src/lib/validation/dimensions.ts` - Part dimensions lookup table for ~50 common parts

## Decisions Made
- Y*X*Z Euler rotation order chosen for LDraw matrix conversion (standard LDraw convention)
- Module-level variable caching for parts context to avoid re-reading manifest on every API call
- Category parsing uses first-word heuristic with compound pattern overrides (e.g., "Slope Brick" -> "Slope")
- Identity matrix fast-path for zero rotation avoids floating point noise in the common case
- cleanNum() helper prevents "-0" and micro-precision artifacts in LDR output

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required for this plan. The ANTHROPIC_API_KEY noted in plan frontmatter will be needed in plan 03-02 (API route).

## Next Phase Readiness
- All AI foundation files compile cleanly with `npx tsc --noEmit`
- Schema, prompt, LDR generator, parts context, dimensions, and chat types ready for plan 03-02 (API route)
- LDR generator verified: produces correct `1 4 0 0 0 1 0 0 0 1 0 0 0 1 3001.dat` output for red 2x4 brick at origin

## Self-Check: PASSED

- All 6 created files exist on disk
- Commit `6b59ae5` (Task 1) verified
- Commit `128e8dd` (Task 2) verified
- `npx tsc --noEmit` passes clean

---
*Phase: 03-ai-design-engine*
*Completed: 2026-02-17*
