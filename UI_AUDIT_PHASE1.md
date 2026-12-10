# PINN-Cal — Phase 1: Complete Frontend UI Audit & Redesign Plan

**Project:** PINN-Cal (Physics-Informed Neural Network Calibration for 5G Massive MIMO Arrays)  
**Repository:** `https://github.com/ajaysivakumar22/pinn-cal.git`  
**Workspace:** `D:\Pinn-Cal` | **Branch:** `v4-integration` | **HEAD:** `f8b8119` (`feat: integrate V4 PINN diagnostic decomposition`)  
**Audit Date:** 2026-12-10  
**Scope:** Strictly read-only Phase 1 frontend inspection and Phase 2–9 redesign planning. Zero source files modified.

---

## 1. Executive Summary

The PINN-Cal V4 backend inference, 130-feature preconditioner + bounded neural residual pipeline (`PINNCalV4`), and diagnostic decomposition (`pinn_physics_prior_*`, `pinn_neural_residual_*`, `pinn_correction_*`) are validated and live. However, inspection of the entire frontend (`D:\Pinn-Cal\frontend\src`) reveals a fragmented UI accumulated across multiple rapid iterations (starter Vite files, legacy top-bar components, an editorial warm-cream `#F6F3EA` / SaaS-hero prototype, and later dark-accented step-75 modules).

Key findings confirmed during inspection:
- **Visual & Architectural Fragmentation:** The app mixes a warm off-white editorial background (`--bg: #F6F3EA`) with Slate `#f8fafc` / pure `#ffffff` inline panels, oversized marketing hero sections (`HeroSection.tsx`, `OverviewPage.tsx`), rounded pill badges, multi-stop gradients, and two competing navigation implementations (`Header.tsx` unused in shell vs `Sidebar.tsx` + `TopStatusBar.tsx`).
- **Critical UI Bugs & Dead Controls:** Several `ConceptTrigger` buttons pass concept keys missing from `CONCEPTS` (`pinn_architecture`, `compensation_weights`, `beam_correlation`, `psll`, `analytical_baseline`), making help triggers silently no-op; `ConceptTrigger` also constrains multi-word labels into a `16px × 16px` circle. `Sidebar.tsx` highlights `OVERVIEW` when `activeView === 'dashboard'` while `App.tsx` renders `<Dashboard />`. `index.html` still sets `<title>frontend</title>`.
- **Scientific Presentation & Consistency Gaps:** `BeamLab.tsx`, `BeforeAfterView.tsx`, and `SimulationStory.tsx` fall back to or directly display `metrics` (populated from `beam.analytical` on the backend) next to `PINN-Cal V4` titles, and `SimulationStory.tsx` renders raw unparsed LaTeX (`$C = H^{-1}$`). `ResearchStatus.tsx` and `SystemStatusPage.tsx` hardcode the V3 `800 / 200 / 200` split instead of V4's `modelStatus.train_samples` (`2000`) and `val_samples` (`500`), and `SystemStatusPage.tsx` still displays `'models/pinn_cal_final_best.pth'` as its checkpoint fallback. `Dashboard.tsx` renders `ElementInspector` twice on the same scroll page and places a conflicting steering slider in `HeroSection.tsx`.
- **Franky Mascot Fragmentation:** `Sidebar.tsx` renders a `686.9 KB` opaque JPEG (`franky.jpg`, duplicated in `public/`), `FrankyGuide.tsx` renders an unrelated yellow-faced geometric SVG, and other pages/states either show text stars (`★`) or omit Franky entirely.
- **Performance Concerns:** A `181.7 KB` (`8,698`-line) monolithic CSS file (`index.css`), external Google Fonts CSS `@import`, `480 ms` of artificial `setTimeout` delays in `runSimulation()`, 15s unconditional triple-endpoint polling, redundant `loadSystemStatus()` calls on page mounts, `64` SVG `<filter>` passes in `AntennaArray.tsx`, and non-memoized chart trace allocations in `RobustnessLab.tsx`.

The redesign plan replaces this patchwork with a cohesive **engineering simulation workbench** (inspired by ANSYS HFSS, CST Studio Suite, and MATLAB RF environments) built on a crisp neutral light palette, unified left workspace tree, docked parameter/properties panels, clean tabular/chart views, and consistent post-timeskip Franky assistant assets—while keeping **100% of backend Python code, API schemas, V4 model weights, and scientific calculations untouched**.

---

## 2. Current Frontend Architecture

- **Build & Tooling (`D:\Pinn-Cal\frontend\package.json`):**
  - React `^19.2.8` + React DOM `^19.2.8`
  - TypeScript `~6.0.2` (`tsconfig.app.json` + `tsconfig.node.json`)
  - Vite `^8.3.0` (`vite.config.ts`: minimal `@vitejs/plugin-react` config, no Tailwind/PostCSS)
  - Vitest `^5.0.1`, `@testing-library/react ^16.3.3`, `@testing-library/jest-dom ^7.0.1`, `jsdom ^29.1.1`
  - Linter: `oxlint ^1.81.0` (`.oxlintrc.json`)
  - Libraries: `zustand ^5.0.15`, `axios ^1.20.0`, `plotly.js ^4.1.1`, `react-plotly.js ^4.1.0`, `gsap ^3.15.0` (**installed in `package.json`**, not imported anywhere in `src/` — verified unused!).
- **Entry Points:**
  - `frontend/index.html` (`<title>frontend</title>`, mounts `/src/main.tsx`)
  - `frontend/src/main.tsx` (imports `./index.css`, renders `<StrictMode><App /></StrictMode>`)
  - `frontend/src/App.tsx` (switches rendered page using `useAppStore().activeView` inside `<AppShell>`)
- **API Client (`frontend/src/api/client.ts`):**
  - Hardcoded `BASE_URL = 'http://localhost:8000'`, `timeout: 120_000`
  - 5 Axios wrappers: `fetchHealth()` (`/api/health`), `fetchSystemStatus()` (`/api/system-status`), `fetchModelStatus()` (`/api/model-status`), `postSimulation()` (`/api/simulation`), `postRobustness()` (`/api/robustness`)
- **State Management (`frontend/src/store/appStore.ts`):**
  - Single monolithic Zustand store holding: `theme` (`'light' | 'dark'`, persisted under `localStorage['pinn_cal_theme']`), `activeView`, `superMode`, `frankyMessage`, `showStarCelebration`, `config` (`DEFAULT_CONFIG`: 64 elements, 28 GHz, 0.5 λ, θ₀=20°, σ_φ=20°, σ_g=2 dB, SNR=20 dB, ΔZ=0.2, seed=42), `simulationResult`, `simulateState`, `simulateError`, `workflowStage`, `arrayDisplayMode`, `selectedElement` (default `16`), `calibrationMetric`, `activeConcept`, `isHowItWorksOpen`, `health`, `systemStatus`, `modelStatus`, `robustnessResult`, `robustnessState`, `robustnessError`.
- **Current Repository State (Task A):**
  - Branch: `v4-integration` tracking `origin/v4-integration`
  - Modified tracked files: None
  - Preserved untracked files (`5`):
    - `frontend/audit-preview.json` (`22,002 B`)
    - `frontend/package-lock.json.before-audit-fix` (`186,900 B`)
    - `frontend/package.json.before-audit-fix` (`930 B`)
    - `step64_report_review.txt` (`35,472 B`)
    - `step64_script_review.txt` (`19,408 B`)

---

## 3. Complete Route and Page Inventory

The application uses **Zustand state-based routing** (`activeView` in `App.tsx`), **not** URL routing (`react-router-dom` is absent). All "routes" are view IDs on `/`:

| View ID (`ActiveView`) | Sidebar Index & Label | Rendered Page Component | Purpose |
| :--- | :--- | :--- | :--- |
| `'overview'` *(initial default)* | `01 OVERVIEW` | `OverviewPage.tsx` | V4 architecture intro, 4-stage story, at-a-glance specs, runtime footer |
| `'simulation'` | `02 LIVE ARRAY` | `Dashboard.tsx` | Long vertical narrative containing hero, workflow pipeline, 64-element ULA, inspector (×2), controls, V4 decomposition flow, beam & metrics verification |
| `'dashboard'` *(legacy alias)* | *(Incorrectly highlights `01 OVERVIEW` in `Sidebar.tsx`)* | `Dashboard.tsx` | Backward-compatible alias for `'simulation'` |
| `'calibration'` | `03 CALIBRATE` | `CalibrationExplorer.tsx` | Two-column config + summary, metric wall, comparison table, 8×8 diagnostic heatmap, stats, Plotly error histogram & beam preview |
| `'beam'` | `04 BEAM RESTORATION` | `BeamLab.tsx` | Target angle slider, full 4-trace Plotly radiation pattern, pointing alignment sidebar, before/after comparison, metric wall, method table |
| `'robustness'` | `05 ROBUSTNESS LAB` | `RobustnessLab.tsx` | Monte Carlo sweep config (SNR / Coupling / Steering), level roadmap, dual Plotly stress charts, tabulated results, holdout vs live note |
| `'research'` | `06 RESEARCH & DATA` | `ResearchStatus.tsx` | Scientific compliance tiles, V4 architecture diagram, checkpoint provenance, split & blind holdout cards, benchmark table, reproducibility table |
| `'system'` | `07 SYSTEM` | `SystemStatusPage.tsx` | Python/PyTorch/CUDA telemetry, V4 model table, split/benchmark table |

---

## 4. Shared Component Hierarchy

```text
App.tsx
├── AppShell.tsx (polls loadSystemStatus every 15s; listens for Escape; syncs data-theme)
│   ├── Sidebar.tsx (SideNavigation.tsx delegates directly to Sidebar)
│   │   └── Franky card (#franky-slot-reservation) + Runtime status strip
│   ├── TopStatusBar.tsx (role="banner": mobile menu btn, 64E/28GHz pill, target angle, 4 StatusChips, Δθ, ThemeToggle)
│   ├── Global Error Banner (shown only outside 'simulation'/'dashboard')
│   ├── <main>{activeView page}</main>
│   ├── ConceptModal (from ConceptExplainer.tsx)
│   └── HowItWorksModal.tsx
│
Pages & Embedded Subtrees:
├── OverviewPage.tsx → PageContainer, Panel, MetricCard
├── Dashboard.tsx → HeroSection, WorkflowPipeline, FrankyGuide, StarCelebration,
│                   AntennaArray, ElementInspector (×2!), ControlPanel,
│                   PinnDetectorFlow, CalibrationFlow, BeforeAfterView,
│                   CalibrationPanel, ElementAnalysisChart, SimulationStory
├── CalibrationExplorer.tsx → ConceptTrigger, AsyncPlot (×2)
├── BeamLab.tsx → ConceptTrigger, AsyncPlot
├── RobustnessLab.tsx → ConceptTrigger, AsyncPlot (×2)
├── ResearchStatus.tsx → ConceptTrigger
└── SystemStatusPage.tsx → (inline .card tables, no shared components)

Unused / Orphaned Components Still in Repo:
├── components/layout/Header.tsx (old header with 30s polling & ep 40 fallback; unused)
├── components/charts/BeamPatternChart.tsx (used only in app.test.tsx; replaced on pages by BeforeAfterView/BeamLab)
├── components/metrics/MetricsPanel.tsx (used only in app.test.tsx; right rail removed)
├── components/common/PlaceholderSection.tsx & SectionHeader.tsx (used only in app.test.tsx; leftover Step 75A)
└── src/App.css (unused Vite starter stylesheet)
```

---

## 5. Current Design System

- **CSS Architecture:** Single monolithic `frontend/src/index.css` (`8,698` lines, `181,719 B` source / `125.57 kB` built) plus unused `App.css`. No CSS modules, Tailwind, or PostCSS.
- **Fonts:** Imports Google Fonts `Inter` (`300..700`) and `JetBrains Mono` (`400..500`) via external `@import url(...)` in `index.css:L11`.
- **Tokens (`index.css:L19–L140`):**
  - Light mode sets `--bg: #F6F3EA` (warm cream), `--surface: #FFFFFF`, `--ink: #111111`, `--muted: #6B6B6B`, `--border: #D9D9D9`, `--primary: #2563EB`, `--secondary: #06B6D4`, `--accent: #FF5A1F` (orange), `--warning: #F5C542`, `--success: #16A34A`, `--danger: #DC2626`, `--color-pinn: #7C3AED` (purple).
  - Dark mode `[data-theme="dark"]` shifts `--bg` to `#0B0F17`, `--surface` to `#141B26`, `--surface-elevated` to `#1D2636`, `--primary` to `#3B82F6`.
  - Sidebar width `--sidebar-width: 290px`, header `--header-height: 56px`, unused `--right-panel-width: 290px`.
  - Radii: `--radius-sm: 6px`, `--radius-md: 10px`, `--radius-lg: 16px`, `--radius-full: 9999px`.
- **Token Adherence Issues:** Hundreds of inline styles and page-specific `.css` rules bypass CSS variables with hardcoded light-mode hexes (`#ffffff`, `#f8fafc`, `#f1f5f9`, `#0f172a`, `#cbd5e1`, `#e2e8f0`, `#fefce8`) and multi-stop `linear-gradient(...)` card headers, causing jarring visual contrast mismatches and broken dark-theme readability in `SystemStatusPage`, `BeforeAfterView`, `WorkflowPipeline`, `HowItWorksModal`, `ConceptExplainer`, and `SimulationStory`.

---

## 6. Page-by-Page UI Analysis

### 6.1 `OverviewPage.tsx` (`01 OVERVIEW`)
- **Current Layout & Interaction:** Single-column scrolling landing page with a marketing hero (`CALIBRATE THE ARRAY. RESTORE THE BEAM.`), two oversized CTA buttons (`SUPER CALIBRATE`, `View Holdout Benchmarks`), 4-card progression strip, 6 `MetricCard` tiles, 2×2 `Panel` grid, 5-step story panel, and runtime footer.
- **UI & Usability Issues:** Reads like a SaaS landing page rather than an engineering simulator welcome/workspace overview; `gpuName` falls back to hardcoded `'NVIDIA GTX 1650'` (`L15`) when `systemStatus` is loading; duplicates almost every architecture specification later repeated on `ResearchStatus.tsx`.
- **Retain vs Redesign:** Retain verified spec summary and quick-launch routing buttons; redesign into a compact **Workspace Welcome / System Brief** (engineering datasheet style with clear navigation shortcuts to Live Array, Calibration Console, Beam Lab, Robustness Lab).
- **Franky Integration:** Compact Franky Assistant welcome card in workspace brief ("Ready to configure a 64-element sweep or inspect frozen V4 specs").

### 6.2 `Dashboard.tsx` (`02 LIVE ARRAY`)
- **Current Layout & Interaction:** Long vertical scroll combining `HeroSection` + `WorkflowPipeline` + `FrankyGuide` + `AntennaArray` + `ElementInspector` + `ControlPanel` + `PinnDetectorFlow` + `CalibrationFlow` + second `ElementInspector` + `BeforeAfterView` + `CalibrationPanel` + `ElementAnalysisChart` + `SimulationStory`.
- **UI & Usability Issues:**
  1. Auto-runs `runSimulation()` on mount (`L20–L24`, oxlint `exhaustive-deps` warning).
  2. `HeroSection` consumes ~450px+ above the actual antenna workspace with glowing decorative orbs and a third steering slider (`-60..60`, inconsistent with `CalibrationExplorer`'s `-85..85`).
  3. **Duplicate `ElementInspector`** mounted at both `L69` and `L109`!
  4. **Redundant pipelines:** Both `WorkflowPipeline` (`5` UI stages), `PinnDetectorFlow` (`5` V4 scientific stages), and `CalibrationFlow` (`4` RF lifecycle stages using stale fallback numbers `20.0`, `2.0`, `18.5`, `1.8` in idle) appear on one page.
  5. **Hardcoded simulation story bug (`SimulationStory.tsx`):** Shows analytical `metrics` alongside PINN prose and renders raw `$C = H^{-1}$` text (`L116`).
- **Retain vs Redesign:** Retain `AntennaArray`, `ElementInspector`, `ControlPanel`, `PinnDetectorFlow`, `BeforeAfterView`, `CalibrationPanel`, `ElementAnalysisChart`; remove `HeroSection` bloat and duplicate `ElementInspector` / redundant `CalibrationFlow`; reorganize into a **docked engineering workspace** (left parameter deck / main aperture viewport + V4 diagnostic decomposition / bottom or tabbed verification plots & element inspector).
- **Franky Integration:** Toolbar assistant status, array viewport callout when severe element impairment is inspected, simulation progress/completion feedback, error diagnostics banner.

### 6.3 `CalibrationExplorer.tsx` (`03 CALIBRATE`)
- **Current Layout & Interaction:** Split upper grid (6 range sliders + presets + run button on left; banner, I/O summary, 3-col element preview, compact beam preview on right), followed by 7-card Metric Wall, Method Comparison table, and 8×8 clickable diagnostic heatmap + population stats + Plotly histogram.
- **UI & Usability Issues:**
  1. Cannot configure `num_elements`, `frequency_hz`, or `element_spacing_lambda` here (must switch to `Live Array`).
  2. Parameter bounds differ from `ControlPanel` (`target_angle_deg` `±85°`, `phase_sigma` `0..90°`, `gain_sigma` `0..10 dB`, `coupling` `0..99%`).
  3. `Selected Element #n` card (`L740`) labels fallback analytical weights as `"V4 Estimated Compensation"` even when `pinn_available === false`, and does not yet expose the new V4 `pinn_physics_prior_*` and `pinn_neural_residual_*` decomposition!
  4. `getElementMetricValue` (`L29–L43`) silently substitutes `0` when `pinn_correction_*` is `null` in `pinn_phase_est` / `pinn_gain_est` modes instead of marking N/A.
  5. `Primary Metric Wall` & `Beam Restoration Preview` read `metrics.*` (analytical trace) alongside `PINN-Cal V4 NMSE` without method disambiguation.
  6. `1.35fr 1fr` inline grid (`L1033`) and `8x8` grid need careful responsive wrapping on narrow screens.
- **Retain vs Redesign:** Retain presets, 8×8 element heatmap, population statistics (`μ`, `σ`, `max`), histogram, and comparison table; unify parameter controls and expose true V4 prior/residual/final breakdown + proper `N/A` handling when PINN is unavailable.
- **Franky Integration:** Inline assistant tip beside heatmap outlier / PINN Compatibility Guard notice.

### 6.4 `BeamLab.tsx` (`04 BEAM RESTORATION`)
- **Current Layout & Interaction:** Target steering slider (`-85..+85°`), Re-synthesize button, left wide Plotly radiation pattern (`P(θ)`), right column (Pointing Alignment, "What Changed?", deep-dive links), Before/After summary, 6-card Metric Wall, 5-row comparison table.
- **UI & Usability Issues:**
  1. **Critical presentation bug (`L189–L193`):** Falls back `pinnPeak = beam?.pinn?.peak_angle_deg ?? metrics?.beam_peak_angle_deg`, causing `PINN-CAL V4 PEAK` (`L388`), `AFTER CALIBRATION: PINN-Cal V4` (`L516`), and the `PINN-Cal V4` table column (`L640`) to silently show analytical metrics when PINN is unavailable.
  2. Incorrect caption (`L326`): says `"181 angular points"` while backend grid has **`1801` points** (`0.1°` step across `[-90°, +90°]`).
  3. `annotations` / `shapes` (`L75–L147`) duplicate target & peak labels awkwardly over the plot legend; `ConceptTrigger` uses missing keys (`beam_correlation`, `analytical_baseline`).
  4. Steering slider only updates `config.target_angle_deg` without indicating whether the displayed beam matches the currently edited slider vs the last run (`hasResult` shows old beam while slider reads new target angle!).
- **Retain vs Redesign:** Retain 4-trace comparison chart, alignment summary, and 3-way table; fix `beam.pinn` strict gating (show `—` / `Unavailable` if `beam.pinn` is null), fix `1801 points`, and indicate dirty/stale parameter state when `config.target_angle_deg !== simulationResult.request.target_angle_deg`.
- **Franky Integration:** Beam-peak verification callout in Pointing Alignment / empty & error state guide.

### 6.5 `RobustnessLab.tsx` (`05 ROBUSTNESS LAB`)
- **Current Layout & Interaction:** 3-control Monte Carlo setup (Sweep Domain, Samples/Level, Random Seed), status/freshness banner, Level Roadmap cards, 2 side-by-side Plotly curves (NMSE & Phase Error), interpretation bullets, full results table, frozen vs live disclaimer footer.
- **UI & Usability Issues:**
  1. `level-val` and table use inconsistent units/formatting (`±20%` vs `0.2`, `fraction` unit header in table `Level (fraction)`).
  2. When switching `sweepType` or `numSamples` before clicking Run, the **Experiment Level Roadmap (`L359`) immediately re-renders the new sweep levels and new `numSamples`** next to old/missing results, and **charts (`L409`) immediately change axis title to the newly selected `sweepType`** while plotting the *previous* `robustnessResult` data! That is a subtle scientific state mismatch (`robustnessResult.sweep_type` vs UI `sweepType`).
  3. No progress indicator during long sweeps (can take up to `120s`), and `seed` numeric `<input>` permits `NaN` when cleared (`Number("") === 0`).
- **Retain vs Redesign:** Retain 3 sweep domains, dual plots, level cards, and full metric table; track executed sweep metadata from `robustnessResult.sweep_type` separately from pending form state and show stale-result indicator when controls change.
- **Franky Integration:** Monte Carlo computing progress/status assistant and low-SNR/mismatch diagnostic callout.

### 6.6 `ResearchStatus.tsx` (`06 RESEARCH & DATA`) & `SystemStatusPage.tsx` (`07 SYSTEM`)
- **Current Layout & Interaction:** Two nearly overlapping diagnostic/provenance pages (`ResearchStatus` has 729 lines of tables & cards; `SystemStatusPage` has 261 lines repeating runtime, model checkpoint, and split/benchmark tables).
- **UI & Usability Issues:**
  1. **Stale V3 split data (`ResearchStatus.tsx:L135, L453–L490, L684` and `SystemStatusPage.tsx:L204–L213`):** Both pages hardcode `800 / 200 / 200` (the V3 dataset split) despite `modelStatus` (`backend/app/core/config.py:L52–L53`) reporting V4's actual `2,000 / 500` train/val split (`v4_train_2000.npy`, `v4_val_500.npy`).
  2. **Stale V3 fallback (`SystemStatusPage.tsx:L121`):** Falls back to `'models/pinn_cal_final_best.pth'` instead of `'experimental/v4/models/pinn_v4_tikhonov015_seed42.pth'`.
  3. Both call `loadSystemStatus()` on mount (`oxlint` warning), redundant with `AppShell`'s polling.
  4. `ResearchStatus.tsx` still displays `'INPUT 128'` (`L198, L234`, clarifying `(never 130)` for the denoiser MLP while the full V4 preconditioner input is `130` `[Re(I_obs), Im(I_obs), sin θ, cos θ]` — slightly confusing without distinguishing model input `130` vs denoiser input `128`).
- **Retain vs Redesign:** Keep clear separation between **Scientific Reference / Provenance (`06 RESEARCH & DATA`)** (frozen specs, holdout benchmarks, V4 pipeline, reproducibility manifest, reading dynamic `modelStatus`) and **System & Diagnostics (`07 SYSTEM`)** (live Python/PyTorch/CUDA runtime, GPU memory/device, API latency/health, checkpoint file check, without repeating dataset tables).
- **Franky Integration:** Compact lab inspector badge in Research & System headers (healthy/degraded system status cue).

---

## 7. Existing Functionality Inventory (Preservation Checklist)

Every feature below MUST survive the redesign intact:
1. All 9 simulation config parameters (`num_elements`, `frequency_hz`, `element_spacing_lambda`, `target_angle_deg`, `phase_sigma_deg`, `gain_sigma_db`, `snr_db`, `coupling_mismatch_fraction`, `seed`) + Presets + Reset.
2. Live `POST /api/simulation` execution, loading indicator, error alert + Retry, and `POST /api/robustness` Monte Carlo sweeps (`snr`, `coupling`, `steering`, `num_samples`, `seed`).
3. Interactive 64-element ULA SVG with 4 display modes (`01 IDEAL`, `02 OBSERVED / IMPAIRED`, `03 V4 ESTIMATED COMPENSATION`, `04 POST-COMPENSATION`), hover tooltip, and click-to-select element.
4. Element inspection (`ElementInspector`) with Prev/Next stepper, quick-select dropdown `#1..#64`, `#1/#32/#64` quick jump pills, 4 state cards, simulation ground-truth benchmark reference strip, and V4 diagnostic decomposition (`pinn_physics_prior_*`, `pinn_neural_residual_*`, `pinn_correction_*`).
5. PINN-Cal V4 5-stage diagnostic flow (`PinnDetectorFlow`) displaying Stage 01 current, Stage 02 physics prior, Stage 03 learned neural residual (component bounds & $\sqrt{2}\,\alpha$ ceiling), Stage 04 final correction, and Stage 05 PINN vs analytical beam metrics.
6. Far-field radiation pattern comparison plots (`BeforeAfterView` / `BeamLab`) with 4 traces + target/peak markers + metric tables, Calibration comparison table (`CalibrationPanel` / `CalibrationExplorer`), element-level phase/gain residual plot (`ElementAnalysisChart`), and 8×8 diagnostic heatmap + histogram (`CalibrationExplorer`).
7. Live runtime/model polling (`/api/health`, `/api/system-status`, `/api/model-status`), Concept Explainer glossary modal, How It Works modal, Light/Dark theme persistence (defaulting to crisp Professional Light Theme), Franky Super Mode toggle & contextual guidance, and Plotly's built-in PNG download toolbar action on plots.
8. Note on exports/downloads: No custom CSV/JSON download buttons exist in `frontend/src` today (only Plotly's modebar on `BeamLab`); optional client-side CSV/JSON export can be added cleanly in Phase 6 using existing state without touching the backend.

---

## 8. User Experience Issues

1. **Navigation & Mental Model:** `Sidebar.tsx` vs unused `Header.tsx` creates dead code; `'dashboard'` view highlights `'OVERVIEW'` in the sidebar (`Sidebar.tsx:L100`); no URL hash/path sync (`window.location.hash` or router), so refresh returns to Overview; `Live Array` (`Dashboard.tsx`) scrolls indefinitely across 11 stacked blocks including a marketing hero and duplicate `ElementInspector`.
2. **Inconsistent Parameter Controls:** `ControlPanel` caps steering at `±60°`, phase σ at `45°`, gain σ at `6 dB`, coupling at `50%`, whereas `CalibrationExplorer` allows `±85°`, `90°`, `10 dB`, `99%` and hides array aperture (`N`, `f`, `d`); `HeroSection` duplicates steering yet again; changing controls doesn't visually mark currently displayed plots/metrics as out-of-sync with edited parameters ("stale result" ambiguity).
3. **Broken Educational Help Triggers:** `pinn_architecture`, `compensation_weights`, `beam_correlation`, `psll`, and `analytical_baseline` do not exist in `concepts.ts`; `.concept-trigger-btn` forces text strings inside a `16px × 16px` circle (`ConceptExplainer.tsx:L177–L180`).
4. **Scientific Terminology / Label Ambiguities:** `BeamLab`, `BeforeAfterView`, `SimulationStory`, and `CalibrationExplorer` mix analytical `metrics.*` with PINN UI labels; `ResearchStatus` and `SystemStatusPage` display V3 `800/200/200` splits alongside V4's `seed42` checkpoint.
5. **Unclear Loading / Progress:** `appStore.ts` inserts fake `480 ms` staged delays after API completion, while long `RobustnessLab` sweeps (up to 120s) provide no elapsed timer or sweep-domain lock warning.
6. **Theme Contrast & Clutter:** Warm cream `#F6F3EA` background clashes with hard-white/slate `#f8fafc` cards; oversized hero typography (`h1: 2.25rem`, `800` weight, uppercase tracking), emojis (`📡`, `🧪`, `🔬`, `⚡`, `🎯`), and multi-stop pastel card gradients undermine the crisp HFSS/CST/MATLAB simulator feel.

---

## 9. Performance Observations

### Confirmed Issues (Observed in Source & Build Output)
1. **Oversized Duplicate Mascot JPEG (`686,947 B` × 2):** `frontend/src/assets/franky.jpg` (`686.9 KB`) is bundled by Vite (`dist/assets/franky-*.jpg 686.94 kB`) solely to render a `48×48` avatar in `Sidebar.tsx:L194–L195`, while an identical copy sits unused in `frontend/public/franky.jpg`.
2. **Large CSS Payload & External Font Blocking:** `src/index.css` is `181,719 B` (`8,698` lines, `125.57 kB` built) with duplicated selectors across legacy and current pages, and blocks first font load on an external Google Fonts `@import` (`index.css:L11`).
3. **Plotly Monolith (`4,670.13 kB` JS chunk / `1,418.86 kB` gzipped):** Lazy-loaded via `AsyncPlot.tsx` (good), yet `plotly.js` full distribution loads on first chart render instead of a slimmer `plotly.js-basic-dist-min` custom bundle (`scatter`, `scattergl`, `bar`, `histogram` are the only trace types used!). Initial `index-*.js` entry is `551.84 kB` (above Vite's `500 kB` chunk warning).
4. **Artificial Simulation Latency (`appStore.ts:L230–L257`):** 4 sequential `await setTimeout(..., 120)` calls delay UI state updates by **`480 ms`** on *every* simulation run even after `/api/simulation` finishes.
5. **Redundant Network Polling & Calls:** `AppShell.tsx:L28–L31` fires 3 API requests (`/api/health`, `/api/system-status`, `/api/model-status`) every `15s` unconditionally (even in background tabs or idle views), and `ResearchStatus` / `SystemStatusPage` fire extra duplicate `loadSystemStatus()` calls on mount.
6. **Duplicate Heavy Component Tree in `Dashboard.tsx`:** Mounts **two** full `ElementInspector` trees (`L69`, `L109`) on the same page, re-computing and re-rendering duplicate DOM on every element selection click or hover/store change.
7. **Unnecessary Re-computations & SVG Filters:**
   - `AntennaArray.tsx:L587` applies SVG `<filter id="patchShadow">` (`feDropShadow`) to all **64** microstrip patch rects simultaneously.
   - `RobustnessLab.tsx:L69–L156` constructs new Plotly trace objects and calls `plotLayout()` inline on every render (even when unrelated form controls or `superMode` change).
   - `BeforeAfterView.tsx`, `BeamLab.tsx`, `CalibrationExplorer.tsx` pass fresh inline `config={{...}}` and `style={{...}}` objects on every render, prompting Plotly `Plot` wrapper diff work.

### Potential Concerns (To Measure in Phase 8)
- Broad Zustand destructuring (`useAppStore()` without selectors in `Sidebar`, `TopStatusBar`, `Dashboard`, `BeamLab`, `CalibrationExplorer`) causes whole-page re-renders whenever *any* unrelated slice (`hovered`, `frankyMessage`, `workflowStage`) changes.
- `CalibrationExplorer` renders `64` interactive grid tiles with inline styles + per-cell gradient math on every metric switch.
- Unused dependency `gsap` (`^3.15.0`) remains in `package.json` (candidate for cleanup only with explicit dependency approval).

---

## 10. Proposed Simulation-Software-Inspired Design System

Model the interface after **ANSYS HFSS / CST Studio Suite / MATLAB Simulink & Antenna Toolbox**:
- **Surfaces & Borders:** Crisp rectangular panels (`2px–4px` border radius max) with `1px solid` hairline borders (`#D1D5DB` / `#E2E8F0`), zero glassmorphism (`backdrop-filter` only on modal/mobile backdrop if needed, never on cards), flat headers (`#F3F4F6` / `#F8FAFC`), zero decorative gradients or glowing orbs, restrained or flat elevation (`0 1px 2px rgba(0,0,0,0.04)`).
- **Information Density & Controls:** Compact `32px–36px` toolbar buttons, aligned numeric input + slider pairs (allowing direct precision typing alongside scrubbing), crisp tabular monospace readouts (`font-variant-numeric: tabular-nums`), unified parameter bounds across all pages, and explicit units (`GHz`, `λ`, `°`, `dB`, `%`).
- **Workspace Framing:** Fixed compact `44px–48px` top command bar + `240px` collapsible project navigation rail + `24px` bottom engineering status bar (always showing Backend, CUDA/CPU, Checkpoint `seed42`, Element count/Freq, and Franky status).

---

## 11. Proposed Colour Palette

Shift from warm cream (`#F6F3EA`) + multi-color neon pills to a **Neutral Engineering Light Palette** with muted technical blue primary and strict semantic trace colors:

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F3F4F6` | Outer application workspace frame |
| `--bg-panel` | `#FFFFFF` | Primary panel, viewport, table, and chart surface |
| `--bg-panel-alt` | `#F8FAFC` | Recessed header strips, alternate table rows, input wells |
| `--border-subtle` | `#E2E8F0` | Panel hairlines, gridlines, table dividers |
| `--border-strong` | `#CBD5E1` | Input borders, active splitter dividers |
| `--text-primary` | `#0F172A` | Primary headings, numbers, active labels (high contrast >15:1) |
| `--text-secondary` | `#475569` | Form labels, descriptions, axes |
| `--text-muted` | `#64748B` | Units, timestamps, secondary metadata |
| `--accent-primary` | `#1D4ED8` *(hover `#1E40AF`)* | Muted technical engineering blue (active nav, primary Run button, selected element) |
| `--accent-tint` | `#EFF6FF` | Subtle active selection / focus tint |
| `--trace-ideal` | `#15803D` | Ideal Reference / Restored OK state |
| `--trace-impaired` | `#B91C1C` | Uncalibrated / Hardware Error / Fault |
| `--trace-analytical` | `#0E7490` | Analytical Baseline (Tikhonov/Z-nom linear) |
| `--trace-pinn-prior` | `#B45309` | PINN V4 Physics Prior (`c_prior`, δ=0.15) |
| `--trace-pinn-residual` | `#6D28D9` | PINN V4 Learned Neural Residual (`Δc`) |
| `--trace-pinn-final` | `#C2410C` | PINN-Cal V4 Final Output (`ĉ`) |
| `--status-warn` | `#B45309` / `#FEF3C7` | Compatibility guard / stale parameter warning |

*(Dark theme remains optional via `ThemeToggle` or secondary low-contrast slate tokens, with light theme strictly enforced as the primary engineered default.)*

---

## 12. Typography Recommendations

- **UI Sans:** Keep `Inter` / `Segoe UI` (system-UI stack fallback; consider self-hosting WOFF2 weights `400, 500, 600, 700` instead of external Google Fonts `@import` for offline Windows 11 reliability).
- **Engineering Numeric / Mono:** Keep `JetBrains Mono` / `Consolas` with **`font-variant-numeric: tabular-nums`** enforced on all tables, telemetry counters, angle readouts, and phase/gain numbers so columns never jitter during simulation updates.
- **Scale Restraint:**
  - Page Header Title: `1.125rem` (`18px`), weight `600–700`, sentence/title case (eliminate `2.25rem` marketing headlines).
  - Panel Section Title: `0.8125rem–0.875rem` (`13–14px`), weight `600`, crisp uppercase tracking (`0.04em`).
  - Body / Form Labels: `0.8125rem` (`13px`), line-height `1.45`.
  - Micro Telemetry / Table Headers / Units: `0.6875rem–0.75rem` (`11–12px`).

---

## 13. Proposed Navigation and Workspace Architecture

Preserve all existing modules cleanly mapped into an HFSS/CST-style **Project Tree + Workbench Shell** (plus URL hash synchronization `#/overview`, `#/array`, `#/calibrate`, `#/beam`, `#/robustness`, `#/research`, `#/system` while maintaining internal `'simulation'` / `'dashboard'` compatibility):

- **Top Command Toolbar (`48px`):** Brand mark (`PINN-Cal V4`), active array summary (`64 Elements · 28 GHz · 0.50λ · θ₀=+20.0°`), global **Run Calibration** quick-trigger (when on simulation views), Franky Assistant toggle/status pill, **How It Works**, and **Theme** toggle.
- **Left Project Tree (`232px`, collapsible):**
  - *Workspace:* `01 Overview`
  - *Simulation Bench:* `02 Live Array & Inspector` (aperture SVG + single unified `ElementInspector` + right/left docked `ControlPanel`), `03 Calibration Console` (full parameter console + comparison + 8×8 heatmap + distribution), `04 PINN V4 Decomposition` or integrated directly as a clean dedicated tab/panel inside Live Array & Calibration so users can inspect `c_prior`, `Δc`, and `ĉ` side-by-side without scrolling 4,000px.
  - *Analysis & Verification:* `05 Beam Restoration Lab`, `06 Robustness Lab`
  - *Provenance & Runtime:* `07 Research & Benchmarks` (using live V4 `modelStatus` + blind holdout), `08 System & Diagnostics` (live runtime/GPU/checkpoint health only).
- **Bottom Status Bar (`26px`):** Compact desktop-style status strip (`Backend: Online` | `Device: cuda:0 (GTX 1650)` | `Model: V4 seed42 (33,088 weights)` | `Status: Ready / Computing / Complete`).

---

## 14. Franky Integration Plan (Every Relevant Location)

### Asset Strategy & Approval Notice
**Current problem:** `franky.jpg` (`686.9 KB` opaque JPEG) and `FrankyGuide.tsx` (inconsistent yellow rectangle SVG) clash visually and bloat the bundle.  
**Asset recommendation for user approval before Phase 7:** Do not scrape random third-party copyrighted art. Options for Phase 2/7 approval:
1. **Option A (Recommended — Local Custom Vector/Transparent Asset):** Commission/generate a clean set of **4–6 lightweight transparent-background SVG/WebP post-timeskip Franky engineer illustrations** (`< 30 KB` each: cyborg pompadour, star forearms, sunglasses, blue lab coat/tools) covering poses: *Ready/Wrench*, *Analyzing/Inspecting*, *Working/Computing*, *Complete/Star Pose*, *Warning/Caution*.
2. **Option B (Existing Local Asset Cleanup):** Background-remove, crop, and convert the user-supplied `frontend/src/assets/franky.jpg` into a crisp `96×96` / `192×192` transparent WebP/PNG avatar (`< 25 KB`), removing the duplicate `public/franky.jpg` and retiring the mismatched yellow SVG in `FrankyGuide.tsx`.

### Planned Placements Across All 13 Locations
All placements stay compact (`32px–64px`), non-blocking, and subordinate to engineering data (and toggleable cleanly via the Super Mode / Franky Assistant switch without affecting any scientific output):

| # | Integration Location | Contextual Franky Role & Pose | Behavior / Guardrails |
| :--- | :--- | :--- | :--- |
| 1 | **Header & Navigation** | Compact `28px` Franky badge in Sidebar Project Footer / Topbar Assistant Toggle | Shows `STANDBY` vs `ACTIVE` assistant mode cleanly without consuming header telemetry width. |
| 2 | **Simulation Assistant** | Compact contextual prompt bar (`FrankyAssistantBar`) replacing the bulky yellow `FrankyGuide` banner | Summarizes active workflow step or next suggested action in crisp technical engineering language. |
| 3 | **Progress & Status Messages** | Animated-free static *Computing* pose in status toast/bar | Reads live `simulateState` / `robustnessState` cleanly without artificial `480 ms` timeouts. |
| 4 | **Antenna-Array Workspace** | Mini inspector callout pill when `pinn_available === false` or severe element skew detected | Sits in the array toolbar strip (never overlapping the 64-element ULA SVG). |
| 5 | **Element Inspection** | Tiny `24px` *Magnifier/Inspector* icon beside Selected Element `#n` header | Highlights severe residual or phase/gain offset concisely in `ElementInspector`. |
| 6 | **PINN Diagnostic Decomposition** | *Blueprint/Circuit* pose icon in Stage 02–04 V4 header bar | Briefly clarifies `c_prior` (physics) + `Δc` (learned residual, not physical error) = `ĉ`. |
| 7 | **Calibration Results** | Compact report chip in `CalibrationPanel` / `CalibrationExplorer` summary | Neutral summary readout (avoiding biased ranking or fake superiority claims). |
| 8 | **Beam-Pattern Analysis** | *Target/Radar* pose icon in `BeamLab` Alignment sidebar card | Calls out main-lobe recovery delta (`uncalibrated → restored`) in plain engineering text. |
| 9 | **Research & System Status Pages** | *Clipboard/Audit* pose badge in Freeze & Runtime header | Confirms frozen checkpoint verification / live CUDA vs CPU status. |
| 10 | **Loading States** | Compact inline spinner + Franky *Working* badge in awaiting/computing panels | Replaces generic emoji `⏳` / `⚡` placeholders consistently. |
| 11 | **Empty States** | Centered compact `64px` *Ready* illustration inside unrun charts/tables | Guides user to configure RF parameters and press Run. |
| 12 | **Simulation Completion Notifications** | Restrained bottom-right desktop toast replacing floating `StarCelebration` bursts | Auto-dismisses cleanly, reporting target, peak, error, and correlation. |
| 13 | **Error & Warning Messages** | *Caution/Wrench* pose inside `ErrorBoundary`, API error banners, and `PINN Compatibility Guard` | Presents actionable recovery advice (e.g., switch back to `64E @ 28 GHz` for V4 inference, or Retry). |

---

## 15. Recommended Reusable UI Components

1. **`EngineeringPanel` (refined `Panel.tsx`):** Flat `1px` border, `2px` radius, crisp `36px` header strip (`title`, optional `meta`, `actions`, `helpKey`), scrollable/padded body.
2. **`ParamControl` (unified Slider + Numeric Input):** Replaces separate `TactileSlider` (`ControlPanel.tsx`), `console-slider` (`CalibrationExplorer.tsx`), and `beam-steering-slider` (`BeamLab.tsx`) with one shared control featuring consistent backend-aligned ranges, units, and exact numeric typing.
3. **`TelemetryReadout` & `MetricGrid` (refined `MetricCard.tsx`):** Tabular-mono value, unit suffix, semantic left-border accent, explicit `—` / `Unavailable` fallback state.
4. **`MethodBadge` & `ComparisonTable`:** Standardized table styling and color-coded method legend chips (`Ideal`, `Impaired`, `Analytical`, `PINN-Cal V4`).
5. **`StateBanner` (`empty | computing | stale | warning | error | success`):** Unified inline status banner integrating contextual Franky icon + Retry/Action button.
6. **`FrankyAvatar` & `FrankyAssistantNote`:** Single shared mascot component rendering consistent size variants (`xs: 20px`, `sm: 32px`, `md: 48px`, `lg: 64px`) and expressions.
7. **`GlossaryTrigger` (fixed `ConceptTrigger`):** Proper pill/icon button cleanly supporting both icon-only (`?`) and text labels without clipping in `16×16` circles, backed by complete `CONCEPTS` entries.

---

## 16. Responsive-Design Recommendations

- **Desktop Wide (`≥ 1440px`):** `232px` left project rail + docked parameter pane (`320px`) + fluid main workspace (`min-width: 0`).
- **Standard Laptop (`1024px–1439px`, e.g., 1280×800 / 1366×768 Windows 11):** Collapsible left project rail (`icon-only` or drawer toggle) so the 64-element ULA and dual charts keep full horizontal legibility; stack parameter panel into a collapsible top drawer or 2-column grid cleanly.
- **Tablet / Narrow (`< 1024px`):** Off-canvas navigation drawer (keep `AppShell` `Escape` handler), single-column chart grids, horizontally scrollable `.table-responsive` wrappers on all data tables, and responsive 4×16 or scrollable 64-element SVG/heatmap views (`CalibrationExplorer`'s `repeat(8, 1fr)` grid adapts to `repeat(4, 1fr)` below `560px`).

---

## 17. Accessibility Recommendations

- **Contrast Compliance (WCAG AA `>= 4.5:1`):** Replace low-contrast `#94a3b8` / `#8E8E8E` secondary text on `#FFFFFF`/`#F8FAFC` with `#475569` / `#64748B`; enforce visible `:focus-visible` `2px` technical blue focus rings across all buttons, sliders, heatmap cells, and SVG antenna patches.
- **Keyboard Operability:** Convert clickable `<div>` heatmap tiles in `CalibrationExplorer.tsx:L1090` to `<button type="button">` with `aria-pressed={isSelected}`; add arrow-key (`ArrowLeft`/`ArrowRight`) navigation or `Enter`/`Space` handling on `<g role="button" tabIndex={0}>` patches in `AntennaArray.tsx:L507`.
- **Non-Color Status Encoding:** Always pair red/green/amber/purple color coding with text labels, icons, or dashed/dotted line styles (`Ideal = dashed`, `Impaired = dotted/marker`, `Analytical = solid thin`, `PINN V4 = solid thick`).
- **Modal & Landmark Hygiene:** Ensure only one `<h1>` per active page, add focus trap + `Escape` handling to `ConceptModal` and `HowItWorksModal`, and respect `@media (prefers-reduced-motion: reduce)`.

---

## 18. Scientific Integrity Safeguards

1. **Zero Frontend Recalculation:** Continue rendering backend-provided fields directly (`pinn_physics_prior_*`, `pinn_neural_residual_*`, `pinn_correction_*`, `analytical_correction_*`, `beam.*`, `calibration.*`, `robustnessResult.points`). Note: `ElementInspector` (`V_post = V_hw · ĉ`) and `ElementAnalysisChart` only format element complex arithmetic already mirrored in backend tests; never invent missing backend data or fallback mocks.
2. **Strict Method Separation:** Never allow `metrics.*` (analytical trace summary) to populate `PINN-Cal V4` cards/tables in `BeamLab`, `BeforeAfterView`, `SimulationStory`, or `CalibrationExplorer`—always read `beam.pinn` / `calibration.pinn` when `pinn_available && beam.pinn` and render `—` / explicit `Analytical Fallback` when absent.
3. **Neutral Benchmark Reporting:** Keep side-by-side Analytical vs PINN-Cal V4 tables neutral; preserve the explicit distinction between **Frozen Blind Holdout (`5,000` samples, seed `918273`, NMSE `-14.81 dB`)** and **Live Session Simulations / Monte Carlo Sweeps**.
4. **Live Config-to-Result Sync Indicator:** Track last-submitted request (`simulationResult.request` and `robustnessResult.sweep_type`) so editing sliders displays an unambiguous `"Parameters modified — Re-run to update results"` banner instead of misattributing old charts to new settings.
5. **Dynamic Provenance Metadata:** Bind `ResearchStatus` and `SystemStatusPage` split counts (`train_samples`, `val_samples`), checkpoint path, `best_epoch`, `tikhonov_delta`, and `residual_alpha` dynamically to `modelStatus` instead of hardcoded V3 constants (`800/200/200`, `models/pinn_cal_final_best.pth`).

---

## 19. Backend and API Protection Plan

- **Strict Freeze:** Zero edits to `backend/`, `experimental/`, root `*.py`, or `frontend/src/types/api.ts` schemas during Phases 2–9.
- **No Missing API Fields Blocking Redesign:** With commit `f8b8119` (`predict_with_diagnostics()` + 8 `ElementState` fields) and existing `beam.pinn` / `beam.analytical` / `calibration` / `modelStatus` endpoints, **every planned UI improvement can be built cleanly on existing API contracts**. (If future UX asks for PINN-specific scalar `pointing_error` in `SimulationResponse.metrics` or robustness `beam_correlation`, that would be documented separately for explicit approval rather than worked around.)

---

## 20. Performance Safeguards

1. **Remove Artificial `480 ms` Delay:** Eliminate the 4× `setTimeout(..., 120)` delays in `appStore.ts:L230–L257` so simulation results render immediately upon HTTP response arrival.
2. **Eliminate Duplicate Poll & Renders:** Remove unused `Header.tsx` (and its 30s interval), avoid redundant `loadSystemStatus()` calls inside `ResearchStatus`/`SystemStatusPage` when already loaded, pause `AppShell` 15s health polling when `document.hidden` is true (or increase interval / poll `/api/health` only), and remove the duplicate `ElementInspector` in `Dashboard.tsx`.
3. **Zustand Selector Granularity:** Subscribe components with shallow/primitive selectors (`useAppStore((s) => s.selectedElement)`) rather than destructuring the whole store.
4. **Memoize Plotly Props & Trim Assets:** Memoize `RobustnessLab` traces/layouts with `useMemo`, stabilize `config`/`style` constants outside component bodies, drop SVG `feDropShadow` filters on 64 patches in favor of crisp CSS/SVG strokes, remove duplicate `public/franky.jpg`, optimize Franky assets (`< 30 KB` each), remove Google Fonts external blocking if self-hosted, and evaluate switching `plotly.js` imports or Vite `manualChunks` if bundle size targets require it (always verified by measured `vite build` output).

---

## 21. Implementation Risks

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| Breaking existing 26 Vitest tests tied to legacy class/copy (`HeroSection`, `OverviewPage`, `SideNavigation`) | Medium | Update/keep selector clarity per phase; preserve test coverage for all scientific assertions and diagnostic fields. |
| Regressing `beam.pinn` vs `beam.analytical` separation while consolidating `BeamLab` / `BeforeAfterView` | High | Centralize beam-trace & metric selectors in a pure typed helper tested against both `pinn_available: true` and `false`. |
| Breaking `CalibrationExplorer` heatmap performance or dark-theme compatibility via leftover inline `#fff` styles | Medium | Migrate all surfaces to semantic CSS variables; split `index.css` into maintainable modular stylesheets. |
| Inconsistent or overly cartoonish Franky assets undermining HFSS/CST tone | Medium | Obtain user approval on Franky asset format/style in Phase 2 before creating multi-context poses in Phase 7. |
| Unintended edits to `types/api.ts` or backend files | High | Enforce `git diff -- backend/ experimental/ frontend/src/types/api.ts` empty check at every phase gate. |

---

## 22. Phased Frontend Redesign Roadmap

| Phase | Objective | Deliverables / Focus |
| :--- | :--- | :--- |
| **Phase 1 — Audit** *(Completed)* | Read-only codebase, UX, scientific & performance audit | `D:\Pinn-Cal\UI_AUDIT_PHASE1.md` |
| **Phase 2 — Design System** | Establish palette, typography, CSS modules, Franky asset spec | Replace `#F6F3EA` + monolithic `index.css`; fix `index.html` title; finalize approved Franky asset strategy; build `EngineeringPanel`, `ParamControl`, `StateBanner`, `GlossaryTrigger`, complete `concepts.ts` |
| **Phase 3 — Application Shell** | Engineering desktop shell & unified navigation | Compact `TopStatusBar`, collapsible `Sidebar` project tree (fixing `'dashboard'` highlight + optional hash routing), `26px` bottom status bar; remove dead `Header.tsx` & `App.css` |
| **Phase 4 — Main Simulation Interface** | Clean `Live Array` & `Calibration Console` workspace | Retire `HeroSection` & duplicate `ElementInspector`; unify `ControlPanel` + `CalibrationExplorer` parameter bounds & stale-config indicators; refine 64-element ULA SVG (drop 64× `<filter>`) and 8×8 heatmap keyboard accessibility |
| **Phase 5 — PINN Diagnostics** | Dedicated, crystal-clear V4 decomposition presentation | Refine `PinnDetectorFlow` & `ElementInspector` Card 03 for `c_prior`, `Δc` (explicitly learned residual), and `ĉ`; remove `480 ms` artificial delays & stale `CalibrationFlow` mocks |
| **Phase 6 — Results & Analysis** | Fix analytical/PINN conflation & unify provenance | Fix `BeamLab`, `BeforeAfterView`, `SimulationStory`, `RobustnessLab` stale-sweep labels, `ResearchStatus` V4 split (`2000/500`), and `SystemStatusPage` checkpoint fallback |
| **Phase 7 — Franky Integration** | Roll out cohesive post-timeskip Franky engineer UI | Deploy approved optimized Franky assets across all 13 planned slots (assistant, loading, empty, error, toast, workbench hints) |
| **Phase 8 — Validation** | Full regression, scientific parity & performance audit | Run backend `pytest`, frontend `vitest`, `tsc -b`, `vite build`, `oxlint`, responsiveness checks, seed=42 parity diff, and before/after asset & render measurements |
| **Phase 9 — Release Preparation** | Documentation & clean separate UI commit | Verify git tree (preserving untracked backups), summarize measured results, prepare clean UI commit upon explicit approval |

---

## 23. Testing and Validation Strategy (For Phases 2–9)

1. **Backend Integrity:** Confirm `git diff -- backend/ experimental/` is empty; run `pytest backend\tests\ -v` and confirm all 31+ tests pass unchanged.
2. **Frontend Integrity:** Run `npx tsc -b`, `npm run lint` (0 errors; aim to clear all pre-existing hook/memoization warnings), `npm run build`, and `npm test` (updating UI tests only where layouts/copy intentionally change while strengthening scientific coverage).
3. **Functional Integrity:** Verify all 7 navigation views, input bounds (`N`, `f`, `d`, `θ₀`, `σ_φ`, `σ_g`, SNR, `ΔZ`, `seed`), simulation run/error/retry, robustness sweeps, element selection (`#1..#64`), diagnostic decomposition, glossary modals, and chart PNG export.
4. **Scientific Parity (`seed=42`, `64E @ 28 GHz`, `θ₀=20°`):** Capture `POST /api/simulation` JSON before and after UI changes and assert exact equality of displayed `pinn_physics_prior_*`, `pinn_neural_residual_*`, `pinn_correction_*`, `calibration.*`, and `beam.*` values across every component, plus `num_elements=32` unavailable fallback (`—` / analytical fallback).
5. **Performance Verification (Measured):** Record before/after `vite build` asset/chunk sizes (`franky` image, CSS, entry JS, Plotly chunk), React DevTools / store subscription render counts on element hover/selection, network request counts on idle/mount, and simulation UI latency after removing the `480 ms` artificial delay.
