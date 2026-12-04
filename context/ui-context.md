# UI Context

## Theme

**Stator Designer** uses a crisp, high-contrast **technical engineering theme** modeled after CAD drafting sheets and precision workshop instrumentation:
- **Header Chrome**: Deep dark navy (`#081426`) with electric blue (`#0CA3FF`) brand accents.
- **Drawing Workspace**: Pure white (`#FFFFFF`) background for maximum line clarity, color legibility for winding wires, and visual parity with white A4 printouts.
- **Sidebars & Panels**: Clean light-gray engineering surfaces (`#F4F6F9` / `#F8FAFC`) with crisp 1px structural borders (`#E2E8F0`).
- **Minimalism**: Zero decorative gradients, zero unnecessary animations, and maximum canvas real estate.

## Color Tokens

Components must reference semantic CSS custom properties / Tailwind theme tokens defined in `src/index.css` rather than scattering arbitrary colors.

### Brand, Surfaces & Text

| Role                 | CSS Variable        | Value     | Description                                       |
| -------------------- | ------------------- | --------- | ------------------------------------------------- |
| Header Navy          | `--bg-navy`         | `#081426` | Top application bar, primary brand chrome         |
| Electric Blue        | `--accent-blue`     | `#0CA3FF` | Brand highlight, active tools, dimension lines    |
| Electric Blue Hover  | `--accent-blue-dark`| `#0284C7` | Primary button hover, focused borders             |
| Canvas Workspace     | `--bg-canvas`       | `#FFFFFF` | Main 2D SVG drawing surface & A4 paper background |
| App Frame Background | `--bg-app`          | `#EEF2F6` | Outer viewport frame surrounding sidebars/canvas  |
| Panel Surface        | `--bg-panel`        | `#F8FAFC` | Left config sidebar, right inspector, toolbars    |
| Card Surface         | `--bg-card`         | `#FFFFFF` | Grouped sections (`Stator Type`, `Dimensions`)    |
| Subtle Surface       | `--bg-subtle`       | `#F1F5F9` | Hover states, table headers, input backgrounds    |
| Border Default       | `--border-default`  | `#CBD5E1` | Structural borders between panels and cards       |
| Border Subtle        | `--border-subtle`   | `#E2E8F0` | Internal card dividers                            |
| Primary Text         | `--text-primary`    | `#0F172A` | Headings, active labels, millimeter values        |
| Secondary Text       | `--text-secondary`  | `#475569` | Form labels, inspector metadata                   |
| Muted Text           | `--text-muted`      | `#94A3B8` | Hints, disabled controls, subtle grid markers     |
| Danger / Remove      | `--state-danger`    | `#DC2626` | `- Remove 1`, Delete connection/group actions     |
| Warning              | `--state-warning`   | `#D97706` | Geometry feasibility warnings, 1:1 out-of-bounds  |
| Success              | `--state-success`   | `#16A34A` | Sync connected badge, verified 1:1 print badge    |

### Drawing & Slot State Colors

| Role                  | CSS Variable          | Value     | Description                                    |
| --------------------- | --------------------- | --------- | ---------------------------------------------- |
| Stator Outline Stroke | `--draw-outline`      | `#0F172A` | OD and ID concentric circles                   |
| Slot Normal Stroke    | `--slot-stroke`       | `#1E293B` | Unselected stator slot outline                 |
| Slot Normal Fill      | `--slot-fill`         | `#FFFFFF` | Unselected stator slot interior                |
| Slot Hover Fill       | `--slot-hover`        | `#E0F2FE` | Hovered slot highlight                         |
| Slot Selected Fill    | `--slot-selected`     | `#BAE6FD` | Selected slot fill                             |
| Slot Selected Stroke  | `--slot-selected-ring`| `#0CA3FF` | Selected slot highlight border                 |
| Connect Source Fill   | `--slot-source`       | `#FEF08A` | Active origin slot while waiting for target    |
| Dimension & Centerline| `--draw-dimension`    | `#0CA3FF` | Dashed centerlines, OD/ID arrows, center dot   |

### Default Winding Wire Color Presets

Users can select any arbitrary HEX color via color picker or HEX input, plus quick presets matching standard 3-phase & single-phase workshop markings:
- Phase U / Group A Red: `#EF4444`
- Phase V / Group B Blue: `#2563EB`
- Phase W / Group C Green: `#16A34A`
- Start / Aux Orange: `#F97316`
- Run / Main Purple: `#9333EA`
- Common / Neutral Black: `#1E293B`
- Tap / Jumper Amber: `#EAB308`
- Brown / Auxiliary: `#92400E`

## Typography

| Role            | Font Stack                                  | Purpose                                         |
| --------------- | ------------------------------------------- | ----------------------------------------------- |
| UI Sans         | `Inter, system-ui, -apple-system, sans-serif`| Toolbar, sidebar controls, dialogs, notes       |
| Technical Mono  | `JetBrains Mono, ui-monospace, monospace`   | Dimensions (`100 mm`), angles (`15.00°`), HEX   |

## Layout Patterns

- **Application Shell (`h-screen w-screen overflow-hidden flex flex-col`)**:
  - **Top Toolbar (`h-14`, `#081426`)**: Logo (`Stator Designer`), Project actions (`New`, `Open`, `Save`), `Undo` / `Redo`, `Export SVG`, `Export PNG`, `Print A4`, Sync indicator, `Settings`.
  - **Main Three-Pane Workspace (`flex-1 flex min-h-0 relative`)**:
    - **Left Sidebar (`w-72` / 288px on `lg+`, slide-over drawer on `< lg`)**: `Stator Type`, `Slots` (`+ Add 1`, `- Remove 1`, numeric input), `Dimensions (mm)` (`OD`, `ID`, `Slot Depth`, `Slot Width`, derived `Core Thickness`), `Display Options`.
    - **Center Workspace (`flex-1 flex flex-col bg-white relative`)**: Compact top `DrawingToolbar` (`Select`, `Connect`, `Pan`, `Measure`, zoom controls, visibility toggles, `Deselect`) above the interactive `StatorCanvas` SVG viewport with mouse wheel/drag and mobile single-finger pan + two-finger pinch-to-zoom (`touch-action: none`).
    - **Right Inspector (`w-80` / 320px on `lg+`, slide-over drawer on `< lg`)**: Stacked `Design Info` summary + `Selected Slot / Selected Wire` properties panel + `Winding Groups` manager + Legend.
- **Icons**: Lucide React (`strokeWidth={1.75}`, `w-4 h-4` in buttons/toolbars).
- **Print Stylesheet**: `@media print` hides Top Toolbar, Left Sidebar, Right Inspector, and Drawing Toolbar, rendering only the white A4 millimeter sheet.
