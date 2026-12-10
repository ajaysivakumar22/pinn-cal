# PINN-Cal — Phase 9.1 & 9.5: Architecture, Maintainability & Dead-Code Audit

**Repository:** `D:\Pinn-Cal`  
**Git Branch / HEAD:** `v4-integration` @ `f8b8119` (`feat: integrate V4 PINN diagnostic decomposition`)  
**Mode:** Strictly read-only audit (zero application, test, backend, model, or package files modified).

---

## 1. Frontend Architecture Inventory

- **Entry & Shell (`4` files):** `main.tsx` (11 lines, loads `index.css` + `design-system.css`), `App.tsx` (36 lines, eager conditional rendering of all 7 pages via Zustand `activeView`), `AppShell.tsx` (104 lines, mounts `TopStatusBar`, `Sidebar`, `BottomStatusBar`, `ConceptModal`, `HowItWorksModal`, runs 15s `loadSystemStatus` poll), and layout bars (`TopStatusBar.tsx`, `Sidebar.tsx`, `BottomStatusBar.tsx`).
- **Pages (`7` workspaces, `2,994` lines total):**
  - `CalibrationExplorer.tsx`: `912` lines (`41,173 B`) — **largest monolithic page**
  - `BeamLab.tsx`: `542` lines (`21,799 B`)
  - `OverviewPage.tsx`: `518` lines (`25,288 B`)
  - `RobustnessLab.tsx`: `511` lines (`20,850 B`)
  - `ResearchStatus.tsx`: `298` lines (`14,210 B`)
  - `Dashboard.tsx`: `196` lines (`7,017 B`)
  - `SystemStatusPage.tsx`: `193` lines (`8,172 B`)
- **State, API & Shared Layer (`6` files):** `store/appStore.ts` (`328` lines), `api/client.ts` (`66` lines), `types/api.ts` (`291` lines, protected), `utils/runtimeStatus.ts` (`119` lines), `utils/plotlyTheme.ts` (`50` lines), `data/concepts.ts` (`137` lines).
- **UI Primitives & Mascot (`3` active files + barrel):** `EngineeringPrimitives.tsx` (`467` lines), `FrankyMascot.tsx` (`106` lines), `frankySpec.ts` (`95` lines), `ui/index.ts`.
- **Stylesheets (`3` files, `233,993 B`):** `index.css` (`181,719 B`, `8,698` lines), `design-system.css` (`49,199 B`, `2,179` lines), `App.css` (`3,075 B`, unimported).
- **Test Suites (`8` Vitest suites, `1` setup):** `57` tests total.

---

## 2. Architecture & Maintainability Findings

| Finding | Location | Severity | Assessment |
|---|---|---|---|
| **Monolithic page components** | `CalibrationExplorer.tsx` (`912` lines), `AntennaArray.tsx` (`840` lines), `PinnDetectorFlow.tsx` (`715` lines) | **MEDIUM** | `CalibrationExplorer` mixes input bar, metric selector, 8×8 heatmap grid, histogram, vector/beam tables, and element detail panel in one file. Deferring structural split until post-release avoids regression risk. |
| **Hardcoded light inline styles breaking Dark Mode** | `HowItWorksModal.tsx` (`16` inline styles, `9` hex colors), `WorkflowPipeline.tsx` (`15` inline styles, `9` hex colors), `ErrorBoundary.tsx` (`5` inline styles, `6` hex colors), `AsyncPlot.tsx` (`#f8fafc` loading fallback) | **MEDIUM** | When toggled to Dark Mode, "How PINN-Cal Works" modal, `WorkflowPipeline`, and `AsyncPlot` loading placeholder still render bright `#f8fafc`/`#ffffff` surfaces with dark `#0f172a` text, and `WorkflowPipeline`'s inline `repeat(5, 1fr)` grid cannot collapse cleanly at narrow widths. |
| **Duplicated signed-degree formatting** | `BeamLab.tsx:231`, `CalibrationExplorer.tsx:33`, `BeforeAfterView.tsx:152`, `SimulationStory.tsx:29`, `TopStatusBar.tsx` (now using `formatSignedDegrees`) | **LOW** | `runtimeStatus.ts` exports `formatSignedDegrees`, yet 4 components still define local `fmtDeg` / `formatSignedDeg` / `fmtSignedDeg` helpers with slightly varying null/decimal handling. |
| **Legacy `useEffect` polling / mount refresh warnings** | `Dashboard.tsx:44`, `ResearchStatus.tsx:23`, `SystemStatusPage.tsx:20` | **LOW** | Empty `[]` deps omit store action/state references (`loadSystemStatus`, `runSimulation`), triggering 3 of the 8 `oxlint` warnings. Note `AppShell` already loads system status on mount and every 15s (`SystemStatusPage`/`ResearchStatus` trigger manual refresh on view entry). |
| **Protected / clean boundaries confirmed** | `types/api.ts`, `store/appStore.ts`, `backend/` | **PASS** | Zero circular imports detected. Store actions isolate network calls cleanly; no component calls `axios` directly outside `api/client.ts` -> `appStore.ts`. |

---

## 3. Phase 9.5 — Dead Code & Legacy Cleanup Candidates Audit

Every candidate below was checked against `App.tsx`, `main.tsx`, dynamic `import(...)`, unit tests, and `package.json`:

| Candidate | Actual Usage Found | Dependencies / Consumers | Safe Removal? | Regression Risk & Recommendation |
|---|---|---|---|---|
| **`frontend/src/index.css`** (`181,719 B`, `8,698` lines) | **ACTIVE — REQUIRED** (`main.tsx:3`) | Used heavily by `OverviewPage` (`.overview-hero-*`, `.info-block-list`, `.overview-runtime-footer-strip`), `AntennaArray` (`.hero-antenna-container`, `.antenna-*`, `.engineered-patch-element`), `PinnDetectorFlow` (`.detector-pipeline-*`, `.pipeline-stage-card`), `ConceptModal` / `HowItWorksModal` (`.modal-backdrop`), and `ThemeToggle` (`.theme-toggle-*`). | **NO** | Deleting or stripping `index.css` now would immediately break layout/styling on Overview, Live Array, Modals, and ThemeToggle. **Recommendation:** Retain for release; incrementally migrate `OverviewPage` and modal CSS into `design-system.css` in a post-release cycle. |
| **`Header.tsx`** (`159` lines) | **UNUSED** (`0` prod imports, `0` test imports) | Calls `ThemeToggle`, `StatusChip`, `useAppStore`; nothing imports `Header.tsx` (`AppShell` uses `TopStatusBar`). | **YES** (safe later) | Zero runtime impact; removing fixes 1 pre-existing `oxlint` warning (`Header.tsx:33`). Recommend deferring or deleting only if explicitly approved. |
| **`HeroSection.tsx`** (`253` lines) | **UNUSED** (`0` prod, `0` test imports) | Self-contained legacy landing hero. | **YES** | Zero runtime impact. Defer deletion or remove only with explicit approval. |
| **`SectionHeader.tsx`** (`30` lines) | **UNUSED** (`0` prod, `0` test imports) | Superseded by `EngineeringSectionHeader`. | **YES** | Zero runtime impact. |
| **`SideNavigation.tsx`** (`18` lines) | **ZERO PROD** (`test/app.test.tsx` imports it) | Thin wrapper around `Sidebar`. | **NO** (unless `app.test.tsx` updated) | Wait until `app.test.tsx` is updated to import `Sidebar` directly. |
| **`StatusChip.tsx`, `PlaceholderSection.tsx`, `MetricsPanel.tsx`, `BeamPatternChart.tsx`** | **ZERO PROD** (`test/app.test.tsx` tests them) | Legacy components kept green in `app.test.tsx`. | **NO** (test dependency) | Retain for release backward compatibility; removing requires deleting/rewriting legacy unit tests. |
| **`App.css`** (`3,075 B`, `184` lines) | **UNUSED** (`0` imports anywhere) | Vite template leftover. | **YES** | Completely unimported; safe to keep or remove cleanly with approval. |
| **`OverviewPage.tsx` legacy hero/CSS** | **ACTIVE ROUTE** (`overview`) | Tested by `app.test.tsx:645`, `appShell.test.tsx`, `flexibilityAndDefects.test.tsx`. | **NO** | Visual-only debt; keep untouched for stability in Phase 9 unless explicitly scoped. |
| **`gsap` (`^3.15.0` in `package.json`)** | **UNUSED DEPENDENCY** (`0` imports) | Listed in `package.json:16`; unused in `src/`. | **NO** (package protected) | Protected by Phase 9 dependency rule ("Do not modify package versions, dependencies or lockfiles"); document for post-release cleanup. |
| **`public/franky.jpg` (`686,947 B`) & `src/assets/franky.jpg`, `hero.png`, `react.svg`, `vite.svg`** | **UNUSED ASSETS** (`0` code/CSS refs) | `public/franky.jpg` is copied verbatim to `dist/franky.jpg` (`671 KB` wasted build output). | **YES** (`public/franky.jpg` check first) | No code references `franky.jpg`, `hero.png`, `react.svg`, or `vite.svg`. Note `public/favicon.svg` and `public/icons.svg` remain in `public/` (`favicon.svg` is linked in `index.html:5`). |
| **`8` pre-existing `oxlint` warnings** | `Header.tsx:33`, `Dashboard.tsx:44`, `ResearchStatus.tsx:23`, `SystemStatusPage.tsx:20`, `AntennaArray.tsx:15,50,66`, `BeamLab.tsx:121` | Only `BeamLab.tsx:121` (`[targetAngle, beam?.pinn, isPinnActive]` vs `beam`) and `AntennaArray.tsx` constants export affect active code optimization. | **PARTIAL** (safe in `BeamLab`, `AntennaArray` split) | Fixing `BeamLab.tsx:121` dep array and `AntennaArray.tsx` helper export eliminates warnings safely without changing behavior; `Dashboard.tsx:44` `useEffect` mount-only auto-run must NOT break intentional one-time run-on-mount semantics. |
| **React `act(...)` test warnings** | Lazy `AsyncPlot` + async `useEffect` in `SystemStatusPage`/`ResearchStatus` | `resultsAnalysis.test.tsx`, `app.test.tsx`, `simulationWorkspace.test.tsx`, `flexibilityAndDefects.test.tsx` | **LOW RISK** (test-only) | Can be quieted in tests if awaiting lazy boundaries / store promises, not a production bug. |
| **`4.67 MB` Plotly bundle (`dist-DKpdz6BU.js`)** | Used via `AsyncPlot.tsx` | `plotly.js/dist/plotly.js` via `react-plotly.js`. | **OPTIMIZABLE** (Phase 9.3) | `react-plotly.js/factory` + `plotly.js/lib/{core,scatter,scattergl,bar,histogram}` already exist in `node_modules` with zero new packages. |

---

## 4. Proposed Phase 9.6 Scope (Separated for Approval)

### A. Safe, High-Value UI/Config/Perf/A11y Improvements (Recommended for Approval)
1. **Runtime Config Flexibility (`api/client.ts` & `.env.example`):** Read `import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'` so deployment environments can configure the backend URL cleanly without editing code, preserving `'http://localhost:8000'` as default fallback.
2. **HTML Metadata (`frontend/index.html`):** Update `<title>frontend</title>` -> `<title>PINN-Cal V4 — Physics-Informed Neural Calibration</title>`.
3. **Route-Level Code Splitting (`App.tsx`):** Convert secondary workspace pages (`CalibrationExplorer`, `BeamLab`, `RobustnessLab`, `ResearchStatus`, `SystemStatusPage`) to `React.lazy(...)` with `<Suspense>` using `EngineeringLoading`, trimming the initial `index-*.js` entry bundle below `488 KB`.
4. **Targeted Plotly Bundle Optimization (`AsyncPlot.tsx`, zero new deps):** Switch `AsyncPlot` from full `import('react-plotly.js')` (`4.67 MB`) to `react-plotly.js/factory` registering only the 4 trace modules actually used (`scatter`, `scattergl`, `bar`, `histogram` from `plotly.js/lib/*`) — **verify identical chart output & vitest mock compatibility (`vi.mock` for both/wrapper)**!
5. **Dark-Mode Modal/Fallback Token Alignment:** Align `HowItWorksModal.tsx`, `AsyncPlot.tsx`, `ErrorBoundary.tsx`, and `WorkflowPipeline.tsx` inline light colors with `--ds-*` tokens so Dark Mode works everywhere cleanly.
6. **Keyboard & Screen-Reader A11y (`AntennaArray.tsx`, `ConceptModal`, `HowItWorksModal`, `EngineeringPrimitives.tsx`):**
   - Add `onKeyDown` (`Enter`/`Space`) handler on the 64 SVG element buttons in `AntennaArray.tsx:503-514` so keyboard users can select elements!
   - Add `Escape` key handler to `ConceptModal` and `HowItWorksModal`!
   - Add `headingLevel?: 'h1' | 'h2'` (defaulting `'h2'` or using `'h1'` per workspace view header) to `EngineeringSectionHeader` so every workspace has a proper accessible `<h1>` landmark!
7. **Fix `BeamLab.tsx:121` React Compiler memoization warning** (include `beam` in `shapes` deps) cleanly.

### B. Higher-Risk Refactors / Protected Items (Do NOT Execute in Phase 9 Without Explicit Separate Approval)
- Deleting or refactoring `index.css` (`181 KB`) or rewriting `OverviewPage.tsx`.
- Deleting legacy tested components (`SideNavigation`, `StatusChip`, `PlaceholderSection`, `MetricsPanel`, `BeamPatternChart`) or unimported `package.json` dependency `gsap`.
- Splitting `CalibrationExplorer.tsx` (`912` lines) into sub-modules.
- Removing `frontend/public/franky.jpg` / `frontend/src/assets/*` (safe technically since unreferenced, hold until user confirms deleting untracked/legacy media files is desired).
