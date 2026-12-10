# PINN-Cal — Phase 3: Application Shell Specification

**Project:** PINN-Cal (Physics-Informed Neural Network Calibration)  
**Branch:** `v4-integration` (Base commit: `f8b8119 feat: integrate V4 PINN diagnostic decomposition`)  
**Scope:** Phase 3 application workbench shell (`AppShell.tsx`, `TopStatusBar.tsx`, `Sidebar.tsx`, `BottomStatusBar.tsx`, `.ds-shell-*` layout tokens/rules). Individual page interiors, `App.tsx` routing logic, `types/api.ts`, Zustand store behavior, scientific logic, and Python backend files remain untouched.

---

## 1. Final Shell Layout

The workbench shell (`frontend/src/components/layout/AppShell.tsx`, styled via `.ds-shell-*` in `frontend/src/styles/design-system.css`) adopts a desktop simulation environment frame (ANSYS HFSS / CST Studio Suite / MATLAB style):

```text
+-----------------------------------------------------------------------------+
| TopStatusBar (44px sticky header, role="banner")                             |
| [Menu <1024px] [P★] PINN-Cal V4 | Workspace: ... | 64E · 28 GHz · Target    |
| [BACKEND] [PINN-Cal V4 33,088 PARAMS] [CUDA ACCEL] [How it Works] [Theme][FR]|
+----------------------+------------------------------------------------------+
| Sidebar              | Central Workspace (<main role="main">)               |
| (224px sticky rail,  |                                                      |
|  drawer < 1024px)    |  - Neutral light canvas (--ds-bg-workspace: #F5F7F9) |
|                      |  - Preserves .app-page-content (max-width 1520px)    |
|  Project Tree:       |  - No nested scroll container; fluid width so Plotly  |
|   01 Overview        |    charts and 64-element ULA do not clip             |
|   02 Live Array      |  - Global fault banner rendered outside Dashboard     |
|      └ PINN V4 Diag. |                                                      |
|   03 Calibration     |  (Right Inspector omitted in Phase 3 — no dummy pane; |
|   04 Beam Lab        |   reserved for Phase 4 ElementInspector docking)     |
|   05 Robustness      |                                                      |
|   06 Research        |                                                      |
|   07 System          |                                                      |
|                      |                                                      |
|  Assistant & Runtime |                                                      |
+----------------------+------------------------------------------------------+
| BottomStatusBar (26px sticky footer, role="contentinfo")                    |
| Backend: Online/Offline | Model: ... | Sim: ... | Selected Element: ... [FR]|
+-----------------------------------------------------------------------------+
```

- **Zero Remounting Overhead:** `AppShell` wraps the conditional route outputs in `App.tsx`, so switching views preserves `AppShell`, `TopStatusBar`, `Sidebar`, and `BottomStatusBar` instances without remounting or re-triggering the 15s `loadSystemStatus()` timer.
- **Zero Fake Right Inspector:** Because `ElementInspector` currently renders inside `Dashboard.tsx`, no empty or duplicate right inspector panel is mounted in `AppShell`. The central workspace remains fluid across the full remaining width.

---

## 2. Shell Component Implementation

### A. Top Application Header (`TopStatusBar.tsx` — `44px`)
- **Height & Framing:** `--ds-header-height: 44px` sticky full-width header (`#FFFFFF` background, `1px solid #D4DCE5` bottom border).
- **Identity & Context:** Compact `P★` badge, `PINN-Cal`, `V4`, subtitle (`Physics-Informed Neural Calibration`), active workspace indicator (`Workspace: <ActiveView title>`), and live aperture strip (`{num_elements} ELEMENTS · {GHz} mmWAVE · {spacing}λ · Target {deg}`).
- **Live Telemetry Chips:** Real Zustand values for `BACKEND` (`ONLINE` / `OFFLINE`), `PINN-Cal V4` (`{trainable_parameters} PARAMS`), and `CUDA ACCEL` (`ONLINE` / `CPU MODE`), removing the prior hardcoded `'NVIDIA GTX 1650'` fallback string in favor of real runtime state (`CUDA Device` / `CPU Mode`).
- **Existing Actions & Mascot:** `How it Works` modal button (`setIsHowItWorksOpen(true)`), `ThemeToggle`, and a compact `xs` (`20px`) `FrankyMascot` (`placement="header"`).

### B. Left Project Navigation (`Sidebar.tsx` / `SideNavigation.tsx` — `224px`)
- Replaced large promotional cards with an organized Project Tree grouped under **Project**, **Simulation & Array**, and **Verification & Runtime**.
- Preserves `<nav role="navigation" aria-label="Main Navigation">` and `SideNavigation.tsx` re-export compatibility.
- Replaces the `686.94 kB` `franky.jpg` portrait card (dropping `franky-BCXh8fXV.jpg` from the production Vite bundle) with a compact **Assistant Control** row (`FrankyMascot` `xs` + `Toggle Super Presentation Mode` button) and a compact **System Runtime** box (without fake GPU fallback names).

### C. Central Workspace (`AppShell.tsx`)
- `<main className="ds-shell-main" role="main">` hosts `<div className="ds-shell-workspace app-page-content">` with `--ds-bg-workspace: #F5F7F9`.
- Avoids internal `overflow: hidden` or nested scrollboxes so Plotly plots and the 64-element antenna array scale without clipping.
- Uses Phase 2 `EngineeringNotice` (`tone="error"`) for global simulation errors when outside `simulation`/`dashboard`.

### D. Bottom Status Bar (`BottomStatusBar.tsx` — `26px`)
- Fixed/sticky `26px` footer (`role="contentinfo"`, `--ds-bg-toolbar: #F0F4F8`) reading strictly from live Zustand state (zero extra API polling or mock defaults):
  - **Backend:** `Checking` | `Online` | `Offline` (from `health`)
  - **Model:** `${model_name} v${version} (Loaded | Not Loaded)` | `V4 Loaded` | `Unavailable` | `Unknown` (from `modelStatus` / `health`)
  - **Sim:** `Ready (Idle)` | `Computing…` | `Complete (PINN V4 | Analytical Fallback)` | `Fault` (from `simulateState` / `simulationResult.pinn_available`)
  - **Selected Element:** `#{selectedElement + 1} / {config.num_elements}` or `None`
  - **Franky Status Indicator:** `xs` (`20px`) `FrankyMascot` (`placement="status"`) reflecting solver state (`ready`, `computing`, `complete`, `warning`, `error`).

---

## 3. Navigation Mappings & Documented Discrepancy

| Tree Item | Label in Project Tree | Target `ActiveView` | Page Rendered (`App.tsx`) | Notes |
|---|---|---|---|---|
| `01` | Overview | `'overview'` | `OverviewPage` | Direct 1:1 mapping |
| `02` | Live Array & Inspector | `'simulation'` (alias `'dashboard'`) | `Dashboard` | Fixed legacy `Sidebar.tsx` bug where `'dashboard'` highlighted `'overview'` instead of `'simulation'` |
| `02 → sub-node` | **PINN V4 Diagnostics** | `'simulation'` (scrolls `.pinn-detector-section` if mounted) | `PinnDetectorFlow` inside `Dashboard` | **Documented discrepancy** (see below) |
| `03` | Calibration Console | `'calibration'` | `CalibrationExplorer` | Direct 1:1 mapping |
| `04` | Beam Restoration Lab | `'beam'` | `BeamLab` | Direct 1:1 mapping |
| `05` | Robustness Lab | `'robustness'` | `RobustnessLab` | Direct 1:1 mapping |
| `06` | Research & Benchmarks | `'research'` | `ResearchStatus` | Direct 1:1 mapping |
| `07` | System & Diagnostics | `'system'` | `SystemStatusPage` | Direct 1:1 mapping |

**Discrepancy Resolution (`PINN V4 Diagnostics`):**  
`frontend/src/types/api.ts` defines 7 distinct views (`overview`, `simulation`/`dashboard`, `calibration`, `beam`, `robustness`, `research`, `system`). `PinnDetectorFlow` currently lives as a section inside `Dashboard.tsx` (`simulation`). Rather than inventing an 8th route or altering `types/api.ts`, **PINN V4 Diagnostics** appears in the Project Tree as a child branch under `02 Live Array & Inspector`, switching cleanly to `'simulation'` and scrolling smoothly to `.pinn-detector-section` when present.

---

## 4. Franky Placement (Phase 3 Placeholder Mode)

All Phase 3 placements render `FrankyMascot` (`size="xs"`, `20px`, `data-asset-status="placeholder"`), keeping final transparent artwork queued for Phase 7:
1. **Top Header (`placement="header"`):** Dynamic expression reflecting solver/health state.
2. **Sidebar Assistant Control (`placement="assistant"`):** Paired with the `SUPER MODE` standby/active toggle.
3. **Bottom Status Bar (`placement="status"`):** Compact solver state companion (`ready` / `computing` / `complete` / `warning` / `error`).

---

## 5. Responsive Behaviour

- **Desktop (`>= 1280px`):** Sticky `44px` top header, docked `224px` left Project Tree (`height: calc(100vh - 70px)`), fluid workspace up to `1520px`, sticky `26px` bottom status bar.
- **Compact Laptop (`1024px – 1279px`):** Subtitle `"Physics-Informed Neural Calibration"` hides in header to preserve horizontal room for status chips; workspace padding tightens cleanly (`12px` / `16px`).
- **Tablet & Narrow (`< 1024px`):** Sidebar becomes an off-canvas slide drawer (`mobile-open` with backdrop overlay and Escape key dismissal), revealed by the `☰` header trigger; header and status bar allow clean multi-row wrapping (`height: auto`). On `< 768px`, secondary geometry/context pills collapse in header to keep status controls uncluttered.

---

## 6. Files Modified and Created

| Action | Path | Summary |
|---|---|---|
| Modified | `frontend/src/styles/design-system.css` | Added Phase 3 `.ds-shell-*` workbench layout, project tree, status bar, dark-theme sync, and responsive rules |
| Created | `frontend/src/components/layout/BottomStatusBar.tsx` | Added 26px live state status bar (`Backend`, `Model`, `Sim`, `Selected Element`, `FrankyMascot`) |
| Modified | `frontend/src/components/layout/TopStatusBar.tsx` | Redesigned 44px compact header with workspace context, `How it Works`, `ThemeToggle`, `FrankyMascot` |
| Modified | `frontend/src/components/layout/Sidebar.tsx` | Redesigned 224px Project Tree, nested `PINN V4 Diagnostics` sub-node, fixed `'dashboard'` alias highlight, replaced oversized `franky.jpg` card |
| Modified | `frontend/src/components/layout/AppShell.tsx` | Updated frame to compose Header + Project Tree + Fluid Workspace + BottomStatusBar preserving 15s polling |
| Modified | `frontend/src/test/app.test.tsx` | Updated navigation module test (#7) to match Phase 3 Project Tree section names |
| Created | `frontend/src/test/appShell.test.tsx` | Added shell unit tests covering header, 7 routes + sub-node + alias, status bar state, and zero extra polling |
| Created | `UI_APPLICATION_SHELL_PHASE3.md` | Phase 3 deliverable specification |

*(Preserved unused legacy `Header.tsx` untouched per protection constraints.)*

---

## 7. Validation Results

### Unit Tests, Typecheck, Build & Lint (Observed after final code edits)
- **`npm.cmd test` (`vitest run`):** **PASS** — `3` files, **`35 passed`**, `0 failed` (`designSystem.test.tsx`: `5`, `appShell.test.tsx`: `4`, `app.test.tsx`: `26`, `Duration 3.64s`).
  - Explicitly verified: all 7 `ActiveView` routes + `'dashboard'` alias + `PINN V4 Diagnostics` branch navigation; `BottomStatusBar` live Zustand synchronization; `FrankyMascot` placeholder rendering in header/sidebar/status bar; zero extra `fetchHealth`/`fetchSystemStatus`/`fetchModelStatus` calls when switching views.
- **`npx.cmd tsc -b`:** **PASS** (`exit 0`, `0` errors).
- **`npm.cmd run build` (`tsc -b && vite build`):** **PASS** (`118` modules, `1.54s`):
  - `dist/index.html`: `0.47 kB` (gzip `0.30 kB`)
  - `dist/assets/index-Dj6OjTFp.css`: `150.96 kB` (gzip `24.81 kB`)
  - `dist/assets/index-LzjlwDeb.js`: `555.62 kB` (gzip `148.38 kB`)
  - `dist/assets/dist-lrzPRtBJ.js`: `4,670.13 kB` (gzip `1,418.86 kB`)
  - Note: Legacy `franky-BCXh8fXV.jpg` (`686.94 kB`) was eliminated from the production bundle.
- **`npm.cmd run lint` (`oxlint`):** **PASS** (`0` errors, `11` pre-existing warnings across `55` files in `114ms`; **0 new warnings** on Phase 3 shell files).

### Live Browser Visual Smoke Test
- **Could not be performed automatically:** Started `vite preview --port 4173`, and the Chrome DevTools browser subagent reported: `Could not connect to Chrome... Could not find DevToolsActivePort for chrome at C:\Users\navee\AppData\Local\Google\Chrome\User Data\DevToolsActivePort (ENOENT)`. Preview server daemon was cleanly terminated afterward. Layout/responsive rules and route transitions were verified via unit tests and static CSS inspection instead.

---

## 8. Known Limitations

1. Live Chrome visual pixel inspection (`scrollWidth <= innerWidth` on desktop/laptop widths with real Plotly SVG/Canvas rendering) could not be completed due to unavailable Chrome remote debugging port.
2. Inside the fluid central workspace, individual page interiors (`Dashboard.tsx`, `OverviewPage.tsx`, `CalibrationExplorer.tsx`, etc.) still retain their existing legacy styling (`index.css`) until Phases 4–6.
3. `TopStatusBar` keeps the `'PINN-Cal'` + `'33,088'` text labels needed by pre-existing `app.test.tsx` tests alongside the new `Workspace:` context indicator.

---

## 9. Recommendations for Phase 4 (Main Simulation Interface)

1. **Dock Right Inspector (`ElementInspector`):** When redesigning `Dashboard.tsx` (`Live Array & Inspector`) in Phase 4, mount `ElementInspector` in the reserved `--ds-inspector-width: 320px` right inspector pane (active only when `activeView` is `'simulation'`/`'dashboard'`) instead of duplicating it twice inline down the page.
2. **Adopt Phase 2 Parameter/Toolbar Primitives:** Migrate `ControlPanel.tsx` into `ParameterGroup` + `EngineeringInput` (with `GHz`, `λ`, `deg`, `dB` unit slots) and `EngineeringToolbar`.
3. **Interactive Visual Smoke Test:** If Chrome remote debugging is enabled (`chrome://inspect/#remote-debugging`), run live visual checks across `Live Array` + `BeamLab` Plotly plots after Phase 4 page migration.
