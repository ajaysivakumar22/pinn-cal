# PINN-Cal — Phase 8.2: Visual Defect Resolution & Codebase Flexibility

**Project:** PINN-Cal (`D:\Pinn-Cal`)  
**Git Branch:** `v4-integration`  
**Base Commit (`HEAD`):** `f8b8119` (`feat: integrate V4 PINN diagnostic decomposition`)  
**Scope:** Resolved all seven visual/telemetry defects identified in Phase 8.1 and eliminated duplicated environment/theme/chart logic without modifying backend code, scientific calculations, model weights, API schemas, dependencies, or polling behavior.

---

## 1. Initial Git State

Before Phase 8.2 edits:
- **Branch & Commit:** `v4-integration` at `f8b8119 feat: integrate V4 PINN diagnostic decomposition`.
- **Pre-existing modified tracked files (`23`):** Phases 2–7 UI files across `frontend/src/components/*`, `frontend/src/pages/*`, `frontend/src/main.tsx`, and `frontend/src/test/app.test.tsx`.
- **Pre-existing untracked files preserved:** `UI_AUDIT_PHASE1.md` through `UI_MANUAL_VALIDATION_PHASE8_1.md`, `frontend/audit-preview.json`, `frontend/package.json.before-audit-fix`, `frontend/package-lock.json.before-audit-fix`, `step64_report_review.txt`, `step64_script_review.txt`, `frontend/public/assets/`, `frontend/src/components/layout/BottomStatusBar.tsx`, `frontend/src/components/ui/`, `frontend/src/styles/`, and Phase 2–7 Vitest suites (`appShell.test.tsx`, `designSystem.test.tsx`, `frankyIntegration.test.tsx`, `pinnDiagnostics.test.tsx`, `resultsAnalysis.test.tsx`, `simulationWorkspace.test.tsx`).

---

## 2. Seven Defects and Root Causes

| Defect | Severity | Observed Root Cause | Resolution Applied |
|---|---|---|---|
| **#1: Theme initialization & Dark-Mode contrast** | **HIGH** | `getInitialTheme()` in `appStore.ts` inspected `window.matchMedia('(prefers-color-scheme: dark)')`, forcing Dark Mode on OS dark systems; `[data-theme="dark"] .ds-shell-root` omitted `--ds-bg-input`, `--ds-bg-input-disabled`, and semantic `--ds-status-*` tokens, causing white-on-light notices and inputs; Plotly charts & `ConceptModal` hardcoded Light colors. | Default `getInitialTheme()` deterministically to `'light'` when `pinn_cal_theme` is unset (preserving explicit toggle persistence in `localStorage`); defined complete semantic Dark tokens in `design-system.css`; added `<option>` dark styling; parameterized `ConceptModal` and all Plotly charts via CSS vars / `getPlotlyThemeTokens(theme)`. |
| **#2: `TopStatusBar` overlap (`1366×768`, `1024×768`, `768×1024`)** | **HIGH** | `.ds-shell-header-left` lacked `overflow: hidden` / `flex: 1 1 0%`, causing left brand/spec chips to spill behind `.ds-shell-header-right` at `≤ 1366px`; at `≤ 1023px`, `.ds-shell-root .ds-shell-header` specificity (`0,2,0`) overrode `.ds-shell-header { height: auto }` (`0,1,0`), overflowing `44px` over `<main>`. | Added `flex: 1 1 0%; min-width: 0; overflow: hidden;` on `.ds-shell-header-left`; progressively hid `.ds-shell-brand-subtitle` (`≤ 1480px`), `.ds-shell-spec-strip` (`≤ 1380px`), `.ds-shell-context-label` (`≤ 1279px`), and toggle label (`≤ 820px`); increased `.ds-shell-root .ds-shell-header` mobile rule specificity so wrapped rows push `<main>` down cleanly (`0px` overlap). |
| **#3: `SystemStatusPage` checkpoint clipping & `1024px` overflow** | **MEDIUM** | `.ds-prop-value` lacked `min-width: 0; overflow-wrap: anywhere;`, while `.ds-results-grid-3` remained 3-column down to `899px`, letting long Windows paths clip inside cards (`1366×768`) and push document width to `1055px` (`+31px` at `1024×768`). | Added `min-width: 0; overflow-wrap: anywhere; word-break: break-word;` to `.ds-prop-value`, `flex-shrink: 0` to `.ds-prop-label`, switched `.ds-results-grid-3` to `2` columns below `1199px`, and rendered the full path in `SystemStatusPage` (`<code className="ds-checkpoint-path-code" title={...}>`) with a one-click `Copy` button. Also made `ResearchStatus` `Reference Checkpoint File` wrap-safe. |
| **#4: Hardcoded GTX 1650 GPU references** | **MEDIUM** | `OverviewPage.tsx` defaulted `systemStatus?.gpu_name \|\| 'NVIDIA GTX 1650'` (lines `15, 494`), rendered static prose `'~1.5 ms on NVIDIA GeForce GTX 1650'` (line `345`), and hardcoded `'FastAPI Active'` + `'pinn_v4_tikhonov015_seed42.pth (Frozen)'` offline. | Removed all GTX 1650 strings and hardcoded footer claims from `OverviewPage.tsx`; wired `OverviewPage` into shared `getRuntimeTelemetrySummary()`, displaying actual live hardware (`RTX 3050 Laptop GPU`, `H100`, CPU, etc.) or `'Unavailable (backend offline)'`. |
| **#5: `BeamPatternChart` / `BeamLab` legend collision** | **MEDIUM** | Horizontal Plotly legend (`y: 1.15`) and top peak annotations (`y: 2`, `-1.5`) occupied the same top band as Plotly's modebar controls (`margin.t: 36`). | Moved horizontal legends cleanly below the x-axis (`y: -0.24`, `yanchor: 'top'`, bottom margin `78–92px`) across `BeamLab`, `BeamPatternChart`, `BeforeAfterView`, `ElementAnalysisChart`, `CalibrationExplorer`, and `RobustnessLab`, and staggered `Target` / `V4 Peak` callout arrows with expanded y headroom `[-50, 8]`. |
| **#6: `ConceptTrigger` pill & Stage 03 wrapping** | **LOW** | `ConceptTrigger` hardcoded `width: 16; height: 16; borderRadius: '50%'` even when passed multi-word labels; `design-system.css` set `.h-val { overflow-wrap: anywhere; }`, breaking `c_prior` mid-token at `1366×768`. | Replaced inline circle styles on `ConceptTrigger` with `.ds-concept-trigger` flexible pills (`?` circle + `white-space: nowrap` label) while retaining compact circular `.ds-concept-trigger--icon` for icon-only `?` triggers; wrapped Stage 03 equations in `.ds-eq-nowrap`, switched `.h-val` to `overflow-wrap: break-word`, and set 5-column→2-column transition to `max-width: 1439px`. |
| **#7: `BottomStatusBar` offline label inconsistency** | **LOW** | `BottomStatusBar` rendered `'Checking'` whenever `health === null`, whereas `TopStatusBar`, `Sidebar`, `SystemStatusPage`, and `ResearchStatus` displayed `'OFFLINE'` / `'Offline'`. | Extracted `getRuntimeTelemetrySummary()` into `frontend/src/utils/runtimeStatus.ts` and consumed it across `TopStatusBar`, `BottomStatusBar`, `Sidebar`, `OverviewPage`, `SystemStatusPage`, and `ResearchStatus`, guaranteeing identical backend, model, compute, and Franky states everywhere. |

---

## 3. Files Modified & Created (Purpose Summary)

| File | Action | Purpose |
|---|---|---|
| `frontend/src/utils/runtimeStatus.ts` | Created | Shared pure helper (`getRuntimeTelemetrySummary`, `getFrankySimulationExpression`, `formatSignedDegrees`) unifying backend, compute/GPU, model, checkpoint, and Franky telemetry formatting. |
| `frontend/src/utils/plotlyTheme.ts` | Created | Shared Plotly Light/Dark palette (`getPlotlyThemeTokens`) matching `--ds-*` tokens. |
| `frontend/src/test/flexibilityAndDefects.test.tsx` | Created | 5 focused regression tests covering OS-dark-proof Light initialization, offline consistency without GTX 1650 fabrication, dynamic GPU switching (`NVIDIA H100 PCIe`), wrap/copy checkpoint path, `ConceptTrigger`, Stage 03 `.ds-eq-nowrap`, and dark Plotly tokens. |
| `frontend/src/store/appStore.ts` | Modified | Only `getInitialTheme()` updated (`+1/-2` lines) to default to `'light'` when `localStorage` has no explicit preference. |
| `frontend/src/styles/design-system.css` | Modified | Added full Dark-mode semantic tokens + `<select option>` styling, `.ds-concept-trigger`, `.ds-eq-nowrap`, `.ds-checkpoint-path-*`, responsive `TopStatusBar` rules, `.ds-prop-value` wrapping, `1439px` diagnostic breakpoint, and `1199px` 3-col breakpoint. |
| `frontend/src/components/layout/TopStatusBar.tsx` | Modified | Consumes `getRuntimeTelemetrySummary`, `getFrankySimulationExpression`, `formatSignedDegrees`; adds responsive CSS helper classes (`.ds-shell-context-label`, `.ds-shell-how-btn`). |
| `frontend/src/components/layout/BottomStatusBar.tsx` | Modified | Consumes shared `getRuntimeTelemetrySummary` and `getFrankySimulationExpression`, fixing contradictory `'Checking'` vs `'OFFLINE'` status. |
| `frontend/src/components/layout/Sidebar.tsx` | Modified | Consumes shared `getRuntimeTelemetrySummary` and `getFrankySimulationExpression`, eliminating duplicated GPU/backend logic. |
| `frontend/src/pages/OverviewPage.tsx` | Modified | Removed hardcoded `GTX 1650` / `~1.5 ms` / static `'FastAPI Active'` claims; consumes `getRuntimeTelemetrySummary` for live GPU, backend, and checkpoint telemetry. |
| `frontend/src/pages/SystemStatusPage.tsx` | Modified | Consumes `getRuntimeTelemetrySummary`; renders wrap-safe full checkpoint path with `Copy` button and clipboard feedback. |
| `frontend/src/pages/ResearchStatus.tsx` | Modified | Consumes `getRuntimeTelemetrySummary`; allows wrap-safe checkpoint file cell. |
| `frontend/src/components/common/ConceptExplainer.tsx` | Modified | Replaced fixed `16×16` circular inline styling with `.ds-concept-trigger` pills; aligned `ConceptModal` with `--ds-*` theme tokens. |
| `frontend/src/components/array/PinnDetectorFlow.tsx` | Modified | Wrapped Stage 03 mathematical tokens in `.ds-eq-nowrap`. |
| `frontend/src/pages/BeamLab.tsx` | Modified | Moved legend below x-axis, staggered `Target` / `V4 Peak` callouts with headroom `[-50, 8]`, applied `getPlotlyThemeTokens(theme)`. |
| `frontend/src/components/charts/BeamPatternChart.tsx` | Modified | Moved legend cleanly below x-axis and applied `getPlotlyThemeTokens(theme)`. |
| `frontend/src/components/charts/BeforeAfterView.tsx` | Modified | Moved legend below x-axis and applied `getPlotlyThemeTokens(theme)`. |
| `frontend/src/components/charts/ElementAnalysisChart.tsx` | Modified | Moved legend below x-axis and applied `getPlotlyThemeTokens(theme)`. |
| `frontend/src/pages/CalibrationExplorer.tsx` | Modified | Applied `getPlotlyThemeTokens(theme)` and bottom legend layout to histogram & beam plots. |
| `frontend/src/pages/RobustnessLab.tsx` | Modified | Applied `getPlotlyThemeTokens(theme)` and bottom legend layout to NMSE & phase-error sweep plots. |

---

## 4. Flexibility Improvements & Architectural Consolidation

1. **Single Telemetry Interpretation Source (`runtimeStatus.ts`):** Replaced 6 independent copies of backend-online checks, CUDA availability checks, GPU name formatting (`replace('NVIDIA GeForce ', '')` vs `|| 'CUDA Device'`), and Franky state switches across `TopStatusBar`, `BottomStatusBar`, `Sidebar`, `OverviewPage`, `SystemStatusPage`, and `ResearchStatus`.
2. **Centralized Plotly Theming (`plotlyTheme.ts`):** Eliminated hardcoded light colors (`#263442`, `#E4E9EF`, `#FFFFFF`) across all 6 Plotly chart components so theme switches propagate uniformly to axes, gridlines, legends, and callout annotations.
3. **Intrinsic CSS Wrapping & Specificity Cleanup:** Prevented layout fragility by enforcing `min-width: 0` + `overflow-wrap: anywhere` on tabular property values, `overflow: hidden` + `flex: 1 1 0%` on expandable header regions, and matching responsive selector specificity (`.ds-shell-root .ds-shell-header`) so responsive breakpoints never silently lose CSS cascades.

---

## 5. Hardcoded Assumptions Removed

- Removed OS-color-scheme forcing dark mode by default (`appStore.ts:143`).
- Removed `'NVIDIA GTX 1650'` and `'NVIDIA GeForce GTX 1650'` device/latency claims (`OverviewPage.tsx:15,345`).
- Removed hardcoded `'FastAPI Active'` online dot and static `'pinn_v4_tikhonov015_seed42.pth (Frozen)'` offline claim in `OverviewPage` footer.
- Removed hardcoded `'33,088'` fallback when `modelStatus` is null/offline in `TopStatusBar.tsx` (now renders `'—'` until verified).
- Removed fixed `16×16` circular badge assumption on `ConceptTrigger` and fixed `#f1f5f9` / `#fefce8` / `#263442` light-only colors in `ConceptModal` and Plotly components.

---

## 6. Legitimate Scientific Constants Retained

- Frozen V4 architecture & hyperparameter specification: `64` elements, `28 GHz` carrier (`n257/n261`), `0.50 λ` spacing, `Z_in = 73.1 + 42.5j Ω`, `δ = 0.15`, `α = 0.50`, `|Δc| ≤ √2·α`, `128 → 128 → 64 → 128` MLP (`33,088` parameters), `scientific-core-v1.0`, controlled split `800 / 200 / 200`, and locked Step 64 blind holdout metrics (`5,000` samples, `-14.23 dB` analytical NMSE vs `-14.81 dB` V4 NMSE, `0.0253°` pointing error, `0.99979` beam correlation).
- Backend-authoritative inference pipeline: `predict()`, `predict_with_diagnostics()`, physics prior vs neural residual vs packed final `ĉ`, and `DEFAULT_CONFIG` parameter bounds.

---

## 7. Automated Test Results

| Check | Command | Baseline (Phase 8.1) | Current (Phase 8.2) | Status |
|---|---|---|---|---|
| **Frontend Vitest** | `npm.cmd test` (`D:\Pinn-Cal\frontend`) | `7` files, `52 passed` | **`8` files, `57 passed` (`5.25s`, `EXIT_TEST=0`)** | **PASS** (+5 new Phase 8.2 tests) |
| **Backend Pytest** | `.\.venv\Scripts\python.exe -u -m pytest backend -vv --tb=short` (unsandboxed) | `31 passed`, `1 warning` | **`31 passed, 1 warning` (`7.68s`, `PYTEST_EXIT_CODE=0`)** | **PASS** |
| **TypeScript** | `npx.cmd tsc -b` | `0` errors | **`0` errors (`EXIT_TSC=0`)** | **PASS** |
| **Production Build** | `npm.cmd run build` (`vite v8.4.0`) | Built (`EXIT_BUILD=0`) | **`119` modules transformed, built in `1.56s` (`EXIT_BUILD=0`)** | **PASS** |
| **Oxlint** | `npm.cmd run lint` | `0` errors, `8` pre-existing warnings | **`0` errors, `8` pre-existing warnings (`80ms` on `62` files, `EXIT_LINT=0`)** | **PASS** (0 new warnings) |

---

## 8. Live Edge Validation Results

Validated against live FastAPI (`127.0.0.1:8000` on `NVIDIA GeForce RTX 3050 Laptop GPU`) + Vite (`127.0.0.1:5173`) in Microsoft Edge `158.0.4370.61`:
- **Header & Wrapping (`PASS`):** Across all `28` `(viewport × route)` checks: `MAX_HEADER_OVERLAP = 0`, `MAX_HEADER_MAIN_OVERLAP = 0`, `CLIPPED_CONCEPT_BTNS = 0`.
- **Dynamic GPU & Offline Consistency (`PASS`):** Online `OverviewPage` displayed `Device: NVIDIA GeForce RTX 3050 Laptop GPU` with `hasGtx1650: false`. Stopping FastAPI produced consistent `OFFLINE` / `Offline` / `Unavailable (backend offline)` across `TopStatusBar`, `Sidebar`, `BottomStatusBar`, `OverviewPage`, and `SystemStatusPage` (and `franky-error.svg` on System & Diagnostics).
- **Checkpoint Copyability (`PASS`):** `System & Diagnostics` displayed full `D:\Pinn-Cal\experimental\v4\models\pinn_v4_tikhonov015_seed42.pth` inside `.ds-checkpoint-path-code` with active `Copy` button (`hasCopyBtn: true`).
- **Beam Legend & Stage 03 (`PASS`):** `Beam Restoration Lab` legend renders below x-axis cleanly separated from modebar and staggered `Target: +20.0°` / `V4 Peak: +20.00°` callouts; `PinnDetectorFlow` Stage 03 renders cleanly in 2-col layout at `1366×768` with `Re/Im(c_prior)` unbroken.
- **Live Robustness Sweep & Stale Detection (`PASS`):** Live `Start Monte Carlo Experiment` sweep produced `2` Plotly curves + `5` evaluation rows; switching sweep selector to `coupling` displayed `Stale Monte Carlo Results`.
- **Runtime Health (`PASS`):** `0` console errors, `0` page exceptions, `0` HTTP `>= 400` responses, `0` failed asset loads (`FRANKY_BROKEN = 0`).

---

## 9. Responsive Viewport Results (All 7 Routes Verified)

| Viewport | `1920 × 1080` | `1366 × 768` | `1024 × 768` | `768 × 1024` |
|---|---|---|---|---|
| **Max Horizontal Overflow** | `0px` | `0px` | `0px` (was `+31px` on `system`) | `0px` |
| **Header Left/Right Overlap** | `0px` | `0px` | `0px` | `0px` |
| **Header Height / `<main>` Overlap** | `44px` / `0px` | `44px` / `0px` | `44px` / `0px` | `45px` / `0px` |
| **Franky Broken Images / Clipped Concept Triggers** | `0` / `0` | `0` / `0` | `0` / `0` | `0` / `0` |
| **Viewport Status** | **PASS** | **PASS** | **PASS** | **PASS** |

Evidence screenshots (`screenshots-82/`):
- [p82-simulation-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots-82/p82-simulation-1366x768.png), [p82-simulation-1024x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots-82/p82-simulation-1024x768.png), [p82-simulation-768x1024.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots-82/p82-simulation-768x1024.png)
- [p82-pinn-diag-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots-82/p82-pinn-diag-1366x768.png), [p82-beam-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots-82/p82-beam-1366x768.png), [p82-system-1024x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots-82/p82-system-1024x768.png)
- [p82-dark-calibration-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots-82/p82-dark-calibration-1366x768.png), [p82-dark-beam-1366x768.png](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/screenshots-82/p82-dark-beam-1366x768.png)
- Raw telemetry log: [edge_phase82_results.json](file:///C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/scratch/edge_phase82_results.json)

---

## 10. Light / Dark Theme Results

- **Default Light Theme Initialization (`PASS`):** Fresh Edge launch opened in `data-theme="light"`, `savedKey: null`, `bodyBg: rgb(246, 243, 234)` regardless of OS dark-mode setting.
- **Persistence Across Navigation & Reload (`PASS`):** Clicking `ThemeToggle` saved `pinn_cal_theme="dark"` in `localStorage` and persisted `data-theme="dark"` across full `Page.reload()` (`rootBg: rgb(15, 23, 42)`).
- **Dark-Mode Legibility (`PASS`):** `EngineeringNotice` (`rgba(56, 189, 248, 0.14)` bg, `rgb(241, 245, 249)` title), `EngineeringSelect` (`rgb(15, 23, 42)` bg, `rgb(241, 245, 249)` text), `Steering Angle` input (`20`), and Plotly chart axes/annotations all render clearly in Dark Mode.

---

## 11. Remaining Issues & Technical Debt (Deferred / Future Scope)

1. **`OverviewPage.tsx` Legacy Visual Aesthetic:** Retains oversized SaaS hero styling (`CALIBRATE THE ARRAY. RESTORE THE BEAM.`) and custom `index.css` panel styling rather than the compact Phase 2–6 engineering primitives; deferred to keep Phase 8.2 tightly scoped.
2. **Legacy `frontend/src/index.css` (`181,719 B`) & Unused `Header.tsx`:** Large legacy CSS remains alongside `design-system.css`; legacy `Header.tsx` still duplicates old hook calls (counted in `oxlint` warnings).
3. **Plotly Chunk Size (`dist/assets/dist-DKpdz6BU.js`, `4,670.13 kB`):** Pre-existing bundle size warning from `plotly.js-dist-min`; already behind React lazy-loading via `AsyncPlot`.
4. **Pre-Existing Warnings (`oxlint` + Vitest):** `8` pre-existing `oxlint` hook/fast-refresh warnings remain (`0` errors); Vitest async store/lazy-render tests emit React `act(...)` stderr warnings.
5. **Interactive Pointer Hover on Plotly Points:** Not manually mouse-hovered in headless Edge CDP mode.

---

## 12. Final Git Status

```text
 M frontend/src/components/array/AntennaArray.tsx
 M frontend/src/components/array/CalibrationFlow.tsx
 M frontend/src/components/array/ElementInspector.tsx
 M frontend/src/components/array/PinnDetectorFlow.tsx
 M frontend/src/components/charts/BeamPatternChart.tsx
 M frontend/src/components/charts/BeforeAfterView.tsx
 M frontend/src/components/charts/CalibrationPanel.tsx
 M frontend/src/components/charts/ElementAnalysisChart.tsx
 M frontend/src/components/common/ConceptExplainer.tsx
 M frontend/src/components/common/FrankyGuide.tsx
 M frontend/src/components/common/SimulationStory.tsx
 M frontend/src/components/common/StarCelebration.tsx
 M frontend/src/components/controls/ControlPanel.tsx
 M frontend/src/components/layout/AppShell.tsx
 M frontend/src/components/layout/Sidebar.tsx
 M frontend/src/components/layout/TopStatusBar.tsx
 M frontend/src/main.tsx
 M frontend/src/pages/BeamLab.tsx
 M frontend/src/pages/CalibrationExplorer.tsx
 M frontend/src/pages/Dashboard.tsx
 M frontend/src/pages/OverviewPage.tsx
 M frontend/src/pages/ResearchStatus.tsx
 M frontend/src/pages/RobustnessLab.tsx
 M frontend/src/pages/SystemStatusPage.tsx
 M frontend/src/store/appStore.ts
 M frontend/src/test/app.test.tsx
?? UI_APPLICATION_SHELL_PHASE3.md
?? UI_AUDIT_PHASE1.md
?? UI_DESIGN_SYSTEM_PHASE2.md
?? UI_FRANKY_INTEGRATION_PHASE7.md
?? UI_FULL_APPLICATION_VALIDATION_PHASE8.md
?? UI_MAIN_SIMULATION_PHASE4.md
?? UI_MANUAL_VALIDATION_PHASE8_1.md
?? UI_PHASE8_2_DEFECT_RESOLUTION_AND_FLEXIBILITY.md
?? UI_PINN_DIAGNOSTICS_PHASE5.md
?? UI_RESULTS_ANALYSIS_PHASE6.md
?? frontend/audit-preview.json
?? frontend/package-lock.json.before-audit-fix
?? frontend/package.json.before-audit-fix
?? frontend/public/assets/
?? frontend/src/components/layout/BottomStatusBar.tsx
?? frontend/src/components/ui/
?? frontend/src/styles/
?? frontend/src/test/appShell.test.tsx
?? frontend/src/test/designSystem.test.tsx
?? frontend/src/test/flexibilityAndDefects.test.tsx
?? frontend/src/test/frankyIntegration.test.tsx
?? frontend/src/test/pinnDiagnostics.test.tsx
?? frontend/src/test/resultsAnalysis.test.tsx
?? frontend/src/test/simulationWorkspace.test.tsx
?? frontend/src/utils/
?? step64_report_review.txt
?? step64_script_review.txt
```

---

## 13. Protected Scientific & Backend Files Confirmation

- `git diff --stat -- backend/ experimental/ frontend/src/types/api.ts frontend/package.json frontend/package-lock.json` is completely empty (`0` lines modified).
- `frontend/src/store/appStore.ts` was modified **strictly** in `getInitialTheme()` (`+1/-2` lines) as authorized for Defect #1; all Zustand API requests, polling (`15_000 ms`), and scientific simulation actions remain unchanged.
- All baseline untracked files and previous phase reports remain intact; nothing was staged, committed, reset, or pushed.

---

*Phase 8.2 defect resolution, flexibility improvements, and full verification complete. Stopped prior to Phase 9; awaiting user review and approval.*
