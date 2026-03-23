# Roadmap: BrickForge

## Overview

BrickForge transforms natural language descriptions into buildable LEGO instruction books. The journey spans five phases: establishing project foundation with user accounts, building an interactive 3D viewer for LEGO models, adding AI-powered design generation with validation, implementing assembly sequence algorithms, and finally generating pixel-perfect PDF instructions with shopping lists. Each phase builds on the previous, delivering increasingly sophisticated capabilities that together fulfill the promise of "describe it, build it."

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation** - Project setup, tech stack, and user account system
- [ ] **Phase 2: 3D Viewer** - Interactive LEGO model viewer with real parts library
- [ ] **Phase 3: AI Design Engine** - Chat-based design generation with structural validation
- [ ] **Phase 4: Assembly Sequencer** - Automatic build order generation from validated models
- [ ] **Phase 5: Instructions Export** - PDF instruction generation and parts list export

## Phase Details

### Phase 1: Foundation
**Goal**: User accounts work and project infrastructure is ready for LEGO-specific features
**Depends on**: Nothing (first phase)
**Requirements**: USER-01, USER-02, USER-03
**Success Criteria** (what must be TRUE):
  1. User can create account with email and password
  2. User can log in and their session persists across browser refresh
  3. User can access their saved designs from any session
  4. Development environment is configured with Next.js, PostgreSQL, and core dependencies
**Plans:** 5 plans

Plans:
- [ ] 01-01-PLAN.md -- Project setup, Supabase integration, database schema, and auth infrastructure
- [ ] 01-02-PLAN.md -- Auth pages (login, signup, forgot-password, reset-password, verify-email)
- [ ] 01-03-PLAN.md -- App shell (LEGO theme, top nav, user menu, settings page)
- [ ] 01-04-PLAN.md -- Dashboard with design CRUD, welcome modal
- [ ] 01-05-PLAN.md -- End-to-end verification and human sign-off

### Phase 2: 3D Viewer
**Goal**: Users can view and interact with LEGO models built from real parts
**Depends on**: Phase 1
**Requirements**: VIEW-01, VIEW-02, VIEW-03
**Success Criteria** (what must be TRUE):
  1. User can view a LEGO model in 3D with orbit, zoom, and pan controls
  2. Models render using real LDraw parts with accurate dimensions and geometry
  3. User can see parts in their real LEGO colors from the official color palette
  4. Viewer loads a curated subset of 500-1000 common LEGO parts efficiently
  5. All parts snap to LEGO grid (8mm x 8mm x 3.2mm) correctly
**Plans:** 6 plans

Plans:
- [ ] 02-01-PLAN.md — Viewer store, types, constants, color palette
- [ ] 02-02-PLAN.md — LDraw parts library curation and demo model
- [ ] 02-03-PLAN.md — 3D viewer components (canvas, controls, grid, toolbar)
- [ ] 02-04-PLAN.md — App integration (design page, model loading, parts list)
- [ ] 02-05-PLAN.md — [Gap closure] Expand parts library to 500+ parts
- [ ] 02-06-PLAN.md — [Gap closure] Grid snap enforcement + loading progress fix

### Phase 3: AI Design Engine
**Goal**: Users can describe builds in chat and receive validated, buildable LEGO models
**Depends on**: Phase 2
**Requirements**: DESIGN-01, DESIGN-02, DESIGN-03, DESIGN-04
**Success Criteria** (what must be TRUE):
  1. User can type a natural language description and receive an AI-generated LEGO model in the 3D viewer
  2. AI-generated models pass structural validation (no floating pieces, all connections are valid)
  3. User can iterate on the design through chat ("make it taller", "add a door", "change colors")
  4. User can view design history showing each chat iteration and undo/redo changes
  5. User can save validated designs to their account and load them later
**Plans:** 5 plans

Plans:
- [ ] 03-01-PLAN.md -- AI schemas, system prompt, LDR generator, parts context, dimensions table
- [ ] 03-02-PLAN.md -- Structural validation engine (connectivity, collision, stability) [TDD]
- [ ] 03-03-PLAN.md -- Design store with undo/redo, AI chat API route, viewer integration
- [ ] 03-04-PLAN.md -- Chat UI components, design workspace layout, history controls
- [ ] 03-05-PLAN.md -- Chat persistence, auto-save, design forking, dashboard enhancements

### Phase 03.1: AI Design Quality - Two-Stage Voxel Generation (INSERTED)

**Goal:** [Urgent work - to be planned]
**Depends on:** Phase 3
**Plans:** 0 plans

Plans:
- [ ] TBD (run /gsd:plan-phase 03.1 to break down)

### Phase 4: Assembly Sequencer
**Goal**: App automatically generates buildable step-by-step assembly order from any validated model
**Depends on**: Phase 3
**Requirements**: INST-01
**Success Criteria** (what must be TRUE):
  1. User can request assembly instructions for a saved design and receive an automatically generated build sequence
  2. Generated assembly order is physically buildable (no blocked pieces, no impossible placements)
  3. Assembly sequence follows bottom-up construction patterns (base to top)
  4. User can view the step-by-step sequence in the 3D viewer before exporting
**Plans**: TBD

Plans:
- TBD (pending phase planning)

### Phase 5: Instructions Export
**Goal**: Users can export professional-quality PDF instructions and shopping lists
**Depends on**: Phase 4
**Requirements**: INST-02, INST-03
**Success Criteria** (what must be TRUE):
  1. User can export a PDF instruction booklet with step-by-step assembly images
  2. PDF matches official LEGO instruction quality (callouts, highlighted new pieces per step, substeps)
  3. User can export a shopping list showing part numbers, colors, and quantities for every piece
  4. PDF generation completes in background with progress indicator for complex models
**Plans**: TBD

Plans:
- TBD (pending phase planning)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 0/5 | Planning complete | - |
| 2. 3D Viewer | 0/TBD | Not started | - |
| 3. AI Design Engine | 0/TBD | Not started | - |
| 4. Assembly Sequencer | 0/TBD | Not started | - |
| 5. Instructions Export | 0/TBD | Not started | - |
