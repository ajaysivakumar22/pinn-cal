# PINN-Cal — Phase 8.1: Final Manual Validation

**Project:** PINN-Cal (`D:\Pinn-Cal`)  
**Git Branch:** `v4-integration`  
**Base Commit (`HEAD`):** `f8b8119` (`feat: integrate V4 PINN diagnostic decomposition`)  
**Mode:** Validation only — zero source, CSS, test, backend, dependency, or model files were modified or fixed.

---

## Executive Validation Matrix

| Validation Area | Status | Summary |
|---|---|---|
| Git safety & protected files | **PASS** | On `v4-integration` at `f8b8119`; all existing modified and untracked files preserved; zero files staged, committed, reset, or altered. |
| Backend `pytest` (unsandboxed Windows PowerShell) | **PASS** | `31 passed, 1 warning in 7.69s` (`PYTEST_EXIT_CODE=0`) via `D:\Pinn-Cal\.venv\Scripts\python.exe`. |
| Live FastAPI + PyTorch V4 + Vite dev startup | **PASS** | Uvicorn (`127.0.0.1:8000`) loaded V4 checkpoint on CUDA (`NVIDIA GeForce RTX 3050 Laptop GPU`); Vite (`127.0.0.1:5173`) served cleanly. |
| Browser console & network runtime (online session) | **PASS** | `0` console errors, `0` page exceptions, `0` failed HTTP requests across `86` live requests in Microsoft Edge `158.0.4370.61`. |
| 7-route functional flows | **PASS** | All 7 workspaces render live telemetry, element #12/#17 inspector sync works, `N=32` analytical fallback works without fake zeros, live Robustness sweep completes (`2` plots, `5` rows in `~30.5s`) and flags stale parameters. |
| Franky 6-state × 4-size SVG rendering | **PASS** | All 6 states (`ready`, `analyzing`, `computing`, `complete`, `warning`, `error`) × 4 sizes (`20px`, `28px`, `44px`, `64px`) render cleanly (`complete=true`, `naturalWidth=64`) on `#FFFFFF` and `#E9EDF2`; `franky-error.svg` triggers properly when backend stops. |
| Light-theme vs OS dark-mode default parity | **FAIL** | Fresh Edge sessions on dark-mode Windows inherit `data-theme="dark"` via `appStore.ts:143`, exposing severe white-on-light contrast bugs in dark mode (`Calibration Complete` notice, form inputs/selects). |
| Responsive layout across `1920`, `1366`, `1024`, `768` widths | **FAIL** | Multiple layout/clipping issues observed visually: `TopStatusBar` center context strip collides with status badges at `≤ 1366px` and overlaps `<main>` at `768×1024`; `System & Diagnostics` overflows horizontally (`+31px`) at `1024×768` and clips the checkpoint path; `ConceptTrigger` pills overlap/clip text; `BeamLab` Plotly legend overlaps modebar/annotation box. |
| Scientific integrity spot checks | **FAIL** *(Overview only)* | PINN diagnostics, `N=32` fallback, Calibration, Beam, Robustness, Research, and System all **PASS**, **except** legacy `OverviewPage.tsx` still displays hardcoded `NVIDIA GeForce GTX 1650` (even when `RTX 3050 Laptop GPU` is live) and falls back to `NVIDIA GTX 1650` when offline. |

---

## 1. Environment Details

| Item | Observed Value |
|---|---|
| Working Directory | `D:\Pinn-Cal` |
| Python Executable | `D:\Pinn-Cal\.venv\Scripts\python.exe` |
| Python Version | `Python 3.11.9` |
| Pytest Version | `pytest 9.1.1` (`plugins: anyio-4.16.0`) |
| Node.js / npm | `v26.13.1` / `11.20.0` |
| Backend Server | `uvicorn backend.app.main:app --host 127.0.0.1 --port 8000` (started cleanly, terminated cleanly after validation) |
| Frontend Dev Server | `vite --host 127.0.0.1 --port 5173 --strictPort` (`Vite v8.4.0`, started cleanly, terminated cleanly after validation) |
| Browser | Microsoft Edge `158.0.4370.61` (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`), driven via Chrome DevTools Protocol (`--headless=new`) |
| Live CUDA Hardware Detected by Backend | `cuda` · `NVIDIA GeForce RTX 3050 Laptop GPU` (`PyTorch 2.5.1+cu121`, `Windows-10-10.0.26300-SP0`) |

---

## 2. Backend Pytest Results (Unsandboxed PowerShell)

**Exact Command Executed (`D:\Pinn-Cal`):**
```powershell
Set-Location D:\Pinn-Cal
.\.venv\Scripts\python.exe --version
.\.venv\Scripts\python.exe -m pytest --version
$env:PYTHONUNBUFFERED = "1"
.\.venv\Scripts\python.exe -u -m pytest backend -vv -s --tb=short
Write-Output "PYTEST_EXIT_CODE=$LASTEXITCODE"
```

**Observed Results:**
- **Tests Collected:** `31` (`backend/tests/test_health.py` + `backend/tests/test_simulation.py`)
- **Passed:** `31`
- **Failed:** `0`
- **Skipped:** `0`
- **Errors:** `0`
- **Warnings:** `1` (`StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated; install httpx2 instead.`)
- **Execution Time:** `7.69s`
- **Final Exit Code:** `PYTEST_EXIT_CODE=0`

Key verified backend assertions (all `PASSED`):
- `test_v4_checkpoint_loads_successfully`, `test_v4_model_class_is_pinncalv4`, `test_v4_parameter_count_is_33088`
- `test_v4_inference_accepts_shape_n_130`, `test_v4_c_hat_shape_is_n_64`, `test_v4_c_hat_is_complex_valued`
- `test_v4_residual_is_bounded_by_pm_050`, `test_v4_runs_on_cpu`, `test_v4_model_runs_on_cuda_when_available`, `test_v4_repeated_inference_is_deterministic_in_eval_mode`
- `test_simulation_pinn_available_for_64_elements`, `test_simulation_pinn_unavailable_for_other_config`
- `test_simulation_exposes_v4_diagnostics_when_compatible`, `test_simulation_diagnostics_null_when_pinn_unavailable`, `test_predict_with_diagnostics_matches_predict_exactly`

---

## 3. Browser and Version

- **Browser:** Microsoft Edge `158.0.4370.61`
- **Execution Mode:** Headless Edge with isolated scratch profiles (`edge-profile`, `edge-profile-2`, `edge-profile-3`, `edge-profile-offline`) over CDP WebSocket (`127.0.0.1:9222–9225`), rendering real pixels, fonts, SVGs, Plotly SVGs, and live `/api/*` XHR/fetch traffic from `http://localhost:8000` into `http://127.0.0.1:5173/`.
- **Limitation:** Because Edge ran in headless CDP automation rather than manual cursor interaction, Plotly hover tooltips on mouse move were not manually hovered; all clicks, route switches, element selections, sweeps, viewport overrides, DOM geometry checks, and full-frame PNG captures executed live in Edge.

---

## 4. Seven-Route Inspection Results

| # | Workspace Route | Functional Status | Visual / Layout Status | Key Observations |
|---|---|---|---|---|
| 1 | **Overview** (`01 · Overview`) | **PASS** | **FAIL** | Renders `<h1>` hero, 4-stage lifecycle cards, sidebar runtime (`RTX 3050 Laptop GPU` when online), and Launch action cleanly, **but** retains legacy SaaS hero scale, renders static `'NVIDIA GeForce GTX 1650'` prose (`OverviewPage.tsx:345`) even when `RTX 3050` is active, and falls back to `'NVIDIA GTX 1650'` when offline (`OverviewPage.tsx:15,494`). |
| 2 | **Live Array & Inspector** (`02 · Live Array & Inspector` + `PINN V4 Diagnostics`) | **PASS** | **FAIL** *(minor/medium)* | Live 64-element ULA renders cleanly (`64` interactive SVG patch nodes). Clicking Element `#12` updates docked `ElementInspector` (`Port 12/64`) and Stage 02 `V4 Magnitude Decomposition` (`|c_prior| = 1.1047`, `|Δc| = 0.0855`, `|ĉ| = 1.1841`). Switching to `N=32` triggers `Analytical Fallback Domain` and renders `Unavailable` diagnostics. Visual issues: `ConceptTrigger` (`Coupling Physics`, `V4 Theory`, etc.) overlaps/clips text over its badge; Stage 03 splits `c_prior` mid-word (`c_prio\nr)`) at `1366px`; dark-mode `Jump to element` select renders unreadable light text on white background. |
| 3 | **Calibration Console** (`03 · Calibration Console`) | **PASS** | **FAIL** *(in dark mode)* / **PASS** *(in light mode)* | In Light Mode: Analytical vs PINN-Cal V4 comparison table, `64-Element Diagnostic Map`, `Population Statistics`, and Plotly histogram render cleanly (`2` Plotly charts, crisp alignment). In default Dark Mode (`calibration-1366x768.png`): the `Calibration Complete · PINN V4` notice has nearly invisible pale text on a `#EDF7F2` background. |
| 4 | **Beam Restoration Lab** (`04 · Beam Restoration Lab`) | **PASS** | **FAIL** *(legend overlap)* | Renders `4` distinct Plotly traces (`Ideal Target Pattern`, `Uncalibrated / Impaired`, `Analytical Baseline`, `PINN-Cal V4`), Beam Metric Wall, and Far-Field Method Comparison table cleanly in Light Mode. **Visual issue:** Plotly horizontal top legend overlaps both the Plotly modebar and the `Target / V4 Peak` annotation box; `Steering Angle` input in dark mode has faint text on white fill. |
| 5 | **Robustness Lab** (`05 · Robustness Lab`) | **PASS** | **FAIL** *(in dark mode)* / **PASS** *(in light mode)* | Live click on `Start Monte Carlo Experiment` completed `5`-level `50`-sample SNR sweep in `~30.5s`, rendering `2` crisp Plotly curves (`NMSE` + `Phase Error`) and `5`-row evaluation table (`Analytical` vs `PINN-Cal V4`). Switching Sweep Parameter to `coupling` immediately triggered the `Stale Monte Carlo Results` warning banner (`Showing SNR (Stale)`). **Issue in dark mode:** `<select>` and `<input>` controls show white background with faint text. |
| 6 | **Research & Benchmarks** (`06 · Research & Benchmarks`) | **PASS** | **PASS** | Accurately distinguishes frozen `V4` step-64 metadata (`33,088 weights`, `δ = 0.15`, `α = 0.50`, `800 / 200 / 200`) from live backend verification (`Verified Loaded`, `D:\Pinn-Cal\experimental\v4\models\pinn_v4_tikhonov015_seed42.pth`, `cuda`). Minor `ConceptTrigger` (`Architecture Guide`) clip in right notice slot. |
| 7 | **System & Diagnostics** (`07 · System & Diagnostics`) | **PASS** | **FAIL** *(path clipping & 1024px overflow)* | Accurately displays live telemetry (`Python 3.11.9`, `PyTorch 2.5.1+cu121`, `NVIDIA GeForce RTX 3050 Laptop GPU`, `Loaded (weights_only=True)`, `Epoch 29`), and when backend is offline displays `[ERR] Backend Unreachable` + `Offline / Unknown` + `Unavailable` + `—` without fabricating GPU data. **Visual issue:** long `Checkpoint File` path overflows middle card (`1366×768`) and causes `+31px` page horizontal overflow at `1024×768`. |

---

## 5. Four-Viewport Inspection Results

| Viewport Profile | Width × Height | Doc `scrollWidth` Overflow | Header (`TopStatusBar`) | Sidebar (`224px` / Drawer) | Footer (`BottomStatusBar`) | Inspector Dock & Charts | Overall Viewport Status |
|---|---|---|---|---|---|---|---|
| **Desktop** | `1920 × 1080` | `0px` (`docSW ≤ 1920` all 7 routes) | `44px`, clean no overlap | Fixed `224px` (`left: 0`) | `26px` on simulation–system | Single docked inspector + `0` clipped Plotly charts (`1428px` / `792px` fit cleanly) | **PASS** *(save dark-mode contrast)* |
| **Laptop** | `1366 × 768` | `0px` (`docSW ≤ 1366` all 7 routes) | **FAIL** — center strip (`64 ELEMENTS · 28 GHz...`) overlaps `BACKEND ONLINE` / `33,088 PARAMS` pills on every route | Fixed `224px` (`left: 0`) | `26px` on simulation–system | Single docked inspector + clean Plotly widths (`1035px`, `589px`, `510px`), except `SystemStatusPage` middle card clips checkpoint string horizontally | **FAIL** |
| **Compact Laptop** | `1024 × 768` | **FAIL** on `system` (`docSW = 1055px`, `+31px` overflow); `0px` on other 6 routes | **FAIL** — center strip & workspace pill collide with right-side status badges | Fixed `224px` (`left: 0`) | `26px` on simulation–system | Inspector collapses behind `Hide/Show Element Inspector` toggle; PINN 5-stage grid wraps cleanly into 2 columns (`pinn-diag-light-1024x768.png`); Plotly charts `<= 727px` unclipped | **FAIL** |
| **Narrow / Tablet** | `768 × 1024` | `0px` (`docSW = 753px` all 7 routes) | **FAIL** — `.ds-topbar` wraps onto 2 lines and visually overlaps page header (`SIMULATION WORKBENCH`) | Collapsed drawer off-canvas (`left: -224px`) | Wraps cleanly to `59px` height on 2 lines (readable, not clipped) | Inspector collapses cleanly; `64`-element SVG ULA (`669px`) & Plotly charts (`695px`) remain inside viewport | **FAIL** |

*(Note: On `overview`, DOM query for `footer` matched `OverviewPage`'s legacy `<footer>` block (`61px`/`94px`/`124px`), visually distinct from the fixed `26px` `BottomStatusBar` beneath the scroll container.)*

---

## 6. Franky Visual Verification

- **Asset Matrix Verified in Edge (`franky-matrix.png`):**
  - All 6 SVG files (`ready`, `analyzing`, `computing`, `complete`, `warning`, `error`) rendered across all 4 sizes (`20px`, `28px`, `44px`, `64px`) on `#FFFFFF` and `#E9EDF2`.
  - Every `<img>` reported `complete === true`, `naturalWidth === 64`, `naturalHeight === 64`, and rendered cleanly at exact target dimensions (`20×20`, `28×28`, `44×44`, `64×64`) with transparent backgrounds, recognizable post-timeskip styling, proportional outlines, and clearly distinct corner/tool status glyphs.
- **In-App Placement & Clutter Audit:**
  - Across active workspaces (`simulation`, `calibration`, `beam`, `robustness`, `research`, `system`), `4–5` compact `20×20px` Franky icons are visible simultaneously (header avatar, sidebar standby badge, bottom status bar, toolbar/status-header FrankyGuide, plus `ConceptTrigger` `V4 Theory` on Simulation). None overlap charts, axes, or controls, and sizes remain unobtrusive (`PASS`).
  - **Offline State Behavior:** Stopping the FastAPI server caused `System & Diagnostics` header guide to swap automatically to `franky-error.svg` (**PASS**).
- **Franky Visual Status:** **PASS**

---

## 7. Scientific Integrity Checks

| Check | Status | Observed Evidence |
|---|---|---|
| PINN predictions distinct from Analytical fallback | **PASS** | `Calibration Console`, `Beam Lab`, `Robustness Lab`, and `PinnDetectorFlow` label `Analytical Baseline` vs `PINN-Cal V4` separately; `N=32` switches control badge to `Analytical Fallback Domain` and Stage 01–04 show `PINN Unavailable (Analytical Fallback)`. |
| Physics Prior, Neural Residual, and Final Correction distinguishable | **PASS** | Element `#12`: `|c_prior| = 1.1047`, `|Δc| = 0.0855` (`Bound |Δc| ≤ 0.707`), `|ĉ| = 1.1841` (Authoritative packed V4 prediction). Element `#17`: `0.6611`, `0.0922`, `0.7532`. |
| Missing diagnostic values never rendered as `0.000` | **PASS** | Under `N=32`, Physics Prior and Learned Residual render `Unavailable` / `—`. |
| Frontend does not reconstruct `ĉ` | **PASS** | Decomposition cards clearly state `ĉ` is backend-supplied authoritative packed output. |
| No fabricated hardware telemetry in Research / System / Sidebar | **PASS** | Online: shows live `RTX 3050 Laptop GPU` / `cuda` / `33,088` weights. Offline on `System & Diagnostics`: shows `Offline / Unknown`, `Unavailable`, `—`. |
| Legacy `OverviewPage.tsx` hardcoded `GTX 1650` check | **FAIL** | Confirmed live in Edge: `OverviewPage.tsx:345` always displays `"33,088 Trainable Parameters: Lightweight model footprint executing in ~1.5 ms on NVIDIA GeForce GTX 1650."` even when live backend reports `RTX 3050 Laptop GPU`, and `OverviewPage.tsx:15,494` falls back to `"Device: NVIDIA GTX 1650"` when backend `/api/system-status` is offline. |

---

## 8. Console and Network Errors

- **Online Microsoft Edge Session (`edge_validation_results.json`):**
  - Browser Console Errors (`Runtime.consoleAPICalled` level `error`): **`0`**
  - Uncaught Page Exceptions (`Runtime.exceptionThrown`): **`0`**
  - HTTP `>= 400` Responses: **`0`**
  - Failed Asset/Network Loads: **`0`** (`86` live requests including `/assets/franky/*.svg`, `/api/health`, `/api/system-status`, `/api/model-status`, `/api/simulation` all HTTP `200`).
- **Live Robustness Sweep Session (`edge_final_pass.json`):**
  - `POST /api/robustness` completed cleanly (`plots: 2`, `rows: 5`, `0` HTTP `>= 400` errors).
- **Intentional Offline Session:** Stopped backend to verify `Offline / Unavailable` UI fallbacks (`System & Diagnostics` switched cleanly to `Backend Unreachable` + `franky-error.svg`, while `BottomStatusBar` bottom-left status remained at `Backend: Checking` instead of `Offline`).

---

## 9. Screenshots & Visual Evidence Inventory

Captured live in Microsoft Edge `158.0.4370.61` (stored in conversation scratch folder outside repository):
- Franky 6-state × 4-size verification sheet: [franky-matrix.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/franky-matrix.png)
- True Light Mode routes (`1366×768`):
  - [true-light-simulation-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/true-light-simulation-1366x768.png)
  - [true-light-pinn-diag-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/true-light-pinn-diag-1366x768.png)
  - [true-light-calibration-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/true-light-calibration-1366x768.png)
  - [true-light-beam-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/true-light-beam-1366x768.png)
  - [true-light-robustness-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/true-light-robustness-1366x768.png)
- Viewport & Dark-Mode Defect Evidence:
  - Desktop `1920×1080`: [overview-1920.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/overview-1920.png), [simulation-1920.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/simulation-1920.png)
  - Compact `1024×768`: [simulation-1024x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/simulation-1024x768.png), [pinn-diag-light-1024x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/pinn-diag-light-1024x768.png)
  - Narrow `768×1024`: [simulation-768x1024.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/simulation-768x1024.png)
  - Laptop `1366×768` System & Offline Checks: [system-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/system-1366x768.png), [overview-offline-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/overview-offline-1366x768.png), [system-offline-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots/system-offline-1366x768.png)
- Raw telemetry JSON logs: [edge_validation_results.json](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/edge_validation_results.json), [edge_final_pass.json](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/edge_final_pass.json)

---

## 10. Outstanding Defects and Severity (Documented Only — Not Fixed)

1. **[HIGH] Theme Default & Dark-Mode Contrast Failures (`appStore.ts:143–145` + CSS theme tokens):**
   - `getInitialTheme()` defaults to `dark` whenever Windows/Edge reports `prefers-color-scheme: dark`, bypassing the intended Phase 2–6 Light Engineering Workbench theme on fresh visits.
   - In Dark Mode, `EngineeringNotice` (`Calibration Complete · PINN V4`), `EngineeringInput`, and `EngineeringSelect` inherit white/light backgrounds paired with near-white text (making text barely legible).
2. **[HIGH] `TopStatusBar` Header Overlap at `≤ 1366px` and `768×1024` (`TopStatusBar.tsx` / layout CSS):**
   - At `1366×768` and `1024×768`, the center array summary pill overlaps `BACKEND ONLINE` / `PINN-Cal V4 33,088 PARAMS`.
   - At `768×1024`, `.ds-topbar` wraps onto two lines overflowing its fixed `44px` height and overlapping the top of `<main>` (`SIMULATION WORKBENCH`).
3. **[MEDIUM] `SystemStatusPage` Path Clipping (`1366×768`) & Horizontal Page Overflow (`1024×768`):**
   - Long `Checkpoint File` path (`D:\Pinn-Cal\experimental\v4\models\pinn_v4_tikhonov015_seed42.pth`) clips inside the center panel at `1366×768` and forces `31px` page horizontal overflow (`docSW = 1055px`) at `1024×768`.
4. **[MEDIUM] `OverviewPage.tsx` Legacy Hardcoded GPU References (`OverviewPage.tsx:15,345,494`) & Legacy Hero Styling:**
   - Displays static `'NVIDIA GeForce GTX 1650'` prose regardless of live GPU (`RTX 3050 Laptop GPU`) and falls back to `'NVIDIA GTX 1650'` when offline; also retains oversized marketing hero typography instead of matching the compact Phase 2–6 light engineering workbench aesthetic.
5. **[MEDIUM] `BeamPatternChart` Plotly Legend Collision (`beam-1366x768.png`):**
   - Top horizontal trace legend (`Ideal`, `Impaired`, `Analytical`, `PINN-Cal V4`) overlaps Plotly's modebar controls and the `Target / V4 Peak` annotation near `0 dB`.
6. **[LOW] `ConceptTrigger` Pill Text Clipping & Stage 03 Word Break:**
   - `ConceptTrigger` badges (`Coupling Physics`, `V4 Theory`, `Physics Guide`, `Spatial Beamforming`, etc.) wrap onto 2 lines inside an undersized inline button, overlapping the circular `?` badge (`scrollWidth > clientWidth`).
   - Inside `PinnDetectorFlow` Stage 03 at `1366×768`, `c_prior` breaks mid-token (`c_prio\nr)`).
7. **[LOW] `BottomStatusBar` Offline Label Delay (`overview-offline-1366x768.png`):**
   - When backend is unreachable, `TopStatusBar` and `Sidebar` show `OFFLINE` while `BottomStatusBar` displays `Backend: Checking`.

---

## 11. Checks That Could Not Be Completed

- **Interactive Human Mouse-Hover Tooltips on Plotly Charts (`NOT VERIFIED`):** Headless Edge CDP validated click navigation, trace rendering, trace counts, dimensions, and DOM geometry across all routes/viewports, while manual pointer hover interactions over Plotly data points remain `NOT VERIFIED`.

---

*Phase 8.1 validation complete. No files were modified, fixed, staged, or committed. Awaiting user review before addressing defects or proceeding to Phase 9.*
