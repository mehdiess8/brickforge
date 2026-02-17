# Phase 3: AI Design Engine - Research

**Researched:** 2026-02-17
**Domain:** AI chat-based LEGO model generation, structural validation, design history, Vercel AI SDK + Anthropic Claude
**Confidence:** MEDIUM-HIGH

## Summary

This phase transforms BrickForge from a passive model viewer into an AI-powered design tool. Users describe LEGO builds in natural language, Claude generates validated BrickForgeModel JSON (the format already defined in `src/types/ldraw.ts`), and the 3D viewer renders the result. The core pipeline is: user message -> AI SDK streaming -> Claude structured output -> validation engine -> Zustand state -> R3F viewer re-render.

The Vercel AI SDK v6 (`ai` package, currently 6.0.x) is the standard for this. It provides `useChat` on the client and `streamText` on the server, with built-in support for the Anthropic provider (`@ai-sdk/anthropic`). Claude supports structured output via Zod schemas through the AI SDK's `Output.object()` pattern on `generateText`/`streamText`. Tool calling is fully supported by the Anthropic provider, enabling the AI to invoke validation, part lookup, and model modification tools.

The validation engine is the most novel piece. Academic research (LegoGPT, ICCV 2025) demonstrates that structural validation requires: (1) connectivity checking (no floating pieces -- graph reachability from a base), (2) collision detection (no overlapping bricks), and (3) stability analysis (center of gravity within support polygon). For v1, connectivity + collision are essential; full physics-based stability can be approximated with simpler heuristics (every brick must connect to at least one brick below it, unless it's on the base layer).

**Primary recommendation:** Use AI SDK 6 with `@ai-sdk/anthropic` provider and `streamText` + `Output.object()` for structured model generation. Build a graph-based validation engine that checks connectivity and collisions. Use `zundo` middleware for Zustand-based undo/redo. Store chat messages and design iterations in Supabase. Implement step-by-step reveal as the stretch UX goal with instant-replace as the fallback.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Chat experience
- **AI response format:** Ideal is step-by-step reveal (model builds up piece by piece in viewer while AI narrates) with model + explanation at the end. If step-by-step reveal is too complex to implement, fallback to showing the completed model in the viewer with a chat message explaining what was built (parts used, design choices).
- **Iteration style:** Ideal is smooth morph animation (pieces slide, add, remove visually when iterating). If too complex, replace in-place is acceptable -- old model gone, new model appears.
- **Starter prompts:** Show a starter gallery of example prompts (e.g., "A small castle", "A race car") that users can click to begin. Not an empty canvas.
- **Clarifying questions:** Smart mix -- AI asks for truly ambiguous requests ("make it cooler"), but just tries its best guess for most things.
- **Chat persistence:** Full history preserved across sessions -- user sees entire conversation when reopening a design.

#### Generation scope
- **Complexity:** Start with simple builds (10-50 parts), scale up as the AI pipeline matures.
- **Parts library:** Curated 500+ parts only (from Phase 2) -- no full LDraw library access.
- **Handling impossible requests:** Always attempt, even if result is rough -- user can iterate from there. No refusals.
- **Color selection:** Auto-pick from context ("a fire truck" -> red, "a tree" -> green/brown). User can change colors through chat iteration.
- **Edit scope inference:** Smart inference -- "change to blue" on a car -> body panels only, not wheels/windows. AI infers intent from context.
- **Physical buildability:** All models must be physically buildable -- no floating pieces, stable structure. This is a hard constraint, not optional.

#### Validation feedback
- **Auto-fix:** AI silently fixes structural issues before showing the model -- user only sees valid builds.
- **Validation strictness:** Moderate -- all pieces must be connected AND model must be stable (center of gravity check). No overlapping pieces.

#### Design history
- **Undo/redo:** No bookmarking -- all iterations in a flat timeline.
- **Loading behavior:** Always loads the latest iteration when opening a saved design from dashboard.
- **Fork/duplicate:** User can fork a design at any point -- creates a new design entry to explore a different direction.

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

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope.
</user_constraints>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| ai (Vercel AI SDK) | 6.0.x | Chat streaming, structured output, tool calling | Industry standard for AI chat in Next.js; `useChat` + `streamText` handle SSE streaming, message management, tool execution |
| @ai-sdk/anthropic | latest | Anthropic provider for AI SDK | Official provider; supports structured output, tool calling, streaming, prompt caching |
| zod | 4.x (already installed) | Schema validation for AI output | Defines BrickForgeModel schema; AI SDK uses Zod for `Output.object()` structured generation |
| zustand | 5.x (already installed) | State management | Already in use for viewer; extend for chat state, design state, history |
| zundo | 2.x | Undo/redo middleware for Zustand | <700 bytes, provides temporal state (pastStates/futureStates), undo(), redo(), pause/resume tracking |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @ai-sdk/anthropic | latest | Claude model access | Every AI generation call via streamText/generateText |
| zundo | 2.x | Undo/redo history | Wrapping design store to track model iterations |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| AI SDK 6 `useChat` | Direct Anthropic SDK + custom streaming | Lose message management, streaming protocol, tool calling hooks; much more code |
| Zundo | Custom undo stack | Zundo handles edge cases (pause tracking during AI generation, partial state); <700 bytes |
| Claude structured output | OpenAI structured output | Claude has better spatial reasoning for 3D placement; Anthropic provider fully supports Output.object() |
| streamText + Output.object() | generateObject (deprecated in v6) | generateObject/streamObject deprecated in AI SDK 6; use streamText/generateText with output parameter instead |

**Installation:**
```bash
pnpm add ai @ai-sdk/anthropic zundo
```

Note: `zod`, `zustand`, `three`, `@react-three/fiber`, `@react-three/drei` are already installed.

## Architecture Patterns

### Recommended Project Structure (additions to existing)
```
src/
├── app/
│   └── api/
│       └── chat/
│           └── route.ts              # AI chat streaming endpoint
├── components/
│   ├── chat/
│   │   ├── chat-panel.tsx            # Main chat panel (right sidebar)
│   │   ├── chat-messages.tsx         # Message list with scroll
│   │   ├── chat-input.tsx            # Text input + send button
│   │   ├── chat-message.tsx          # Individual message bubble
│   │   ├── starter-prompts.tsx       # Gallery of example prompts
│   │   └── model-stats.tsx           # Part count, color count display
│   ├── design/
│   │   ├── design-workspace.tsx      # Layout: viewer + chat side-by-side
│   │   ├── design-history.tsx        # Undo/redo timeline UI
│   │   └── fork-design-button.tsx    # Fork/duplicate action
│   └── viewer/
│       └── (existing files)          # LegoViewer, LegoCanvas, etc.
├── lib/
│   ├── ai/
│   │   ├── prompts.ts               # System prompts, part catalog prompt
│   │   ├── schema.ts                # Zod schemas for AI output (BrickForgeModel)
│   │   ├── tools.ts                 # AI SDK tools: validate, lookupPart, etc.
│   │   └── parts-context.ts         # Build parts catalog string for prompt
│   └── validation/
│       ├── connectivity.ts           # Graph-based connectivity check
│       ├── collision.ts              # AABB overlap detection
│       ├── stability.ts              # Center-of-gravity heuristic
│       └── validator.ts              # Unified validate() function
├── stores/
│   ├── design-store.ts              # Design state with zundo undo/redo
│   ├── chat-store.ts                # Chat messages, persistence
│   └── viewer-store.ts             # (existing)
└── types/
    ├── ldraw.ts                     # (existing BrickForgeModel, etc.)
    └── chat.ts                      # Chat-specific types
```

### Pattern 1: AI Chat Streaming with Structured Output
**What:** Use AI SDK 6 `streamText` with `Output.object()` to generate a validated BrickForgeModel from natural language.
**When to use:** Every design generation and iteration request.
**Example:**
```typescript
// src/app/api/chat/route.ts
import { streamText, Output } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import { buildSystemPrompt } from '@/lib/ai/prompts';
import { validationTools } from '@/lib/ai/tools';

const BrickForgeModelSchema = z.object({
  name: z.string(),
  parts: z.array(z.object({
    partId: z.string(),
    color: z.number(),
    position: z.tuple([z.number(), z.number(), z.number()]),
    rotation: z.tuple([z.number(), z.number(), z.number()]),
  })),
});

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: anthropic('claude-sonnet-4-5-20250414'),
    system: buildSystemPrompt(),
    messages,
    tools: validationTools,
    output: Output.object({ schema: BrickForgeModelSchema }),
  });

  return result.toDataStreamResponse();
}
```

### Pattern 2: Design Store with Undo/Redo via Zundo
**What:** Zustand store wrapped with zundo temporal middleware for automatic undo/redo tracking of model iterations.
**When to use:** Every time the AI generates or modifies a model.
**Example:**
```typescript
// src/stores/design-store.ts
import { create } from 'zustand';
import { temporal } from 'zundo';
import type { BrickForgeModel } from '@/types/ldraw';

interface DesignState {
  designId: string | null;
  model: BrickForgeModel | null;
  setModel: (model: BrickForgeModel) => void;
  setDesignId: (id: string) => void;
  clear: () => void;
}

export const useDesignStore = create<DesignState>()(
  temporal(
    (set) => ({
      designId: null,
      model: null,
      setModel: (model) => set({ model }),
      setDesignId: (id) => set({ designId: id }),
      clear: () => set({ designId: null, model: null }),
    }),
    {
      // Only track model changes, not designId changes
      partialize: (state) => ({ model: state.model }),
      // Limit history to prevent memory bloat
      limit: 50,
    }
  )
);
```

### Pattern 3: Graph-Based Connectivity Validation
**What:** Represent the model as an adjacency graph where bricks are nodes and connections (stud-to-tube contact) are edges. Validate that all bricks are reachable from the base layer.
**When to use:** After every AI generation, before showing model to user.
**Example:**
```typescript
// src/lib/validation/connectivity.ts
import type { BrickForgePart } from '@/types/ldraw';
import { LEGO_GRID } from '@/lib/ldraw/constants';

interface ValidationResult {
  valid: boolean;
  floatingParts: number[]; // indices of disconnected parts
}

export function checkConnectivity(parts: BrickForgePart[]): ValidationResult {
  if (parts.length === 0) return { valid: true, floatingParts: [] };

  // Build adjacency: two bricks connect if they share stud-tube contact
  // (vertically adjacent within one plate height, horizontally overlapping)
  const adjacency = buildAdjacencyGraph(parts);

  // Find base layer (lowest Y position)
  const minY = Math.min(...parts.map(p => p.position[1]));
  const baseParts = parts
    .map((p, i) => ({ part: p, index: i }))
    .filter(({ part }) => part.position[1] === minY)
    .map(({ index }) => index);

  // BFS from base layer
  const visited = new Set<number>(baseParts);
  const queue = [...baseParts];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const neighbor of adjacency.get(current) ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  const floatingParts = parts
    .map((_, i) => i)
    .filter(i => !visited.has(i));

  return { valid: floatingParts.length === 0, floatingParts };
}
```

### Pattern 4: Chat Panel with useChat and Model Sync
**What:** Client-side chat using AI SDK's `useChat` hook that syncs generated models to the design store and viewer.
**When to use:** The main design workspace page.
**Example:**
```typescript
// src/components/chat/chat-panel.tsx (simplified)
'use client';

import { useChat } from 'ai/react';
import { useDesignStore } from '@/stores/design-store';
import { useEffect } from 'react';

export function ChatPanel({ designId }: { designId: string }) {
  const setModel = useDesignStore((s) => s.setModel);
  const { messages, sendMessage, status } = useChat({
    api: '/api/chat',
    body: { designId },
  });

  // Extract structured output (BrickForgeModel) from assistant messages
  // and sync to design store for 3D viewer rendering
  useEffect(() => {
    const lastAssistant = messages.filter(m => m.role === 'assistant').pop();
    if (!lastAssistant) return;
    // Parse model from structured output parts
    const modelPart = lastAssistant.parts?.find(
      p => p.type === 'output'
    );
    if (modelPart?.output) {
      setModel(modelPart.output as BrickForgeModel);
    }
  }, [messages, setModel]);

  // ... render messages and input
}
```

### Pattern 5: Design Workspace Layout
**What:** Split layout with 3D viewer taking the left/center area and chat panel as a right sidebar.
**When to use:** The design page at `/dashboard/designs/[id]`.
```typescript
// src/components/design/design-workspace.tsx
'use client';

export function DesignWorkspace({ designId }: { designId: string }) {
  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* 3D Viewer: takes remaining space */}
      <div className="flex-1 relative">
        <LegoViewer />
        <DesignHistory /> {/* undo/redo controls overlay */}
      </div>
      {/* Chat Panel: fixed width right sidebar */}
      <div className="w-[400px] border-l flex flex-col">
        <ChatPanel designId={designId} />
      </div>
    </div>
  );
}
```

### Anti-Patterns to Avoid
- **Sending the full parts library in every prompt:** The 488-part manifest is too large to include raw in every API call. Instead, build a condensed catalog (partId + name only) and include relevant subsets based on the design context. Or use a tool that the AI can call to look up parts.
- **Generating entire model on every iteration:** For modifications ("change the roof to blue"), only generate a delta/patch, not the full model. Send the current model as context and ask for changes only.
- **Validating on the client:** Validation must happen server-side (in the API route) before the model reaches the client. The user should never see an invalid model.
- **Blocking UI during generation:** Use streaming. The chat should show the AI "typing" and progressively reveal the response. The model update happens at the end of the stream.
- **Storing model history in local state only:** Chat history and model iterations must be persisted to Supabase for cross-session persistence. Zundo is for in-session undo/redo; Supabase is for persistence.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Chat streaming protocol | Custom SSE parser + state management | AI SDK `useChat` + `streamText` | Handles message format, streaming protocol, reconnection, tool calls, error handling |
| Undo/redo state tracking | Custom history array with push/pop | Zundo middleware for Zustand | Handles partial state tracking, pause/resume, memory limits, edge cases |
| AI output validation | Manual JSON.parse + try/catch | AI SDK `Output.object()` with Zod schema | Guarantees schema compliance, type-safe output, retry on malformed response |
| Message persistence format | Custom serialization | AI SDK `UIMessage` format | Standard format that round-trips correctly with useChat; includes parts, tool calls |
| AABB collision detection | Manual coordinate math per pair | Spatial hash grid | O(n) average case vs O(n^2) brute force; critical for models with 50+ parts |

**Key insight:** The AI SDK 6 handles the entire chat + streaming + structured output pipeline. The only truly custom code needed is: (1) the system prompt engineering, (2) the structural validation engine, and (3) the viewer integration that renders BrickForgeModel data.

## Common Pitfalls

### Pitfall 1: AI SDK Version Confusion
**What goes wrong:** Using deprecated APIs from AI SDK 4.x (like `generateObject`, `append`, `content` property on messages).
**Why it happens:** Most tutorials and training data reference AI SDK 3.x-4.x patterns. AI SDK 5 and 6 made significant breaking changes.
**How to avoid:** AI SDK 6 is current. Key changes: `generateObject`/`streamObject` are deprecated -- use `generateText`/`streamText` with `output` parameter. `append` is now `sendMessage`. `message.content` is now `message.parts` array. `CoreMessage` is now `ModelMessage`. Use the migration guide and official docs.
**Warning signs:** TypeScript errors about missing methods, "deprecated" warnings, runtime errors about message format.

### Pitfall 2: Prompt Size Explosion
**What goes wrong:** Including the full 488-part catalog in every prompt consumes most of the context window, leaving little room for conversation history and the current model.
**Why it happens:** The parts manifest has 488 entries with descriptions, easily 15-20KB of text.
**How to avoid:** Three strategies: (1) Condensed catalog format (partId:name, one per line, ~5KB). (2) Category-based inclusion: only send relevant part categories based on the request ("build a car" -> send vehicle-relevant parts). (3) Use a tool: let Claude call a `lookupParts` tool to search the catalog when needed.
**Warning signs:** Truncated AI responses, missing conversation context, high token costs.

### Pitfall 3: Validation After Streaming Completes Too Late
**What goes wrong:** User sees an invalid model flash in the viewer before validation catches it.
**Why it happens:** If structured output is streamed to the client and the viewer updates on partial data, incomplete models appear with floating pieces.
**How to avoid:** Only update the 3D viewer when the COMPLETE structured output is received AND passes validation. Use a two-phase approach: (1) stream the text explanation to the chat, (2) parse the complete model from the final output, (3) validate server-side, (4) send to viewer. The chat shows "Building your model..." while validation runs.
**Warning signs:** Flickering 3D viewer, partially-rendered models, floating pieces visible briefly.

### Pitfall 4: LDraw Coordinate System in AI Output
**What goes wrong:** AI generates positions in standard X-right/Y-up/Z-forward coordinates, but LDraw uses Y-up with inverted Z (left-handed). Models appear mirrored or upside-down.
**Why it happens:** Claude has no training data on LDraw coordinate conventions. It will default to standard 3D conventions.
**How to avoid:** Explicitly specify the coordinate system in the system prompt: "LDraw uses Y-up coordinates where Y increases downward (gravity direction), X is horizontal, Z is depth. Position values are in LDU (LEGO Drawing Units) where 20 LDU = 8mm = 1 stud spacing, 24 LDU = 1 brick height, 8 LDU = 1 plate height." Also, consider doing coordinate transformation server-side rather than relying on the AI to get it right.
**Warning signs:** Models appear inverted, bricks placed at wrong heights, models mirrored.

### Pitfall 5: Undo/Redo Tracks AI Intermediate States
**What goes wrong:** Undo goes back one internal state change instead of one user-visible iteration, creating confusing UX.
**Why it happens:** Zundo tracks every `set()` call by default. During AI generation, multiple partial state updates occur.
**How to avoid:** Use zundo's `pause()` and `resume()` methods. Pause tracking when AI generation starts, make all intermediate state changes, then resume when the final validated model is set. Each "undo" then represents one complete design iteration.
**Warning signs:** Undo shows partial/broken states, multiple undos needed to revert one AI change.

### Pitfall 6: Chat History Grows Unbounded
**What goes wrong:** After 20+ iterations, the full chat history (including model JSON in each message) exceeds Claude's context window.
**Why it happens:** Each model iteration includes the full BrickForgeModel JSON in the conversation. A 50-part model is ~3-5KB of JSON per message.
**How to avoid:** Implement a sliding window: keep the system prompt + last N messages + current model state. Summarize older messages. Alternatively, don't include the full model JSON in the message history -- pass the current model as a separate context field and only keep text messages in the conversation.
**Warning signs:** API errors about context length, degraded AI responses, slow generation.

### Pitfall 7: Race Conditions Between Chat and Viewer State
**What goes wrong:** User sends a new message while the previous model is still being processed, causing state corruption.
**Why it happens:** AI SDK `useChat` allows sending messages while a previous response is streaming.
**How to avoid:** Disable the chat input while `status === 'streaming'`. Show a loading state in the viewer. Queue messages if needed. Use the design store as the single source of truth for the current model.
**Warning signs:** Model flicker, inconsistent state between chat and viewer, lost iterations.

## Discretion Recommendations

### Chat Panel Layout: Right Sidebar (400px)
**Recommendation:** Fixed-width right sidebar at 400px, collapsible to icon strip.
**Rationale:** The 3D viewer benefits from a wide, landscape aspect ratio. Right sidebar is the standard pattern for chat-based tools (ChatGPT canvas, Cursor, v0). Bottom drawer would compress the viewer vertically, which hurts 3D viewing. 400px provides comfortable reading width for chat messages.

### Loading/Generation UX: Typing Indicator + "Building..." Overlay
**Recommendation:** Show a typing indicator in chat during streaming. Show a subtle "Building your model..." overlay on the viewer area (not blocking, semi-transparent). When the model is ready, replace viewer content.
**Rationale:** Users need feedback in two places: (1) the chat shows the AI is "thinking" (typing dots or streaming text), (2) the viewer shows something is about to change. The overlay on the viewer prevents the jarring experience of the model suddenly changing without warning.

### Image/Reference Input: Text-Only for v1
**Recommendation:** Text-only input for Phase 3. No image upload.
**Rationale:** Claude's vision capabilities could accept reference images, but this adds significant complexity (file upload UI, image storage, multimodal prompting). Text-only keeps the scope manageable. Image support can be added in a future iteration.

### Design Choice Narration: Concise
**Recommendation:** AI explains its choices in 2-3 sentences. "I built a 4x6 base plate house with a pitched roof using red bricks and a white door. I chose a 2x4 brick for the chimney to add character." Not a paragraph per brick.
**Rationale:** Users want to see the model, not read an essay. Brief narration gives context for iteration ("change the roof") without overwhelming.

### Iteration Limits: Soft Warning at 30 Messages
**Recommendation:** Allow unlimited iterations but show a soft warning at 30 messages: "This conversation is getting long. Consider forking to start fresh or the AI may lose earlier context."
**Rationale:** Hard limits frustrate users. Soft warnings educate about context window limitations. The sliding window strategy (Pitfall 6) handles the technical side.

### Validation Display: Chat Message Only
**Recommendation:** If validation catches an issue that auto-fix resolves, mention it briefly in the chat: "I adjusted a few brick positions to ensure structural stability." No separate validation panel.
**Rationale:** The locked decision says auto-fix silently. A brief mention keeps transparency without adding UI complexity. A full validation panel is overkill when the AI handles fixes.

### Undo/Redo Style: Linear Stack with Thumbnails
**Recommendation:** Simple linear undo/redo with a small timeline strip showing thumbnail previews of each iteration. Click to jump to any point.
**Rationale:** Flat timeline (locked decision). Thumbnails provide visual preview of what each iteration looked like. No branching needed since fork creates a new design.

### History Iteration Display: Diff Summaries in Chat
**Recommendation:** Each AI response naturally describes what changed ("I made the roof taller and added windows"). This serves as the diff summary. No separate diff panel.
**Rationale:** The chat conversation IS the history. Each message pair (user request + AI response) documents one iteration. Thumbnails in the timeline provide visual reference.

### Model Stats: Always Visible, Compact
**Recommendation:** Show part count and color count in a small badge at the bottom of the viewer area. Always visible, non-intrusive.
**Rationale:** Users need to know model complexity for iteration decisions ("this is getting big, let me simplify"). A small badge is non-intrusive.

### Auto-Save: Auto-Save After Each Validated Iteration
**Recommendation:** Auto-save the model and chat to Supabase after each successful AI generation. No manual save button needed. Show a subtle "Saved" indicator.
**Rationale:** Users expect modern apps to auto-save. Losing work due to forgetting to save is a terrible UX. The locked decision requires chat persistence across sessions, which implies auto-save.

### Save/Validation Relationship: Only Save Valid Models
**Recommendation:** Only auto-save models that pass validation. The AI auto-fixes before presenting, so every model the user sees should be valid.
**Rationale:** Since auto-fix is a locked decision, every model shown to the user is valid. There's no scenario where the user would want to save an invalid model.

## Code Examples

### AI System Prompt Engineering
```typescript
// src/lib/ai/prompts.ts
import { getPartsContext } from './parts-context';

export function buildSystemPrompt(): string {
  return `You are BrickForge, an expert LEGO designer. You help users create buildable LEGO models.

## Your Role
- Generate LEGO model data from natural language descriptions
- Modify existing models based on user requests
- Auto-pick colors based on context (fire truck = red, tree = green/brown)
- Infer edit scope from context ("change to blue" on a car = body panels, not wheels)
- Always attempt a build, even if the request is vague -- give your best interpretation

## Coordinate System (CRITICAL)
- Positions are in LDU (LEGO Drawing Units)
- X: horizontal (left-right), Z: horizontal (depth/forward-back), Y: vertical (UP is positive for placement)
- 1 stud spacing = 20 LDU (8mm)
- 1 brick height = 24 LDU (9.6mm)
- 1 plate height = 8 LDU (3.2mm)
- Base layer starts at Y = 0
- Each layer up: Y += 24 (bricks) or Y += 8 (plates)

## Structural Rules (HARD CONSTRAINTS)
- Every brick must connect to at least one other brick (no floating pieces)
- Base layer bricks sit at Y = 0
- No two bricks may overlap (same position + same layer = collision)
- Build from bottom up: lower layers must support upper layers
- Center of mass must be within the support footprint

## Output Format
When generating or modifying a model, output a BrickForgeModel JSON with:
- name: descriptive name for the model
- parts: array of part placements, each with partId, color (LDraw color code), position [x,y,z], rotation [rx,ry,rz]

## Available Parts (subset)
${getPartsContext()}

## Available Colors
Common LDraw color codes: 0=Black, 1=Blue, 2=Green, 4=Red, 5=Dark Pink, 6=Brown, 7=Light Gray, 14=Yellow, 15=White, 19=Tan, 22=Purple, 25=Orange, 27=Lime, 28=Dark Tan, 70=Reddish Brown, 71=Light Bluish Gray, 72=Dark Bluish Gray

## Response Style
- Keep explanations concise (2-3 sentences)
- Describe what you built and key design choices
- If you auto-fixed structural issues, mention briefly
- For modifications, describe what changed`;
}
```

### Parts Context Builder (Condensed Catalog)
```typescript
// src/lib/ai/parts-context.ts

// Import manifest at build time or load dynamically
export function getPartsContext(): string {
  // Condensed format: one line per part category, not full manifest
  return `Common bricks: 3005(1x1), 3004(1x2), 3622(1x3), 3010(1x4), 3009(1x6), 3008(1x8), 3003(2x2), 3002(2x3), 3001(2x4), 2456(2x6), 3007(2x8)
Common plates: 3024(1x1), 3023(1x2), 3623(1x3), 3710(1x4), 3666(1x6), 3460(1x8), 3022(2x2), 3021(2x3), 3020(2x4), 3795(2x6), 3034(2x8), 3832(2x10), 3035(4x8)
Tiles: 3070b(1x1), 3069b(1x2), 63864(1x3), 2431(1x4), 6636(1x6)
Slopes: 3040(2x1/45), 3039(2x2/45), 3037(2x4/45), 3044(2x1/33), 3298(2x3/33)
Round: 3062b(1x1 round), 3941(2x2 round), 4032(2x6 round)
Doors/Windows: 3853(window 1x4x3), 60594(window 1x2x3), 4131(door 1x4x5)
Misc: 3024(plate 1x1), 3937(hinge plate), 4073(plate 1x1 round), 6141(plate 1x1 round)
Use partIds from the list above. If a specific part is needed, default to the closest standard brick/plate.`;
}
```

### Collision Detection via Spatial Hashing
```typescript
// src/lib/validation/collision.ts
import type { BrickForgePart } from '@/types/ldraw';

// Simplified AABB for common brick types
function getPartBounds(part: BrickForgePart): { min: number[]; max: number[] } {
  // Look up part dimensions from a dimension table
  const dims = getPartDimensions(part.partId);
  return {
    min: [
      part.position[0],
      part.position[1],
      part.position[2],
    ],
    max: [
      part.position[0] + dims.width,
      part.position[1] + dims.height,
      part.position[2] + dims.depth,
    ],
  };
}

function aabbOverlap(a: { min: number[]; max: number[] }, b: { min: number[]; max: number[] }): boolean {
  return (
    a.min[0] < b.max[0] && a.max[0] > b.min[0] &&
    a.min[1] < b.max[1] && a.max[1] > b.min[1] &&
    a.min[2] < b.max[2] && a.max[2] > b.min[2]
  );
}

export function checkCollisions(parts: BrickForgePart[]): { valid: boolean; collisions: [number, number][] } {
  const collisions: [number, number][] = [];
  const bounds = parts.map(getPartBounds);

  for (let i = 0; i < parts.length; i++) {
    for (let j = i + 1; j < parts.length; j++) {
      if (aabbOverlap(bounds[i], bounds[j])) {
        collisions.push([i, j]);
      }
    }
  }

  return { valid: collisions.length === 0, collisions };
}
```

### Database Schema Additions for Chat Persistence
```sql
-- New table for chat messages linked to designs
CREATE TABLE chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id uuid NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content text NOT NULL,
  model_snapshot jsonb, -- BrickForgeModel at this point in conversation
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own design messages"
  ON chat_messages FOR SELECT
  USING (design_id IN (SELECT id FROM designs WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert messages for own designs"
  ON chat_messages FOR INSERT
  WITH CHECK (design_id IN (SELECT id FROM designs WHERE user_id = auth.uid()));

-- Add iteration tracking to designs
ALTER TABLE designs ADD COLUMN IF NOT EXISTS iteration_count integer DEFAULT 0;
ALTER TABLE designs ADD COLUMN IF NOT EXISTS last_prompt text;

-- Index for fast message retrieval by design
CREATE INDEX idx_chat_messages_design_id ON chat_messages(design_id, created_at);
```

### Viewer Integration: Rendering BrickForgeModel from State
```typescript
// Key change to lego-model.tsx: load from BrickForgeModel state, not URL
// Instead of loading an LDraw .ldr file, programmatically build
// a Three.js scene from BrickForgeModel parts array.

// Each part: load individual .dat file via LDrawLoader, position it,
// apply color, add to scene group.

// src/components/viewer/model-from-data.tsx (new component concept)
'use client';

import { useEffect, useState, useMemo } from 'react';
import * as THREE from 'three';
import { LDrawLoader } from 'three/addons/loaders/LDrawLoader.js';
import type { BrickForgeModel } from '@/types/ldraw';
import { useDesignStore } from '@/stores/design-store';

export function ModelFromData() {
  const model = useDesignStore((s) => s.model);
  const [scene, setScene] = useState<THREE.Group | null>(null);

  useEffect(() => {
    if (!model || model.parts.length === 0) return;

    const loader = new LDrawLoader();
    loader.setPartsLibraryPath('/ldraw/');

    async function buildScene() {
      await loader.preloadMaterials('/ldraw/LDConfig.ldr');
      const group = new THREE.Group();

      for (const part of model!.parts) {
        try {
          const partModel = await new Promise<THREE.Group>((resolve, reject) => {
            loader.load(`/ldraw/parts/${part.partId}.dat`, resolve, undefined, reject);
          });
          partModel.position.set(...part.position);
          partModel.rotation.set(...part.rotation);
          // Apply color override...
          group.add(partModel);
        } catch {
          console.warn(`Failed to load part ${part.partId}`);
        }
      }

      group.rotation.x = Math.PI; // LDraw coordinate fix
      setScene(group);
    }

    buildScene();
  }, [model]);

  if (!scene) return null;
  return <primitive object={scene} />;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| AI SDK generateObject/streamObject | streamText/generateText with `output` param | AI SDK 6 (Jan 2026) | Unified API; structured output is now part of text generation, not separate |
| useChat with `append()` | useChat with `sendMessage()` | AI SDK 5 (2025) | New message format, `parts` array instead of `content` string |
| message.content (string) | message.parts (array of typed parts) | AI SDK 5 (2025) | Messages now have typed parts: text, tool-call, tool-result, output |
| CoreMessage type | ModelMessage type | AI SDK 6 (Jan 2026) | Renamed for clarity |
| Custom undo/redo arrays | Zundo 2.x middleware | Zundo 2.0 (2024) | Handles pause/resume, limits, partial state tracking |
| Full physics simulation for LEGO | Graph connectivity + simple stability | LegoGPT (May 2025) | 98.8% stability rate with simple rollback; full physics unnecessary |

**Deprecated/outdated:**
- `generateObject` / `streamObject`: Deprecated in AI SDK 6. Use `generateText`/`streamText` with `output` parameter.
- `message.content` string: Replaced by `message.parts` array in AI SDK 5+.
- `append()` method on useChat: Replaced by `sendMessage()`.
- `CoreMessage` type: Renamed to `ModelMessage` in AI SDK 6.

## Open Questions

1. **Step-by-Step Reveal Complexity**
   - What we know: The locked decision describes the ideal as "model builds up piece by piece in viewer while AI narrates." This requires loading individual parts sequentially with animation delays.
   - What's unclear: Whether LDrawLoader can efficiently load individual .dat files one at a time without excessive HTTP requests and re-parsing. The current Phase 2 approach loads a full .ldr model and merges geometry. Loading 50 individual parts sequentially would be 50 HTTP requests.
   - Recommendation: Implement the fallback first (complete model appears when generation finishes). Then attempt step-by-step reveal by pre-loading all parts in parallel, hiding them, and revealing them sequentially with animation. MEDIUM confidence this is achievable with acceptable performance.

2. **Parts Dimension Database**
   - What we know: Collision detection needs to know part dimensions (width, height, depth in LDU). The parts manifest has part IDs and descriptions but not dimensions.
   - What's unclear: Whether to parse dimensions from .dat files, maintain a manual lookup table, or derive from part names ("Brick 2 x 4" -> 40x24x80 LDU).
   - Recommendation: Build a dimension lookup table for the ~50 most common part types (bricks, plates, tiles, slopes). For unknown parts, estimate from the part name pattern. Parse from .dat files as a future enhancement. MEDIUM confidence.

3. **AI Model Selection (Cost vs Quality)**
   - What we know: Claude Sonnet 4.5 is faster and cheaper than Opus. Claude Opus 4.5/4.6 has better spatial reasoning.
   - What's unclear: Whether Sonnet is "good enough" for generating valid 10-50 part LEGO models, or if Opus quality is needed.
   - Recommendation: Start with Claude Sonnet 4.5 for cost efficiency. If structural validity rate is low (<80% valid on first attempt), switch to Opus for initial generation and use Sonnet for simple modifications. LOW confidence on quality comparison without testing.

4. **Smooth Morph Animation Between Iterations**
   - What we know: The locked decision wants pieces to slide/add/remove visually when iterating. This requires computing a diff between model states and animating individual part transforms.
   - What's unclear: How to diff two BrickForgeModel states (same part moved vs. part removed and new one added at different position). Whether Three.js/R3F animation is performant for this.
   - Recommendation: Implement as a stretch goal. Match parts by partId+approximate position, animate matched parts to new positions, fade in new parts, fade out removed parts. Fallback to instant replacement. MEDIUM confidence on feasibility.

5. **BrickForgeModel Rendering Without .ldr File**
   - What we know: Phase 2's viewer loads .ldr files via LDrawLoader. Phase 3 needs to render from BrickForgeModel JSON (programmatically placed parts).
   - What's unclear: Whether to generate .ldr text from BrickForgeModel and load it via LDrawLoader (reusing Phase 2's pipeline), or load individual .dat part files and position them programmatically.
   - Recommendation: Generate .ldr text format from BrickForgeModel data. LDraw .ldr is a simple text format: each line is `1 <color> <x> <y> <z> <matrix> <partfile>`. This reuses the existing LDrawLoader pipeline including geometry merging and flat color conversion. HIGH confidence this approach works.

## Sources

### Primary (HIGH confidence)
- [AI SDK 6 Migration Guide](https://ai-sdk.dev/docs/migration-guides/migration-guide-6-0) - Breaking changes, deprecated APIs, new patterns
- [AI SDK Anthropic Provider](https://ai-sdk.dev/providers/ai-sdk-providers/anthropic) - Structured output, tool calling, streaming support for Claude
- [AI SDK Generating Structured Data](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data) - Output.object() with Zod schemas
- [AI SDK useChat Reference](https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-chat) - sendMessage, parts, UIMessage format
- [Anthropic Structured Outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) - Claude JSON schema compliance, Zod integration
- [Zundo GitHub](https://github.com/charkour/zundo) - Undo/redo middleware API, pause/resume, temporal state
- [ai npm package](https://www.npmjs.com/package/ai) - Current version 6.0.x confirmed

### Secondary (MEDIUM confidence)
- [LegoGPT Paper (ICCV 2025)](https://arxiv.org/html/2505.05469v1) - Physics-aware LEGO validation, connectivity checking, 98.8% stability with rollback
- [LegoGPT Coverage (InfoQ)](https://www.infoq.com/news/2025/05/legogpt-text-prompts/) - Validation algorithm details, autoregressive generation
- [AI SDK 6 Blog Post](https://vercel.com/blog/ai-sdk-6) - Overview of v6 changes
- [AI SDK Tool Calling](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling) - Tool definitions, execution, structured tool output

### Tertiary (LOW confidence)
- [Anthropic Advanced Tool Use](https://www.anthropic.com/engineering/advanced-tool-use) - Programmatic tool calling patterns (may not be directly relevant to AI SDK integration)
- [nicmosc/brick-builder](https://github.com/nicmosc/brick-builder) - React Three.js LEGO builder reference (older, but shows individual brick placement patterns)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - AI SDK 6 + @ai-sdk/anthropic are the obvious choices; confirmed current via npm. Zundo is the standard Zustand undo/redo solution.
- Architecture: MEDIUM-HIGH - Chat + structured output + viewer pattern is well-established. The BrickForgeModel rendering from JSON (not .ldr files) is the main unproven area.
- Validation engine: MEDIUM - Graph connectivity is straightforward. Collision detection needs a parts dimension database that doesn't exist yet. Stability heuristics are well-documented by LegoGPT.
- UX patterns (step reveal, morph): LOW-MEDIUM - These are stretch goals. The fallback (instant model replacement) is straightforward; the ideal UX requires significant animation work.

**Research date:** 2026-02-17
**Valid until:** 2026-03-17 (AI SDK moves fast; check for new releases before implementation)
