# PINN-Cal — Phase 2: Engineering Design System Specification

**Project:** PINN-Cal (Physics-Informed Neural Network Calibration)  
**Branch:** `v4-integration` (Base commit: `f8b8119 feat: integrate V4 PINN diagnostic decomposition`)  
**Scope:** Phase 2 design-system foundations only (CSS tokens, typography, layout/spacing geometry, reusable UI primitives, and Franky visual integration contract). Existing pages, navigation, routes, scientific models, and backend code remain unchanged.

---

## 1. Final Colour Palette

The Phase 2 palette implements a clean, low-glare desktop simulation theme (`--ds-*` CSS custom properties in `frontend/src/styles/design-system.css`).

| Token | Hex Value | Purpose | Contrast / Usage Notes |
|---|---|---|---|
| `--ds-bg-app` | `#E9EDF2` | Application frame & outer chrome | Framing surface behind workspace & toolbars |
| `--ds-bg-workspace` | `#F5F7F9` | Central simulation workspace canvas | Light neutral canvas separating docked panels |
| `--ds-bg-panel` | `#FFFFFF` | Panel, form input, and metric surface | Primary data surface |
| `--ds-bg-panel-subtle` | `#F8FAFC` | Panel headers, tab bar, parameter headers | Subtle elevation contrast without gradients |
| `--ds-bg-toolbar` | `#F0F4F8` | Simulation command toolbars | Traditional desktop toolbar surface |
| `--ds-accent-primary` | `#285F91` | Primary technical actions, active tab, focus ring | >= 6.6:1 contrast with `#FFFFFF` inverse text |
| `--ds-accent-secondary` | `#477DAA` | Hover borders, secondary technical accent | Highlight accent and physics-prior plot trace |
| `--ds-accent-tint` | `#EEF4FA` | Secondary buttons, info notices, Franky badge bg | Restrained cool tint for active callouts |
| `--ds-text-main` | `#263442` | Primary headings, labels, numeric readouts | > 11.4:1 contrast on `#FFFFFF` / `#F5F7F9` |
| `--ds-text-secondary` | `#58687A` | Secondary labels & body copy on `#F5F7F9` | AA refinement (>= 5.3:1 on `#F5F7F9` vs `#657587` at ~4.4:1) |
| `--ds-text-muted` | `#657587` | Subtitles, units, and captions on `#FFFFFF` | >= 4.7:1 contrast on `#FFFFFF` panels |
| `--ds-border` | `#D4DCE5` | Panel borders, section dividers | 1px crisp structural separation |
| `--ds-border-strong` | `#B8C4D1` | Input borders, button outlines, dividers | Distinct interactive control boundaries |
| `--ds-status-success` | `#287A52` | Loaded/verified status, ideal baseline trace | Paired with `[OK]` symbol and `ds-status-success-bg` |
| `--ds-status-warning` | `#B7791F` | Analytical fallback border / plot trace | Paired with `#8A5812` text (`--ds-status-warning-text`) for >= 5.4:1 AA text contrast |
| `--ds-status-error` | `#B83A3A` | Validation faults, missing model, uncalibrated trace | Paired with `[ERR]` symbol and `role="alert"` |
| `--ds-status-neutral` | `#738092` | Idle / pre-simulation border & inactive badge | Paired with `#4F5B6B` text (`--ds-status-neutral-text`) |

### Scientific Plot Trace Tokens
- `--ds-trace-pinn`: `#285F91` (PINN-Cal V4 calibrated beam / residual response)
- `--ds-trace-prior`: `#477DAA` (Tikhonov physics prior `c_prior`)
- `--ds-trace-analytical`: `#B7791F` (Analytical baseline / fallback)
- `--ds-trace-uncalibrated`: `#B83A3A` (Uncalibrated / impaired array)
- `--ds-trace-ideal`: `#287A52` (Ideal unperturbed target)

---

## 2. Typography System

- **Primary UI Sans (`--ds-font-sans`):** `'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif` (zero external font weight/bundle overhead beyond existing stack).
- **Technical & Numerical Mono (`--ds-font-mono`):** `'JetBrains Mono', 'Cascadia Mono', 'Fira Code', ui-monospace, SFMono-Regular, monospace`.
- **Tabular Numerals (`.ds-num`, `.ds-prop-value`, `.ds-metric-value`, `.ds-input-unit`):** `font-variant-numeric: tabular-nums` prevents horizontal jitter during sweep scrubbing and live updates.

| Token | Size | Line Height | Role |
|---|---|---|---|
| `--ds-text-xs` | `11px` | `1.25` | Control labels, engineering units, panel subtitles, group headers |
| `--ds-text-sm` | `12px` | `1.45` | Panel titles, toolbar buttons, tabs, table/property rows, notices |
| `--ds-text-base` | `13px` | `1.45` | General prose and diagnostic notes |
| `--ds-text-md` | `14px` | `1.25` | Empty-state headings and sub-panel group titles |
| `--ds-text-lg` | `16px` | `1.25` | Workspace section headings (`EngineeringSectionHeader`) |
| `--ds-text-xl` | `18px` | `1.20` | Primary telemetry KPI figures (`EngineeringMetric`) |

---

## 3. Spacing, Layout, and Sizing Tokens

PINN-Cal follows a **4px engineering grid** designed for desktop simulation density without wasting workspace:

- **Layout Shell Dimensions (for Phase 3 adoption):**
  - `--ds-header-height`: `44px` (compact application title bar + model health + Franky slot)
  - `--ds-toolbar-height`: `36px` (simulation run/reset/export command strip)
  - `--ds-statusbar-height`: `26px` (bottom status bar: endpoint health, seed, element selection)
  - `--ds-sidebar-width`: `224px` (`--ds-sidebar-collapsed-width: 52px`)
  - `--ds-inspector-width`: `320px` (docked element & V4 decomposition inspector)
- **Spacing Scale:** `--ds-space-1` (`4px`), `--ds-space-2` (`8px`), `--ds-space-3` (`12px`), `--ds-space-4` (`16px`), `--ds-space-5` (`20px`), `--ds-space-6` (`24px`).
- **Control Geometry:**
  - `--ds-control-height`: `30px` (`--ds-control-height-sm`: `24px`)
  - `--ds-radius-xs`: `2px` (buttons, inputs, tabs, badges, parameter groups)
  - `--ds-radius-sm`: `3px` (workspace panels)
  - `--ds-shadow-panel`: `0 1px 2px rgba(38, 52, 66, 0.05)` (restrained desktop hairline shadow)

---

## 4. Reusable UI Component Rules (`frontend/src/components/ui/`)

All Phase 2 components are strictly **presentational** (no Zustand reads, no API calls, no duplicated RF calculations) and scoped under `.ds-*`:

1. `EngineeringPanel` (`.ds-panel`) — Bordered technical container with optional compact body mode, header actions, and footer provenance note.
2. `EngineeringSectionHeader` (`.ds-section-header`) — Eyebrow + 16px title + description + right-aligned command actions.
3. `EngineeringToolbar` & `ToolbarDivider` (`.ds-toolbar`) — `role="toolbar"` horizontal command bar with 1px vertical dividers.
4. `EngineeringButton` (`.ds-btn`) — Variants `default`, `primary`, `secondary`, `ghost`, `danger`, plus `compact` (`24px`) toolbar sizing.
5. `EngineeringInput` (`.ds-field` / `.ds-input`) — Attached right-side monospace unit slot (`.ds-input-unit`), `aria-invalid`, and `role="alert"` error messaging.
6. `EngineeringSelect` (`.ds-select`) — Consistent 30px height and validation binding matching `EngineeringInput`.
7. `EngineeringTabs` (`.ds-tablist` / `.ds-tab`) — Roving focus semantics, `aria-selected`, and `ArrowLeft` / `ArrowRight` / `Home` / `End` keyboard switching skipping disabled tabs.
8. `EngineeringStatusBadge` (`.ds-status-badge`) — Always combines semantic colour with an explicit bracketed text/symbol tag (`[OK]`, `[!]`, `[ERR]`, `[i]`, `[—]`).
9. `EngineeringNotice` (`.ds-notice`) — Top-level status/fault banner (`role="alert"` on errors, `role="status"` on info/warning/success).
10. `ParameterGroup` (`.ds-param-group`) — Accessible `role="group"` parameter container for RF/impairment settings.
11. `PropertyRow` (`.ds-prop-row`) — Tabular label / monospace value + unit row for complex V4 decomposition (`c_prior`, `delta_c`, `c_hat`).
12. `EngineeringMetric` (`.ds-metric`) — Technical metric readout with subtle 2px top status bar and `tabular-nums` alignment.
13. `EngineeringLoading` (`.ds-loading`) — Accessible `role="status"` / `aria-busy="true"` simulation spinner that respects `prefers-reduced-motion`.
14. `EngineeringEmptyState` (`.ds-empty`) — Dashed boundary awaiting-simulation container with optional `FrankyMascot` slot.

---

## 5. Panel & Toolbar Specifications

- **Panels:** Must use 1px `#D4DCE5` borders, `3px` corner radius, `#F8FAFC` header strip (`>= 32px` min-height), `12px` body padding (`8px 12px` in `compact` mode), and reserve the footer strip for model-source or backend provenance annotations (e.g., authoritative backend checkpoint status).
- **Toolbars:** Must use `#F0F4F8` fill, `36px` min-height, `2px` radius, compact `24px` or `30px` buttons, `ToolbarDivider` between logical action groups (Run/Reset vs. Mode/View vs. Export), and wrap cleanly on narrower viewports.

---

## 6. Responsive Behaviour

Phase 2 establishes responsive breakpoints and non-overlapping constraints for Phase 3–6 layout assembly:
- **Desktop Workstation (`>= 1280px`):** Fixed 224px navigation sidebar + central workspace + docked 320px right inspector panel.
- **Compact Laptop (`960px – 1279px`):** Collapsible 52px icon rail + fluid workspace + inspector drawer or below-canvas split.
- **Tablet / Narrow (`< 960px`):** Top navigation bar / drawer, stacked parameter groups above 64-element array and BeamLab canvases, horizontal scrolling enabled on `.ds-tablist` (`overflow-x: auto`).
- Inputs and panels enforce `min-width: 0` inside flex/grid parents to prevent horizontal overflow of Plotly charts or tabular tables.

---

## 7. Accessibility Rules

- **Keyboard Navigation:** All buttons, inputs, selects, and tabs expose a crisp `2px solid #285F91` `:focus-visible` ring. `EngineeringTabs` implements ARIA `tablist`/`tab` pattern (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- **Screen-Reader Bindings:** Inputs bind `htmlFor`, `aria-invalid`, and `aria-describedby`; `ParameterGroup` uses `role="group"` + `aria-labelledby`; `EngineeringLoading` uses `aria-live="polite"` + `aria-busy="true"`; errors emit `role="alert"`.
- **Non-Colour Redundancy:** Status badges always display text prefixes (`[OK]`, `[!]`, `[ERR]`, `[i]`, `[—]`), and chart trace tokens are intended to pair with line dash styles (`solid`, `dash`, `dot`, `dashdot`).
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables CSS transitions on `.ds-btn` and spin animation on `.ds-spinner`.

---

## 8. Franky Integration Guidelines & Asset Requirements

Franky (consistent post-timeskip One Piece engineering assistant persona) is integrated through `FrankyMascot` (`frontend/src/components/ui/FrankyMascot.tsx`) and `FRANKY_ASSET_MANIFEST` (`frontend/src/components/ui/frankySpec.ts`).

### Expression & Placement Matrix

| Expression | Manifest File (SVG / WebP) | Status Tag | Target Placements (Phase 3–7) |
|---|---|---|---|
| `ready` | `franky-ready.svg` / `.webp` | `READY` | `header`, `empty`, `workspace`, `research` |
| `analyzing` | `franky-analyzing.svg` / `.webp` | `INSPECT` | `inspector`, `diagnostic`, `beam` |
| `computing` | `franky-computing.svg` / `.webp` | `SOLVING` | `loading`, `status`, `assistant` |
| `complete` | `franky-complete.svg` / `.webp` | `VERIFIED` | `completion`, `results` |
| `warning` | `franky-warning.svg` / `.webp` | `CAUTION` | `diagnostic` / `results` (analytical fallback or threshold warning) |
| `error` | `franky-error.svg` / `.webp` | `FAULT` | `error` (backend offline / invalid config) |

### Sizing & Placement Rules
- **Sizes (`FRANKY_SIZE_PX`):** `xs = 20px` (compact header/status strip), `sm = 28px` (assistant/toolbar badges), `md = 44px` (empty states & completion notices), `lg = 64px` (research/system hero slot only).
- **Non-Obstructive Placement:** Never overlay Franky on top of Plotly charts, 64-element grids, numerical tables, or parameter inputs. Use `decorative={true}` when paired immediately adjacent to redundant status text.
- **Asset Strategy & Approval Gate:**
  - Notice that the legacy bundle currently includes `dist/assets/franky-BCXh8fXV.jpg` (`686.94 kB`), which is heavy and opaque-background.
  - Target Phase 7 asset budget (`FRANKY_MAX_ASSET_KB`): **`<= 25 KB` per optimized transparent SVG or WebP file** placed under `public/assets/franky/franky-<expression>.svg` (or `.webp`).
  - **Current Placeholder Implementation:** Because no custom transparent post-timeskip artwork set has been supplied/approved yet, `FrankyMascot` renders a deterministic, accessible badge emblem (`★ FR` styled by semantic expression tone with `data-asset-status="placeholder"`) unless an approved `assetSrc` is passed. No unverified or copyrighted images were downloaded.

---

## 9. Files Created or Modified in Phase 2

| Action | Path | Purpose |
|---|---|---|
| Created | `frontend/src/styles/design-system.css` | `--ds-*` tokens, typography, spacing, scoped `.ds-*` rules |
| Modified | `frontend/src/main.tsx` | Imported `./styles/design-system.css` alongside `./index.css` |
| Created | `frontend/src/components/ui/frankySpec.ts` | Typed expressions, sizes, placements, and asset manifest |
| Created | `frontend/src/components/ui/FrankyMascot.tsx` | Reusable Franky mascot interface & accessible placeholder |
| Created | `frontend/src/components/ui/EngineeringPrimitives.tsx` | 14 reusable presentational engineering UI primitives |
| Created | `frontend/src/components/ui/index.ts` | Barrel export for Phase 2 UI kit |
| Created | `frontend/src/test/designSystem.test.tsx` | Unit tests covering all primitives, keyboard tabs, and Franky |
| Created | `UI_DESIGN_SYSTEM_PHASE2.md` | Phase 2 deliverable documentation |

---

## 10. Validation Results

All validation checks executed after final TypeScript/CSS edits on `v4-integration`:

| Check | Command | Observed Result | Notes |
|---|---|---|---|
| Frontend Unit Tests | `npm.cmd test` (`vitest run`) | **PASS** (`2` files, `31 passed`, `0 failed`, `3.47s`) | `26` existing tests (`app.test.tsx`) + `5` new tests (`designSystem.test.tsx`); existing pages preserved |
| TypeScript Check | `npx.cmd tsc -b` | **PASS** (`exit 0`, `0` errors) | Strict `verbatimModuleSyntax` & `erasableSyntaxOnly` satisfied |
| Production Build | `npm.cmd run build` (`tsc -b && vite build`) | **PASS** (`115` modules, built in `1.51s`) | CSS: `140.88 kB` (gzip `23.44 kB`); JS entry: `551.84 kB` (gzip `147.27 kB`); Plotly chunk: `4,670.13 kB`; legacy `franky-BCXh8fXV.jpg`: `686.94 kB` |
| Lint (`oxlint`) | `npm.cmd run lint` | **PASS** (`0` errors, `11` pre-existing warnings, `82ms` across `53` files) | **0 new warnings** in Phase 2 files (`design-system.css`, `ui/*`, `designSystem.test.tsx`) |
| CSS Regression / API / Backend Integrity | `git diff --stat -- backend/ experimental/ frontend/src/types/api.ts frontend/package.json frontend/package-lock.json` | **PASS** (empty diff) | Backend, V4 weights/architecture, API schemas, dependencies, and existing page styles untouched; zero duplicate API requests introduced |

*(Note: Live browser visual smoke testing was not executed because this phase introduces isolated design-system primitives not yet mounted into routed pages; existing page DOM behaviour was verified through `src/test/app.test.tsx`.)*

---

## 11. Known Limitations

1. Existing pages still consume legacy classes in `frontend/src/index.css` until Phase 3–6 incremental migration; both stylesheets currently load together (`140.88 kB` combined CSS, `23.44 kB` gzipped).
2. `FrankyMascot` currently renders deterministic placeholder emblems (`data-asset-status="placeholder"`) pending user-approved transparent post-timeskip illustrations sized `<= 25 KB`.
3. `dist/assets/franky-BCXh8fXV.jpg` (`686.94 kB`) remains in the build from existing pages until Phase 7 replaces it cleanly.

---

## 12. Recommendations for Phase 3 (Application Shell)

1. **Await Approval** on this Phase 2 palette/component contract and confirm whether placeholder Franky icons or custom generated/supplied transparent SVGs/WebPs should be used in Phase 7.
2. **Phase 3 Target (`AppShell`):** Migrate `Header.tsx`, `TopStatusBar.tsx`, and `SideNavigation.tsx` onto `--ds-*` tokens (`44px` header, `224px` project/workspace tree sidebar, `26px` bottom status bar, compact `xs` Franky assistant slot) without changing React Router routes or Zustand store subscriptions.
3. **Preserve Parity During Migration:** Keep existing `aria-label` / headings / test-ID contracts covered by `app.test.tsx` so scientific workflow and regression coverage stay green on every phase.
