# AI Workflow Rules

## Approach

Build **Stator Designer** incrementally using a spec-driven workflow grounded in the `context/` specification files. Every module must satisfy the architecture boundaries in `context/architecture.md` and the coding rules in `context/code-standards.md`.

## Delivery Phases

- **Phase 0 — Context Alignment**: Author and verify all 8 `context/*.md` specifications.
- **Phase 1 — Core Types & Geometry Engine**: Scaffold Vite + React + TypeScript + Tailwind, define `src/types/`, and implement pure mathematical SVG geometry, slot management, wire routing, and validation in `src/engine/` with unit tests.
- **Phase 2 — State Store, Interactive Canvas, Selection, Wires & Groups**: Build Zustand store with undo/redo, `#081426`/`#0CA3FF` top toolbar, left parametric sidebar, drawing toolbar, interactive pan/zoom/measure SVG workspace, individual slot selection, slot-to-slot curved wire connections, and winding groups panel.
- **Phase 3 — Customizable A4 Print System & Exports**: Build `src/printing/` with A4 Portrait/Landscape, customizable stator size (`Full`, `Half`, `Third`, `Quarter`, `100% Actual Size`, `Custom Scale`), placement anchors (`Center`, `Left`, `Right`, `Top`, `Bottom`, corners, X/Y mm offsets), technical template blocks, 50 mm verification bar, `@media print` stylesheet, SVG export, and PNG export.
- **Phase 4 — Persistence, Local API & MCP Server**: Implement `IndexedDB` + `.json` import/export (`src/storage/`), local Node.js REST/WebSocket sync server (`server/`), and official `@modelcontextprotocol/sdk` stdio server (`mcp-server/`) with validation and integration tests.
- **Phase 5 — Open-Source Desktop (Electron) & Android (Capacitor) Apps**: Add MIT `LICENSE`, responsive mobile drawers & touch/pinch gestures, unified `src/platform/` bridge, Electron desktop app (`electron/`), and Capacitor Android app (`android/`) with native A4 `PrintManager` & Share/Export.
- **Phase 6 (Planned Next Update) — Local Stator & Water-Pump Wiring Database**: Add an offline, locally-bundled database of motor stator geometries and water-pump (*pompe à eau*) bobinage wiring presets with zero external servers.

## Scoping Rules

- Work cleanly along system boundaries: keep pure geometry (`src/engine/`) independent of React UI (`src/components/`) and keep `mcp-server/` decoupled from `src/components/`.
- Verify each phase before advancing (`tsc --noEmit`, `vitest run`, `npm run build`).
- Never leave placeholder or mocked behavior in production source files; test doubles belong strictly in `tests/`.

## Handling Missing or Ambiguous Requirements

- Resolve design questions against `context/project-overview.md` and `context/architecture.md` first.
- If a new limitation or ambiguity is discovered during implementation, log it in `context/progress-tracker.md` and advise the user proactively.

## Keeping Docs in Sync

Update `context/progress-tracker.md` after each completed phase, and update `architecture.md`, `ui-context.md`, or `code-standards.md` whenever system boundaries, tokens, or invariants evolve.

## Quality Gate Checklist Before Completion

1. `npx tsc --noEmit` passes with zero errors across frontend, `server/`, and `mcp-server/`.
2. `npx vitest run` passes all geometry, slot-safety, wire-routing, A4-layout, storage, API, and MCP tool tests.
3. `npm run build` succeeds cleanly.
4. Interactive UI flows and A4 Print Preview are verified in a real browser.
5. `context/progress-tracker.md` reflects the exact verified state.
