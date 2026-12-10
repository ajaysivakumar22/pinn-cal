# PINN-Cal V4 — Screenshot-Based UI Defect Correction Report

**Branch:** `v4-integration`  
**Base Commit:** `f8b8119`  
**Verification Server Targets:** Vite preview (`http://localhost:5173/`) + CUDA FastAPI (`http://127.0.0.1:8000`)

---

## 1. Defects Identified & Corrections Implemented

### Defect 1 — Header & Status-Bar Alignment / Clipping (Screenshot 1)
- **Root Cause:** `.ds-shell-header` kept `.ds-shell-spec-strip` visible between `1381px` and `1620px` while `.ds-shell-header-left` applied `overflow: hidden`, slicing `"Target +20.0°"` mid-word (`... Targ`) at scaled laptop viewports (`~1440px`).
- **Correction:** Adjusted `.ds-shell-header` responsive breakpoints in `frontend/src/styles/design-system.css` to drop `.ds-shell-brand-subtitle` at `<= 1620px` and `.ds-shell-spec-strip` at `<= 1460px` cleanly before any collision occurs. Also verified `.ds-shell-brand` (`flex-shrink: 0`) and item alignment across `1920×1080`, `1440×900`, `1280×800`, `1024×768`, `768×1024`, and `375×812`.
- **Files Modified:** `frontend/src/styles/design-system.css`, `frontend/src/components/layout/TopStatusBar.tsx`.

### Defect 2 — Squeezed Live Array Element Inspector & Character-by-Character Wrapping (Screenshot 2)
- **Root Cause:** `.ds-prop-label` carried `flex-shrink: 0`, forcing long inspector labels (`Learned Residual (Δc, net output):`) to claim ~210px inside a 320px inspector column, while `.ds-prop-value` had `overflow-wrap: anywhere`—breaking numerical values (`0.0563 ∠+18.8°`) into one character per vertical line. Additionally, the desktop two-column dock remained active down to `1280px` instead of stacking cleanly on narrower laptop widths.
- **Correction:** Removed `flex-shrink: 0` from `.ds-prop-label` (`flex: 1 1 115px; min-width: 0`), allowed `.ds-prop-row` clean `flex-wrap: wrap`, replaced `overflow-wrap: anywhere` on `.ds-prop-value` with `overflow-wrap: break-word; word-break: normal`, widened `--ds-inspector-width` to `356px` on wide viewports, and switched `.ds-sim-grid` to collapsible stacked layout at `<= 1359px`.
- **Files Modified:** `frontend/src/styles/design-system.css`.

### Defect 3 — P-Star (`P★`) Branding Removal (Screenshot 3)
- **Root Cause:** `TopStatusBar.tsx` rendered an unrelated `P★` glyph badge (`.ds-shell-brand-mark`) beside the `PINN-Cal` brand title, and `FrankyMascot.tsx` rendered `★FR` in its fallback placeholder.
- **Correction:** Removed `<span className="ds-shell-brand-mark">P★</span>` from `TopStatusBar.tsx` so `PINN-Cal` displays cleanly with its version tag (`V4.0.0-frozen`), and updated `FrankyMascot.tsx` placeholder text to `FR`.
- **Files Modified:** `frontend/src/components/layout/TopStatusBar.tsx`, `frontend/src/components/ui/FrankyMascot.tsx`.

### Defect 4 — Excessive Unused Right-Column Space in Live Array Workspace (Screenshot 4)
- **Root Cause:** `ControlPanel` (`Simulation Parameters Console`) was mounted inside `.ds-sim-main` (left column of `.ds-sim-grid`), so once the docked `ElementInspector` column ended above it, the entire right ~356px track alongside `ControlPanel` remained blank whitespace.
- **Correction:** Moved `<ControlPanel />` out of `.ds-sim-grid` directly beneath the `[AntennaArray | ElementInspector]` pair in `Dashboard.tsx` so `ControlPanel` spans 100% of the central workspace width (`1480px` at `1920×1080`, `1161px` at `1440×900`).
- **Files Modified:** `frontend/src/pages/Dashboard.tsx`.

### Defect 5 — Tall Broken Five-Stage PINN Diagnostic Pipeline (Screenshot 5)
- **Root Cause:** Narrow five-column horizontal packing down to `1440px` (`26px` arrow tracks + `margin-top: auto` on `.stage-data-box` + oversized `.stage-title` and `.telemetry-value-lg`) squeezed cards into 635px-tall vertical towers, clipped transition arrow sub-labels (`c_prior (12...`), and created hollow whitespace inside shorter stages.
- **Correction:** Tightened stage typography and card spacing, anchored `.stage-live-telemetry` cleanly at card bottom instead of `.stage-data-box`, widened desktop arrow tracks to `54px` with non-clipping wrapped sub-labels at `>= 1560px`, applied a balanced 3-top + 2-bottom grid from `1200px–1559px` (`415px` / `328px` height), 2-column grid from `768px–1199px`, and a clean 1-column vertical step sequence with downward connectors below `768px`. Removed the redundant micro-avatar from `PinnDetectorFlow.tsx`. All five stages, inputs, processes, outputs, equations, and backend values remain intact.
- **Files Modified:** `frontend/src/styles/design-system.css`, `frontend/src/components/array/PinnDetectorFlow.tsx`.

### Defects 6 & 7 — Post-Timeskip Franky Asset Restoration, Sizing & Consolidation (Screenshots 6 & 7)
- **Asset Inspection Result:** Git `HEAD` already contained the genuine high-resolution post-timeskip Franky (`BF-37`) artwork at `HEAD:frontend/public/franky.jpg` (`686,947` bytes; removed during Phase 9.7 cleanup in favor of `1.5 KB` minimalist SVG cartoons).
- **Correction:** Generated an optimized, clean `256×256` portrait asset (`frontend/public/assets/franky/franky-post-timeskip.webp`, `17,296` bytes = `16.9 KB`) from `HEAD:frontend/public/franky.jpg`; updated `frankySpec.ts` & `FrankyMascot.tsx` to render this post-timeskip Franky portrait cleanly with semantic state border framing and larger meaningful sizes (`xs: 36px`, `sm: 44px`, `md: 52px`, `lg: 72px`). Removed redundant `20px` micro-avatars from `TopStatusBar`, `BottomStatusBar`, `PinnDetectorFlow`, `CalibrationExplorer`, `BeamLab`, `RobustnessLab`, `ResearchStatus`, and `SystemStatusPage`, retaining Franky only in his primary assistant/identity positions (`OverviewPage` `52px`, `Sidebar` assistant card `36px`, `Dashboard` workspace strip `44px`, `FrankyGuide` `52px`, `StarCelebration` `44px`, and `ElementInspector` empty state `72px`).
- **Files Modified / Added:**
  - `frontend/public/assets/franky/franky-post-timeskip.webp` (added)
  - `frontend/src/components/ui/frankySpec.ts`
  - `frontend/src/components/ui/FrankyMascot.tsx`
  - `frontend/src/components/layout/TopStatusBar.tsx`
  - `frontend/src/components/layout/BottomStatusBar.tsx`
  - `frontend/src/components/layout/Sidebar.tsx`
  - `frontend/src/pages/OverviewPage.tsx`
  - `frontend/src/pages/Dashboard.tsx`
  - `frontend/src/components/array/ElementInspector.tsx`
  - `frontend/src/components/array/PinnDetectorFlow.tsx`
  - `frontend/src/pages/CalibrationExplorer.tsx`
  - `frontend/src/pages/BeamLab.tsx`
  - `frontend/src/pages/RobustnessLab.tsx`
  - `frontend/src/pages/ResearchStatus.tsx`
  - `frontend/src/pages/SystemStatusPage.tsx`
  - `frontend/src/test/appShell.test.tsx`, `frontend/src/test/frankyIntegration.test.tsx`, `frontend/src/test/pinnDiagnostics.test.tsx`, `frontend/src/test/simulationWorkspace.test.tsx`

---

## 2. Verification Results

Executed cleanly after edits:
- **TypeScript (`npx.cmd tsc -b`):** Passed (`0` errors).
- **Frontend Unit & Integration Tests (`npm.cmd test`):** `9 / 9` test files passed, **`65 / 65` tests passed**.
- **Production Build (`npm.cmd run build`):** Built cleanly in `584ms`:
  - `dist/index.html`: `0.51 kB` (`gzip: 0.34 kB`)
  - `dist/assets/index-CZHfu8az.css`: `127.40 kB` (`gzip: 21.42 kB`)
  - `dist/assets/index-BFKR19ja.js`: `410.04 kB` (`gzip: 124.88 kB`)
- **Oxlint (`npm.cmd run lint`):** **`0` errors**, `6` pre-existing warnings (`react-hooks/exhaustive-deps` in `Dashboard.tsx`, `ResearchStatus.tsx`, `SystemStatusPage.tsx`; `only-export-components` in `AntennaArray.tsx`).
- **Microsoft Edge (`Edg/158.0.4370.61`) Verification (`verify_screenshot_defect_fixes.mjs`):**
  - Checked `84 / 84` states (`7` workspaces × `6` viewports [`1920×1080`, `1440×900`, `1280×800`, `1024×768`, `768×1024`, `375×812`] × `2` themes [`light`, `dark`]) against live CUDA backend + Vite preview.
  - `PSTAR_FOUND = 0`
  - `HEADER_LEFT_CLIPPED = 0`
  - `OVERFLOW_STATES = 0`
  - `CONSOLE_ERRORS = 0`
  - `FAILED_REQUESTS = 0`
  - `SIM_1920`: `inspW = 356px`, `singleCharBreaks = []`, `controlPanelSpansFull = true` (`1480px`), `stageCardHeights = [560, 560, 560, 560, 560]`
  - `SIM_1440`: `inspW = 356px`, `singleCharBreaks = []`, `controlPanelSpansFull = true` (`1161px`), `stageCardHeights = [415, 415, 415, 328, 328]`

---

## 3. Before / After Evidence Screenshots

- **Before (User-Uploaded Defect Captures):**
  - Header clipping: `C:/Users/navee/.gemini/antigravity/brain/83202f0e-cc83-4267-8423-36fc10cbfa27/.user_uploaded/media_1796912508464_03ddcda9.png`
  - Squeezed inspector: `.../.user_uploaded/media_1796912512724_e291dd9d.jpg`
  - `P★` logo: `.../.user_uploaded/media_1796912516196_0f195bf9.png`
  - Blank right gutter beside controls: `.../.user_uploaded/media_1796912520007_31d6b7e2.jpg`
  - Tall five-stage pipeline: `.../.user_uploaded/media_1796912524867_a13c3a47.jpg`
  - Tiny generic Franky icons: `.../.user_uploaded/media_1796912529123_0b450c74.png`, `.../.user_uploaded/media_1796912532876_8119a04b.png`
- **After (Verified Microsoft Edge Captures):**
  - Folder: `C:\Users\navee\.gemini\antigravity\brain\83202f0e-cc83-4267-8423-36fc10cbfa27\scratch\screenshot_defect_fixes\`
  - Key PNGs inspected: `light_1440x900_overview.png`, `light_1440x900_live_array.png`, `light_1280x800_live_array.png`, `dark_1920x1080_live_array.png`, `light_1920x1080_controls_fullwidth.png`, `light_1920x1080_pinn_pipeline.png`, `light_1440x900_pinn_pipeline.png`, `light_375x812_live_array.png`

---

## 4. Protected Boundaries & Remaining Issues

- Verified via `git diff` that `backend/`, `experimental/`, and `frontend/src/types/api.ts` have zero modifications, and `frontend/src/store/appStore.ts`, `frontend/package.json`, and `frontend/package-lock.json` have zero modifications from this task.
- All six legacy SVG expressions remain preserved under `frontend/public/assets/franky/` alongside `franky-post-timeskip.webp`; `FrankyMascot` renders the recognizable post-timeskip Franky (`BF-37`) asset with no missing-asset blockers.
- Only the `6` pre-existing non-blocking `oxlint` warnings remain.
