# Pitfalls Research

**Domain:** AI-powered LEGO instruction generator
**Researched:** 2026-02-16
**Confidence:** MEDIUM

## Critical Pitfalls

### Pitfall 1: AI Spatial Hallucination

**What goes wrong:**
LLMs generate brick placements that look reasonable as data but are physically impossible — floating pieces, overlapping bricks, connections that don't align with real stud patterns.

**Why it happens:**
LLMs reason about text, not 3D space. They can describe a house but can't reliably place bricks on a grid without grounding. Without validation, every AI-generated model is suspect.

**How to avoid:**
- Validate EVERY AI output against connection rules before rendering
- Constrain AI output to a grid system matching LEGO stud spacing (8mm x 8mm x 3.2mm plate height)
- Build a "legal moves" system: given current bricks, what placements are valid?
- Use iterative refinement: generate → validate → fix → re-validate

**Warning signs:**
- Bricks at non-grid positions (e.g., x=3.5 studs)
- Parts overlapping in rendered view
- Pieces that aren't connected to anything

**Phase to address:** Phase 1 (AI Design Engine) — validation must ship WITH generation

---

### Pitfall 2: LDraw Coordinate System Confusion

**What goes wrong:**
LDraw uses a Y-up coordinate system where Y is inverted (negative Y is up). Mixing this with Three.js's default Y-up (positive Y is up) causes models to render upside-down or mirrored.

**Why it happens:**
LDraw format dates to 1995 and uses a non-standard coordinate convention. The Three.js LDrawLoader handles this, but custom code that manipulates positions directly often gets it wrong.

**How to avoid:**
- Always use Three.js LDrawLoader's built-in coordinate conversion
- Never manually transform LDraw coordinates — use the loader's output
- Test with known models (official LEGO sets) to verify orientation
- Document the coordinate convention in code comments

**Warning signs:**
- Models rendering upside-down or mirrored
- Bricks appearing underground
- Assembly sequences that start from the top

**Phase to address:** Phase 1 (Parts Library Integration)

---

### Pitfall 3: Assembly Sequence is NP-Hard

**What goes wrong:**
Generating an optimal assembly sequence (build order) for arbitrary LEGO models is computationally intractable. Naive approaches produce sequences where you can't physically place pieces (blocked by already-placed bricks) or require superhuman dexterity.

**Why it happens:**
Assembly planning is a constraint satisfaction problem related to task sequencing. A model with 100 pieces has ~100! possible orderings. Most are physically impossible.

**How to avoid:**
- Use bottom-up heuristic: start from the base, build upward layer by layer
- Build a connection graph: each piece connects to others via studs
- Use topological sort on the connection graph with gravity as constraint
- Group connected sub-assemblies (build the wall separately, then attach)
- Test with increasingly complex models

**Warning signs:**
- Assembly steps that require placing a brick inside an enclosed space
- Steps that require holding multiple unconnected pieces simultaneously
- Overly long sequences (100-piece model shouldn't need 100 steps — group them)

**Phase to address:** Phase 3 (Assembly Sequencer) — dedicated phase, don't rush this

---

### Pitfall 4: PDF Generation Performance

**What goes wrong:**
Generating instruction PDFs for complex models (100+ pieces, 30+ steps) takes minutes or times out. Each step requires a 3D render to PNG, which is CPU-intensive.

**Why it happens:**
Server-side 3D rendering without GPU acceleration is slow. Rendering 30 steps × 2-3 angles per step = 60-90 individual renders. At 1-2 seconds each, that's 1-3 minutes per PDF.

**How to avoid:**
- Use headless GPU rendering if available (NVIDIA GPU on server)
- If no GPU: use lower-resolution renders for preview, high-res on demand
- Queue PDF generation as background job (don't block the request)
- Cache renders per design version (re-render only changed steps)
- Consider pre-rendering step images during design phase, not just at PDF export

**Warning signs:**
- API timeout errors during PDF generation
- Memory spikes during rendering
- Users complaining about wait times > 30 seconds

**Phase to address:** Phase 4 (PDF Generation) — plan for async from the start

---

### Pitfall 5: LDraw Parts Library Size

**What goes wrong:**
The full LDraw library is ~500MB+ of text files (10,000+ parts). Loading all parts into the browser crashes it. Loading on-demand per request is too slow.

**Why it happens:**
Each LDraw .dat file defines part geometry as text-based vertices and triangles. Even individual parts can be 50-100KB of text that must be parsed into 3D geometry.

**How to avoid:**
- Pre-parse and pack LDraw parts into optimized binary format (Three.js has a packing script)
- Only load parts that are actually used in the current model
- Cache parsed geometries in IndexedDB on the client
- Use a curated "common parts" subset (500-1000 most-used bricks) for v1
- Lazy-load uncommon parts on demand

**Warning signs:**
- Initial page load > 5 seconds
- Browser memory > 500MB
- 3D viewer lag when adding new part types

**Phase to address:** Phase 1 (Parts Library) — curate subset early

---

### Pitfall 6: Treating LEGO as Generic 3D Modeling

**What goes wrong:**
Building the system as a generic 3D model editor that happens to use LEGO bricks. The result doesn't feel like LEGO — parts don't snap, colors don't match real availability, builds aren't satisfying.

**Why it happens:**
Developers focus on the 3D rendering and AI aspects, forgetting that LEGO has very specific constraints: stud-based connections, specific part geometries, real color palette, and a "feel" to building.

**How to avoid:**
- Everything snaps to the LEGO grid (stud spacing)
- Only allow colors that exist for each part (not every part comes in every color)
- Validate connections at the stud level, not just bounding-box overlap
- Study real LEGO instructions to match the visual language

**Warning signs:**
- Designs using colors that don't exist for specific parts
- Pieces at arbitrary positions (not snapped to grid)
- Instructions that don't look like real LEGO instructions

**Phase to address:** Continuous — every phase must respect LEGO constraints

---

### Pitfall 7: Over-Promising AI Capabilities

**What goes wrong:**
Users expect to describe "build me a detailed Millennium Falcon" and get a perfect result. The AI can't produce arbitrarily complex models, leading to disappointment.

**Why it happens:**
The concept sounds magical — "describe anything, get LEGO instructions." But LLMs have limits on spatial reasoning, and complex models require thousands of precisely-placed bricks.

**How to avoid:**
- Set clear scope expectations in the UI ("works best with simple to medium designs")
- Start with constrained models: houses, vehicles, animals in 10-100 pieces
- Show complexity indicator: "simple" / "moderate" / "complex — may need iteration"
- Allow iterative refinement instead of one-shot perfection
- Have pre-built templates as starting points

**Warning signs:**
- Users requesting 1000+ piece models
- AI output quality dropping drastically with complexity
- High user churn after first attempt

**Phase to address:** Phase 1 (AI Engine) — design the prompt system with constraints

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcoded LEGO dimensions | Faster initial development | Can't adapt to non-standard parts | MVP only |
| String-based part IDs | Simple comparison | No type safety, typos cause silent failures | Never — use typed enums |
| Client-side PDF generation | No server needed | Inconsistent output, browser crashes | Never for production |
| Skip validation on AI output | Faster response | Users see broken models | Never |
| Monolithic AI prompt | Simpler prompt engineering | Can't handle complex models, hard to debug | Early prototyping only |
| In-memory parts cache | Fast reads | Lost on server restart, memory pressure | Development only |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| LDraw Loader | Loading unpacked .dat files individually via HTTP | Pack parts into optimized bundles; use Three.js packing script |
| Claude API | Expecting perfect 3D coordinates from text | Use structured output with validation; iterative refinement |
| Three.js + React | Creating new Three.js objects every render cycle | Use R3F's declarative approach; memo geometries and materials |
| @react-pdf/renderer | Using HTML/CSS layout assumptions | It's NOT HTML — uses Yoga layout engine (flexbox subset only) |
| NextAuth.js | Storing sessions in JWT only | Use database sessions for this app (need user data for designs) |
| Prisma | Storing 3D model data as normalized relational tables | Store model as JSON column — it's a document, not relational data |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Loading full LDraw library | 30s+ initial load, 1GB+ memory | Curated subset + lazy loading | Immediately |
| Re-parsing LDraw on every render | Viewer stutters when rotating | Parse once, cache Three.js geometries | > 20 unique parts |
| Unoptimized Three.js materials | GPU bottleneck, low FPS | Share materials across same-color bricks | > 50 bricks in scene |
| Synchronous PDF rendering | UI freezes during generation | Background job with progress callback | > 10 steps |
| No geometry instancing | Each brick is a full mesh copy | Use InstancedMesh for repeated parts | > 100 bricks |
| Large AI context windows | Slow + expensive API calls | Only send relevant design state, not full history | > 10 chat turns |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No loading state during AI generation | User thinks app is broken | Stream partial results, show "thinking" indicator |
| 3D viewer controls not obvious | Users can't rotate/zoom the model | Visual hints, orbit controls gizmo, "click + drag" tooltip |
| PDF steps too dense | Users can't follow instructions | Max 5-8 new pieces per step, clear highlighting |
| No undo for chat iterations | User asks for change, can't go back | Design versioning with undo/redo |
| Technical error messages | "LDraw parse error: unexpected token" | "Something went wrong with this brick. Let me try a different approach." |
| Overwhelming parts list | 200 tiny part thumbnails | Group by type (bricks, plates, slopes), sort by step needed |

## "Looks Done But Isn't" Checklist

- [ ] **3D Viewer:** Often missing — mobile touch controls, keyboard navigation, full-screen mode
- [ ] **PDF Instructions:** Often missing — page numbers, step numbers, cover page, parts inventory page
- [ ] **Parts List:** Often missing — subtotal by category, visual thumbnail of each part, color swatch
- [ ] **AI Design:** Often missing — error recovery when AI generates invalid output, graceful degradation
- [ ] **Assembly Sequence:** Often missing — sub-assembly grouping, symmetry detection (build left side, mirror for right)
- [ ] **User Accounts:** Often missing — email verification, password reset, design export before account deletion
- [ ] **Build Validation:** Often missing — checking for trapped/enclosed spaces, verifying all pieces are reachable during assembly

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| AI Spatial Hallucination | Phase 1 (AI Engine) | Every AI output passes validation before rendering |
| LDraw Coordinate Confusion | Phase 1 (Parts Library) | Test with 5+ official models, verify correct orientation |
| Assembly Sequence Complexity | Phase 3 (Sequencer) | Test with models of 10, 50, 100, 200 pieces |
| PDF Performance | Phase 4 (PDF Gen) | Generate PDF for 50-step model in < 60 seconds |
| Parts Library Size | Phase 1 (Parts Library) | Initial load < 3 seconds, memory < 200MB |
| Generic 3D vs LEGO Feel | All Phases | Visual comparison with official LEGO instructions |
| Over-Promising AI | Phase 1 (AI Engine) | Set clear scope in UI, test edge cases |

## Sources

- [Three.js LDrawLoader issues](https://github.com/mrdoob/three.js/issues/31149) — Known loader gotchas
- [buildinginstructions.js](https://github.com/LasseD/buildinginstructions.js/) — Real-world instruction generation challenges
- [LDraw.org specification](https://www.ldraw.org/article/218.html) — Coordinate system documentation
- [LDraw parts packing](https://github.com/mrdoob/three.js/issues/28862) — Parts optimization

---
*Pitfalls research for: AI-powered LEGO instruction generator*
*Researched: 2026-02-16*
