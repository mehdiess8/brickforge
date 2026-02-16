# Stack Research

**Domain:** AI-powered LEGO instruction generator
**Researched:** 2026-02-16
**Confidence:** MEDIUM (training data + web search verification)

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | 15.x (App Router) | Full-stack framework | Server components for heavy rendering, API routes for AI/PDF generation, built-in auth support |
| React | 19.x | UI framework | Required by Next.js, concurrent features help with 3D rendering |
| TypeScript | 5.x | Type safety | Complex data models (LDraw parts, brick connections) need strong typing |
| Three.js | r170+ | 3D rendering engine | Built-in LDrawLoader, industry standard for WebGL, massive ecosystem |
| React Three Fiber (R3F) | 9.x | React wrapper for Three.js | Declarative 3D scenes, React lifecycle for interactive viewer |
| PostgreSQL | 16.x | Primary database | Complex relational data (users, designs, parts, builds), JSON support for model data |
| Prisma | 6.x | ORM | Type-safe DB access, migrations, works perfectly with Next.js |
| Claude API (Anthropic) | claude-sonnet-4-5 | AI design generation | Best spatial reasoning among LLMs, structured output for brick placement |
| Tailwind CSS | 4.x | Styling | Rapid UI development, consistent design system |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Three.js LDrawLoader | (bundled) | Parse LDraw .dat/.ldr/.mpd files | Loading LEGO part geometries into Three.js scenes |
| @react-three/drei | 10.x | R3F helpers (OrbitControls, etc.) | 3D viewer controls, camera, lighting |
| @react-pdf/renderer | 4.x | PDF generation in React | Building pixel-perfect instruction PDFs with React components |
| Vercel AI SDK | 4.x | AI streaming/chat | Chat interface, streaming AI responses, tool calling |
| NextAuth.js | 5.x (Auth.js) | Authentication | User accounts, sessions, OAuth providers |
| Zustand | 5.x | State management | Design state, chat history, 3D viewer state |
| shadcn/ui | latest | UI component library | Pre-built accessible components (chat, buttons, forms) |
| Zod | 3.x | Schema validation | Validating AI output structure, form inputs, API payloads |
| sharp | 0.33.x | Image processing | Generating 2D renders from 3D scenes for PDF steps |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| pnpm | Package manager | Faster than npm, good monorepo support |
| Biome | Linting + formatting | Replaces ESLint + Prettier, much faster |
| Vitest | Unit testing | Fast, native ESM, compatible with Three.js |
| Playwright | E2E testing | Test PDF generation, 3D viewer interactions |
| Vercel | Deployment | First-class Next.js support, serverless functions for PDF gen |

## Installation

```bash
# Core
pnpm add next react react-dom typescript three @react-three/fiber @react-three/drei

# Database
pnpm add prisma @prisma/client

# AI & Chat
pnpm add ai @anthropic-ai/sdk

# Auth
pnpm add next-auth

# PDF Generation
pnpm add @react-pdf/renderer

# UI & State
pnpm add tailwindcss zustand zod
pnpm dlx shadcn@latest init

# Dev dependencies
pnpm add -D @types/react @types/node @types/three vitest playwright biome
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Three.js + R3F | Babylon.js | If you need built-in physics engine; Three.js wins for LDraw ecosystem |
| PostgreSQL | MongoDB | If model data is highly unstructured; Postgres JSON columns handle this fine |
| @react-pdf/renderer | Puppeteer/Playwright PDF | If you need HTML-to-PDF; react-pdf gives more control for instruction layouts |
| Claude API | OpenAI GPT-4o | If cost is primary concern; Claude has better spatial reasoning |
| Next.js | Remix | If you need more control over HTTP; Next.js ecosystem is larger |
| Zustand | Redux Toolkit | If team prefers Redux patterns; Zustand is simpler for this use case |
| Prisma | Drizzle | If you want SQL-first approach; Prisma DX is better for rapid development |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Create React App | Dead project, no SSR | Next.js |
| Separate Express backend | Unnecessary complexity for this app | Next.js API routes + Server Actions |
| Raw WebGL | Massive development overhead | Three.js abstracts WebGL |
| jsPDF (alone) | Poor layout control for complex instruction pages | @react-pdf/renderer |
| Firebase | Vendor lock-in, poor for complex queries | PostgreSQL + Prisma |
| GraphQL | Over-engineering for single frontend | REST API routes or Server Actions |
| LDraw.js (custom) | Reinventing the wheel | Three.js built-in LDrawLoader |

## Key Integration Notes

### LDraw Parts Library
- Three.js includes `LDrawLoader` that parses .dat/.ldr/.mpd files natively
- Use the [official LDraw parts library](https://www.ldraw.org/parts/latest-parts.html) (~10,000+ parts)
- Pack parts into optimized format using Three.js packing script for browser delivery
- [buildinginstructions.js](https://github.com/LasseD/buildinginstructions.js/) is an excellent reference for rendering LEGO instructions in browser

### 3D Rendering Pipeline
- Three.js LDrawLoader → R3F scene → OrbitControls for user interaction
- For PDF: render scene to canvas → export as PNG → embed in react-pdf document
- Consider server-side rendering with headless GL for consistent PDF output

### AI Design Generation
- Use Claude with structured output (JSON) to generate brick placement data
- Output format: array of `{ partId, color, position: [x,y,z], rotation: [rx,ry,rz] }`
- Validate against LDraw part library and connection rules
- Iterative refinement via chat context

## Sources

- [Three.js LDrawLoader example](https://github.com/mrdoob/three.js/blob/master/examples/webgl_loader_ldraw.html) — Official Three.js LDraw integration
- [buildinginstructions.js](https://github.com/LasseD/buildinginstructions.js/) — Browser LEGO instruction renderer
- [LDraw Model Viewer](https://github.com/sdneon/LDraw_Model_Viewer) — Node.js LDraw viewer
- [BrickLink Studio review](https://en.softonic.com/articles/bricklink-studio-review-all-about-the-new-lego-digital-designer) — Competitor analysis
- [Best LEGO Building Software](https://cada-bricks.com/cs/blogs/lego/best-building-software) — Tool comparison

---
*Stack research for: AI-powered LEGO instruction generator*
*Researched: 2026-02-16*
