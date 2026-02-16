# Project Research Summary

**Project:** AI-powered LEGO instruction generator
**Domain:** AI-assisted CAD + 3D visualization + PDF generation
**Researched:** 2026-02-16
**Confidence:** MEDIUM

## Executive Summary

This project sits at the intersection of three complex domains: AI spatial reasoning, 3D web rendering with domain-specific constraints, and high-quality PDF instruction generation. Research reveals that while the individual components are well-documented (Three.js for 3D, Claude for AI, react-pdf for documents), the integration is novel and requires careful orchestration. The primary technical challenge is not any single technology but the validation layer that bridges AI-generated spatial data with real-world LEGO building constraints.

The recommended approach uses Next.js as a full-stack framework with Three.js (via React Three Fiber) for browser-based 3D rendering of LDraw models, Claude API for conversational design generation, and server-side PDF composition. The critical success factor is implementing robust validation at every layer: AI output validation (are coordinates legal?), structural validation (do pieces connect?), and assembly validation (can you physically build this sequence?). Without this validation pipeline, AI spatial hallucination will produce unbuildable models.

Key risks include: (1) LLM spatial reasoning limits requiring iterative refinement rather than one-shot perfection, (2) LDraw parts library size (500MB+) requiring aggressive caching and curated subsets, (3) PDF generation performance bottlenecks requiring async job queues, and (4) assembly sequencing complexity requiring heuristic algorithms rather than optimal solutions. All risks are mitigatable with proper architecture decisions in Phase 1-2.

## Key Findings

### Recommended Stack

The stack centers on Next.js 15 (App Router) as the full-stack foundation, leveraging server components for heavy rendering and API routes for AI/PDF generation. Three.js with React Three Fiber provides the 3D rendering engine with built-in LDrawLoader support, while PostgreSQL + Prisma handles persistence. Claude API (Sonnet 4.5) delivers the best spatial reasoning among LLMs with structured output capabilities.

**Core technologies:**
- **Next.js 15 + React 19:** Full-stack framework with server components for 3D rendering, API routes for AI/PDF, built-in auth support
- **Three.js r170+ + React Three Fiber 9.x:** Industry-standard WebGL with native LDraw support, declarative React wrapper for interactive scenes
- **PostgreSQL 16 + Prisma 6:** Relational database for users/designs with JSON columns for model data, type-safe ORM for rapid development
- **Claude API (Sonnet 4.5):** Best-in-class spatial reasoning, structured JSON output for brick placement validation
- **@react-pdf/renderer 4.x:** Pixel-perfect PDF layout control for LEGO-style instructions
- **Tailwind CSS 4 + shadcn/ui:** Rapid UI development with accessible pre-built components

**Critical dependencies:**
- LDraw parts library (~10,000+ parts) via Three.js built-in loader
- Vercel AI SDK for streaming chat interface
- Zustand for client-side design/viewer state
- Sharp for server-side 3D scene to PNG rendering

### Expected Features

Research reveals a clear hierarchy between table stakes (expected by users familiar with BrickLink Studio/Mecabricks) and differentiators (unique to AI-powered generation).

**Must have (table stakes):**
- 3D interactive model viewer with orbit/zoom/pan controls
- Real LEGO parts library (LDraw format, 10k+ parts)
- Step-by-step assembly instructions
- Parts/shopping list with quantities and part numbers
- PDF export matching LEGO instruction quality
- Save/load designs with user accounts
- Part color selection from real LEGO color catalog
- Build validation ensuring pieces actually connect

**Should have (competitive advantage):**
- AI-powered design from text descriptions (core differentiator)
- Conversational design iteration ("make it taller", "add a door")
- Auto-generated assembly sequence (no manual step ordering)
- Pixel-perfect PDF instructions with callouts and highlighted new pieces
- Design history/versioning tracking chat iterations
- Part availability awareness (rare/expensive warnings)
- Cost estimation from BrickLink price data

**Defer (v2+):**
- User design gallery and public sharing
- AR preview in real space
- Alternative part suggestions for unavailable pieces
- Batch PDF generation
- Difficulty ratings and complexity assessment

**Anti-features to avoid:**
- Photo-to-LEGO conversion (produces unbuildable models)
- Arbitrary custom parts (breaks "real LEGO" promise)
- Free-form CAD interface (defeats AI-powered purpose)
- Real-time multiplayer editing (conflict resolution nightmare)
- Marketplace for instructions (moderation burden, IP concerns)

### Architecture Approach

The architecture follows a layered pipeline pattern: Chat UI streams to AI Design Engine, which outputs structured JSON validated by Validation Engine, updating Design State (Zustand) that triggers 3D Viewer re-render. PDF generation runs server-side with headless rendering to ensure consistency across devices. The system avoids real-time sync complexity by using HTTP streaming (SSE) for AI responses and local state management.

**Major components:**
1. **AI Design Engine** — Claude API with structured output, converts text to brick placement JSON, validates against LDraw parts catalog
2. **Validation Engine** — Three-layer validation (connection points, structural stability, LEGO grid alignment), runs synchronously before returning to client
3. **Assembly Sequencer** — Graph algorithm for build order, bottom-up heuristic with topological sort, groups connected sub-assemblies
4. **PDF Generator** — Server-side 3D rendering to PNG, react-pdf for layout composition, async job queue for complex models
5. **3D Viewer (R3F)** — Client-side interactive preview, OrbitControls, lazy-loads LDraw parts, caches parsed geometries in IndexedDB
6. **LDraw Parts System** — Pre-parsed curated subset (500-1000 common parts for v1), lazy-load uncommon parts, Three.js packing script optimization

**Key patterns:**
- Multi-stage AI pipeline: prompt engineering → structured JSON → validation → rendering (allows streaming partial results)
- Server-side PDF rendering: design → assembly sequence → per-step 3D render to PNG → react-pdf composition (ensures consistency)
- Optimistic chat streaming: immediate UI update → stream AI response → incremental 3D viewer updates → final validation

### Critical Pitfalls

1. **AI Spatial Hallucination** — LLMs generate brick placements that look reasonable as data but are physically impossible (floating pieces, overlapping bricks, misaligned connections). Prevention: validate EVERY AI output against connection rules, constrain output to LEGO grid system (8mm x 8mm x 3.2mm), build "legal moves" system for valid placements. Address in Phase 1.

2. **LDraw Coordinate System Confusion** — LDraw uses Y-up inverted (negative Y is up) vs Three.js standard Y-up (positive Y is up), causing models to render upside-down. Prevention: always use Three.js LDrawLoader's built-in conversion, never manually transform coordinates, test with official LEGO sets. Address in Phase 1.

3. **Assembly Sequence Complexity** — Generating optimal build order is NP-hard; naive approaches produce sequences where pieces are blocked or require superhuman dexterity. Prevention: use bottom-up heuristic (base → upward layers), connection graph with topological sort, group sub-assemblies. Dedicate Phase 3 to this.

4. **PDF Generation Performance** — Server-side 3D rendering for complex models (30+ steps × 2-3 angles = 60-90 renders) takes minutes or times out. Prevention: queue as background job with progress callback, cache renders per design version, use headless GPU if available. Plan async from start in Phase 4.

5. **LDraw Parts Library Size** — Full library is 500MB+ of text files; loading all parts crashes browser, on-demand is too slow. Prevention: pre-parse into optimized binary format, curated common parts subset (500-1000 parts) for v1, lazy-load uncommon parts, cache parsed geometries in IndexedDB. Address in Phase 1.

6. **Over-Promising AI Capabilities** — Users expect arbitrarily complex models ("detailed Millennium Falcon"), but LLMs have spatial reasoning limits. Prevention: set clear scope expectations in UI ("works best with simple to medium designs"), start with 10-100 piece constraint, show complexity indicator, allow iterative refinement. Design prompt system with constraints in Phase 1.

7. **Treating LEGO as Generic 3D** — Building as generic CAD that happens to use LEGO bricks loses the "LEGO feel" (no snapping, wrong colors, unnatural connections). Prevention: everything snaps to LEGO grid, validate colors exist for specific parts, stud-level connection validation, study real LEGO instructions for visual language. Continuous concern across all phases.

## Implications for Roadmap

Based on research, suggested phase structure follows dependency order: foundation (parts library + basic rendering) → AI generation with validation → assembly intelligence → PDF output. This ordering prevents building on unstable foundations and allows incremental validation of core assumptions.

### Phase 1: Parts Library + 3D Foundation
**Rationale:** LDraw integration is the foundation for everything else. Without real parts rendering correctly, we can't validate AI output or generate instructions. This phase proves the rendering stack works before investing in complex AI/PDF layers.

**Delivers:**
- LDraw parts library integration (curated 500-1000 common parts)
- Three.js + R3F 3D viewer with working coordinate system
- Basic model loading/rendering from hardcoded brick data
- Grid-based positioning validation

**Stack elements:** Three.js r170+, React Three Fiber, LDrawLoader, parts caching

**Avoids pitfalls:**
- LDraw coordinate confusion (test with official models)
- Parts library size (curated subset + lazy loading)
- Treating LEGO as generic 3D (grid snapping from day one)

**Research flag:** Standard patterns — Three.js + LDraw is well-documented, skip deep research

### Phase 2: AI Design Engine + Validation
**Rationale:** With rendering proven, add AI generation with robust validation. Validation MUST ship with generation, not as a later phase, or users will see unbuildable models immediately.

**Delivers:**
- Chat interface for text-based design requests
- Claude API integration with structured JSON output
- Three-layer validation (grid alignment, connections, stability)
- Iterative refinement via chat context
- User accounts and design persistence

**Stack elements:** Claude API, Vercel AI SDK, Zustand, NextAuth.js, PostgreSQL + Prisma

**Implements:** AI Design Engine + Validation Engine (architecture components)

**Avoids pitfalls:**
- AI spatial hallucination (validation before rendering)
- Over-promising AI (scope constraints in prompts)

**Research flag:** NEEDS RESEARCH — AI prompt engineering for spatial reasoning is domain-specific, run `/gsd:research-phase` for validation strategies and prompt patterns

### Phase 3: Assembly Sequencer
**Rationale:** With validated models generated, now tackle the hard problem of finding buildable assembly order. This is a dedicated phase because assembly sequencing is NP-hard and requires algorithmic sophistication.

**Delivers:**
- Connection graph builder (which bricks connect to which)
- Bottom-up assembly algorithm with gravity constraint
- Topological sort for build order
- Sub-assembly grouping logic
- Step testing with 10, 50, 100, 200-piece models

**Implements:** Assembly Sequencer (architecture component)

**Avoids pitfalls:**
- Assembly sequence complexity (heuristic algorithm, not brute force)

**Research flag:** NEEDS RESEARCH — Assembly planning algorithms for LEGO are niche; research optimal vs heuristic trade-offs, constraint satisfaction approaches

### Phase 4: PDF Instruction Generator
**Rationale:** Final deliverable requires all previous components (validated model, assembly sequence). PDF generation is complex enough (rendering, layout, styling) to warrant dedicated phase.

**Delivers:**
- Server-side 3D rendering to PNG (headless)
- Step-by-step instruction layout matching LEGO style
- Parts callouts with highlighted new pieces
- Parts inventory page generation
- Async job queue for generation (background processing)
- Progress tracking and download delivery

**Stack elements:** @react-pdf/renderer, Sharp, background job queue

**Implements:** PDF Generator (architecture component)

**Avoids pitfalls:**
- PDF performance (async from start, caching strategy)

**Research flag:** Standard patterns — react-pdf + job queues are well-documented, skip deep research

### Phase 5: Polish + Enhancements
**Rationale:** With core flow complete (chat → design → instructions → PDF), add competitive features that differentiate from manual CAD tools.

**Delivers:**
- Design versioning/history (undo iterations)
- Part availability warnings (BrickLink integration)
- Cost estimation from price data
- Multiple PDF styles (compact, detailed, beginner)
- Design sharing with public URLs

**Uses:** Existing stack, external API integration (BrickLink)

**Research flag:** Standard patterns — CRUD enhancements, external API integration

### Phase Ordering Rationale

- **Bottom-up dependency chain:** Can't validate AI output without rendering, can't generate instructions without assembly order
- **Risk mitigation sequence:** Prove rendering works (Phase 1) before investing in AI complexity (Phase 2)
- **Incremental value delivery:** Each phase produces testable artifact (Phase 1: viewer, Phase 2: AI generation, Phase 3: sequence, Phase 4: PDF)
- **Pitfall isolation:** Critical pitfalls addressed in dedicated phases (coordinate confusion in 1, AI hallucination in 2, assembly complexity in 3, PDF performance in 4)
- **Allows pivots:** If AI proves too unreliable (Phase 2), can pivot to manual editor before investing in assembly/PDF

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2 (AI Design Engine):** Novel application of LLMs to spatial reasoning; needs research on prompt patterns, structured output schemas, validation strategies for brick placement
- **Phase 3 (Assembly Sequencer):** Niche domain (LEGO assembly planning algorithms); needs research on constraint satisfaction approaches, heuristic vs optimal trade-offs

Phases with standard patterns (skip research-phase):
- **Phase 1 (Parts Library):** Three.js + LDraw integration is well-documented with examples
- **Phase 4 (PDF Generator):** Server-side rendering + react-pdf patterns are established
- **Phase 5 (Polish):** Standard CRUD and external API integration

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Core technologies (Next.js, Three.js, Claude, react-pdf) are production-proven with extensive documentation |
| Features | MEDIUM | Table stakes well-defined from competitor analysis; AI features are novel, need validation with users |
| Architecture | MEDIUM | Individual components are standard; integration patterns are inferred from similar projects (buildinginstructions.js) |
| Pitfalls | HIGH | Pitfalls are well-documented in Three.js/LDraw community, AI spatial reasoning limitations are known |

**Overall confidence:** MEDIUM

Confidence is medium rather than high because this project combines well-understood components (3D rendering, PDF generation) in a novel way (AI-driven spatial design). The individual technologies are proven, but their integration for this specific use case is uncharted. The architecture is inferred from reference implementations rather than battle-tested in production at scale.

### Gaps to Address

Areas where research was inconclusive or needs validation during implementation:

- **AI prompt engineering for spatial reasoning:** Research found general LLM spatial reasoning papers but limited practical examples of brick-by-brick placement generation. Phase 2 will need experimentation with prompt structure, few-shot examples, and iterative refinement strategies.

- **Assembly sequencing performance:** Research identified the NP-hard nature of the problem and suggested heuristics, but didn't provide empirical data on algorithm performance for LEGO models of varying complexity. Phase 3 needs benchmarking with real-world test cases.

- **LDraw parts subset curation:** Research recommends using a curated subset of common parts for v1, but didn't specify which 500-1000 parts to include. Needs analysis of real LEGO set distributions or user-generated models to identify most-used parts.

- **PDF generation cost/performance trade-offs:** Research warns of performance issues but lacks specific metrics (render time per step, memory usage). Phase 4 needs profiling to set SLAs and determine when to queue vs block.

- **BrickLink API integration:** Research mentions part availability/pricing data from BrickLink but didn't verify API access terms, rate limits, or data freshness. Phase 5 needs API research if this feature is prioritized.

## Sources

### Primary (HIGH confidence)
- [Three.js LDrawLoader example](https://github.com/mrdoob/three.js/blob/master/examples/webgl_loader_ldraw.html) — Official LDraw integration documentation
- [buildinginstructions.js](https://github.com/LasseD/buildinginstructions.js/) — Production reference for browser-based LEGO instruction rendering
- [LDraw.org specification](https://www.ldraw.org/article/218.html) — Authoritative coordinate system and format documentation
- [React Three Fiber docs](https://docs.pmnd.rs/react-three-fiber/) — Official R3F patterns and best practices
- [Vercel AI SDK docs](https://sdk.vercel.ai/) — Streaming AI integration patterns

### Secondary (MEDIUM confidence)
- [BrickLink Studio review](https://en.softonic.com/articles/bricklink-studio-review-all-about-the-new-lego-digital-designer) — Competitor feature analysis
- [Best LEGO Building Software](https://cada-bricks.com/cs/blogs/lego/best-building-software) — Tool comparison and user expectations
- [LDraw Model Viewer](https://github.com/sdneon/LDraw_Model_Viewer) — Node.js implementation reference
- [Three.js LDrawLoader issues](https://github.com/mrdoob/three.js/issues/31149) — Community-documented gotchas

### Tertiary (LOW confidence)
- General LLM spatial reasoning papers — Applied to brick placement, needs validation
- LDraw parts optimization discussions — Performance heuristics, not empirical benchmarks

---
*Research completed: 2026-02-16*
*Ready for roadmap: yes*
