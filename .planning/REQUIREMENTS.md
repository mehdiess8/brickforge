# Requirements: BrickForge

**Defined:** 2026-02-16
**Core Value:** Anyone can describe something they imagine and get a professionally-produced, physically buildable LEGO instruction book with real parts.

## v1 Requirements

### 3D Rendering & Parts

- [ ] **VIEW-01**: User can view LEGO model in interactive 3D viewer with orbit, zoom, and pan controls
- [ ] **VIEW-02**: User can see models built from real LDraw parts library with accurate dimensions
- [ ] **VIEW-03**: User can select part colors from the real LEGO color palette available for each part

### AI Design

- [ ] **DESIGN-01**: User can describe what they want to build in natural language and receive an AI-generated LEGO model
- [ ] **DESIGN-02**: AI-generated models are validated for structural integrity (no floating pieces, valid connections)
- [ ] **DESIGN-03**: User can iterate on the design through chat ("make it taller", "add a door", "change the color")
- [ ] **DESIGN-04**: User can view design history and undo/redo changes made through chat

### Instructions & Export

- [ ] **INST-01**: App auto-generates assembly sequence (step-by-step build order) from validated model
- [ ] **INST-02**: User can export pixel-perfect PDF instructions matching official LEGO instruction quality (callouts, highlighted new pieces, substeps)
- [ ] **INST-03**: User can view and export a shopping list with part numbers, colors, and quantities

### User Management

- [ ] **USER-01**: User can create an account with email and password
- [ ] **USER-02**: User can save designs to their account and access them later
- [ ] **USER-03**: User session persists across browser refresh

## v2 Requirements

### Enhanced Features

- **SHARE-01**: User can share designs via public URLs
- **SHARE-02**: User can browse a gallery of community designs
- **AVAIL-01**: User receives warnings when parts are rare or discontinued
- **COST-01**: User can see estimated cost for all parts in the build
- **DIFF-01**: App auto-rates build difficulty (simple/moderate/complex)
- **PDF-01**: User can choose between PDF styles (compact, detailed, beginner-friendly)

### Search & Discovery

- **SEARCH-01**: User can search and filter parts library by name, category, or color
- **SEARCH-02**: User can browse designs by category (vehicles, buildings, animals, etc.)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Photo-to-LEGO conversion | Produces unbuildable models with poor structural integrity |
| Custom/non-LEGO parts | Breaks the "real buildable LEGO" promise |
| Free-form 3D CAD editing | Defeats the AI-powered purpose; BrickLink Studio already does this |
| Real-time multiplayer editing | Conflict resolution on 3D models is extremely hard |
| Marketplace for selling instructions | Moderation burden, IP/trademark concerns |
| BrickLink purchase links | Adds complexity; list-only for v1 |
| Mobile native app | Web-first; 3D viewer needs desktop-class resources |
| Physics simulation | Computationally expensive; static validation is sufficient |
| Animation of assembly | Huge rendering cost; static step images are sufficient |
| OAuth providers (Google, GitHub) | Email/password sufficient for v1 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| USER-01 | Phase 1 | Pending |
| USER-02 | Phase 1 | Pending |
| USER-03 | Phase 1 | Pending |
| VIEW-01 | Phase 2 | Pending |
| VIEW-02 | Phase 2 | Pending |
| VIEW-03 | Phase 2 | Pending |
| DESIGN-01 | Phase 3 | Pending |
| DESIGN-02 | Phase 3 | Pending |
| DESIGN-03 | Phase 3 | Pending |
| DESIGN-04 | Phase 3 | Pending |
| INST-01 | Phase 4 | Pending |
| INST-02 | Phase 5 | Pending |
| INST-03 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 13 total
- Mapped to phases: 13
- Unmapped: 0

---
*Requirements defined: 2026-02-16*
*Last updated: 2026-02-16 after roadmap creation*
