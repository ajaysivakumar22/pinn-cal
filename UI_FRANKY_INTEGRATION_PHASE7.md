# PINN-Cal — Phase 7: Franky Visual Identity Integration

**Project:** PINN-Cal (Physics-Informed Neural Network Calibration)  
**Branch:** `v4-integration` (Base commit: `f8b8119 feat: integrate V4 PINN diagnostic decomposition`)  
**Scope:** Replaced temporary placeholder emblems with a unified, transparent, optimized SVG Franky visual identity system across `FrankyMascot`, `FrankyGuide`, `StarCelebration`, `BeamPatternChart`, and all application headers, toolbars, diagnostics, and status views.

---

## 1. Asset Inventory & Optimization Report

Created 6 lightweight, hand-authored vector assets under `frontend/public/assets/franky/` (copied cleanly into `frontend/dist/assets/franky/` by Vite):

| State (`FrankyExpression`) | Asset File | ViewBox / Native Size | Rendered UI Sizes (`FRANKY_SIZE_PX`) | Actual Size (Bytes / KB) | Transparent Canvas | Visual Cue |
|---|---|---|---|---|---|---|
| `ready` | `franky-ready.svg` | `64×64` vector SVG | `20px`, `28px`, `44px`, `64px` | `1,628 B` (`1.59 KB`) | Yes | Steady expression, sunglasses, gold star shirt crest |
| `analyzing` | `franky-analyzing.svg` | `64×64` vector SVG | `20px`, `28px`, `44px`, `64px` | `1,548 B` (`1.51 KB`) | Yes | Peering over lowered glasses + RF trace tile |
| `computing` | `franky-computing.svg` | `64×64` vector SVG | `20px`, `28px`, `44px`, `64px` | `1,522 B` (`1.49 KB`) | Yes | Cyan lens glint + active gear solver emblem |
| `complete` | `franky-complete.svg` | `64×64` vector SVG | `20px`, `28px`, `44px`, `64px` | `1,637 B` (`1.60 KB`) | Yes | Broad grin + star + green verification check crest |
| `warning` | `franky-warning.svg` | `64×64` vector SVG | `20px`, `28px`, `44px`, `64px` | `1,452 B` (`1.42 KB`) | Yes | Raised brow + amber caution triangle |
| `error` | `franky-error.svg` | `64×64` vector SVG | `20px`, `28px`, `44px`, `64px` | `1,311 B` (`1.28 KB`) | Yes | Concerned expression + crimson fault cross badge |

- **Total Across All 6 States:** `9,098 B` (`8.88 KB`) — every file is `<= 1.60 KB` (well under the `25 KB` target budget) and orders of magnitude smaller than the legacy `686,947 B` (`686.94 KB`) opaque JPEG in `public/franky.jpg` (which remains untouched on disk per zero-deletion git rules, unreferenced by active UI routes).
- **Layout Shift Prevention:** All 6 SVGs share identical `64×64` framing coordinates, and `FrankyMascot` sets explicit `width={px}`, `height={px}`, and `flexShrink: 0` container sizing across `xs` (`20px`), `sm` (`28px`), `md` (`44px`), and `lg` (`64px`).

---

## 2. Integration Architecture & Component Updates

### Preserved API & Runtime Fallback (`FrankyMascot.tsx`)
- Preserved `expression`, `size`, `placement`, `message`, `assetSrc`, `decorative`, and `className` props and `data-franky-*` attributes.
- Resolves default asset paths automatically via `${FRANKY_ASSET_BASE_PATH}/${spec.filenameSvg}` unless `assetSrc` override is passed.
- Added `usePlaceholder?: boolean` override (`false` by default) and `onError` image fallback keyed on `resolvedSrc`: if an asset fails to load, `FrankyMascot` swaps gracefully to the accessible `★FR` placeholder emblem (`data-asset-status="placeholder"`), and clears failed state automatically if `src` changes to a working asset.

### Integrated Locations Across PINN-Cal
| Location | File | Placement | Size | Expressions Driven By |
|---|---|---|---|---|
| Top Application Header | `TopStatusBar.tsx` | `header` | `xs` (`20px`) | `simulateState`, `simulationResult.pinn_available`, `health.status` |
| Sidebar Assistant Strip | `Sidebar.tsx` | `assistant` | `xs` (`20px`) | `simulateState`, `simulationResult.pinn_available` |
| Bottom Status Bar | `BottomStatusBar.tsx` | `status` | `xs` (`20px`) | `simulateState`, `simulationResult.pinn_available`, `health` |
| Workspace Toolbar | `Dashboard.tsx` | `workspace` | `xs` (`20px`) | `simulateState`, `simulationResult.pinn_available` |
| Docked Inspector Empty | `ElementInspector.tsx` | `inspector` | `sm` (`28px`) | Pre-simulation empty state (`analyzing`) |
| PINN V4 Diagnostics | `PinnDetectorFlow.tsx` | `diagnostic` | `xs` (`20px`) | `hasSimulation`, `isPinnAvailable` |
| Super Mode Assistant | `FrankyGuide.tsx` | `assistant` | `md` (`44px`) | `simulateState`, `workflowStage` (replaces inline legacy SVG) |
| Completion Toast | `StarCelebration.tsx` | `completion` | `sm` (`28px`) | Active celebration (`complete`) |
| Beam Pattern Empty | `BeamPatternChart.tsx` | `empty` | `sm` (`28px`) | Empty state (`ready`) |
| Calibration Explorer | `CalibrationExplorer.tsx` | `results` | `xs` (`20px`) | `simulateState`, `simulationResult.pinn_available` |
| Beam Lab | `BeamLab.tsx` | `beam` | `xs` (`20px`) | `simulateState`, `isPinnActive` |
| Robustness Lab | `RobustnessLab.tsx` | `results` | `xs` (`20px`) | `robustnessState`, `isStale`, `hasError` |
| Research Status | `ResearchStatus.tsx` | `research` | `xs` (`20px`) | Backend connectivity + checkpoint load status |
| System Status | `SystemStatusPage.tsx` | `status` | `xs` (`20px`) | `backendOnline`, `modelLoaded` |

---

## 3. Files Modified & Created

### Created Assets & Documentation & Tests
- `frontend/public/assets/franky/franky-ready.svg`
- `frontend/public/assets/franky/franky-analyzing.svg`
- `frontend/public/assets/franky/franky-computing.svg`
- `frontend/public/assets/franky/franky-complete.svg`
- `frontend/public/assets/franky/franky-warning.svg`
- `frontend/public/assets/franky/franky-error.svg`
- `frontend/src/test/frankyIntegration.test.tsx` (4 new tests verifying disk asset existence, `<= 25 KB` sizes, transparent `64×64` canvas, fixed box sizes across `xs`/`sm`/`md`/`lg`, `onError` fallback + recovery, and `FrankyGuide`/`StarCelebration` integration)
- `UI_FRANKY_INTEGRATION_PHASE7.md`

### Modified Components & Existing Tests
- `frontend/src/components/ui/FrankyMascot.tsx` (default approved SVG rendering + `onError` fallback + `usePlaceholder`)
- `frontend/src/components/common/FrankyGuide.tsx` (switched from inline one-off SVG to `FrankyMascot`)
- `frontend/src/components/common/StarCelebration.tsx` (added `FrankyMascot` `complete` badge)
- `frontend/src/components/charts/BeamPatternChart.tsx` (added `FrankyMascot` to `EngineeringEmptyState`)
- `frontend/src/test/designSystem.test.tsx`, `appShell.test.tsx`, `simulationWorkspace.test.tsx`, `pinnDiagnostics.test.tsx` (updated default `data-asset-status` assertions from `'placeholder'` to `'approved-asset'` while explicitly testing `usePlaceholder` and `onError`)

---

## 4. Validation Results

Observed after final edits on `v4-integration`:

- **`npm.cmd test` (`vitest run`):** **PASS** — `7` test files ([frankyIntegration.test.tsx](file:///d:/Pinn-Cal/frontend/src/test/frankyIntegration.test.tsx): `4`, [resultsAnalysis.test.tsx](file:///d:/Pinn-Cal/frontend/src/test/resultsAnalysis.test.tsx): `5`, [pinnDiagnostics.test.tsx](file:///d:/Pinn-Cal/frontend/src/test/pinnDiagnostics.test.tsx): `4`, [simulationWorkspace.test.tsx](file:///d:/Pinn-Cal/frontend/src/test/simulationWorkspace.test.tsx): `4`, [appShell.test.tsx](file:///d:/Pinn-Cal/frontend/src/test/appShell.test.tsx): `4`, [designSystem.test.tsx](file:///d:/Pinn-Cal/frontend/src/test/designSystem.test.tsx): `5`, [app.test.tsx](file:///d:/Pinn-Cal/frontend/src/test/app.test.tsx): `26`), **`52 passed`**, `0 failed` (`Duration 5.14s`).
- **`npx.cmd tsc -b`:** **PASS** (`0` errors).
- **`npm.cmd run build` (`tsc -b && vite build`):** **PASS** (`117` modules transformed, `1.80s`; `dist/index.html` `0.47 kB`, CSS `161.51 kB`, JS entry `484.83 kB` / `139.50 kB` gzip, plus 6 SVG assets in `dist/assets/franky/` totaling `9,098 B`).
- **`npm.cmd run lint` (`oxlint`):** **PASS** (`0` errors, `8` pre-existing warnings across `59` files in `76ms`; **0 new warnings**).
- **Protected Paths:** Verified zero changes in `backend/`, `experimental/`, `frontend/src/types/api.ts`, `frontend/src/store/appStore.ts`, `frontend/package.json`, `frontend/package-lock.json`, or `public/franky.jpg`.

### Browser Verification Status
- **Not performed in a live Chrome instance** (Chrome remote debugging unavailable in this environment). SVG files were verified on disk (transparency, `viewBox="0 0 64 64"`, byte counts), in Vite production `dist/assets/franky/` output, and through Vitest jsdom assertions.

---

## 5. Limitations

1. Visual inspection of rendered SVG artwork in a live Chrome browser across light/dark surfaces and desktop/laptop widths awaits Phase 8 / manual local verification.
2. Legacy `frontend/public/franky.jpg` (`686,947 B`) and `frontend/src/assets/franky.jpg` remain on disk unreferenced to honor zero-deletion safety constraints until Phase 9 release cleanup if desired.
