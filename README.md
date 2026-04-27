# BrickForge

AI-powered LEGO design tool. Describe what you want to build in natural language, and BrickForge generates a 3D brick model you can view, rotate, and explore in your browser.

## Features

### AI Design Generation
Conversational interface powered by Claude that translates text descriptions into 3D LEGO models. The pipeline searches a 38k+ structure dataset for the best match, falling back to LLM generation when needed.

### Interactive 3D Viewer
Explore your designs in a full 3D viewer built on Three.js. Orbit, zoom, pan, and inspect individual bricks with LDraw-accurate part rendering.

### Parts List
See exactly which LEGO bricks make up your design with color-coded part counts — useful for sourcing real bricks.

### Design History
Undo/redo support and persistent storage. Your designs are saved automatically and accessible from a personal dashboard.

## Architecture

```
User: "build a red sports car"
    |
    v
[Dataset Search] -- pgvector cosine similarity over 38k+ structures
    |                (StableText2Brick dataset, OpenAI embeddings)
    |
    |-- match found --> [BrickGPT -> BrickForge converter] --> 3D Model
    |
    |-- no match -----> [LLM Designer] --> [Sculptor] --> [Critic]
                              |                              |
                              v                              v
                        Blueprint (regions)          Quality feedback
                              |
                              v
                        [Voxel Grid] --> [Brick Placer] --> 3D Model
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed design decisions.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16, React 19 |
| 3D Rendering | Three.js, React Three Fiber, Drei |
| AI | Anthropic Claude (Sonnet), OpenAI Embeddings |
| Database | Supabase (PostgreSQL + pgvector) |
| Auth | Supabase Auth |
| State | Zustand + Zundo (undo/redo) |
| Styling | Tailwind CSS, Radix UI, shadcn/ui |
| Validation | Zod |

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- [Supabase](https://supabase.com) project
- [Anthropic API key](https://console.anthropic.com)
- [OpenAI API key](https://platform.openai.com) (for dataset embeddings)

### Setup

```bash
git clone https://github.com/mehdiess8/brickforge.git
cd brickforge

npm install

# Configure environment variables
cp .env.local.example .env.local
# Edit .env.local with your keys

# Apply database migrations
npx supabase db push

# Import the brick structures dataset (~38k rows, ~$0.02 in OpenAI embeddings)
npx tsx scripts/import-dataset.ts

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### LDraw Parts Library

The 3D viewer uses [LDraw](https://www.ldraw.org/) part files for accurate brick rendering. The parts library is not included in the repo due to size. Download and place it in `public/ldraw/`.

## Project Structure

```
src/
  app/
    api/chat/          # AI generation endpoint
    dashboard/         # Design management
    (auth)/            # Login, signup, password reset
  components/
    chat/              # Chat panel, messages, starter prompts
    viewer/            # 3D canvas, toolbar, parts list
    ui/                # Shared UI components (shadcn)
  lib/
    ai/
      agents/          # Designer, Sculptor, Critic, Blueprint Search
      voxel-*.ts       # Voxel grid pipeline
    supabase/          # Database clients
    validation/        # Brick collision, connectivity, stability checks
  stores/              # Zustand state management
  types/               # TypeScript types (LDraw, Voxel)
scripts/
  import-dataset.ts    # One-time StableText2Brick import
supabase/
  migrations/          # Database schema
docs/
  ARCHITECTURE.md      # Design decisions and system overview
```

## Acknowledgments

- [StableText2Brick](https://huggingface.co/datasets/AvaLovelace/StableText2Brick) dataset (MIT License) by AvaLovelace et al.
- [BrickGPT](https://github.com/AvaLovelace1/BrickGPT) — the research that inspired the dataset search approach
- [LDraw](https://www.ldraw.org/) — open standard for LEGO CAD programs
- [Three.js](https://threejs.org/) and [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)

## License

MIT
