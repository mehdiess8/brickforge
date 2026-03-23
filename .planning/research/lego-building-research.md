# LEGO AI Building Research (2026-02-17)

## Approaches Ranked by Impact

### 1. Two-Stage Voxel Approach (SELECTED - implementing first)
- **Concept**: LLM generates a voxel grid (which cells are filled + colors), then deterministic code converts voxels to optimal brick layout
- **Why**: Separates shape reasoning (LLMs are OK) from spatial placement (LLMs fail at)
- **Key insight**: LLMs exceed 80% on local spatial reasoning but never surpass 50% on global spatial integration
- **Algorithm**: Greedy largest-first brick placement, processing layer by layer bottom-up
- **References**: brickalize (github.com/CreativeMindstorms/brickalize), brickr (brickr.org)

### 2. BrickGPT Token Format
- **Concept**: Use compact `HxW (x,y,z)` text format per brick line instead of JSON
- **Paper**: arxiv.org/abs/2505.05469 (ICCV 2025 Best Paper)
- **Dataset**: huggingface.co/datasets/AvaLovelace/StableText2Brick (47k+ examples)
- **Model**: Fine-tuned LLaMA-3.2-1B on 240k pairs
- **Could try**: Include StableText2Brick examples as few-shot in prompts

### 3. Visualization-of-Thought (VoT) Prompting
- **Concept**: Ask LLM to generate ASCII "mental image" (top-view, side-view) between layers
- **Paper**: arxiv.org/abs/2404.03622 (NeurIPS 2024)
- **Result**: 27% accuracy improvement on spatial tasks, even beats multimodal models
- **Could try**: Add VoT step between layer generations

### 4. Physics-Aware Rollback (vs post-hoc fix)
- **Concept**: During generation, check stability after each brick; if unstable, rollback to before that brick and retry
- **BrickGPT result**: Without rollback 24% stable, with rollback 98.8% stable
- **Could try**: Layer-by-layer validation with rollback instead of full-model retry

### 5. Layer-by-Layer Generation
- **Concept**: Generate one Y-layer at a time with validation between layers
- **Benefit**: Each layer can reference the growing known structure
- **Could combine with**: VoT and rollback approaches

### 6. Few-Shot from StableText2Brick Dataset
- **Concept**: Include 2-5 relevant example models matched by category in the prompt
- **Dataset**: 47k+ examples with captions, in compact brick format
- **Could try**: Category matching (car prompt → car examples, house → house examples)

---

## Key Tools & Resources

| Resource | URL | Use Case |
|---|---|---|
| BrickGPT | github.com/AvaLovelace1/BrickGPT | Reference implementation, dataset |
| StableText2Brick | huggingface.co/datasets/AvaLovelace/StableText2Brick | Few-shot examples |
| brickalize | github.com/CreativeMindstorms/brickalize | Python STL→voxel→brick pipeline |
| brickr | brickr.org | R package, bricks_from_coords() |
| Rebrickable CSV | rebrickable.com/downloads/ | Complete parts + colors catalog |
| LDraw OMR | library.ldraw.org/omr | Reference models in LDraw format |
| node-ldraw | npmjs.com/package/ldraw | JS LDraw parser |
| Online Legolizer | drububu.com/miscellaneous/legolizer/ | Quick 3D→LEGO validation |

## Microscale Design Principles (for prompt engineering)

1. **Silhouette first** — outline communicates the object at small scale, not detail
2. **3 features max** — for 10-30 bricks, represent only the 3 most distinctive features
3. **Color before shape** — color blocking defines major features; color changes = structure
4. **Proportion accuracy** — correct width/height/depth ratio matters more than detail
5. **Suggest, don't build** — recessed dark area implies a door without building one
6. **Symmetry is cheap** — symmetric builds read as intentional; asymmetry reads as error

## SNOT Techniques (Studs Not On Top)
- Headlight brick (4070): 90-degree stud redirect
- Bracket plates: perpendicular walls
- Jumper plates: half-stud (10 LDU) offset
- Key parts: cheese slopes, grille tiles, 1x1 rounds

## Academic Papers
- BrickGPT (ICCV 2025): arxiv.org/abs/2505.05469
- VoT prompting (NeurIPS 2024): arxiv.org/abs/2404.03622
- Legolization (SIGGRAPH Asia 2015): dl.acm.org/doi/10.1145/2816795.2818091
- Legolizer multi-height (ACM CGI 2017): dl.acm.org/doi/10.1145/3095140.3095180
- LLM spatial reasoning survey (IJCAI 2025): arxiv.org/abs/2504.05786
- LEGO Sketch Art (ACM TOG 2023): dl.acm.org/doi/10.1145/3618306
- Graph-based LEGO generation (NeurIPS 2020 workshop): ml4eng.github.io/camera_readys/55.pdf
