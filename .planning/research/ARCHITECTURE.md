# Architecture Research

**Domain:** AI-powered LEGO instruction generator
**Researched:** 2026-02-16
**Confidence:** MEDIUM

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js)                        │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────┐    │
│  │  Chat UI  │  │ 3D Viewer │  │  Design   │  │   Auth    │    │
│  │           │  │  (R3F)    │  │  Gallery  │  │  Pages    │    │
│  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘    │
│        │              │              │              │            │
├────────┴──────────────┴──────────────┴──────────────┴────────────┤
│                     STATE MANAGEMENT (Zustand)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ Design State │  │  Chat State  │  │ Viewer State │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
├──────────────────────────────────────────────────────────────────┤
│                    API LAYER (Next.js Server)                     │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────┐    │
│  │  AI Chat  │  │  Design   │  │    PDF    │  │   Auth    │    │
│  │  Route    │  │  CRUD     │  │ Generator │  │  (NextAuth)│   │
│  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘    │
│        │              │              │              │            │
├────────┴──────────────┴──────────────┴──────────────┴────────────┤
│                      SERVICE LAYER                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │  AI Design   │  │  Validation  │  │  Assembly    │           │
│  │  Engine      │  │  Engine      │  │  Sequencer   │           │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘           │
│         │                 │                 │                    │
├─────────┴─────────────────┴─────────────────┴────────────────────┤
│                      DATA LAYER                                   │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │PostgreSQL│  │ LDraw Parts  │  │  File Store  │               │
│  │ (Prisma) │  │   Cache      │  │ (PDF/Images) │               │
│  └──────────┘  └──────────────┘  └──────────────┘               │
└──────────────────────────────────────────────────────────────────┘
         │                                    │
    ┌────┴────┐                         ┌─────┴─────┐
    │ Claude  │                         │  LDraw    │
    │   API   │                         │  Library  │
    └─────────┘                         └───────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Chat UI | Conversational design interface | React + Vercel AI SDK streaming |
| 3D Viewer | Interactive model preview | React Three Fiber + Three.js LDrawLoader |
| AI Design Engine | Convert text descriptions to brick models | Claude API with structured output (JSON) |
| Validation Engine | Check structural integrity of designs | Custom rules: connection points, stability, part compatibility |
| Assembly Sequencer | Generate optimal build order | Graph algorithm: bottom-up, dependency-based ordering |
| PDF Generator | Create pixel-perfect instruction documents | @react-pdf/renderer + server-side 3D renders |
| LDraw Parts Cache | Fast access to part geometries and metadata | PostgreSQL + filesystem cache of parsed LDraw files |
| Auth System | User accounts, sessions | NextAuth.js v5 with database sessions |
| Design CRUD | Save, load, list, delete designs | Prisma ORM + PostgreSQL |

## Recommended Project Structure

```
src/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # Auth pages (login, register)
│   ├── (dashboard)/            # Authenticated pages
│   │   ├── designs/            # Design gallery
│   │   └── build/[id]/         # Build workspace (chat + viewer)
│   ├── api/                    # API routes
│   │   ├── chat/               # AI chat streaming endpoint
│   │   ├── designs/            # Design CRUD
│   │   └── pdf/                # PDF generation
│   ├── layout.tsx
│   └── page.tsx                # Landing page
├── components/
│   ├── chat/                   # Chat interface components
│   ├── viewer/                 # 3D viewer components
│   │   ├── LegoScene.tsx       # Main R3F scene
│   │   ├── BrickMesh.tsx       # Individual brick rendering
│   │   └── ViewerControls.tsx  # Camera controls
│   ├── pdf/                    # PDF template components
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── ai/                     # AI design engine
│   │   ├── designer.ts         # Design generation logic
│   │   ├── prompts.ts          # System prompts for Claude
│   │   └── validator.ts        # AI output validation
│   ├── ldraw/                  # LDraw parts library
│   │   ├── parser.ts           # LDraw file parser
│   │   ├── parts-db.ts         # Parts database queries
│   │   └── loader.ts           # Three.js LDrawLoader wrapper
│   ├── assembly/               # Assembly sequence generation
│   │   ├── sequencer.ts        # Build order algorithm
│   │   └── step-grouper.ts     # Group steps for instructions
│   ├── pdf/                    # PDF generation
│   │   ├── renderer.ts         # Server-side 3D rendering
│   │   ├── templates.ts        # Instruction page layouts
│   │   └── generator.ts        # Full PDF pipeline
│   ├── validation/             # Build validation
│   │   ├── connections.ts      # Connection point checking
│   │   └── stability.ts       # Structural stability
│   └── db.ts                   # Prisma client
├── stores/                     # Zustand stores
│   ├── design-store.ts         # Current design state
│   ├── chat-store.ts           # Chat history
│   └── viewer-store.ts         # 3D viewer state
├── types/                      # TypeScript types
│   ├── ldraw.ts                # LDraw part types
│   ├── design.ts               # Design model types
│   └── assembly.ts             # Assembly instruction types
└── prisma/
    └── schema.prisma           # Database schema
```

### Structure Rationale

- **app/**: Next.js App Router — route groups for auth vs dashboard
- **components/**: UI components grouped by domain (chat, viewer, pdf)
- **lib/**: Business logic — no React, pure TypeScript, testable
- **stores/**: Zustand stores for client-side state
- **types/**: Shared TypeScript types across the app

## Architectural Patterns

### Pattern 1: AI Design Pipeline

**What:** Multi-stage pipeline that converts natural language → structured model → validated design
**When:** Every design request from the user
**Trade-offs:** More stages = more latency but better quality; can stream intermediate results

```
User Message → AI Prompt Engineering → Claude API (structured JSON output)
    → Parse Brick Placements → Validate Connections → Check Stability
    → Update Design State → Render in 3D Viewer
```

### Pattern 2: Server-Side PDF Rendering

**What:** Render 3D scenes to images on the server, then compose into PDF
**When:** User requests PDF export
**Trade-offs:** Server resources needed but ensures consistent output across devices

```
Design Model → Assembly Sequence → For Each Step:
    → Set Camera Angle → Render to Canvas (headless GL)
    → Export as PNG → Compose PDF Page with @react-pdf/renderer
→ Combine All Pages → Return PDF
```

### Pattern 3: Optimistic Chat + Streaming

**What:** Stream AI responses and render 3D model incrementally
**When:** During chat-based design
**Trade-offs:** Better UX but must handle partial/invalid states during streaming

```
User sends message → Optimistic UI update
    → Stream AI response → Parse structured output chunks
    → Incrementally update 3D viewer
    → Final validation on complete response
```

## Data Flow

### Chat to Design Flow

```
[User types "build me a small house"]
    ↓
[Chat UI] → sends message to /api/chat
    ↓
[AI Chat Route] → builds prompt with design context + parts catalog
    ↓
[Claude API] → returns structured JSON: { parts: [...], connections: [...] }
    ↓
[Validation Engine] → checks connections, stability, part existence
    ↓
[Design State (Zustand)] → updates current model
    ↓
[3D Viewer] → re-renders with new bricks
    ↓
[Chat UI] → shows AI response: "Here's your house! I used 47 bricks..."
```

### Design to PDF Flow

```
[User clicks "Generate Instructions"]
    ↓
[Assembly Sequencer] → analyzes connection graph
    → finds bottom-up build order
    → groups into logical steps (5-8 new pieces per step)
    ↓
[PDF Generator] → for each step:
    → configures camera angle (isometric, highlighting new pieces)
    → renders 3D scene to PNG (server-side)
    → creates PDF page with: step image, part callouts, quantities
    ↓
[Parts List Generator] → aggregates all parts
    → includes part number, color, quantity, name
    ↓
[@react-pdf/renderer] → composes full PDF
    → cover page, steps, parts inventory
    ↓
[API Response] → returns PDF blob for download
```

### Design Iteration Flow

```
[User: "make the roof red"]
    ↓
[Chat Route] → sends current model + modification request to Claude
    ↓
[Claude] → returns delta: { modified: [{partIndex: 12, color: "red"}, ...] }
    ↓
[Validation] → re-checks affected connections
    ↓
[Design State] → applies changes, saves version
    ↓
[3D Viewer] → updates changed bricks (not full re-render)
```

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Monolith (Next.js) is fine. PostgreSQL on single instance. LDraw parts cached in filesystem. |
| 1k-10k users | Add Redis for session cache + rate limiting. Queue PDF generation (long-running). Pre-compute popular part geometries. |
| 10k-100k users | Move PDF generation to background workers (Bull queue). CDN for static LDraw assets. Consider read replicas for Postgres. |
| 100k+ users | Separate PDF service (containerized). Object storage (S3) for generated PDFs. Consider splitting AI service. |

### Scaling Priorities

1. **First bottleneck:** PDF generation (CPU-intensive 3D rendering) — solve with job queue
2. **Second bottleneck:** AI API rate limits — solve with request queuing + caching similar designs
3. **Third bottleneck:** LDraw part loading — solve with CDN + precomputed geometry bundles

## Anti-Patterns

### Anti-Pattern 1: Client-Side PDF Generation

**What people do:** Generate PDF entirely in the browser
**Why it's wrong:** Inconsistent rendering across browsers, heavy memory usage, crashes on complex models
**Do this instead:** Server-side rendering with headless GL, stream PDF back to client

### Anti-Pattern 2: Storing Full LDraw Files in Database

**What people do:** Store raw .dat files in PostgreSQL
**Why it's wrong:** LDraw files are text-based geometry descriptions — huge, slow to query
**Do this instead:** Parse once, store metadata in DB, cache parsed geometries in filesystem

### Anti-Pattern 3: Monolithic AI Prompt

**What people do:** One giant prompt that generates the entire model at once
**Why it's wrong:** Context window limits, hard to validate, impossible to stream partial results
**Do this instead:** Break into stages — overall structure first, then detail each section

### Anti-Pattern 4: Real-Time 3D Sync via WebSockets

**What people do:** WebSocket connection to sync 3D state between AI and viewer
**Why it's wrong:** Over-engineered; AI responses are request-response, not real-time streams
**Do this instead:** HTTP streaming (SSE) for AI responses, Zustand for local state

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Claude API (Anthropic) | HTTP REST + streaming | Rate limits apply; implement retry + exponential backoff |
| LDraw Parts Library | Static files, loaded at build/boot | ~500MB full library; pack and optimize for browser delivery |
| BrickLink (optional) | REST API for part prices/availability | Requires API key; cache aggressively (prices change slowly) |
| Vercel | Deployment platform | Serverless function timeout: 60s; PDF gen may need extended |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Chat UI ↔ AI Engine | HTTP streaming (Vercel AI SDK) | Stream partial responses for UX |
| AI Engine ↔ Validation | Direct function calls (same server) | Synchronous validation before returning to client |
| Design State ↔ 3D Viewer | Zustand subscription | Viewer re-renders on state change |
| API ↔ Database | Prisma ORM | Type-safe queries, migrations |

## Sources

- [Three.js LDrawLoader](https://github.com/mrdoob/three.js/blob/master/examples/webgl_loader_ldraw.html) — Official integration
- [buildinginstructions.js](https://github.com/LasseD/buildinginstructions.js/) — Reference architecture for instruction rendering
- [React Three Fiber docs](https://docs.pmnd.rs/react-three-fiber/) — R3F patterns
- [Vercel AI SDK](https://sdk.vercel.ai/) — Streaming AI integration

---
*Architecture research for: AI-powered LEGO instruction generator*
*Researched: 2026-02-16*
