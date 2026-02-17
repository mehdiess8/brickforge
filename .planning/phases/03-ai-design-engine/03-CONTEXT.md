# Phase 3: AI Design Engine - Context

**Gathered:** 2026-02-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Chat-based LEGO design generation — users describe what they want in natural language, AI generates validated buildable models using the curated parts library, and users iterate through conversation. Includes design history with undo/redo and save/load. Assembly sequencing and PDF export are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Chat experience
- **AI response format:** Ideal is step-by-step reveal (model builds up piece by piece in viewer while AI narrates) with model + explanation at the end. If step-by-step reveal is too complex to implement, fallback to showing the completed model in the viewer with a chat message explaining what was built (parts used, design choices).
- **Iteration style:** Ideal is smooth morph animation (pieces slide, add, remove visually when iterating). If too complex, replace in-place is acceptable — old model gone, new model appears.
- **Starter prompts:** Show a starter gallery of example prompts (e.g., "A small castle", "A race car") that users can click to begin. Not an empty canvas.
- **Clarifying questions:** Smart mix — AI asks for truly ambiguous requests ("make it cooler"), but just tries its best guess for most things.
- **Chat persistence:** Full history preserved across sessions — user sees entire conversation when reopening a design.

### Generation scope
- **Complexity:** Start with simple builds (10-50 parts), scale up as the AI pipeline matures.
- **Parts library:** Curated 500+ parts only (from Phase 2) — no full LDraw library access.
- **Handling impossible requests:** Always attempt, even if result is rough — user can iterate from there. No refusals.
- **Color selection:** Auto-pick from context ("a fire truck" → red, "a tree" → green/brown). User can change colors through chat iteration.
- **Edit scope inference:** Smart inference — "change to blue" on a car → body panels only, not wheels/windows. AI infers intent from context.
- **Physical buildability:** All models must be physically buildable — no floating pieces, stable structure. This is a hard constraint, not optional.

### Validation feedback
- **Auto-fix:** AI silently fixes structural issues before showing the model — user only sees valid builds.
- **Validation strictness:** Moderate — all pieces must be connected AND model must be stable (center of gravity check). No overlapping pieces.

### Design history
- **Undo/redo:** No bookmarking — all iterations in a flat timeline.
- **Loading behavior:** Always loads the latest iteration when opening a saved design from dashboard.
- **Fork/duplicate:** User can fork a design at any point — creates a new design entry to explore a different direction.

### Claude's Discretion
- Chat panel layout (right sidebar vs bottom drawer vs overlay)
- Loading/generation UX (typing indicator, viewer placeholder, progress narration)
- Image/reference input support (text-only vs text+images)
- Design choice narration verbosity
- Iteration limits / long conversation handling
- Validation error display method (visual highlight, chat message, or both)
- Breaking change warnings (warn before breaking vs auto-fix cascading issues)
- Validation report panel (accessible panel vs chat-only)
- Undo/redo style (linear stack vs timeline with thumbnails vs branching)
- History iteration display (thumbnails, diff summaries, or both)
- Design history UI prominence
- Model stats display (always visible, on-demand, or hidden)
- Auto-save vs manual save behavior
- Save/validation relationship (must validate to save vs save anything with status badge)

</decisions>

<specifics>
## Specific Ideas

- Step-by-step reveal is the "dream" UX — model building up piece by piece while AI narrates. Worth attempting even if it's complex.
- Smooth morph transitions between iterations — pieces sliding into new positions. Fallback to instant replacement if needed.
- The AI should always attempt a build, never refuse — rough results that users can iterate on are better than "I can't do that."
- Smart inference over explicit questions — the AI should feel intuitive, not interrogative.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 03-ai-design-engine*
*Context gathered: 2026-02-17*
