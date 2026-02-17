# Phase 2: 3D Viewer - Context

**Gathered:** 2026-02-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Interactive 3D viewer for LEGO models built from real LDraw parts. Users can view, orbit, zoom, and pan around models with accurate geometry, colors, and grid snapping. A curated subset of 500-1000 common parts is loaded. No model editing, no AI generation, no assembly sequencing — those are later phases.

</domain>

<decisions>
## Implementation Decisions

### Viewer look & feel
- LEGO instruction style: light background with subtle grid, reminiscent of official LEGO digital instructions
- Default camera angle: isometric 3/4 view (classic LEGO instruction angle)
- Grid toggle: on/off toggle for the LEGO grid (8mm), hidden by default for clean view
- No ground shadow — model floats cleanly for instruction-manual aesthetic
- Always light viewer — does not follow app dark mode; stays light regardless of theme
- No specific reference product — open to best approach for BrickForge

### Interaction controls
- Left-click drag to orbit (standard OrbitControls behavior)
- No click-to-select on parts — viewer is view-only, no part interaction
- Single reset button that returns to isometric view AND fits model in frame (combined reset + zoom-to-fit)
- Clamped zoom with min/max limits — can't zoom inside model or lose it in space

### Parts display & colors
- No parts library browsing in this phase — viewer renders whatever model it's given, browsing comes with Phase 3
- Full parts list panel: expandable panel listing every part type, quantity, and color in the current model
- No exploded view — model always shows assembled (exploded view deferred to Phase 4)

### Loading & performance
- Target model complexity: medium models (~500 parts) — small house, vehicle, or character
- Online only — no offline caching of parts
- No specific model shown on first visit decision — Claude's discretion

### Claude's Discretion
- Part rendering style (realistic plastic vs flat/matte CAD)
- Stud rendering strategy (full geometry vs simplified at distance)
- Touch gesture support (based on 3D library capabilities)
- Keyboard shortcuts for camera control
- Orbit rotation constraints (whether user can orbit below ground plane)
- Color source (LDraw palette vs BrickLink)
- Edge line rendering on parts
- Transparent/translucent part support
- Parts list panel position (right sidebar vs bottom drawer)
- Parts list cross-highlighting on hover
- Color name display in parts list
- Demo model on first visit
- Parts library loading strategy (pre-bundled vs on-demand CDN)
- Loading indicator style (progress bar vs spinner)
- Error handling for failed model loads
- Frame rate target
- WebGL version requirement
- Viewer layout (full page vs embedded card)
- Fullscreen mode support
- Part curation strategy for the 500-1000 subset

</decisions>

<specifics>
## Specific Ideas

- LEGO instruction aesthetic is the guiding visual principle — light, clean, familiar to builders
- Parts list panel should show real quantities and colors for each part type in the model
- Combined reset button (angle + fit) keeps the toolbar minimal

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-3d-viewer*
*Context gathered: 2026-02-16*
