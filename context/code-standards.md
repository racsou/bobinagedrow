# Code Standards

## General Principles

1. **Local-First, Open-Source & Zero Mock Policy**: Stator Designer is an MIT-licensed open-source tool for studying bobinage wiring. It runs completely locally across Web, Desktop (Electron), and Android (Capacitor) with real IndexedDB persistence, real SVG/PNG/PDF generation, real native share/print bridges, and zero external servers. Never ship simulated or stubbed behavior in production application paths.
2. **Single Responsibility Principle (SRP)**: Keep every file focused on a single responsibility. Never create monolithic files mixing geometry math, state mutations, persistence, and UI rendering.
3. **Pure Engine Boundary**: `src/engine/` and `src/types/` must contain zero dependencies on React, browser DOM (`window`, `document`), IndexedDB, or Express. They must run identically in browser, Node.js (`server/`, `mcp-server/`), and Vitest.
4. **Canonical Project State**: `StatorProject` is the single source of truth. The interactive canvas, SVG export, PNG export, A4 Print Preview, local API, and MCP server all read and mutate the same canonical data model.
5. **Fail-Fast Boundary Validation**: Enable TypeScript `strict: true` (`noImplicitAny: true`, `strictNullChecks: true`). Never use `any`. Validate every external input (JSON project imports, HTTP API requests, MCP tool arguments) using `zod` schemas.

## TypeScript Conventions

- Prefer `interface` for extensible structural contracts (`StatorGeometryGenerator`, `StorageAdapter`) and `type` for discriminated unions and domain aliases (`StatorType`, `DrawingTool`, `PageSizePreset`, `PagePlacement`).
- Use explicit branded or semantic string IDs (`SlotId`, `ConnectionId`, `GroupId`, `ProjectId`).
- Keep functions short, pure where possible, with early returns and shallow nesting.
- Write concise JSDoc/docstrings on exported functions, geometry formulas, and public interfaces.

## React & State Conventions

- **State Separation**:
  - Domain state (`project`, undo/redo snapshots) lives in `src/store/useDesignerStore.ts` via `historyMiddleware.ts`.
  - Ephemeral interaction state (`activeTool`, `selectedSlotIds`, `selectedConnectionId`, `connectSourceSlotId`, `viewport`, `measurePoints`) stays separate from undoable project mutations so panning/zooming/selecting never pollutes the Undo stack.
- **SVG Precision**:
  - Represent stator coordinates in **millimeters** centered at `(0, 0)` inside the SVG coordinate system so `1 SVG unit = 1 mm`. This guarantees exact geometric parity across interactive zoom, SVG export, and A4 physical millimeter printing.
  - Render wire connections in a dedicated SVG layer above slots/core outline without obscuring slot hit targets or slot numbers.

## Safe Data & Interaction Invariants

- Never silently delete `WireConnection` records when `slotCount` decreases; compute affected connections first via `analyzeSlotCountChange()` and require explicit user confirmation (UI modal) or explicit confirmation flag (API/MCP).
- Never mutate a project in place inside undoable actions; produce clean immutable updates so `Undo` and `Redo` restore exact snapshots.
- Escape key and clicking empty canvas space must always clear active selection and exit active `Connect` origin selection cleanly.

## File Organization

- `src/types/` — Pure TypeScript domain, print, and tool types + Zod schemas
- `src/engine/` — Pure geometry math, slot management, validation, SVG serializer, `connections/wireRouting.ts`
- `src/store/` — Zustand store and undo/redo history middleware
- `src/storage/` — IndexedDB adapter, JSON import/export, optional local sync client
- `src/platform/` — Unified platform bridge (`platformBridge.ts`) for Web, Electron Desktop, and Capacitor Android
- `src/printing/` — A4 millimeter layout math, Print Preview modal, printable sheet component, `@media print` CSS
- `src/components/` — Modular React components (`layout/`, `stator/`, `slots/`, `connections/`, `panels/`, `modals/`)
- `electron/` — Electron Desktop main process, preload bridge, and `electron-builder` packaging
- `android/` — Capacitor Android Gradle project and native `StatorPrintPlugin`
- `server/` — Local Node.js + TypeScript REST & WebSocket sync server
- `mcp-server/` — Official `@modelcontextprotocol/sdk` server & configuration docs
- `tests/` — Vitest unit and integration test suites
