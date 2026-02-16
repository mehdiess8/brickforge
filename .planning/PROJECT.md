# BrickForge

## What This Is

A web app that turns natural language descriptions into real, buildable LEGO assembly guides. Users describe what they want to build through a collaborative chat with an AI agent, which designs a brick-by-brick model using actual LEGO components. Once the user approves the design, the app generates pixel-perfect step-by-step assembly instructions as a PDF — indistinguishable from official LEGO booklets — along with a complete parts shopping list.

## Core Value

Anyone can describe something they imagine and get a professionally-produced, physically buildable LEGO instruction book with real parts.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Collaborative chat-based design flow where user and AI iterate on a LEGO build
- [ ] AI generates buildable designs grounded in real LEGO components and physics
- [ ] 3D interactive viewer for reviewing and approving designs (rotate, zoom)
- [ ] Pixel-perfect PDF assembly guide matching official LEGO instruction quality (callouts, part highlights, substeps)
- [ ] 2D rendered step-by-step images in the PDF guide
- [ ] Shopping list with part numbers, colors, and quantities for every piece in the build
- [ ] User accounts with saved designs and build history
- [ ] Flexible build complexity from small (10-50 pieces) to large builds
- [ ] Brick library sourced from LDraw/BrickLink with real dimensions, colors, and part numbers

### Out of Scope

- BrickLink marketplace integration / direct purchase links — list-only for v1
- Mobile native app — web-first
- Visual markup / annotation on designs — chat-based iteration only for v1
- Multi-user collaboration on a single design — single-user for v1
- Selling or marketplace for user-created instructions — not a platform play for v1

## Context

- LDraw is the open-source standard for LEGO CAD with a comprehensive parts library (~10,000+ parts with geometry data)
- BrickLink has the definitive part catalog with part numbers, colors, and availability data
- Official LEGO instructions follow a very specific visual language: isometric views, highlighted new pieces per step, part callouts with quantities, substep groupings for complex assemblies
- The AI needs to understand structural integrity — bricks must connect properly, builds must be stable
- Three.js or similar WebGL library likely needed for the 3D interactive viewer
- PDF generation needs high-quality 3D-to-2D rendering pipeline
- Target audience is everyone — from casual builders to LEGO enthusiasts (AFOL community)
- Success metric: output quality that makes people say "I can't believe AI made this"

## Constraints

- **Brick accuracy**: All designs must use real LEGO parts with correct dimensions and connection points
- **Structural validity**: Builds must be physically constructable and stable — no floating pieces
- **Instruction quality**: PDF output must match official LEGO instruction standards (this is the wow factor)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| LDraw/BrickLink as brick data source | Industry standard, comprehensive parts library, real part numbers | — Pending |
| Chat-based design iteration | Simplest UX for broad audience, AI-native interaction | — Pending |
| 3D viewer for review + 2D renders for PDF | Best of both worlds: interactive review, professional output | — Pending |
| Parts list only (no purchase links) | Reduces complexity, BrickLink integration can come later | — Pending |

---
*Last updated: 2026-02-16 after initialization*
