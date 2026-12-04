# Curated Repository Sources & Open-Source Stack

This document catalogs the vetted, permissively licensed packages used in **Stator Designer**. Because Stator Designer renders mathematically generated parametric polar/radial 2D stator diagrams in pure SVG (`1 SVG unit = 1 mm`), core geometry and wire routing are implemented directly in pure TypeScript (`src/engine/`) rather than wrapping heavy node-graph libraries.

---

## Package Stack Summary

| Domain                  | Package                                | License | Role in Stator Designer                                                    |
| ----------------------- | -------------------------------------- | ------- | -------------------------------------------------------------------------- |
| **UI Framework**        | `react` / `react-dom`                  | MIT     | Component UI shell, reactive SVG rendering, Print Preview                  |
| **Build & Dev Tooling** | `vite` + `typescript`                  | MIT / Apache-2.0 | Fast local bundling and strict static type checking                 |
| **Styling**             | `tailwindcss`                          | MIT     | Utility-first styling with CSS custom property tokens                      |
| **Icons**               | `lucide-react`                         | ISC     | Crisp 1.75px technical toolbar & inspector icons                           |
| **State Management**    | `zustand`                              | MIT     | Lightweight canonical design store with Undo/Redo snapshot history         |
| **Schema Validation**   | `zod`                                  | MIT     | Strict runtime validation for JSON import/export, API payloads, MCP tools  |
| **Browser Persistence** | `idb`                                  | ISC     | Clean Promise/TypeScript wrapper around browser `IndexedDB`                |
| **Local Sync Server**   | `express` + `ws` + `cors`              | MIT     | Localhost (`127.0.0.1`) REST API & WebSocket real-time state sync          |
| **Desktop App Shell**   | `electron` + `electron-builder`        | MIT     | Cross-platform local Desktop app, native file dialogs, A4 PDF export       |
| **Android App Shell**   | `@capacitor/core`, `@capacitor/android`, `@capacitor/filesystem`, `@capacitor/share` | MIT | Native Android APK wrapper, file sharing/export, Android PrintManager bridge |
| **MCP Integration**     | `@modelcontextprotocol/sdk`            | MIT     | Official Model Context Protocol TypeScript SDK (`McpServer`, `StdioServerTransport`) |
| **Testing**             | `vitest`                               | MIT     | Fast unit & integration testing for pure engine, A4 math, API, and MCP     |

---

## Licensing & Compliance Invariants

1. **Permissive Licenses Only (MIT Root License)**: Stator Designer is licensed under the MIT License (`LICENSE`). All runtime and development dependencies use MIT, ISC, or Apache-2.0 licenses.
2. **Zero Copyleft Contamination**: No GPL, AGPL, or LGPL libraries are included.
3. **Pure Math Ownership**: All stator polar slot geometry, core thickness validation, curved Bezier/arc wire lane routing, and A4 millimeter layout calculations are original pure TypeScript modules under `src/engine/` and `src/printing/`.
