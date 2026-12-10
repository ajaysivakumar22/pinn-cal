# PINN-Cal — Phase 9.4: Accessibility & Responsiveness Audit

**Repository:** `D:\Pinn-Cal`  
**Git Branch / HEAD:** `v4-integration` @ `f8b8119`  
**Mode:** Strictly read-only audit covering all 7 workspaces across semantic HTML, keyboard navigation, contrast, screen-reader support, and responsive behavior.

---

## 1. Accessibility Audit Summary

| Check Category | Current Status | Findings & Locations |
|---|---|---|
| **Landmark & Semantic HTML** | **PARTIAL PASS** | `<header role="banner">`, `<nav role="navigation">`, `<main role="main">`, `<footer role="contentinfo">` present in shell; `ControlPanel` uses `role="group"` with `aria-labelledby`. **Gap:** Only `OverviewPage` renders an `<h1>`; all other 6 routes start with `<h2>` inside `EngineeringSectionHeader` (`EngineeringPrimitives.tsx:62`). |
| **Keyboard Navigation (SVG Array & Modals)** | **FAIL** *(2 interactive gaps)* | 1) **SVG Patch Buttons (`AntennaArray.tsx:503-514`):** All `64` element patches carry `role="button"` and `tabIndex={0}`, **but lack `onKeyDown` (`Enter`/`Space`)** — keyboard users can focus elements yet cannot select them!<br>2) **Modals (`ConceptModal` in `ConceptExplainer.tsx:13-24`, `HowItWorksModal.tsx:88-98`):** Backdrop `<div onClick>` handles pointer dismiss only and lacks `Escape` key closing (unlike `AppShell`'s mobile drawer which handles `Escape`). |
| **Visible Focus Indicators** | **PASS** | `design-system.css:125-132` (`:focus-visible` 2px `--ds-accent-primary` outline) + `index.css:792` (`.engineered-patch-element:focus-visible`). Note `<div class="modal-backdrop">` triggers Oxlint/static clickable-nonbutton checks (`AppShell.tsx:56`, `ConceptExplainer.tsx`, `HowItWorksModal.tsx`). |
| **Accessible Labels & Live Status** | **PASS** | All inputs/selects in `EngineeringInput` / `EngineeringSelect` bind explicit `<label htmlFor={inputId}>` (`useId()`), `aria-invalid`, and `aria-describedby`. Loading spinners expose `role="status"` + `aria-live="polite"` + `aria-busy="true"`; errors expose `role="alert"`. |
| **Status Never Relies on Color Alone** | **PASS** | `EngineeringStatusBadge` always pairs semantic tone with bracketed text symbols (`[OK]`, `[!]`, `[ERR]`, `[—]`, `[i]`) + explicit wording; Beam traces pair color + dash (`ideal` dashed, others solid). |
| **Color Contrast (Light & Dark Modes)** | **PASS** *(save legacy modals/widgets)* | After Phase 8.2 fixes, main shell, inputs, selects, notices, badges, and Plotly charts satisfy readable contrast in both Light (`#263442` on `#FFFFFF`) and Dark (`#F1F5F9` on `#0F172A`/`#1E293B`) modes. **Remaining gap:** `HowItWorksModal.tsx`, `WorkflowPipeline.tsx`, and `AsyncPlot.tsx` loading box retain hardcoded light `#f8fafc`/`#0f172a` inline styles when Dark Mode is active. |
| **Franky Screen-Reader Handling** | **PASS** | Decorative header/status/toolbar Franky slots use `alt=""` + `aria-hidden={true}` (`decorative`), avoiding screen-reader clutter while standalone/guide slots expose meaningful alt text (`spec.altTemplate`) and live status captions. |
| **Chart Accessibility** | **PASS** | All Plotly panels include numeric metric summaries, comparison tables (`BeamLab`, `CalibrationPanel`, `RobustnessLab`), and `SimulationStory` text debrief alongside visual charts. |

---

## 2. Seven-Workspace Responsiveness & Accessibility Matrix

Verified against Phase 8.2 live Microsoft Edge geometry (`1920×1080`, `1366×768`, `1024×768`, `768×1024`):

| # | Workspace | Keyboard / A11y Status | Responsive Geometry (`1920`–`768`) | Notes |
|---|---|---|---|---|
| 1 | **Overview** (`overview`) | **PASS** (has `<h1>`, semantic sections, accessible buttons) | **PASS** (`0px` overflow) | Custom legacy hero/footer contrast works in Light/Dark; defer visual overhaul. |
| 2 | **Live Array & Inspector** (`simulation`) | **NEEDS FIX** (`AntennaArray` SVG elements need `onKeyDown` `Enter`/`Space`; lacks `<h1>`; `WorkflowPipeline` dark-mode & inline 5-col grid) | **PASS** (`0px` overflow; collapsible inspector toggle at `≤ 1279px`; 2-col PINN flow at `≤ 1439px`; `.ds-eq-nowrap` keeps `c_prior` intact) | Primary array, inspector sync, and 5-stage diagnostic deck verified cleanly across all 4 viewports. |
| 3 | **Calibration Console** (`calibration`) | **MINOR** (lacks `<h1>`; `8×8` diagnostic heatmap buttons are real `<button>` elements — **PASS**) | **PASS** (`0px` overflow; `8×8` collapses to `4×16` below `899px`; metrics wrap cleanly) | Clear analytical vs PINN separation verified. |
| 4 | **Beam Restoration Lab** (`beam`) | **MINOR** (lacks `<h1>`; numeric tables complement Plotly chart) | **PASS** (`0px` overflow; bottom legend eliminates modebar/annotation collision) | Steering input + slider + Re-Synthesize toolbar accessible and labeled. |
| 5 | **Robustness Lab** (`robustness`) | **MINOR** (lacks `<h1>`; `aria-label`/labels bound to all sweep controls; stale banner has status text + badge) | **PASS** (`0px` overflow; `.ds-table-wrap` handles horizontal table scroll safely) | Clear sweep controls and stale-result notification. |
| 6 | **Research & Benchmarks** (`research`) | **MINOR** (lacks `<h1>`; semantic tables & provenance notices) | **PASS** (`0px` overflow; wrap-safe checkpoint file cell) | Strict separation between frozen Step 64 spec and live telemetry. |
| 7 | **System & Diagnostics** (`system`) | **MINOR** (lacks `<h1>`; explicit `aria-label="Copy checkpoint path"`) | **PASS** (`0px` overflow even at `1024×768`; `.ds-results-grid-3` -> `2` cols `≤ 1199px`) | Clear offline/error states (`franky-error.svg` + `[ERR] Backend Unreachable`). |

---

## 3. Recommended Phase 9.6 Accessibility Improvements (Low Risk, High Impact)

1. **`AntennaArray.tsx` Keyboard Selection:** Add `onKeyDown` handling `Enter` and `' '` (preventing page scroll on Space) on each element `<g role="button">` so all `64` antenna elements are operable via keyboard.
2. **`EngineeringSectionHeader` Heading Hierarchy:** Support `as?: 'h1' | 'h2'` (or default `'h1'` for page-level headers) so each of the 6 non-Overview workspaces exposes a single top-level `<h1>`.
3. **Modal `Escape` Key & Dark Tokens:** Add `Escape` key handler in `ConceptModal` and `HowItWorksModal`, and replace hardcoded light hex colors in `HowItWorksModal.tsx`, `AsyncPlot.tsx`, `ErrorBoundary.tsx`, and `WorkflowPipeline.tsx` with `--ds-*` tokens (plus CSS class for `WorkflowPipeline`'s 5-column grid to allow responsive wrapping below `900px`).
