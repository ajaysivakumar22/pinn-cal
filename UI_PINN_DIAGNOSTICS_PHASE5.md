# PINN-Cal — Phase 5: PINN V4 Diagnostics Refinement

**Project:** PINN-Cal (Physics-Informed Neural Network Calibration)  
**Branch:** `v4-integration` (Base commit: `f8b8119 feat: integrate V4 PINN diagnostic decomposition`)  
**Scope:** Targeted refinement of `PinnDetectorFlow.tsx`, diagnostic CSS rules in `design-system.css`, and focused unit tests in `pinnDiagnostics.test.tsx`. No other components, pages, Zustand store actions, API schemas, scientific calculations, or backend services were modified.

---

## 1. Files Inspected and Modified

### Inspected
- `frontend/src/components/array/PinnDetectorFlow.tsx`
- `frontend/src/index.css` (lines `3130`–`3555`, legacy `.pinn-detector-section` & responsive rules)
- `frontend/src/types/api.ts` (`ModelStatus` fields `bounded`, `residual_alpha`, `tikhonov_delta`, and `ElementState` fields)
- `UI_MAIN_SIMULATION_PHASE4.md`

### Modified / Created
| Action | Path | Summary |
|---|---|---|
| Modified | `frontend/src/components/array/PinnDetectorFlow.tsx` | Added backend-only selected-element V4 magnitude comparison panel, theoretical bound validity guard, safe index clamping, and `EngineeringButton` footer action |
| Modified | `frontend/src/styles/design-system.css` | Added Phase 5 `.ds-diag-*` and `.ds-sim-workspace` diagnostic overrides (flat light surface, wrapping fixes, `<= 1359px` 2-col transition without sideways rotated arrows) |
| Created | `frontend/src/test/pinnDiagnostics.test.tsx` | Added 4 focused unit tests covering 5 stages, `|c_prior|`/`|Δc|`/`|ĉ|` comparison, element sync, missing backend/fallback states, and invalid bound assumptions |
| Created | `UI_PINN_DIAGNOSTICS_PHASE5.md` | Phase 5 deliverable report |

---

## 2. Diagnostic Layout Changes

Inspected legacy rules in `frontend/src/index.css` identified three responsiveness and legibility issues fixed in `frontend/src/styles/design-system.css` under `.ds-sim-workspace`:
1. **1024px & Compact Laptop Transition (`@media (max-width: 1359px)` & `@media (max-width: 820px)`):**
   - Previously, `.detector-pipeline-five-grid` kept 5 cards + 4 arrow columns until `1200px`, cramming cards when the `224px` workbench sidebar was open (`1024px–1359px`), and `@media (max-width: 1200px)` rotated `.pipeline-flow-arrow` sideways (`rotate(90deg)`), turning `.arrow-sub` labels (`c_prior (128D)`) vertical.
   - Now transitions cleanly to a 2-column grid at `<= 1359px` (covering `1024px`–`1359px` laptops cleanly) with hidden sideways connectors, and a single-column stack at `<= 820px`.
2. **Light Engineering Surfaces & Typography:**
   - Replaced bright SaaS gradients, `12px`/`14px` rounded cards, and `clamp(1.75rem, 2.5vw, 2.25rem)` hero-scale headers with crisp light `#FFFFFF` panels (`1px solid #D4DCE5`, `2px–3px` radius, `var(--ds-text-lg)` header, `var(--ds-bg-panel-subtle)` inner telemetry boxes).
   - Updated the neural SVG schematic nodes (`128 -> 128 -> 64 -> 128`) to `#477DAA` / `#285F91` aligned with `--ds-trace-*` tokens.
3. **Wrapping & Clipping Guards:**
   - Enabled `flex-wrap: wrap`, `overflow-wrap: anywhere`, and `min-width: 0` across `.hierarchy-row`, `.h-val`, and `.telemetry-sub-metrics` so equations (`c_prior = V_ideal · conj(V_hw) / (|V_hw|² + δ²)`) and complex telemetry stay readable without overflow or overlap.

---

## 3. Compact Scientific Comparison & Data Sources

Added an `EngineeringPanel` inside `PinnDetectorFlow.tsx` titled `Selected Element #{selIdx + 1} — V4 Magnitude Decomposition` displaying three `EngineeringMetric` tiles:

| Metric Label | Data Source (Strictly Backend-Supplied) | Trace Accent | Notes |
|---|---|---|---|
| `Physics Prior \|c_prior\|` | `elements[selIdx].pinn_physics_prior_magnitude` | `--ds-trace-prior` (`#477DAA`) | Observed Tikhonov prior scalar magnitude |
| `Learned Residual \|Δc\|` | `elements[selIdx].pinn_neural_residual_magnitude` | `--ds-accent-secondary` (`#477DAA`) | Observed neural residual scalar magnitude + conditional bound caption |
| `Final PINN Correction \|ĉ\|` | `elements[selIdx].pinn_correction_magnitude` | `--ds-trace-pinn` (`#285F91`) | Authoritative packed V4 prediction (`tone="success"` when active) |

- **No Reconstruction / No Inference:** The comparison metrics read ONLY explicit numeric backend magnitude fields (`typeof field === 'number' && Number.isFinite(field)`). They never recompute `ĉ` from prior and residual, and never infer missing scalars via `Math.sqrt(re² + im²)`.
- **Theoretical Bound Guard (`|Δc| ≤ √2 · α`):** Shown only when `modelStatus !== null && modelStatus.bounded === true && Number.isFinite(modelStatus.residual_alpha) && modelStatus.residual_alpha > 0`. An explicit note states that `|Δc| ≤ √2·α` bounds the learned residual `Δc` only — not the final correction `ĉ`.

---

## 4. Missing-Data and Fallback Behavior

- **Pre-Simulation (`simulationResult == null`):** Comparison displays `—` (`Awaiting simulation`); Stage 04 displays `V4 CHECKPOINT LOADED · AWAITING SIMULATION` or `V4 CHECKPOINT NOT LOADED · AWAITING SIMULATION`.
- **PINN Unavailable / Analytical Fallback (`pinn_available !== true` or `pinn_correction_* == null`):** Comparison panel status badge switches to `PINN Unavailable (Analytical Fallback)`, displays explicit `Unavailable` for prior, residual, and final correction magnitudes, and Stage 02/04/05 explicitly label analytical fallback values as analytical rather than PINN outputs.
- **Omitted Diagnostic Magnitude Fields:** If `pinn_available === true` while `pinn_physics_prior_magnitude` or `pinn_neural_residual_magnitude` is `null`/`undefined`, the comparison card displays `Unavailable` instead of synthesizing or inferring values.
- **Invalid Bound Assumptions (`bounded !== true` or `residual_alpha <= 0` or `modelStatus == null`):** Hides numerical `√2·α` (`0.707`) across the comparison note, architecture chip (`α BOUND UNAVAILABLE`), and Stage 03 (`Bound Unavailable`), explaining that valid bounded scaling metadata (`bounded=true, α > 0`) is required.

---

## 5. Tests and Validation Results

Executed after final code edits on `v4-integration`:

- **`npm.cmd test` (`vitest run`):** **PASS** — `5` test files (`designSystem.test.tsx`: `5`, `pinnDiagnostics.test.tsx`: `4`, `appShell.test.tsx`: `4`, `simulationWorkspace.test.tsx`: `4`, `app.test.tsx`: `26`), **`43 passed`**, `0 failed` (`Duration 4.41s`).
- **`npx.cmd tsc -b`:** **PASS** (`0` errors).
- **`npm.cmd run build` (`tsc -b && vite build`):** **PASS** (`117` modules transformed, built in `1.71s`):
  - `dist/index.html`: `0.47 kB` (gzip `0.30 kB`)
  - `dist/assets/index-CgbYQQYN.css`: `158.34 kB` (gzip `25.81 kB`)
  - `dist/assets/index-uahEd1RE.js`: `548.01 kB` (gzip `148.18 kB`)
  - `dist/assets/dist-D6ODoa8S.js`: `4,670.13 kB` (gzip `1,418.86 kB`)
- **`npm.cmd run lint` (`oxlint`):** **PASS** (`0` errors, `11` pre-existing warnings across `57` files in `81ms`; **0 warnings** in `PinnDetectorFlow.tsx` or `pinnDiagnostics.test.tsx`).

### Browser Verification Status
- **Not performed in a live Chrome instance** — automated Chrome DevTools connection remains unavailable (`DevToolsActivePort` ENOENT as noted in Phases 3–4). Responsive breakpoint rules at `1359px` / `1024px` / `820px` and DOM comparison structure were verified statically and via Vitest jsdom assertions; visual browser rendering at `1024px` and `1440px` has not been visually checked yet.

---

## 6. Protection Verification

- Verified `backend/`, `experimental/`, `frontend/src/types/api.ts`, `frontend/src/store/appStore.ts`, `frontend/package.json`, `frontend/package-lock.json`, and all other pages/components remain completely unchanged (`predict()`, `predict_v4()`, `predict_with_diagnostics()`, simulation services, checkpoints, and schemas untouched).
- `FrankyMascot` remains in compact placeholder mode (`size="xs"`, `placement="diagnostic"`, `data-asset-status="placeholder"`).

---

## 7. Remaining Limitations

1. Live Chrome pixel rendering across `1024px` and `1440px` viewports remains to be checked manually when Chrome remote debugging is active or in a local dev browser.
2. Downstream results & multi-page views (`CalibrationExplorer`, `BeamLab`, `RobustnessLab`, `ResearchStatus`, `SystemStatusPage`, `BeforeAfterView`, `CalibrationPanel`) still use legacy styling until Phase 6.
