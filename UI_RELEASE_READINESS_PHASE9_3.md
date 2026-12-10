# PINN-Cal — Phase 9.3: Performance Audit

**Repository:** `D:\Pinn-Cal`  
**Git Branch / HEAD:** `v4-integration` @ `f8b8119`  
**Mode:** Strictly read-only audit using measured `vite build` output (`dist/`), source analysis, and runtime inspection.

---

## 1. Measured Build & Asset Baseline

| Build Artifact (`D:\Pinn-Cal\frontend\dist\`) | Measured Raw Size | Gzip Size | Observation |
|---|---:|---:|---|
| `assets/dist-DKpdz6BU.js` (`plotly.js` full bundle) | **4,670,136 B (`4,670.13 kB`)** | `1,418.86 kB` | Triggers Vite `> 500 kB` warning. Already deferred via `React.lazy(() => import('react-plotly.js'))` so it does NOT block initial page load on `Overview`, `Research`, or `System`, **but** fetches ~4.67 MB once any chart view opens because full `plotly.js/dist/plotly.js` includes unused 3D/Geo/Mapbox/Finance traces. |
| `assets/index-BWvbPJRz.js` (initial entry JS) | **487,835 B (`487.83 kB`)** | `140.42 kB` | Near `500 kB` threshold because `App.tsx` eagerly imports all `7` workspace pages (`138.5 KB` of TS/TSX source combined, including `CalibrationExplorer.tsx` at `41.2 KB`). |
| `assets/index-BMP7GPea.css` | **164,104 B (`164.10 kB`)** | `26.65 kB` | Combines legacy `index.css` (`181,719 B`) and `design-system.css` (`49,199 B`). |
| `franky.jpg` (copied from `frontend/public/franky.jpg`) | **686,947 B (`670.8 KB`)** | — | Unused legacy raster JPEG still sitting in `public/` and copied into `dist/`. |
| `assets/franky/franky-*.svg` (6 active SVG mascots) | **9,098 B total (`1,311–1,637 B` each)** | — | Compact, well under `25 KB` target (`PASS`). |

---

## 2. Detailed Performance Findings

### A. Plotly `4.67 MB` Bundle Analysis (No New Packages Required)
Verified in installed `node_modules`:
- `react-plotly.js` (`4.1.0`) exports `./factory` (`dist/factory.mjs` + TypeScript declarations `dist/factory.d.mts`).
- `plotly.js` (`4.1.1`) includes modular `plotly.js/lib/core.js` plus individual trace modules `scatter.js`, `scattergl.js`, `bar.js`, and `histogram.js`.
- Across all chart files (`BeamPatternChart`, `BeforeAfterView`, `ElementAnalysisChart`, `BeamLab`, `CalibrationExplorer`, `RobustnessLab`), **only those 4 trace types (`scatter`, `scattergl`, `bar`, `histogram`)** are ever instantiated.
- **Optimization Potential (Pending Approval):** Switching `AsyncPlot.tsx` to `createPlotlyComponent` + `Plotly.register([scatter, scattergl, bar, histogram])` (while ensuring `test/setup.ts` mocks both or `./common/AsyncPlot` keeps identical props API) can substantially shrink the Plotly chunk without adding dependencies or changing chart accuracy/rendering. Risk: verify Vitest + Vite `CommonJS`/`ESM` interop carefully on `plotly.js/lib/*`!

### B. Eager Route Loading in `App.tsx`
- `App.tsx:3-9` statically imports all 7 route components, forcing initial visitors on `Overview` to download code for `CalibrationExplorer` (`912` lines), `BeamLab`, `RobustnessLab`, `ResearchStatus`, and `SystemStatusPage`.
- **Optimization Potential:** `React.lazy(...)` + `<Suspense>` on secondary routes in `App.tsx` cuts initial JS payload cleanly with minimal risk. (Preserve `AppShell` mounted outside `Suspense` so `15s` polling is never interrupted.)

### C. React Rerenders, Memoization & Derived Computations
- **Protected Behavior (`PASS`):** `AppShell` keeps a single `15_000 ms` `loadSystemStatus` interval (`appShell.test.tsx:152` confirms zero extra polling across navigation). No simulation calls trigger on visual-only state changes (`selectedElement`, `theme`, `arrayDisplayMode`).
- **Memoization Warning (`BeamLab.tsx:121`):** `useMemo` dependency list `[targetAngle, beam?.pinn, isPinnActive]` mismatches React Compiler inference (`beam`), causing `oxlint` `preserve-manual-memoization` warning and skipped compiler optimization on `shapes`. Fixable cleanly in Phase 9.6 without altering output.
- **CalibrationExplorer (`912` lines):** Re-computes `stats`, `histData`, `beamTraces`, and `elemDetails` inside `useMemo` cleanly; negligible CPU cost on 64 elements.
- **64-Element SVG Grid (`AntennaArray.tsx`):** `64` SVG nodes re-render only on `hoveredIdx`, `selectedElement`, `arrayDisplayMode`, or `simulationResult` change — well within interactive frame budgets.

### D. CSS & Static Assets
- `frontend/public/franky.jpg` (`686,947 B`) and `frontend/src/assets/franky.jpg` (`686,947 B`), `hero.png` (`13,057 B`) are unreferenced bloat (though `src/assets/*` isn't bundled since unimported, `public/franky.jpg` *is* shipped in `dist/`).
- `gsap` (`^3.15.0`) is unused in code, so Vite tree-shakes it from `dist/`, leaving only `package.json` dependency weight.

---

## 3. Recommended Safe Performance Actions (For Phase 9.6 Approval)

1. **Lazy-load secondary routes in `App.tsx`** (Safe, low risk — keep `OverviewPage` eager or lazy with instant fallback).
2. **Fix `BeamLab.tsx:121` `useMemo` dependency** (Safe, resolves compiler optimization skip).
3. **Evaluate/apply `plotly.js/lib/core` + 4 trace modules via `react-plotly.js/factory` in `AsyncPlot.tsx`** (Verify Vite CJS/ESM bundle + Edge rendering identical + Jest/Vitest mock passes).
4. **Defer:** Removing `public/franky.jpg` / `src/assets/*` / `gsap` / `index.css` pruning until explicit user approval.
