# Architecture

This document explains the key design decisions behind BrickForge's AI pipeline and why the system is built the way it is.

## The Core Problem

Generating LEGO models from text is deceptively hard. LLMs are great at understanding what a "red sports car" should look like, but terrible at placing individual bricks in 3D space with correct positions, orientations, and part IDs. Early versions of BrickForge tried a single-stage approach (LLM outputs brick coordinates directly), and the results were consistently bad — overlapping parts, floating bricks, malformed JSON, and designs that looked nothing like the prompt.

The solution was to split the problem into stages where each stage plays to its strengths.

## Two-Stage Pipeline: Search First, Generate Second

Every user prompt goes through the same flow:

```
User prompt
    |
    v
[Stage 0: Dataset Search]  -- fast, high quality, zero LLM cost
    |
    |-- match found ---------> direct conversion to 3D model
    |
    |-- no match ------------> [Stage 1-4: LLM Generation Pipeline]
```

### Why search first?

The StableText2Brick dataset contains ~38k pre-built LEGO structures across 55 categories (cars, houses, airplanes, chairs, etc.). These structures are proven — they have correct brick placement, good proportions, and they actually look like what they're supposed to be.

Searching this dataset costs a single OpenAI embedding call (~$0.0001) and a pgvector query (~10ms). If we find a good match, the user gets a high-quality result instantly instead of waiting 5-10 seconds for LLM generation that might produce something worse.

The similarity threshold (0.42 cosine distance) was tuned empirically — below this, matches start returning unrelated structures. When the threshold isn't met, we fall through to LLM generation.

### Why pgvector instead of a dedicated vector DB?

BrickForge already uses Supabase for auth, storage, and relational data. Adding pgvector keeps everything in one database — one connection, one set of RLS policies, one deployment. The dataset is ~38k rows with 1536-dim embeddings, well within PostgreSQL's comfort zone. An IVFFlat index with 100 lists gives sub-50ms query times. A dedicated vector database would add operational complexity for no meaningful benefit at this scale.

## LLM Generation Pipeline (Stages 1-4)

When dataset search doesn't find a match, the system runs a multi-stage pipeline:

### Stage 1: Designer (LLM)

The Designer agent receives the user's prompt and outputs a **Blueprint** — a structured description of the model's regions, not individual bricks. A Blueprint for a house might look like:

```
regions:
  - "foundation": solidBox, X[2-12], Z[2-12], Y[0-2], gray
  - "walls": hollowBox, X[2-12], Z[2-12], Y[3-20], red
  - "roof": pyramid, X[1-13], Z[1-13], Y[21-35], brown
```

This is the right level of abstraction for an LLM. It can reason about "a house has a foundation, walls, and a roof" and assign reasonable proportions. It doesn't need to compute that a 10x10x18 hollow box requires exactly 432 voxel cells.

### Stage 2: Sculptor (Deterministic)

The Sculptor converts the Blueprint into a voxel grid using template functions — `solidBox`, `hollowBox`, `cylinder`, `pyramid`, `arch`. No LLM call needed. Each template is a simple loop that fills a volume with cells.

This is deterministic and fast. Given the same Blueprint, you always get the same voxels. This makes debugging straightforward — if the output looks wrong, either the Blueprint was bad (Designer problem) or the template has a bug (code problem).

### Stage 3: Critic (LLM)

The Critic reviews the Blueprint against computed grid statistics (cell count, density per layer, color distribution, symmetry score, connectivity). It scores the design 1-10 and flags issues like "the model is too flat" or "the wheels aren't connected to the body."

Currently the Critic logs feedback but doesn't trigger retries — the deterministic Sculptor can't produce different output from the same Blueprint. The Critic's feedback is surfaced to the user as part of the response. Future work: feed Critic issues back to the Designer for a revised Blueprint.

### Stage 4: Brick Placer (Deterministic)

The brick placer converts voxels into physical LEGO bricks using a greedy largest-first algorithm:

1. Process layers bottom-up
2. At each unplaced voxel, try the largest brick that fits (all cells same color, unplaced)
3. Try brick height (3 plates) before plate height (1 plate) — fewer parts is better
4. Alternate preferred orientation per brick layer for interlocking

The interlocking is important: even brick layers prefer wide-first placement (8x2 before 2x8), odd layers prefer deep-first. This creates masonry-style offset bonding — the same technique real bricklayers use to make walls strong.

## Validation

Validation happens at two levels:

**Voxel validation** (before brick placement): Clamps coordinates to grid bounds, removes floating cells with no support chain to Y=0, checks connectivity via BFS, enforces minimum density. Auto-fixes what it can.

**Brick validation** (after placement): Checks for AABB collisions between placed parts, verifies connectivity (no floating parts via graph traversal from base), and validates stability (center of gravity within support footprint).

## Position Convention

Throughout the codebase, brick positions use center X/Z and bottom Y:
- X, Z: center of the brick's footprint
- Y: bottom of the brick (Y=0 is ground level)

This matches physical LEGO intuition — you place a brick by its center, on top of whatever is below it. The LDraw export negates Y (LDraw uses Y-down), and the Three.js viewer rotates 180 degrees around X to correct the coordinate system.

## State Management

Two Zustand stores:
- **Design store**: The model, voxel grid, and generation state. Uses Zundo middleware for undo/redo with a 50-state history limit.
- **Viewer store**: UI state for the 3D viewer (grid toggle, parts list, loading progress). No undo needed.

The split keeps undo/redo focused on design changes and avoids tracking every UI toggle in history.
