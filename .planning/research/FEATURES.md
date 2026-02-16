# Feature Research

**Domain:** AI-powered LEGO instruction generator
**Researched:** 2026-02-16
**Confidence:** MEDIUM

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| 3D Model Viewer | Every LEGO design tool has one (BrickLink Studio, Mecabricks) | MEDIUM | Orbit, zoom, pan controls; Three.js + R3F |
| Real LEGO Parts Library | Users expect actual buildable parts, not generic blocks | HIGH | LDraw library integration, 10k+ parts |
| Step-by-Step Instructions | The core promise — this IS an instruction generator | HIGH | Assembly sequence algorithm, substep grouping |
| Parts/Shopping List | Users need to know what to buy | LOW | Aggregate parts from model, list with quantities |
| PDF Export | Users want to print/share instructions | MEDIUM | Pixel-perfect layout matching LEGO style |
| Save/Load Designs | Basic persistence expectation | LOW | User accounts + database |
| Part Color Selection | LEGO parts come in specific colors | LOW | LDraw/BrickLink color catalog |
| Build Validation | Pieces must actually connect | HIGH | Connection point detection, stability checks |
| Responsive Web UI | Users expect modern web experience | LOW | Standard responsive design |
| Search/Filter Parts | Finding parts in 10k+ library | LOW | Full-text search, category filters |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| AI-Powered Design from Text | No other tool does this — describe it, get a model | VERY HIGH | Core differentiator; LLM + spatial reasoning |
| Conversational Design Iteration | Chat to refine: "make it taller", "add a door" | HIGH | Context-aware AI modifications |
| Auto-Generated Assembly Sequence | No manual step ordering needed | HIGH | Algorithm must find optimal build order |
| Pixel-Perfect PDF Instructions | Match official LEGO quality — the wow factor | HIGH | Callouts, highlighted new pieces, substeps |
| Natural Language Input | No CAD skills needed — anyone can use it | MEDIUM | LLM prompt engineering |
| Design History/Versioning | See how design evolved through chat | MEDIUM | Track each iteration |
| Part Availability Awareness | Warn if parts are rare/expensive | MEDIUM | BrickLink availability data |
| Cost Estimation | Know approximate cost before buying | LOW | BrickLink price data aggregation |
| Difficulty Rating | Auto-assess build complexity for users | LOW | Based on part count, technique complexity |
| Multiple View Angles in PDF | Show build from angles that clarify connections | MEDIUM | Auto camera placement per step |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Photo-to-LEGO Conversion | BrickIt does this | Produces unbuildable models, poor structural integrity | AI text-to-model with validation |
| Arbitrary Custom Parts | Users want unique pieces | Breaks the "real LEGO" promise, can't buy custom parts | Suggest creative use of existing parts |
| Free-form 3D Modeling | CAD users want direct manipulation | Defeats the AI-powered purpose, BrickLink Studio already does this | Chat-based iteration instead |
| Real-time Multiplayer Editing | Collaborative design sounds cool | Conflict resolution on 3D models is extremely hard | Share designs, async collaboration |
| Marketplace for Instructions | Let users sell designs | Moderation burden, IP issues, LEGO trademark concerns | User galleries (free sharing) |
| Physics Simulation | "Will it stand up?" | Computationally expensive, overkill for instructions | Static stability validation |
| Animation/Motion | Show assembly animated | Huge rendering cost, diminishing returns vs step images | Step-by-step static renders |
| Mobile-first Design | Everyone has phones | 3D viewer and PDF gen need desktop-class resources | Responsive web, not mobile-native |

## Feature Dependencies

```
Parts Library (LDraw)
    └──requires──> 3D Rendering (Three.js)
                       └──requires──> Model Viewer (R3F)
                       └──requires──> PDF Renderer (step images)

AI Design Engine
    └──requires──> Parts Library (must know what parts exist)
    └──requires──> Validation Engine (check if design is buildable)

Chat Interface
    └──requires──> AI Design Engine
    └──requires──> Model Viewer (show results)

Assembly Sequence Generator
    └──requires──> Validated Model (structurally sound)
    └──requires──> Connection Graph (how parts connect)

PDF Instruction Generator
    └──requires──> Assembly Sequence
    └──requires──> 3D Rendering (step renders)
    └──requires──> Parts List

User Accounts
    └──enhances──> Save/Load (persistence)
    └──enhances──> Design History
```

## MVP Definition

### Launch With (v1)

- [ ] Chat-based AI design generation — describe what you want, get a model
- [ ] 3D interactive model viewer — rotate, zoom, inspect
- [ ] LDraw parts library integration — real parts with real dimensions
- [ ] Basic structural validation — no floating pieces
- [ ] Auto-generated assembly sequence — step-by-step build order
- [ ] PDF instruction export — LEGO-style layout with step images
- [ ] Parts/shopping list — part numbers, colors, quantities
- [ ] User accounts — save and revisit designs

### Add After Validation (v1.x)

- [ ] Design iteration via chat — "make it taller", "change color"
- [ ] Design versioning/history — undo changes, compare versions
- [ ] Part availability warnings — flag rare/discontinued parts
- [ ] Cost estimation — approximate total from BrickLink prices
- [ ] Multiple PDF styles — compact, detailed, beginner-friendly
- [ ] Design sharing — public URLs for designs

### Future Consideration (v2+)

- [ ] User design gallery — browse community creations
- [ ] Difficulty ratings — auto-assess complexity
- [ ] AR preview — see model in real space
- [ ] Alternative part suggestions — swap unavailable parts
- [ ] Batch PDF generation — multiple designs at once
- [ ] API access — programmatic design generation

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| AI text-to-model | HIGH | VERY HIGH | P0 (core) |
| 3D model viewer | HIGH | MEDIUM | P0 (core) |
| Parts library (LDraw) | HIGH | HIGH | P0 (core) |
| PDF instructions | HIGH | HIGH | P0 (core) |
| Shopping list | HIGH | LOW | P0 (core) |
| User accounts | MEDIUM | LOW | P0 (core) |
| Build validation | HIGH | HIGH | P1 |
| Assembly sequencing | HIGH | HIGH | P1 |
| Chat-based iteration | HIGH | MEDIUM | P1 |
| Design history | MEDIUM | MEDIUM | P2 |
| Part availability | MEDIUM | MEDIUM | P2 |
| Cost estimation | MEDIUM | LOW | P2 |
| Design sharing | MEDIUM | LOW | P2 |
| User gallery | LOW | MEDIUM | P3 |
| AR preview | LOW | HIGH | P3 |

## Competitor Feature Analysis

| Feature | BrickLink Studio | Mecabricks | BrickIt | BrickForge (Ours) |
|---------|-----------------|------------|---------|-------------------|
| 3D Editor | Manual drag-drop CAD | Manual web-based CAD | Camera recognition | AI from text description |
| Parts Library | Complete (BrickLink catalog) | Complete + textures | Limited to detected parts | LDraw library (10k+ parts) |
| Instructions | Manual step creation | No instruction gen | No instructions | Auto-generated from AI model |
| PDF Export | Yes (manual steps) | No (render focus) | No | Yes (auto-generated) |
| Rendering | Built-in + POV-Ray | Blender integration | In-app preview | Three.js in-browser |
| Platform | Desktop (Win/Mac) | Web browser | Mobile app | Web browser |
| AI Features | None | None | Photo recognition only | Full AI design + iteration |
| Learning Curve | Steep (CAD skills needed) | Moderate | None (point camera) | None (describe in words) |
| Target User | AFOL designers | 3D render enthusiasts | Casual builders | Everyone |
| Price | Free | Free + premium | Free + premium | TBD |

## Sources

- [BrickLink Studio review](https://en.softonic.com/articles/bricklink-studio-review-all-about-the-new-lego-digital-designer) — Feature analysis
- [Best LEGO Building Software](https://cada-bricks.com/cs/blogs/lego/best-building-software) — Tool comparison
- [Mecabricks vs BrickLink Studio](https://www.mecabricks.com/en/models/b82xqwMJj1z) — Rendering comparison
- [buildinginstructions.js](https://github.com/LasseD/buildinginstructions.js/) — Instruction generation reference

---
*Feature research for: AI-powered LEGO instruction generator*
*Researched: 2026-02-16*
