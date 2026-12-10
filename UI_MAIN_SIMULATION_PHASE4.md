# PINN-Cal — Phase 4: Main Simulation Interface Specification

**Project:** PINN-Cal (Physics-Informed Neural Network Calibration)  
**Branch:** `v4-integration` (Base commit: `f8b8119 feat: integrate V4 PINN diagnostic decomposition`)  
**Scope:** Phase 4 redesign of the Live Array & Inspector workspace (`Dashboard.tsx`, `ControlPanel.tsx`, `ElementInspector.tsx`, `AntennaArray.tsx`, `PinnDetectorFlow.tsx`, `CalibrationFlow.tsx`, and `.ds-sim-*` styles in `design-system.css`). Other pages, Phase 3 shell files, Zustand store behavior, API types/endpoints, scientific calculations, and the Python backend remain untouched.

---

## 1. Three-Part Workspace Layout (`Dashboard.tsx`)

Replaced the marketing-style hero opening (`HeroSection`) and vertical story scroll with an HFSS/CST/MATLAB-inspired engineering simulation layout (`.ds-sim-workspace`):

1. **Workspace Header & Command Toolbar (`EngineeringSectionHeader` + `EngineeringToolbar`):**
   - Live configuration descriptor (`{num_elements}-element ULA at {GHz} ({spacing}λ spacing), target {angle}°`) + `EngineeringStatusBadge`.
   - Direct execution toolbar (`Run Simulation`, `Reset Defaults`), active `Selected Element` indicator, collapsible inspector toggle (`< 1280px`), and `FrankyMascot` (`size="xs"`, `placement="workspace"`).
2. **Primary Two-Column Stage (`.ds-sim-grid`):**
   - **A. Main Simulation Area (`.ds-sim-main`):** Places the 64-element ULA canvas (`AntennaArray`) directly at the top of the workspace as the primary instrument, followed immediately by the consolidated `ControlPanel`.
   - **B. Docked Right Element Inspector (`.ds-sim-inspector`, `320px`):** Single sticky right-hand inspector (`max-height: calc(100vh - 44px - 26px - 24px); overflow-y: auto` on `>= 1280px`; collapsible/stacked on `< 1280px`). Eliminates the duplicate inline inspector blocks previously mounted twice in `Dashboard.tsx`.
3. **C. Full-Width Diagnostics & Verification Stage:**
   - `WorkflowPipeline` progress bar → `PinnDetectorFlow` (Three-Stage Physics Prior / Neural Residual / Final Output decomposition) → `CalibrationFlow` → `BeforeAfterView` (inside `EngineeringPanel`) → `CalibrationPanel` & `ElementAnalysisChart` side-by-side → `SimulationStory`.

---

## 2. Right Element Inspector (`ElementInspector.tsx`)

Redesigned into a compact `320px`-ready `EngineeringPanel` displaying strictly backend-supplied and geometry-derived element telemetry:
- **Identity & Coordinate:** `ELEMENT #n`, port index `n / N`, and computed physical ULA coordinate relative to aperture center (`positionLambda = (idx - (N - 1) / 2) * spacing_lambda`, displayed in `λ`) alongside input impedance note.
- **Navigation:** `◀ Prev`, `Next ▶`, `EngineeringSelect` element jump dropdown, and quick edge/center pills (`#1`, `#32`, `#N`) with safe clamping when `num_elements < 17`.
- **Sections:**
  1. **Ideal Excitation:** Phase, magnitude/gain, and rectangular complex representation.
  2. **Observed / Impaired:** Phase impairment, gain impairment, `V_hw`, `I_obs`, and severity status badge (`Impaired` / `Severe`).
  3. **V4 Estimated Compensation:** Displays authoritative backend final weight (`Final PINN Correction (ĉ_n)` or `Analytical Fallback (c_ana,n)`), `Physics Prior (c_prior)`, and `Learned Residual (Δc, net output)` with explicit `Unavailable (analytical fallback)` text when PINN is inactive.
  4. **Post-Compensation State & Simulation Ground Truth:** Displays `V_post,n = V_hw,n · ĉ_n`, residuals, and ground truth errors.

---

## 3. Parameter-Control Consolidation (`ControlPanel.tsx`)

Replaced custom `.tactile-range` cards with Phase 2 primitives (`EngineeringPanel`, `EngineeringToolbar`, `ToolbarDivider`, `ParameterGroup`, `EngineeringSelect`, `EngineeringInput`, `EngineeringButton`, `EngineeringNotice`):
- **Array Geometry & Carrier:** `Array Elements (N)`, `Operating Frequency` (28/39/60 GHz), and `Element Spacing (d)` (`unit="λ"`, `[0.25, 1.00]`).
- **Beam Steering Target:** `Steering Angle (θ₀)` (`unit="deg"`, `[-60, 60]`).
- **RF Hardware Impairments:** `Phase Error Std Dev (σ_ϕ)` (`unit="deg"`, `[0, 45]`) and `Gain Error Std Dev (σ_g)` (`unit="dB"`, `[0, 6]`).
- **Measurement & Calibration:** `Receiver SNR` (`unit="dB"`, `[-10, 60]`), `Coupling Mismatch (ΔZ)` (`unit="ratio"`, `[0.00, 0.50]`), and `Monte Carlo Seed` (`unit="int"`, `[0, 9999]`).
- Preserves quick test presets (`Demo +20° / 20 dB`, `Broadside 0°`, `Stress 10 dB / ±30% ΔZ`, `High Skew σ=35°`), enforces all pre-existing UI bounds via inline validation alerts without modifying `SimulationRequest` limits, and highlights active 64E/28 GHz compatibility.

---

## 4. PINN V4 Diagnostic Presentation & Scientific Integrity (`PinnDetectorFlow.tsx`, `CalibrationFlow.tsx`, `AntennaArray.tsx`)

- **Design-System Trace Framing (`PinnDetectorFlow.tsx`):** Stage 02 (`Physics Prior c_prior`) carries `--ds-trace-prior` (`#477DAA`), Stages 03 & 04 (`Bounded Neural Residual Δc` and `Final PINN Correction ĉ`) carry `--ds-trace-pinn` (`#285F91`), and Stage 05 carries `--ds-trace-ideal` (`#287A52`). Zero React recomputation of `ĉ`; values come strictly from `elements[idx]` fields.
- **Confirmed Bug Fixed (`CalibrationFlow.tsx`):** Audit inspection confirmed synthetic idle/fallback literals (`20.0`, `2.0`, `18.5`, `1.8`) inside `CalibrationFlow.tsx`. Removed all hardcoded placeholder numbers: pre-simulation renders `'—'` with `'Awaiting simulation'`; when `pinn_available === false` or `pinn_correction_* === null`, Stages 2 and 3 explicitly state `2. PINN ESTIMATE (UNAVAILABLE)` / `3. PINN WEIGHT (UNAVAILABLE)` with `'—'` instead of silently substituting analytical numbers under PINN headings.
- **Array Synchronization (`AntennaArray.tsx`):** Safe index clamping when `numElements < 17`, and dynamic display of `config.frequency_hz` and `config.element_spacing_lambda` instead of hardcoded `28 GHz` / `0.5 λ`.

---

## 5. Franky Integration (Placeholder Mode)

Uses `FrankyMascot` (`size="xs"`, `data-asset-status="placeholder"`):
- **Simulation Workspace Toolbar (`placement="workspace"`):** Dynamic solver cue (`ready`, `computing`, `complete`, `warning`, `error`).
- **PINN V4 Diagnostic Header (`placement="diagnostic"`):** Compact `analyzing` / `warning` / `ready` assistant icon beside V4 architecture tags.
- **Preserved Optional Super Mode:** Existing `FrankyGuide` and `StarCelebration` continue functioning identically when the user enables Super Mode.

---

## 6. Files Changed

| Action | Path | Summary |
|---|---|---|
| Modified | `frontend/src/styles/design-system.css` | Added Phase 4 `.ds-sim-*` workspace grid, `320px` sticky inspector, control grid, and trace accent rules |
| Modified | `frontend/src/pages/Dashboard.tsx` | Three-part workspace layout; removed `HeroSection` banner and duplicate inline `ElementInspector` |
| Modified | `frontend/src/components/array/ElementInspector.tsx` | Redesigned for `320px` right dock with Phase 2 primitives, ULA `x_n` coordinate, and full V4 decomposition |
| Modified | `frontend/src/components/controls/ControlPanel.tsx` | Consolidated controls into `ParameterGroup`, `EngineeringInput` (unit slots), `EngineeringSelect`, and `EngineeringToolbar` |
| Modified | `frontend/src/components/array/CalibrationFlow.tsx` | Removed synthetic `20.0`/`2.0`/`18.5`/`1.8` placeholders; explicit unavailable labels when PINN is inactive |
| Modified | `frontend/src/components/array/PinnDetectorFlow.tsx` | Added compact `FrankyMascot` diagnostic cue; preserved all V4 calculations and test assertions |
| Modified | `frontend/src/components/array/AntennaArray.tsx` | Dynamic aperture frequency/spacing strip and safe element selection index clamping |
| Created | `frontend/src/test/simulationWorkspace.test.tsx` | Added Phase 4 regression suite (single docked inspector, selection sync, bounds, no fake placeholders) |
| Created | `UI_MAIN_SIMULATION_PHASE4.md` | Phase 4 deliverable report |

---

## 7. Validation Results

### Unit Tests, TypeScript, Build & Lint (Observed after final edits)
- **`npm.cmd test` (`vitest run`):** **PASS** — `4` files (`designSystem.test.tsx`: `5`, `appShell.test.tsx`: `4`, `simulationWorkspace.test.tsx`: `4`, `app.test.tsx`: `26`), **`39 passed`**, `0 failed` (`Duration 5.50s`).
- **`npx.cmd tsc -b`:** **PASS** (`0` errors).
- **`npm.cmd run build` (`tsc -b && vite build`):** **PASS** (`117` modules, `1.81s`):
  - `dist/index.html`: `0.47 kB` (gzip `0.30 kB`)
  - `dist/assets/index-DC4OrZOe.css`: `154.55 kB` (gzip `25.33 kB`)
  - `dist/assets/index-ClDBNK2v.js`: `544.83 kB` (gzip `147.41 kB`)
  - `dist/assets/dist-B5LSu-dN.js`: `4,670.13 kB` (gzip `1,418.86 kB`)
- **`npm.cmd run lint` (`oxlint`):** **PASS** (`0` errors, `11` pre-existing warnings across `56` files in `86ms`; **0 new warnings** in Phase 4 files).
- **Protected Files Check:** Verified zero changes in `backend/`, `experimental/`, `frontend/src/types/api.ts`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/src/store/`, or non-simulation pages (`OverviewPage.tsx`, `CalibrationExplorer.tsx`, `BeamLab.tsx`, `RobustnessLab.tsx`, `ResearchStatus.tsx`, `SystemStatusPage.tsx`).

### Live Browser Visual Smoke Test
- **Status:** **Not performed** — Chrome remote debugging remains inactive in this environment (`DevToolsActivePort` ENOENT as verified during Phase 3), so visual rendering at `1440px` / `1024px` / `<900px` was not visually verified in a live browser.
- **Manual Verification Steps (for local browser check):**
  1. Start backend (`uvicorn`) and `npm run dev` in `D:\Pinn-Cal\frontend`, open `02 Live Array & Inspector`.
  2. At `>= 1280px`, confirm `AntennaArray` + `ControlPanel` sit side-by-side with the `320px` sticky `ElementInspector`, clicking array patch elements updates `#1`..`#64` in the dock, and no duplicate inspector appears below.
  3. At `~1024px` and `< 900px`, verify `Hide/Show Element Inspector` collapses/expands the dock cleanly without clipping the SVG array or Plotly charts.
  4. Switch `Array Elements` to `32` and run simulation: verify `PINN V4` shows unavailable/analytical fallback without fabricated `18.50°` values.

---

## 8. Known Limitations

1. Live Chrome pixel rendering and scroll behavior remain unverified by automated browser tooling until Chrome remote debugging is enabled.
2. `BeforeAfterView`, `CalibrationPanel`, `ElementAnalysisChart`, and `SimulationStory` inside the lower verification band retain their pre-existing inner card styles until Phase 6 (`Results and Analysis`).
3. `HeroSection.tsx` remains unused in `frontend/src/components/layout/` per zero-deletion protection rules.

---

## 9. Recommendations for Phase 5 (PINN Diagnostics Refinement)

1. Audit `PinnDetectorFlow` responsiveness on compact `1024px` laptop screens where the 5-stage horizontal grid transitions to stacked cards, ensuring all stage arrows and equations scale cleanly with `--ds-*` tokens.
2. Add focused diagnostic comparison helpers (e.g., compact side-by-side summary badge for `|c_prior|`, `|Δc| <= √2·α`, `|ĉ|` across selected edge/center elements) without modifying backend calculations.
3. Proceed to Phase 6 for `BeforeAfterView`, `BeamLab`, `CalibrationExplorer`, `CalibrationPanel`, `ResearchStatus`, and `SystemStatusPage`.
