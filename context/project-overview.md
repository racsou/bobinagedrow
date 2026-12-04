# Stator Designer

## Overview

**Stator Designer** is an **open-source (MIT) local-first 2D engineering drawing, bobinage wiring study, winding planning, and A4 printing application** for electric motor and water-pump rewinding technicians, apprentices, and students. It helps users study motor *bobinage* (rewinding) wiring diagrams, design parametric stator laminations in 2D, inspect and select individual stator slots, draw and color-code slot-to-slot winding wire connections, organize connections into winding groups, and print accurate stator diagrams on A4 paper for manual winding study or bench work.

This is a precision 2D engineering learning and drawing tool—not a 3D CAD suite. It runs **100% locally** across **Web, Desktop (Electron), and Android (Capacitor)** with **zero external servers**, no cloud hosting, no user accounts, and no telemetry.

## Upcoming Next Update (Roadmap)

- **Local Stator & Water-Pump Wiring Database**: The next planned update will ship a **locally-bundled offline database of different motor stators and water-pump (*pompe à eau*) winding specifications** (slot counts, physical dimensions, pole/phase layouts, and reference wiring schemes) so technicians and learners can load, inspect, and study real-world stator and water-pump bobinage templates completely locally with **no external servers**.

## Goals

1. A technician can configure stator geometry (`Standard Radial`, `Tapered Radial`, `Semi-Closed Radial`), slot count, and millimeter dimensions (`OD`, `ID`, `Slot Depth`, `Slot Width`, `Core Thickness`) and immediately see a mathematically accurate 2D SVG diagram.
2. Every stator slot has a stable identifier and is independently selectable (single or multi-select) with clear visual highlighting and property inspection.
3. Users can interactively connect slots with curved, readable SVG winding-wire paths, customize each wire's color (picker, HEX, presets), thickness, type, and label, and organize wires into color-coded winding groups with per-group visibility toggles.
4. Users can customize A4 printouts (`Portrait` / `Landscape`, `Full` / `Half` / `Third` / `Quarter` / `100% Actual Size` / `Custom Scale`, and placement anchors such as `Left`, `Right`, `Middle`, `Top`, `Bottom`, and corners) with optional technical annotations, slot details, calculations, notes, and a 50 mm verification calibration bar.
5. Projects persist locally in `IndexedDB`, support portable `.json` import/export, and export cleanly to `.svg` and `.png`.
6. A separate local **Model Context Protocol (MCP)** server exposes the stator design engine to compatible AI agents via validated tools synchronized through a local Node.js API, while keeping the web app 100% usable standalone without an MCP client or backend connected.

## Core User Flow

1. User opens Stator Designer (no sign-in; runs locally).
2. User creates a new stator or opens a saved project from IndexedDB / JSON file.
3. User sets stator type, number of slots (`+ Add 1`, `- Remove 1`, or direct input), and dimensions (`OD`, `ID`, `Slot Depth`, `Slot Width`).
4. User switches to `Select` or `Connect` tool, clicks slots to inspect or connect slot-to-slot winding wires (e.g., Slot 1 → Slot 7), and assigns colors and winding groups (`Group A — Red`, `Group B — Blue`, `Group C — Green`).
5. User toggles centerlines, slot numbers, dimensions, slot angles, connection labels, or individual winding groups, and uses the `Measure` tool or pan/zoom controls to study the layout.
6. User opens **Print Preview**, picks A4 orientation, stator size on page (`Full`, `Half`, `Third`, `100% Actual Size`), placement (`Left`, `Right`, `Middle`, `Bottom`, etc.), and printable blocks, then prints on A4 paper or exports SVG/PNG/JSON.
7. Optionally, an external AI agent connects via the local MCP server to inspect or modify the live stator design safely.

## Features

### Stator Configuration & Parametric 2D SVG Engine
- Extensible stator types (`Standard Radial Slots`, `Tapered Radial Slots`, `Semi-Closed Radial Slots`).
- Exact angular spacing (`360° / slotCount`, e.g., `15.00°` for 24 slots), default Slot 1 at 12 o'clock clockwise (configurable in Settings).
- Real-time millimeter geometry validation (`ID < OD`, slot depth within wall thickness, non-overlapping slot width).
- SVG diagram with outer circle, inner bore circle, individual slot paths, slot numbers, center point, optional centerlines, dimensions, and slot angles.

### Interactive Slot Selection & Workspace Tools
- Tools: `Select`, `Connect`, `Pan`, `Measure`, plus `Zoom In`, `Zoom Out`, `Reset View`, `Deselect`, and visibility toggles.
- Single-slot and multi-slot (`Shift`/`Ctrl+Click`) selection, empty-space deselection, `Escape` to cancel active selection or connection mode.
- Undo / Redo history across all drawing and configuration mutations.

### Slot-to-Slot Wire Connections & Winding Groups
- Independent `WireConnection` objects referencing stable slot IDs (`fromSlotId`, `toSlotId`).
- Safe slot-count reduction: warns explicitly and lists affected connections before removing slots; never silently leaves dangling connections.
- Curved SVG Bezier/arc wire routing with automatic lane separation so overlapping connections remain legible without hiding slots.
- Winding groups with group name, default color, visibility toggle, connected slots/wires summary, and safe delete options.

### Customizable A4 Printing & Exports
- Dedicated A4 Print Preview (`210×297 mm` Portrait / `297×210 mm` Landscape) on pure white paper.
- Customizable page size (`Full`, `Half`, `Third`, `Quarter`, `100% Actual Size`, `Custom Scale`) and placement anchor (`Center`, `Left`, `Right`, `Top`, `Bottom`, corners, plus X/Y mm fine offset).
- Verified 1:1 scale indicator (only claims 1:1 when `scale === 1` and geometry physically fits printable bounds) + optional 50 mm calibration ruler.
- Print presets for technical header, specifications table, slot detail diagram, calculations, and handwritten notes space.
- Vector `.svg`, raster `.png`, and `.json` exports.

### Local Storage, Local Sync API & MCP Server
- Offline-first browser persistence in `IndexedDB`.
- Local Node.js + TypeScript REST & WebSocket server bound strictly to `127.0.0.1` for live multi-client/MCP state sync.
- Separate official `@modelcontextprotocol/sdk` server (`mcp-server/`) with Zod-validated tools (`get_current_design`, `create_stator`, `update_stator_dimensions`, `set_slot_count`, `get_slot_details`, `create_connection`, `delete_connection`, `update_connection_color`, `create_winding_group`, `get_winding_groups`, `export_design`).

## Scope

### In Scope
- Open-source (MIT) 2D parametric stator drawing, interactive slot selection, bobinage wire connections, winding groups, measurement tool, SVG/PNG/JSON/PDF export, customizable A4 Print Preview, local IndexedDB storage, Web SPA, Desktop App (Electron), Android App (Capacitor), optional local Node.js loopback sync API, and local MCP server.
- Upcoming local offline catalog/database of motor stators and water-pump wiring presets (next update).

### Out of Scope
- 3D CAD modeling, finite-element magnetic/thermal simulation, user accounts, cloud storage, or remote telemetry.

## Success Criteria

1. Parameter changes (`slotCount`, `OD`, `ID`, `slotDepth`, `slotWidth`, `statorType`) regenerate the SVG diagram immediately with accurate radial math.
2. Individual slots can be selected, multi-selected, deselected via empty click / Deselect button / `Escape`, and connected via Connect mode.
3. Multiple independent wires and winding groups can be created, colored, thickened, toggled, and deleted without silently affecting other objects.
4. Shrinking slot count warns when existing connections would become invalid instead of silently dropping or corrupting them.
5. A4 Print Preview supports Portrait/Landscape, Full/Half/Third/Quarter/1:1/Custom sizing, Left/Right/Middle/Top/Bottom placement, clean `@media print` output without UI chrome, and honest 1:1 verification.
6. Projects save/open/rename/duplicate/delete in IndexedDB and round-trip cleanly via JSON export/import.
7. The MCP server validates all tool inputs, synchronizes with the local API, reports clear errors, and never silently overwrites projects.
