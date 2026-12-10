# PINN-Cal — Phase 6: Results and Analysis Redesign

**Project:** PINN-Cal (Physics-Informed Neural Network Calibration)  
**Branch:** `v4-integration` (Base commit: `f8b8119 feat: integrate V4 PINN diagnostic decomposition`)  
**Scope:** Phase 6 redesign and scientific integrity hardening of results-and-analysis views and chart panels (`CalibrationPanel`, `BeforeAfterView`, `ElementAnalysisChart`, `BeamPatternChart`, `SimulationStory`, `CalibrationExplorer`, `BeamLab`, `RobustnessLab`, `ResearchStatus`, `SystemStatusPage`, plus `.ds-results-*` rules in `design-system.css`).

---

## 1. Files Inspected and Modified

### Inspected
- `frontend/src/components/charts/CalibrationPanel.tsx`
- `frontend/src/components/charts/BeforeAfterView.tsx`
- `frontend/src/components/charts/ElementAnalysisChart.tsx`
- `frontend/src/components/charts/BeamPatternChart.tsx`
- `frontend/src/components/common/SimulationStory.tsx`
- `frontend/src/pages/CalibrationExplorer.tsx`
- `frontend/src/pages/BeamLab.tsx`
- `frontend/src/pages/RobustnessLab.tsx`
- `frontend/src/pages/ResearchStatus.tsx`
- `frontend/src/pages/SystemStatusPage.tsx`
- `frontend/src/types/api.ts`

### Modified / Created
| Action | Path | Summary |
|---|---|---|
| Modified | `frontend/src/styles/design-system.css` | Added `.ds-results-*` grids, `.ds-table` tabular styling, `.ds-trace-label-*`, 8x8 diagnostic map, roadmap cards, and breakpoints |
| Modified | `frontend/src/components/charts/CalibrationPanel.tsx` | Converted to `EngineeringPanel`/`EngineeringNotice`/`ds-table`; strictly separates Analytical Baseline vs PINN-Cal V4 |
| Modified | `frontend/src/components/charts/BeforeAfterView.tsx` | Unified trace palette (`#287A52`, `#B83A3A`, `#B7791F`, `#285F91`), removed hardcoded `1.8°`/`-13.2 dB` fallbacks, explicitly labelled active source |
| Modified | `frontend/src/components/charts/ElementAnalysisChart.tsx` | Converted to `EngineeringPanel`/`EngineeringTabs`/`EngineeringEmptyState`; nulls missing PINN points instead of plotting `0` |
| Modified | `frontend/src/components/charts/BeamPatternChart.tsx` | Aligned trace palette, legend, empty/loading states, and clean memo deps with Phase 2 primitives |
| Modified | `frontend/src/components/common/SimulationStory.tsx` | Converted to `EngineeringPanel`, fixed raw `$C = H^{-1}$` text to `C = H⁻¹`, and aligned metrics with active trace |
| Modified | `frontend/src/pages/CalibrationExplorer.tsx` | Redesigned with `ParameterGroup`/`EngineeringPanel`/`EngineeringMetric`/`ds-table`; eliminated fake `0` PINN map values and unlabelled analytical fallback |
| Modified | `frontend/src/pages/BeamLab.tsx` | Redesigned steering bar, plot panel, alignment properties, progression cards, 6-metric wall, and 4-method comparison table; eliminated silent `metrics.*` analytical fallback under PINN labels |
| Modified | `frontend/src/pages/RobustnessLab.tsx` | Added stale-result tracking (`lastRunParams` + `result.sweep_type` comparison), explicit `Stale Monte Carlo Results` warning, and chart/table locking to `result.sweep_type` |
| Modified | `frontend/src/pages/ResearchStatus.tsx` | Separated frozen Step 64 reference specs from live backend telemetry; removed fabricated GPU/Python/epoch/status defaults when offline |
| Modified | `frontend/src/pages/SystemStatusPage.tsx` | Converted to 3-panel layout (`Runtime Environment`, `PINN Architecture & Checkpoint`, `Frozen Baseline Reference`); removed stale `models/pinn_cal_final_best.pth` fallback and offline hardware fabrication |
| Created | `frontend/src/test/resultsAnalysis.test.tsx` | Added 5 focused regression tests covering all Phase 6 guarantees |
| Created | `UI_RESULTS_ANALYSIS_PHASE6.md` | Phase 6 deliverable report |

---

## 2. Page-by-Page Implementation Summary

1. **Calibration Comparison & Summary (`CalibrationPanel.tsx`, `SimulationStory.tsx`):**
   - Tabular monospace alignment (`.ds-table-num`) with analytical (`#B7791F` text `#8A5812`) vs PINN-Cal V4 (`#285F91`) trace headings and `EngineeringEmptyState` when pre-simulation.
   - `SimulationStory` eliminates raw LaTeX delimiters (`$C = H^{-1}$` → `C = H⁻¹`) and reports active beam/NMSE outcomes transparently.
2. **Beam Visualizations (`BeforeAfterView.tsx`, `BeamPatternChart.tsx`, `BeamLab.tsx`):**
   - Consistent trace colours across all beam plots: Ideal (`#287A52`, dashed), Uncalibrated (`#B83A3A`), Analytical Baseline (`#B7791F`), PINN-Cal V4 (`#285F91`).
   - Removed silent `metrics.*` fallback in `BeamLab.tsx` when `beam.pinn` is unavailable; `PINN-Cal V4 Peak` and PINN table cells explicitly show `Unavailable` while analytical metrics stay visible in Analytical Baseline columns.
   - Removed hardcoded `?? 1.8` / `?? -13.2` fallbacks in `BeforeAfterView.tsx`.
3. **Element Error Analysis & Explorer (`ElementAnalysisChart.tsx`, `CalibrationExplorer.tsx`):**
   - `ElementAnalysisChart` replaces `0` fallback with `null` when PINN residuals are unavailable so Plotly omits uncomputed segments.
   - `CalibrationExplorer` clearly separates simulation inputs (`ParameterGroup`) from measured outputs, flags Analytical Fallback vs PINN-Cal V4 in the element preview and metric wall, and skips synthetic zeroing in the 64-element map (`—` rendered for unavailable PINN estimates).
4. **Robustness Lab (`RobustnessLab.tsx`):**
   - Charts, hover tooltips, roadmap progression, and table unit headers always bind to `result.sweep_type` (`resultSweepMeta`), never to newly edited dropdown state.
   - Tracks executed `{ sweep_type, num_samples, seed }` to trigger an explicit **`Stale Monte Carlo Results`** `EngineeringNotice` + `Stale Results` badge whenever `sweepType`, `numSamples`, or `seed` diverges from the displayed result.
5. **Research & System Status (`ResearchStatus.tsx`, `SystemStatusPage.tsx`):**
   - Removed stale V3 checkpoint string `models/pinn_cal_final_best.pth` from `SystemStatusPage.tsx` (`Unavailable (backend offline)` shown instead when `modelStatus` is null).
   - Removed fabricated offline defaults (`3.11.15`, `2.5.1+cu121`, `NVIDIA GeForce GTX 1650`, `cuda:0`, `Windows`, `Epoch 29`, green `Loaded` badge when offline/unloaded) from both `ResearchStatus` and `SystemStatusPage`, preserving explicit **Frozen Reference** specs in clearly labelled panels.

---

## 3. Franky Integration

- Compact `FrankyMascot` (`size="xs"`, placeholder mode `data-asset-status="placeholder"`) placed contextually in header strips of `CalibrationExplorer`, `BeamLab`, `RobustnessLab`, `ResearchStatus`, and `SystemStatusPage`, reflecting live compute/health states without competing with technical results or plots. Final transparent assets remain deferred to Phase 7.

---

## 4. Regression Tests and Validation Results

Executed after all Phase 6 edits on `v4-integration`:

- **`npm.cmd test` (`vitest run`):** **PASS** — `6` test files ([resultsAnalysis.test.tsx](file:///d:/Pinn-Cal/frontend/src/test/resultsAnalysis.test.tsx): `5`, `pinnDiagnostics.test.tsx`: `4`, `simulationWorkspace.test.tsx`: `4`, `appShell.test.tsx`: `4`, `designSystem.test.tsx`: `5`, `app.test.tsx`: `26`), **`48 passed`**, `0 failed` (`Duration 4.62s`).
- **`npx.cmd tsc -b`:** **PASS** (`0` errors).
- **`npm.cmd run build` (`tsc -b && vite build`):** **PASS** (`117` modules transformed, built in `1.53s`):
  - `dist/index.html`: `0.47 kB` (gzip `0.30 kB`)
  - `dist/assets/index-Bg2lGsHE.css`: `161.51 kB` (gzip `26.20 kB`)
  - `dist/assets/index-yYYWtwjD.js`: `486.05 kB` (gzip `140.13 kB`) — under 500 kB entry threshold
  - `dist/assets/dist-W6Eq8lMt.js`: `4,670.13 kB` (gzip `1,418.86 kB`, existing Plotly bundle)
- **`npm.cmd run lint` (`oxlint`):** **PASS** (`0` errors, `8` pre-existing warnings across `58` files in `92ms`; reduced from 11 prior warnings, `0` new warnings in modified files).

---

## 5. Protected-File Verification & Browser Status

- **Protected Files:** Verified untouched (`backend/`, `experimental/`, `frontend/src/types/api.ts`, `frontend/src/store/appStore.ts`, `frontend/package.json`, `frontend/package-lock.json`, Phase 3 shell files, and Phase 4 simulation controls). No duplicate polling or altered intervals introduced.
- **Browser Verification Status:** **Not performed in a live Chrome instance** (Chrome remote debugging `DevToolsActivePort` unavailable in this environment). All layout responsiveness, plot configs, stale-state detection, and fallback behaviors were verified via Vitest jsdom unit tests and static inspection.

---

## 6. Known Limitations and Remaining Work

1. Live Chrome visual verification across all 7 routes (`1440px` and `1024px`) with active FastAPI backend responses should be completed once Chrome remote debugging or local manual testing runs.
2. **Phase 7 (Franky Integration):** Replace placeholder `★FR` emblems with approved optimized (`<= 25 KB`) transparent post-timeskip Franky SVG/WebP illustrations across header, simulation assistant, diagnostic slots, completion/empty/error states, and `FrankyGuide`.
3. **Phase 8 & 9:** Full end-to-end validation (including scientific parity & performance audit) and clean release/commit preparation.
