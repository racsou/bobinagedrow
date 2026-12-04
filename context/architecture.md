# Architecture Context

## Stack

| Layer        | Technology                                | Role                                                                 |
| ------------ | ----------------------------------------- | -------------------------------------------------------------------- |
| Frontend     | React 19 + TypeScript + Vite              | Fast local SPA shell, interactive engineering workspace              |
| Styling      | Tailwind CSS + Lucide React               | Minimal technical UI, crisp icons (`#081426` navy, `#0CA3FF` blue)   |
| 2D Drawing   | Pure SVG + TypeScript Geometry Engine     | Mathematically generated top-down stator, slots, wires, dimensions   |
| State        | Zustand + immutable Undo/Redo history     | Canonical active project state, selection, active tool, viewport     |
| Validation   | Zod                                       | Boundary validation for JSON imports, local API payloads, MCP inputs |
| Browser DB   | IndexedDB (`idb`)                         | Offline-first local project & settings storage                       |
| Platform UI  | `src/platform/platformBridge.ts`          | Unified Web / Electron / Android file export & A4 print bridge       |
| Desktop App  | Electron + `electron-builder`             | Native Windows/macOS/Linux desktop app + A4 PDF + local sync server  |
| Android App  | Capacitor (`@capacitor/android`) + PrintPlugin | Native Android APK with touch/pinch canvas, Share export & A4 Print |
| Local API    | Node.js + TypeScript + Express + `ws`     | Localhost sync bridge & disk workspace store (`.stator-designer/`)   |
| MCP Server   | `@modelcontextprotocol/sdk` + Node.js/TS  | Local stdio MCP server exposing validated stator design tools        |
| Testing      | Vitest                                    | Unit & integration tests for geometry, store, A4 layout, API, MCP    |
| Auth         | None                                      | Single-user, local-only application                                  |

## System Boundaries

- `src/types/` — Pure TypeScript data models (`StatorProject`, `StatorConfig`, `Slot`, `WireConnection`, `WindingGroup`, `PrintLayoutConfig`, `AppSettings`). Zero runtime dependencies.
- `src/engine/` — Pure TypeScript math & SVG geometry engine (`statorGeometry.ts`, `slotManagement.ts`, `validation.ts`, `exportSvg.ts`, `connections/wireRouting.ts`). Zero React, Zustand, or DOM dependencies so both the React frontend and Node.js `server/` / `mcp-server/` execute the exact same geometry & validation rules.
- `src/store/` — Zustand application store (`useDesignerStore.ts`) and Undo/Redo history manager (`historyMiddleware.ts`).
- `src/storage/` — Local persistence adapters (`indexedDbAdapter.ts` for browser IndexedDB, `jsonPortability.ts` for Zod-validated JSON import/export, `syncClient.ts` for optional real-time sync with `server/`).
- `src/platform/` — Unified platform bridge (`platformBridge.ts`) routing file downloads/exports and A4 printing cleanly across Web, Electron Desktop, and Capacitor Android.
- `electron/` — Desktop shell (`main.ts`, `preload.cts`) embedding optional `127.0.0.1` sync server (persisting under Electron `userData`), native Save dialogs, and A4 PDF export.
- `android/` — Capacitor Android Gradle project with `StatorPrintPlugin` (`PrintManager` A4 printing/PDF) and native file sharing via `@capacitor/filesystem` + `@capacitor/share`.
- `src/printing/` — Customizable A4 layout math (`a4LayoutEngine.ts`), printable sheet SVG/HTML composition (`PrintSheet.tsx`), `PrintPreviewModal.tsx`, and `@media print` stylesheet (`print.css`).
- `src/components/` — Modular React UI components:
  - `layout/` — `TopToolbar.tsx`, `LeftSidebar.tsx`, `DrawingToolbar.tsx`
  - `stator/` — `StatorCanvas.tsx`, `StatorSvgDiagram.tsx`
  - `slots/` — `SlotLayer.tsx`
  - `connections/` — `WireLayer.tsx`
  - `panels/` — `RightInspector.tsx`, `SlotPropertiesPanel.tsx`, `ConnectionPropertiesPanel.tsx`, `WindingGroupsPanel.tsx`
  - `modals/` — `ProjectManagerModal.tsx`, `SlotShrinkWarningModal.tsx`, `SettingsModal.tsx`
- `server/` — Standalone Node.js + TypeScript local HTTP + WebSocket sync server (`127.0.0.1:43110`) managing `.stator-designer/workspace.json` and broadcasting design updates.
- `mcp-server/` — Standalone local MCP server (`@modelcontextprotocol/sdk`) using `StdioServerTransport`, communicating with `server/` over localhost HTTP (with embedded disk-store fallback if `server/` is not started separately) and validating every tool input with Zod.

## Storage Model

- **IndexedDB (Primary Local Store)**: Stores all saved `StatorProject` records, last active project ID, and `AppSettings` locally inside Web, Desktop (Electron), and Android (Capacitor) so every platform works 100% offline with zero external servers.
- **Desktop UserData & Workspace Disk Store**: Standalone CLI `server/` stores `.stator-designer/workspace.json`; packaged Electron Desktop embeds the optional loopback server using `app.getPath('userData')/stator-workspace`.
- **Android Offline Default**: On Android (`Capacitor.isNativePlatform()`), `autoSyncEnabled` defaults to `false` so no background `127.0.0.1` WebSocket polling runs on mobile devices.
- **Upcoming Local Preset Database (Next Update)**: Will store bundled stator and water-pump wiring presets in pure local TypeScript/JSON/IndexedDB modules with zero external servers.
- **JSON Portability**: Any project can be exported as a versioned `.json` file and imported back after strict Zod validation.
- **Transient UI State**: Viewport zoom/pan, active tool, hover state, selection, and connect-mode source slot live strictly in memory and are never persisted as geometry mutations.

## Auth and Access Model

- No authentication or accounts; single-user local engineering tool.
- Local API server binds strictly to `127.0.0.1` (loopback only).
- Zero cloud requests or telemetry.

## Invariants

1. **Pure Engine Isolation**: `src/engine/` and `src/types/` have zero imports from React, DOM APIs, IndexedDB, or Express.
2. **Single Geometry Source of Truth**: Both the interactive workspace (`StatorCanvas`) and A4 Print Preview (`PrintSheet`) + SVG export consume the exact same geometry output from `src/engine/`.
3. **Stable Slot Identity**: Every slot carries a stable identifier (`slot-1` .. `slot-N`). Increasing `slotCount` preserves existing slots and connections; decreasing `slotCount` never silently deletes or leaves dangling connections—it requires explicit confirmation or fails with a structured conflict report.
4. **Independent Connections**: Every `WireConnection` is stored independently with valid `fromSlotId` and `toSlotId`. Selecting a slot or wire never deletes another connection.
5. **Color & Group Isolation**: Editing a connection's color affects only that connection; editing a group's color updates group metadata (and optionally new wires) without mutating unrelated wires.
6. **Honest 1:1 Print Claim**: Print Preview never reports `1:1 Actual Size` as verified unless `scale === 1.0` and the full stator OD + printable bounds fit within the chosen A4 paper margins.
7. **Non-Destructive MCP Operations**: MCP tools validate all inputs via Zod, report clear structured errors, and never silently overwrite existing saved projects.
8. **Standalone Usability**: The React application remains completely functional even when `server/` and `mcp-server/` are not running.
