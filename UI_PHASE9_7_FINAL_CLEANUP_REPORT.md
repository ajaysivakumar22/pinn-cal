# PINN-Cal — Phase 9.7 Final Cleanup & Stabilization Report

**Project:** PINN-Cal (`D:\Pinn-Cal`)  
**Branch / Base HEAD:** `v4-integration` @ `f8b8119` (`feat: integrate V4 PINN diagnostic decomposition`)  
**Scope:** Approved Group B Cleanup & Stabilization (Phase 9.7)  
**Git Safety:** Zero changes staged, committed, pushed, reset, stashed, or checked out; all earlier phase edits and untracked reports preserved.

---

## 1. Files Removed, Modified, and Created

### Removed (Dead Code, Unused Stylesheet, Unused Media, Unused Dependency)

| Removed Target | Reason & Verification |
|---|---|
| `frontend/src/components/layout/Header.tsx` | Zero imports across production source, tests, or CSS (`AppShell` renders `TopStatusBar`); removal also eliminated the pre-existing `oxlint` warning at `Header.tsx:33`. |
| `frontend/src/components/layout/HeroSection.tsx` | Zero production or test imports (`OverviewPage` renders the active landing hero). |
| `frontend/src/components/common/SectionHeader.tsx` | Zero production or test imports (`EngineeringSectionHeader` replaced it). |
| `frontend/src/App.css` | Unused Vite template stylesheet (`0` imports anywhere). |
| `frontend/public/franky.jpg` (`686,947 B`) | Unused legacy raster image; removing it prevented `dist/franky.jpg` (`~671 KB`) from shipping in production builds. Active mascots remain in `frontend/public/assets/franky/franky-*.svg` (`1,311–1,637 B`). |
| `frontend/src/assets/franky.jpg` (`686,947 B`), `hero.png` (`13,057 B`), `react.svg` (`4,126 B`), `vite.svg` (`8,710 B`) | Unused legacy/template static assets (`0` code, CSS, or HTML references). |
| `gsap` (`^3.15.0`) via `npm.cmd uninstall gsap --offline` | Zero imports anywhere in `src/`, HTML, CSS, or tests; removed cleanly from [package.json](file:///D:/Pinn-Cal/frontend/package.json#L13-L20) and `package-lock.json` (`1` package removed offline). |

*(Retained intentionally: `SideNavigation.tsx`, `StatusChip.tsx`, `PlaceholderSection.tsx`, `MetricsPanel.tsx`, `BeamPatternChart.tsx`, `MetricCard.tsx`, and `Panel.tsx` remain referenced by `app.test.tsx` or active views; `public/favicon.svg` and `public/icons.svg` remain preserved.)*

### Modified

| File | Summary & Rationale |
|---|---|
| [frontend/src/index.css](file:///D:/Pinn-Cal/frontend/src/index.css) | Pruned `3,203` verified-dead lines (`8,698` → `5,495` lines; `181,719` → `118,079` bytes, `-63,640 B`) covering dead `HeroSection` rules (`1247–1654`, `4126–4142`, `4168–4176`), dead `Top Header & Telemetry` rules (`4831–4919`), dead `SectionHeader` rules (`4930–4996` while keeping `.page-container`), and obsolete `STEP 75E/75F/75G/75H` blocks (`6086–8698`). |
| [frontend/src/styles/design-system.css](file:///D:/Pinn-Cal/frontend/src/styles/design-system.css) | Consolidated active page containers (`.calibration-console-page`, `.beam-lab-page`, `.robustness-lab-page`, `.research-provenance-page`) and active range slider rules (`.console-slider*`, `.beam-steering-slider`) migrated from `index.css` using `var(--ds-border)` tracks (`2,457` → `2,517` lines). |
| [frontend/src/pages/CalibrationExplorer.tsx](file:///D:/Pinn-Cal/frontend/src/pages/CalibrationExplorer.tsx) | Refactored monolithic `912`-line component into a `442`-line workspace orchestrator while keeping all state, `useMemo` computations, scientific formulas, Plotly traces, IDs, and ARIA contracts identical. |
| [frontend/package.json](file:///D:/Pinn-Cal/frontend/package.json) & `frontend/package-lock.json` | Removed unused `"gsap": "^3.15.0"` dependency. |

### Created

| File | Purpose |
|---|---|
| [calibrationUtils.ts](file:///D:/Pinn-Cal/frontend/src/components/calibration/calibrationUtils.ts) | `METRIC_OPTIONS`, `getElementMetricValue`, and `formatSignedDeg` (reusing shared `formatSignedDegrees` from [runtimeStatus.ts](file:///D:/Pinn-Cal/frontend/src/utils/runtimeStatus.ts#L116)). |
| [CalibrationConfigPanel.tsx](file:///D:/Pinn-Cal/frontend/src/components/calibration/CalibrationConfigPanel.tsx) | Extracted preset toolbar, slider groups, and Run/Reset calibration toolbar. |
| [CalibrationComparisonPanel.tsx](file:///D:/Pinn-Cal/frontend/src/components/calibration/CalibrationComparisonPanel.tsx) | Extracted Primary Metric Wall and Method Comparison (`Analytical Baseline` vs `PINN-Cal V4`) table. |
| [CalibrationDiagnosticMap.tsx](file:///D:/Pinn-Cal/frontend/src/components/calibration/CalibrationDiagnosticMap.tsx) | Extracted 64-element diagnostic heatmap, Population Statistics, and Error Distribution Histogram. |
| [UI_PHASE9_7_FINAL_CLEANUP_REPORT.md](file:///D:/Pinn-Cal/UI_PHASE9_7_FINAL_CLEANUP_REPORT.md) | This Phase 9.7 completion report. |

---

## 2. Production Bundle Size Comparison (Phase 9.6 vs. Phase 9.7 Build)

| Build Artifact (`D:\Pinn-Cal\frontend\dist\`) | Phase 9.6 Measured | Phase 9.7 Measured | Delta |
|---|---:|---:|---|
| **Main stylesheet (`index-*.css`)** | `169.17 kB` (`27.22 kB` gzip) | **`123.56 kB`** (`20.94 kB` gzip) | **`-45.61 kB` (`-27.0%` raw)** / `-6.28 kB` (`-23.1%` gzip) |
| **Unreferenced public JPEG (`dist/franky.jpg`)** | `686.95 kB` *(present before 9.7)* | **`0 B` (Eliminated)** | **`-686.95 kB` (`-100%`)** |
| **Initial entry JS (`index-*.js`)** | `423.01 kB` (`126.87 kB` gzip) | `423.01 kB` (`126.88 kB` gzip) | Negligible (`+0.01 kB` gzip) |
| **Modular Plotly JS (`PlotlyPlot-*.js`)** | `1,484.70 kB` (`507.73 kB` gzip) | `1,484.70 kB` (`507.77 kB` gzip) | Modular 4-trace bundle preserved (`scatter`, `scattergl`, `bar`, `histogram`) |
| **Lazy `CalibrationExplorer` chunk** | `24.52 kB` (`6.65 kB` gzip) | `25.35 kB` (`6.99 kB` gzip) | `+0.83 kB` from modular prop interfaces; loaded on demand |
| **Other lazy route chunks** | `SystemStatusPage` (`5.05 kB`), `ResearchStatus` (`10.93 kB`), `RobustnessLab` (`11.83 kB`), `BeamLab` (`13.16 kB`) | Unchanged (`5.05 kB`–`13.16 kB`) | Preserved |

---

## 3. Automated Validation Results (Executed After All Phase 9.7 Edits)

| Check | Command | Result | Details |
|---|---|---|---|
| **Frontend Vitest** | `npm.cmd test` (`D:\Pinn-Cal\frontend`) | **PASS** | `Test Files 9 passed (9)`, `Tests 64 passed (64)`, `EXIT_TEST=0` (`8.79s`). |
| **Backend Pytest** | `.\.venv\Scripts\python.exe -u -m pytest backend -vv --tb=short` (unsandboxed, `D:\Pinn-Cal`) | **PASS** | `31 passed, 1 warning in 56.37s`, `EXIT_PYTEST=0`. |
| **TypeScript Build** | `npx.cmd tsc -b` (`D:\Pinn-Cal\frontend`) | **PASS** | `0` errors (`EXIT_TSC=0`). |
| **Vite Production Build** | `npm.cmd run build` (`D:\Pinn-Cal\frontend`) | **PASS** | Built `695` modules in `940ms`, `EXIT_BUILD=0`. |
| **Oxlint** | `npm.cmd run lint` (`D:\Pinn-Cal\frontend`) | **PASS** | **`0` errors, `6` warnings** (down from `7` warnings after removing `Header.tsx`), `EXIT_LINT=0`. |

---

## 4. Live Microsoft Edge Verification (`vite preview` + Live CUDA Backend)

Verified against built production `dist/` served at `http://localhost:5173/` (`npm.cmd run preview -- --host 127.0.0.1 --port 5173 --strictPort`) connected to live FastAPI backend (`uvicorn backend.app.main:app --host 127.0.0.1 --port 8000`, `pinn_model_loaded: true`) in **Microsoft Edge `Edg/158.0.4370.61`** via CDP (`--headless=new`):

- **Console, Runtime Exceptions & Network:** `0` console errors, `0` uncaught exceptions, `0` failed HTTP requests.
- **Document Title:** `"PINN-Cal V4 — Physics-Informed Neural Calibration"`.
- **All 7 Workspaces & `<h1>` Hierarchy (`overflow: false` across all 7 routes):**
  - `overview`: `h1Count=1` (`"CALIBRATE THE ARRAY.RESTORE THE BEAM."`)
  - `live_array`: `h1Count=1` (`"Live Array & Inspector"`), `plots=2`
  - `calibration`: `h1Count=1` (`"Calibration Console"`), `plots=2`
  - `beam`: `h1Count=1` (`"Beam Restoration Lab"`), `plots=1`
  - `robustness`: `h1Count=1` (`"Robustness Lab"`)
  - `research`: `h1Count=1` (`"Research & Benchmarks"`)
  - `system`: `h1Count=1` (`"System & Model Status"`)
- **All 4 Plotly Trace Types Rendered Live (`0` errors):**
  - `CalibrationExplorer`: `scattergl` (`4` traces, SVG + GL canvas rendered) & `histogram` (`hasSvg: true`); `6` `.console-slider` inputs, `64` `.ds-element-cell` buttons, Primary Metric Wall, Method Comparison, and Error Distribution Histogram all verified.
  - `BeamLab`: `scatter` (`4` traces, `hasSvg: true`, `.beam-steering-slider` present).
  - `Live Array`: `scatter` (`4` traces) & `bar` + `scatter` (`3` traces, `hasSvg: true`).
- **Live Array & PINN V4 Diagnostics:** `64` `.engineered-patch-element` nodes confirmed; `Physics Prior`, `Neural Residual`, and `PINN-Cal V4` diagnostic sections verified visible with live backend values.
- **Light & Dark Themes:** `light` (`bodyBg: rgb(246, 243, 234)`, `panelBg: rgb(255, 255, 255)`) and `dark` (`bodyBg: rgb(18, 22, 30)`, `panelBg: rgb(30, 41, 59)`) switched cleanly.
- **Responsive Viewports (`16` route × viewport checks, `0` horizontal overflow):**
  - `1920×1080`, `1366×768`, `1024×768`, and `768×1024` tested across `Overview`, `Live Array & Inspector`, `Calibration Console`, and `System & Diagnostics` — all reported `scrollWidth <= innerWidth` (`overflow: false`).
- Background servers were cleanly terminated afterward (`manage_task(list)` confirmed `0` running tasks).

---

## 5. Remaining Warnings & Technical Debt

- **Oxlint (`6` pre-existing warnings, `0` errors):**
  - `Dashboard.tsx:44` (`useEffect` mount-only auto-simulation `[]` deps preserved intentionally so changing parameters never auto-runs unintended simulations).
  - `SystemStatusPage.tsx:20` & `ResearchStatus.tsx:23` (`useEffect` mount-only `loadSystemStatus()` calls).
  - `AntennaArray.tsx:15,50,66` (`react(only-export-components)` for `ARRAY_MODES`, `phaseToHue`, `getElementVisuals` preserved to keep external/test imports backward-compatible).
- **Retained active `index.css` sections (`5,495` lines):** Active styles for `OverviewPage`, `AntennaArray`, `PinnDetectorFlow`, `ElementInspector`, `CalibrationFlow`, `BeforeAfterView`, `StarCelebration`, `ThemeToggle`, and modals remain in `index.css` for full visual stability; remaining rules can be incrementally migrated into `design-system.css` post-release if desired.
- **Vite chunk advisory:** `PlotlyPlot-*.js` (`1,484.70 kB`, down `-68.2%` from `4,670.13 kB`) remains > Vite's `500 kB` threshold due to `scattergl` WebGL dependencies and emits Rolldown's `"buffer"` externalization notice (`0` runtime errors verified in live Edge).

---

## 6. Confirmation of Protected Files & Final Git Status

- `backend/`: **0 modifications**
- `experimental/`: **0 modifications**
- `frontend/src/types/api.ts`: **0 modifications**
- `frontend/src/store/appStore.ts`: **0 modifications in Phase 9.7** (retains only the 3-line Phase 8.2 theme initialization fix)
- `git diff --cached --stat`: empty (`0` staged files; zero commits, pushes, resets, or stashes performed).
- Current working tree (`git status --short` on `v4-integration` @ `f8b8119`):
  - Tracked modifications (`M`): `.gitignore`, `frontend/index.html`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/src/index.css`, `frontend/src/pages/CalibrationExplorer.tsx`, `frontend/vite.config.ts`, plus earlier Phase 2–9.6 frontend files.
  - Deleted legacy files (`D`): `frontend/public/franky.jpg`, `frontend/src/App.css`, `frontend/src/assets/{franky.jpg,hero.png,react.svg,vite.svg}`, `frontend/src/components/common/SectionHeader.tsx`, `frontend/src/components/layout/{Header.tsx,HeroSection.tsx}`.
  - New untracked directories/files (`??`): phase reports (`UI_*.md`), `frontend/.env.example`, `frontend/public/assets/`, `frontend/src/components/calibration/`, `frontend/src/components/common/PlotlyPlot.tsx`, `frontend/src/components/layout/BottomStatusBar.tsx`, `frontend/src/components/ui/`, `frontend/src/styles/`, `frontend/src/test/*.test.tsx`, `frontend/src/utils/`, plus pre-existing `frontend/*.before-audit-fix`, `frontend/audit-preview.json`, and `step64_*.txt`.

---

## 7. Supplementary Verification — Codex Review Conditions

### A. Condition 1 — Calibration Metric Sign Convention & Null Handling

- **Backend/API Sign Convention Verified:** In [simulation_service.py](file:///D:/Pinn-Cal/backend/app/services/simulation_service.py#L284-L331), the compensation weight is defined as $C = V_{\text{ideal}} / V_{\text{hw}}$, so $\angle C = -\Delta\phi$ (`pinn_cp = degrees(atan2(cp.imag, cp.real))`). Accordingly, the backend derives `pinn_estimated_phase_error_deg = -pinn_cp` (line `324`) and keeps `compensation_phase_deg = pinn_cp` (line `330`). Schema fields are documented in [simulation.py](file:///D:/Pinn-Cal/backend/app/schemas/simulation.py#L131-L149).
- **Negation Consistency:** In [calibrationUtils.ts](file:///D:/Pinn-Cal/frontend/src/components/calibration/calibrationUtils.ts#L38-L55), negating `elem.pinn_correction_phase_deg` when `pinn_estimated_phase_error_deg` is null/absent matches both backend `pinn_estimated_phase_error_deg = -pinn_cp` and committed `HEAD` (`f8b8119`). Meanwhile, the `Selected Element` preview card (`CalibrationExplorer.tsx`) displays `∠c` (`cPhase`) without negation because that panel represents the compensation weight phase $\angle c$, not the estimated error.
- **Original (`HEAD`) vs. Current Null Handling:**
  - Committed `HEAD` (`f8b8119`) returned `0` when `pinn_correction_phase_deg` or `pinn_correction_magnitude` was `null`, silently populating the 64-element heatmap, `mean`/`std`/`maxAbs` statistics, and histogram with fabricated `0.0` values whenever PINN was unavailable.
  - The current implementation (fixed in Phase 6 and preserved unchanged through the Phase 9.7 split into [calibrationUtils.ts](file:///D:/Pinn-Cal/frontend/src/components/calibration/calibrationUtils.ts#L25-L76), [CalibrationExplorer.tsx](file:///D:/Pinn-Cal/frontend/src/pages/CalibrationExplorer.tsx#L113-L142), and [CalibrationDiagnosticMap.tsx](file:///D:/Pinn-Cal/frontend/src/components/calibration/CalibrationDiagnosticMap.tsx#L66-L120)) gates PINN metrics on `pinnAvailable` and returns `null`, so heatmap cells render `—` with no tint, Population Statistics filter `null` and show `—`, and `histData` returns `[]` to display an explicit `"Metric Unavailable"` empty state.

### B. Condition 2 — Complete Live Browser Matrix (Beam Lab, Robustness Lab, Research Status)

Verified on built `dist/` (`vite preview` @ `http://localhost:5173/`) + live FastAPI CUDA backend (`uvicorn` @ `127.0.0.1:8000`, `pinn_model_loaded: true`) in **Microsoft Edge `Edg/158.0.4370.61`**. Prior to sweeping the matrix, a live 64-element simulation was loaded and a live Monte Carlo robustness sweep was executed (`49.5s`, `5` table rows and `2` scatter plots populated):

| Theme | Viewport | Beam Restoration Lab | Robustness Lab (`2` plots, `5` rows) | Research & Benchmarks |
|---|---|---|---|---|
| **Light** (`panelBg: rgb(255, 255, 255)`, `h1: rgb(38, 52, 66)`) | `1920×1080` | `PASS` (`0` overflow, `1` chart `792×370` SVG / `4` scatter traces, `0` clipped/overlapping) | `PASS` (`0` overflow, `2` charts `686×290` SVG / `2` traces each, `0` clipped/overlapping) | `PASS` (`0` overflow, `0` clipped/overlapping) |
| **Light** | `1366×768` | `PASS` (`0` overflow, `1` chart `589×370` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `2` charts `510×290` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `0` clipped/overlapping) |
| **Light** | `1024×768` | `PASS` (`0` overflow, `1` chart `727×370` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `2` charts `343×290` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `0` clipped/overlapping) |
| **Light** | `768×1024` | `PASS` (`0` overflow, `1` chart `695×370` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `2` charts `695×290` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `0` clipped/overlapping) |
| **Dark** (`panelBg: rgb(30, 41, 59)`, `h1: rgb(241, 245, 249)`) | `1920×1080` | `PASS` (`0` overflow, `1` chart `792×370` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `2` charts `686×290` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `0` clipped/overlapping) |
| **Dark** | `1366×768` | `PASS` (`0` overflow, `1` chart `589×370` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `2` charts `510×290` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `0` clipped/overlapping) |
| **Dark** | `1024×768` | `PASS` (`0` overflow, `1` chart `727×370` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `2` charts `343×290` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `0` clipped/overlapping) |
| **Dark** | `768×1024` | `PASS` (`0` overflow, `1` chart `695×370` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `2` charts `695×290` SVG, `0` clipped/overlapping) | `PASS` (`0` overflow, `0` clipped/overlapping) |

- **Console & Network Across All 24 Matrix Combinations:** `0` console errors, `0` uncaught exceptions, `0` failed network requests.
- **Verification Limitation:** Live browser checks inspected DOM layout geometry, Plotly SVG/trace rendering, overflow/clipping/overlap checks, and computed Light/Dark surface & heading colors programmatically in headless Microsoft Edge; pixel-level human screenshot inspection was not added in this verification pass.

