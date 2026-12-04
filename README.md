# Stator Designer

**Stator Designer** is an **open-source (MIT) engineering tool for studying motor *bobinage* (rewinding) wiring**, stator slot layouts, and A4 technical diagrams. It runs **100% locally with no external servers, no cloud accounts, and no telemetry** across **Web**, **Desktop (Electron)**, and **Android (Capacitor)**.

> **Upcoming Next Update (Roadmap)**  
> The next update will add an **offline, locally-bundled database of different motor stators and water-pump (*pompe à eau*) wiring specifications**—giving technicians and learners ready-to-study stator geometries and winding presets completely locally with **no external servers**.

---

## Core Capabilities

- **Parametric 2D Stator Drawing**: Configure `Standard Radial`, `Tapered Radial`, and `Semi-Closed Radial` stators, slot counts (`+ Add 1` / `- Remove 1`), and millimeter dimensions (`OD`, `ID`, `Slot Depth`, `Slot Width`, `Core Thickness`) in a pure `1 SVG unit = 1 mm` engine.
- **Bobinage Wiring & Winding Groups**: Connect slots interactively (`Select`, `Connect`, `Pan`, `Measure`), customize wire colors (HEX + 3-phase/single-phase presets), thickness, routing side, and organize connections into color-coded winding groups.
- **Customizable A4 Printing & Exports**: Print or export A4 diagrams (`Portrait` / `Landscape`, `Full` / `Half` / `Third` / `Quarter` / `100% Actual Size 1:1` / `Custom Scale`, 9 placement anchors, 50 mm calibration ruler) plus vector `.svg`, raster `.png`, `.json`, and Desktop A4 `.pdf`.
- **100% Local-First Persistence**: All projects and settings persist locally in `IndexedDB` (and optional local workspace JSON on Desktop) with zero external network dependencies.

---

## Running & Building Locally

```bash
# Install dependencies
npm install
```

### 1. Web App (Standalone Offline or with Local Sync Bridge)
```bash
# Frontend standalone (100% functional offline with IndexedDB)
npm run dev

# Frontend + Local Loopback Sync Server (127.0.0.1:43110)
npm run dev:all

# MCP Server (stdio, optional local AI bridge)
npm run mcp
```

### 2. Desktop App (Electron)
```bash
# Launch Desktop App in development mode
npm run desktop:dev

# Compile production Desktop build (dist/ + dist-electron/)
npm run desktop:build

# Package Linux desktop app via electron-builder
npm run desktop:pack
```

### 3. Android App (Capacitor)
```bash
# Build web bundle and sync assets into android/
npm run android:sync

# Build local debug APK (android/app/build/outputs/apk/debug/app-debug.apk)
npm run android:apk
```

---

## Verification

```bash
npm run typecheck
npm test
npm run build
```

## Repository, Releases & Contact

- **GitHub Repository**: https://github.com/racsou/bobinagedrow
- **Releases (Web, Linux `.AppImage`/`.deb`, Windows `.exe`/`.zip`, Android `.apk`)**: https://github.com/racsou/bobinagedrow/releases
- **Landing Page (React + Tailwind)**: `landing/` (`npm run landing:dev` for local dev on `http://127.0.0.1:5174`, `npm run landing:build` to build `landing/dist/`, and `npm run release:artifacts` to assemble `docs/`)
- **Developer Contact (WhatsApp)**: **Rachid Ali** — `0667068842` ([Chat on WhatsApp](https://wa.me/212667068842)) for questions or feature requests.

## License

Released under the [MIT License](./LICENSE).
