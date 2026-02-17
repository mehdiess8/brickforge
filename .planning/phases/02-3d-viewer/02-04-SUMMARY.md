---
phase: 02-3d-viewer
plan: 04
subsystem: app-integration
tags: [supabase, design-page, navigation, viewer-integration]
---

## Summary

Wired the 3D viewer into the app: created design detail page at /dashboard/designs/[id], added model_data JSONB column to designs table, added navigation from dashboard design cards with "View in 3D" hover badge, and verified the full end-to-end flow.

## Key Files

### Created
- `supabase/migrations/00004_add_model_data_to_designs.sql` — model_data JSONB column
- `src/app/(app)/dashboard/designs/[id]/page.tsx` — Design detail page with embedded LegoViewer
- `src/app/(app)/dashboard/designs/[id]/loading.tsx` — Loading skeleton

### Modified
- `src/types/database.ts` — Added model_data field to Design type
- `src/components/dashboard/design-card.tsx` — Added Link to design detail, "View in 3D" badge

## Decisions

- Demo model loads for all designs until Phase 3 adds AI generation pipeline
- Auth check via getUser() + user_id match on server (defense-in-depth)
- Design card thumbnail area is the clickable link (not entire card, preserving dropdown menu)

## Deviations

- Multiple bug fix iterations required:
  - LDrawLoader needs `setConditionalLineMaterial()` configured
  - Canvas scene background must be set via `THREE.Color` (not CSS style alone)
  - Null materials from missing LDraw sub-parts crash `LDrawUtils.mergeObject`
  - `preloadMaterials('/ldraw/LDConfig.ldr')` must be awaited before model load (switched from `useLoader` to manual async)
  - Parts extraction needed LDrawLoader's actual userData keys (`fileName`, `colorCode`) and filtering of color 16 (inherit) sub-parts
  - Demo model had overlapping parts causing z-fighting (known limitation of hand-written .ldr file)

## Known Issues

- Demo house model has minor z-fighting from overlapping part placement — cosmetic only, will be resolved when Phase 3 generates models programmatically

## Self-Check: PASSED
- [x] Design detail page at /dashboard/designs/[id]
- [x] LegoViewer renders with colored model
- [x] Dashboard cards link to design detail with "View in 3D"
- [x] model_data column exists on designs table
- [x] Navigation flow: dashboard → design → viewer → back
- [x] npm run build passes
- [x] Human verification approved
