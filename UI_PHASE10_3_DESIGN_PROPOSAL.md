# PINN-Cal V4 — Phase 10.3 Design Proposal
## Original Engineering Identity & Overview-First Workstation Redesign

**Repository:** `D:\Pinn-Cal`  
**Git Branch / HEAD:** `v4-integration` @ `f8b8119` (`85` modified/deleted/untracked worktree entries preserved untouched)  
**Mode:** Stage 1–3 Inspection & Design Proposal Only — **ZERO application source or style files modified**  
**Approval Gate:** Explicit user approval required before starting Stage 4 implementation.

---

## Executive Diagnosis of Current Visual & Structural Gaps

Live inspection of `OverviewPage.tsx` (`518` lines) and all six workbench views (including Phase 10.2 screenshots at `1920×1080` through `375×812`) reveals why PINN-Cal still looks partly assembled from SaaS templates despite strong underlying engineering:

1. **Overview looks like a promotional startup landing page:** Huge two-line uppercase slogan (`CALIBRATE THE ARRAY. RESTORE THE BEAM.`), rounded pill tags, oversized bright `#FF5C35` gradient `★ SUPER CALIBRATE →` CTA, `6` large `MetricCard`s, `4` verbose narrative blocks (`A–D`), a second `5`-step story (`How PINN-Cal V4 Works`) duplicating Stage 2's lifecycle, and a duplicate runtime footer strip already rendered by `BottomStatusBar`. Vertical height stretches from `2,559px` (`1920×1080`) to `6,603px` (`375×812`), and heading levels skip `h1 → h2 → h4`.
2. **Design-system split:** Workspaces `2–7` already use `.ds-panel`, `.ds-section-header`, `--ds-*` tokens, and tabular `.ds-num` typography, whereas `OverviewPage.tsx` still renders legacy `PageContainer`, `Panel`, `MetricCard`, `#FF5C35` orange CTA gradients, and `index.css` marketing CSS.
3. **Typography & mathematical notation corruption:** `text-transform: uppercase` on `.ds-param-group-right` and `.ds-metric-label` turns Greek variables $\sigma_\phi / \sigma_g$, $\delta$, and $\alpha$ into **`Σ_Φ / Σ_G`**, **`Δ`**, and **`Α`**.
4. **Responsive shell & card leaks:** `TopStatusBar` squeezes `.ds-shell-brand` (`PINN-`) and `.ds-shell-context-pill` behind status chips at `768–1024px`; mobile `< 600px` widens layout past `375px`/`479px`; `.ds-panel-header` fails to wrap `4` badges on `BeamLab` at `375px`; `SystemStatusPage` breaks checkpoint filenames mid-word (`mode/ls`, `pt/h`) and leaves a `500px` blank void on desktop plus an orphan card at `1024px`.
5. **Franky over-repetition:** `3` to `5` identical `20×20px` `franky-complete.svg` icons appear simultaneously across shell + page headers + toolbars + footer.

---

## A. Original PINN-Cal Engineering Identity

PINN-Cal's own visual signature is a **Two-Channel Physical + Neural RF Workbench** — not a generic dashboard and not a clone of HFSS, CST, or MATLAB:

### 1. Visual Language & Colour Grammar
- **Surface Hierarchy (Light Primary / Preserved Dark):**
  - Shell & structural dividers: cool drafting-slate `#E9EDF2` / workspace canvas `#F5F7F9` / instrument surfaces `#FFFFFF` with crisp `1px solid #D4DCE5` hairline rules (Dark mode retains `#0F172A` / `#111827` / `#1E293B` semantic overrides).
  - **Signature Dual-Domain Accent Pairing (Unique to PINN-Cal's Hybrid Solver):**
    - **Physics / Preconditioner Blue (`#285F91` / `#477DAA`):** Electromagnetic array geometry, Tikhonov preconditioner `c_prior`, navigation selection, and final PINN V4 trace `#285F91`.
    - **Neural Residual Indigo/Teal Accent (`#3B5BDB` or muted `#477DAA` border accent with subtle left rule):** Strictly reserved for bounded neural residual `Δc` and V4 diagnostic callouts so users visually distinguish **Closed-Form Physics Prior** from **Bounded Neural Residual** across every workspace.
    - **Semantic RF Trace Palette (Unchanged & Protected):** Ideal `#287A52` (dashed), PINN-Cal V4 `#285F91`, Analytical Baseline `#B7791F`, Impaired `#B83A3A`.
    - Eliminate SaaS `#FF5C35` gradient CTAs and decorative rounded gradient pills everywhere.

### 2. Typography & Numerical Discipline
- **Workspace Titles (`h1.ds-section-title`):** Crisp `16–18px` semi-bold engineering headings with `eyebrow` technical domain tag (`PROJECT OVERVIEW`, `SIMULATION WORKBENCH`, etc.) and `26–30px` tabular readouts.
- **No Uppercase Mutation on Math/Units:** Preserve exact mathematical casing (`σ_ϕ`, `σ_g`, `δ`, `α`, `dB`, `GHz`, `λ`) by disabling uppercase transform on mathematical labels/units (`text-transform: none`).
- **Tabular & Monospace Discipline:** `.ds-num` (`font-variant-numeric: tabular-nums`) on all measurements; `--ds-font-mono` reserved for complex vectors, parameter expressions, and file paths (`overflow-wrap: anywhere` / clean segment breaks).

### 3. Restraint & Component Rules
- Replace rounded SaaS card stacks and `box-shadow` elevation on Overview with sharp `3px`-radius `ds-panel` instrument frames, dense key-value `PropertyRow` tables, thin ruled dividers, and connected horizontal workflow rails.
- Every element must either configure inputs, communicate live/frozen state, visualize RF/neural quantities, or navigate to a workbench tool.

---

## B. Highest Priority — `OverviewPage.tsx` Complete Redesign

### First-Screen Contract (Visible at `1366×768` & `1920×1080` Above the Fold)
Within the very first `700px` of viewport height, an RF engineer immediately sees:
1. **What PINN-Cal is & solves:** `PINN-Cal V4 — Physics-Informed Neural Calibration` for mutual coupling, phase noise, and gain drift in 64-element mmWave phased arrays.
2. **Array configuration:** `64-Element ULA · 28 GHz (λ = 10.71 mm) · 0.50λ (5.36 mm) · Target θ₀` (live from `config`).
3. **Model & runtime health:** Authoritative live status from `health`, `systemStatus`, `modelStatus` (version, `33,088` params, checkpoint loaded/unavailable, backend online/offline, CUDA & active `deviceFullName` — without duplicating `TopStatusBar` badge clutter).
4. **Where to work:** Structured 6-destination workbench launcher integrated directly with the Overview panels.

### Proposed Overview Composition (4 Compact Technical Bands, `<= 1,350px` Desktop Height)

```text
+-----------------------------------------------------------------------------------+
| PROJECT OVERVIEW                                        [PINN-Cal V4] [Franky 28px]|
| PINN-Cal V4 — Physics-Informed Neural Calibration                                 |
| Hybrid Tikhonov electromagnetic preconditioning + bounded residual learning for   |
| real-time 64-element 28 GHz phased-array RF impairment compensation.              |
| [Open Live Array Workbench →]  [Configure Calibration Sweep]                      |
+-----------------------------------------------------------------------------------+
| 1. ARRAY SPECIFICATION (config)          | 2. SOLVER & RUNTIME TELEMETRY (live)   |
|   Geometry      Uniform Linear Array     |   Backend     Online / Unreachable     |
|   Elements      64 elements              |   Checkpoint  Loaded / Unavailable     |
|   Frequency     28 GHz (λ = 10.71 mm)    |   Parameters  33,088 (trainable)       |
|   Spacing       0.50 λ (5.36 mm)         |   Prior / α   δ = 0.15 · |Δc_i| ≤ 0.50 |
|   Steering θ₀   +20.0°                   |   Hardware    <telemetry.deviceFullName> |
+------------------------------------------+----------------------------------------+
| 3. TWO-STAGE HYBRID CALIBRATION PIPELINE (Connected 6-Step Engineering Flow)      |
| [01 Array & Ideal] -> [02 Z_A & Impair] -> [03 Tikhonov c_prior] ->               |
| [04 Neural Δc]     -> [05 ĉ = c_prior+Δc]-> [06 Beam & Metrics]                  |
| Concise equations + physical meaning per stage (zero duplicate story sections)    |
+-----------------------------------------------------------------------------------+
| 4. AUTHORITATIVE RESULTS (Live vs Reference) | 5. WORKSPACE LAUNCHER (6 Routes)   |
| Shows LIVE simulation metrics if run, OR     | 02 Live Array & Inspector     [→]  |
| clearly labeled Frozen Step 64 Holdout Ref   | 03 Calibration Console        [→]  |
| (NMSE -14.81 dB, Corr 0.99979, Err 0.0253°)  | 04 Beam Restoration Lab       [→]  |
| with explicit source tag; never mixes live   | 05 Robustness Lab             [→]  |
| vs reference or fabricates zeros.            | 06 Research & Benchmarks      [→]  |
|                                              | 07 System & Model Status      [→]  |
+-----------------------------------------------------------------------------------+
```

### Comparison: Current Overview vs. Proposed Overview
| Dimension | Current `OverviewPage.tsx` (`518` lines) | Proposed Redesign (`~240–280` lines) |
|---|---|---|
| **Visual style** | Legacy `index.css` SaaS hero (`CALIBRATE THE ARRAY.`), `#FF5C35` gradient CTA, rounded `Card`/`Panel`/`MetricCard` | Unified `--ds-*` engineering panels, hairline rules, `h1` technical header, restrained blue primary action |
| **Desktop height (`1920` / `1366`)** | `2,559 px` / `3,340 px` (multi-screen vertical scroll) | **~`950–1,200 px`** (`~1.1–1.5×` viewport; zero redundant story sections) |
| **Mobile height (`375×812`)** | `6,603 px` (`8.1×` height) | **~`1,900–2,200 px`** (stacked dense specification tables + workflow rail) |
| **Scientific workflow** | Split redundantly across 4-stage "Aperture Story" + 4 text blocks + 5-stage "How PINN-Cal Works" | Single canonical 6-step connected engineering flow (`01` Array → `02` Impairments → `03` Tikhonov Prior → `04` Neural Residual → `05` Compensation `ĉ` → `06` Beam & Metrics) |
| **Results honesty** | Hardcoded static benchmark bullets inside narrative text | Dedicated telemetry panel clearly separating **Live Active Simulation** metrics (`simulationResult`) vs. **Frozen Step 64 Holdout Reference** (`modelStatus.validated_results`) with explicit `Unavailable` states when offline |
| **Heading hierarchy** | `h1 → h2 → h4` (skips `h3`) | Strict `h1` → `h2` (`ds-panel-title` / subheads) → `h3` |

### Overview Responsive Behavior
- **Desktop (`>= 1200px`):** `2`-column asymmetrical engineering grids (`50/50` Spec + Runtime, `6`-column horizontal connected workflow rail, `55/45` Results + Workbench Navigation Matrix).
- **Laptop/Tablet (`768–1199px`):** `2`-column top grids remain balanced; workflow rail wraps cleanly `3×2` with directional indicators.
- **Mobile (`< 768px`):** Clean single-column stack with dense two-cell `PropertyRow` specs and compact `1`-column workflow steps (`0` horizontal overflow).

---

## C. Consistency Conventions Across All Six Secondary Workspaces & Shell

While each workspace preserves its specialized scientific purpose, all workspaces adopt unified Phase 10.3 refinements (extending `design-system.css` and fixing all Phase 10.2 visual defects):

1. **Global Shell (`TopStatusBar`, `Sidebar`, `BottomStatusBar`, `design-system.css`):**
   - Protect `.ds-shell-brand` (`flex-shrink: 0`), allow `.ds-shell-context-pill` to ellipsis-truncate gracefully, hide `.ds-shell-context-pill` cleanly below `1100px` and compact header chips below `900px` / `640px` so `PINN-Cal` NEVER clips (`PINN-` bug at `768px`) and mobile headers never force layout zoom (`479px`/`375px` exposed right strip).
   - Ensure `.ds-panel-header` and `.ds-panel-actions` always `flex-wrap: wrap; max-width: 100%;` (eliminating `BeamLab` `375px` badge overflow).
   - Set `.ds-shell-statusbar` to `position: static` on narrow mobile (`<= 767px`), shorten/ellipsis-truncate the model label (`min-width: 0; overflow: hidden; text-overflow: ellipsis;`), and hide redundant right-edge bar overflow so content is never crowded or clipped while scrolling on mobile.
   - Remove `text-transform: uppercase` from mathematical/unit labels (`ParameterGroup` `.ds-param-group-right`, `.ds-metric-label` Greek chars).
2. **Live Array & Inspector (`Dashboard.tsx`):**
   - Fix narrow toolbar helper copy (*"Inspect any element in the Element Inspector"* rather than *"right dock"* when stacked `< 1280px`).
   - Keep `AntennaArray` primary, tighten vertical rhythm around `WorkflowPipeline` and `PinnDetectorFlow`, and align chart container panel headers consistently.
3. **Calibration Console (`CalibrationExplorer.tsx`):**
   - Keep execution buttons visually subordinate inside a dedicated bottom action footer bar of `CalibrationConfigPanel` (matching existing IDs `#btn-run-calibration`, `#btn-reset-calibration`) and verify `ParameterGroup` notation (`θ₀ / SNR`, `σ_ϕ / σ_g`, `ΔZ / Seed`) renders lowercase Greek cleanly.
4. **Beam Restoration Lab (`BeamLab.tsx`):**
   - Ensure `Far-Field Radiation Pattern P(θ)` badge wrap works cleanly at all widths; refine chart container padding so plot + legend + metric strip feel unified rather than boxed in heavy double frames.
5. **Robustness Lab (`RobustnessLab.tsx`):**
   - Sharpen visual contrast between *Configured Experiment* vs *Executed Results / Stale Parameter Banner* so mismatched settings stand out unmistakably.
6. **Research & Benchmarks (`ResearchStatus.tsx`):**
   - Keep frozen reference metrics and live verification in crisp comparison tables rather than stacked metric-card walls, fixing uppercase Greek `δ`/`α` labels.
7. **System & Model Status (`SystemStatusPage.tsx`):**
   - Fix mid-word checkpoint path breaks by placing long paths on a clean monospace block row (`overflow-wrap: anywhere; word-break: normal`) with adjacent `Copy` button, span the 3rd panel full width (`grid-column: 1 / -1`) at 2-column tablet widths (`1024px`) to eliminate the orphan card hole, and add a compact **Runtime Readiness Summary Strip** above or tighten card layout so `1920×1080` avoids a `500px` blank lower half.

---

## D. Franky Integration Policy (Subtle & Intentional)

- **Retain all 6 SVG assets** (`/assets/franky/franky-{ready,analyzing,computing,complete,warning,error}.svg`).
- **Consolidate duplicate placements (`5` → max `2` visible per screen):**
  - Keep **one global shell presence** in `TopStatusBar` (header `20px` status avatar) + interactive `Franky · Super Mode` toggle in `Sidebar` footer (remove redundant duplicate `20×20` Franky from `BottomStatusBar`, eliminating `375px` clipping and triple identical avatars on every page).
  - Use **one contextual workspace/diagnostic placement** inside active engineering workspaces (`Overview` header `28px`, `Live Array` toolbar status strip / `PinnDetectorFlow` header, `System`/`Research` diagnostic bar, and empty/error states), never duplicating identical `20×20` icons in adjacent bars.

---

## E. Planned File Impact (Pending Approval)

1. **`frontend/src/pages/OverviewPage.tsx`** *(Phase 1 implementation target first)* — Complete engineering redesign replacing legacy hero/story markup with compact `.ds-*` project header, spec/telemetry grids, 6-stage connected scientific pipeline, live-vs-reference results summary, and 6-workspace launcher; remove reliance on `Hero`/`MetricCard`/`Panel`/`PageContainer` legacy Overview styling.
2. **`frontend/src/styles/design-system.css`** — Add `.ds-overview-*` compact engineering styles; fix responsive `TopStatusBar`, `BottomStatusBar`, `.ds-panel-header` wrap, `.ds-table-wrap` mobile containment, `SystemStatusPage` 2-col 3rd-card span + path block wrapping, and remove `text-transform: uppercase` on math/Greek symbols.
3. **`frontend/src/index.css`** — Cleanly prune legacy `.overview-*` hero/footer/story CSS once `OverviewPage.tsx` migrates to `design-system.css` (preserving all active `AntennaArray`, `PinnDetectorFlow`, `ElementInspector`, `CalibrationFlow`, `BeforeAfterView`, `ThemeToggle`, `Modals` rules).
4. **`frontend/src/components/layout/TopStatusBar.tsx` & `BottomStatusBar.tsx`** — Refine compact mobile chip truncation and remove redundant `BottomStatusBar` Franky avatar.
5. **`frontend/src/pages/{Dashboard,CalibrationExplorer,BeamLab,RobustnessLab,ResearchStatus,SystemStatusPage}.tsx` & `components/ui/EngineeringPrimitives.tsx`** — Targeted Phase 10.3 visual alignment, copy/notation fixes (`σ_ϕ`, `δ`, `α`), System path layout & 1024px balance.
6. **`frontend/src/test/{app.test.tsx,appShell.test.tsx,flexibilityAndDefects.test.tsx}`** — Update Overview heading assertion (`CALIBRATE THE ARRAY.` → new engineering title while keeping live GPU telemetry checks in `flexibilityAndDefects.test.tsx` intact) and add regression checks for Greek casing, mobile panel-header wrapping, and Overview specs/workflow/links.

---

## F. Scientific Preservation & Risk Mitigation

### Strict Preservation Guarantee
- **Unchanged:** `backend/`, `experimental/`, `frontend/src/types/api.ts`, `frontend/src/store/appStore.ts` (including polling intervals and simulation triggers), `frontend/package.json` & `package-lock.json`, `CalibrationUtils` / `BeamLab` / `PinnDetectorFlow` calculations, and all `data-testid` / `aria-label` / form-input IDs (`#ctrl-*`, `#btn-run-*`, `#element-patch-*`).
- **Live Data Integrity:** Overview results strictly read `simulationResult` (when run) and `modelStatus.validated_results` (explicitly labeled as Frozen Step 64 Holdout Reference), keeping `Unavailable` / `—` distinct from `0`.

### Identified Risks & Mitigations
| Risk | Mitigation |
|---|---|
| Existing Vitest test (`app.test.tsx:651`) asserts old slogan `/CALIBRATE THE ARRAY\./i` and `flexibilityAndDefects.test.tsx:126` asserts exact `gpu_name` count (`2`) on `OverviewPage` | Update only `app.test.tsx:651` to match the approved non-marketing `h1` title; keep live `telemetry.deviceFullName` rendered once in Overview's runtime section (so `Sidebar` + `OverviewPage` continue rendering `NVIDIA H100 PCIe` cleanly in that test!). |
| Changing `OverviewPage` from legacy `index.css` to `design-system.css` could regress Dark Mode contrast | Reuse semantic `--ds-*` tokens exclusively and test both Light and Dark themes in Edge across `1920×1080`, `1366×768`, `1024×768`, and `768×1024` (plus `375×812` mobile spot check). |
| Removing duplicate Franky from `BottomStatusBar` could affect `frankyIntegration.test.tsx` / `appShell.test.tsx` | Verify all Franky placement tests (`header`, `assistant`, `workspace`, `diagnostic`, `results`, `research`, `status`) before editing and update placement assertions only if intentionally consolidated. |

---

## Staged Implementation Order (Awaiting Approval)

1. **Stage 4A:** Implement **Overview redesign** (`OverviewPage.tsx` + `.ds-overview-*` CSS), verify visually in Microsoft Edge (Light + Dark, desktop through mobile) and confirm with screenshots before proceeding.
2. **Stage 4B:** Apply **shared shell/responsive/notation fixes** (`design-system.css`, `TopStatusBar`, `BottomStatusBar`, Greek symbol casing, panel header wrap).
3. **Stage 4C:** Apply **targeted refinements across the remaining 6 workspaces** (`Dashboard`, `CalibrationExplorer`, `BeamLab`, `RobustnessLab`, `ResearchStatus`, `SystemStatusPage`) + prune newly retired `.overview-*` rules from `index.css`.
4. **Stage 4D:** Full test suite (`Vitest`, `Pytest`, `tsc -b`, `Vite build`, `Oxlint`), live Microsoft Edge screenshot verification (`1920×1080`, `1366×768`, `1024×768`, `768×1024`, Light & Dark across all `7` routes), and deliver `UI_PHASE10_3_ENGINEERING_IDENTITY_REPORT.md`.

**Waiting for your explicit approval before modifying any source code.**
