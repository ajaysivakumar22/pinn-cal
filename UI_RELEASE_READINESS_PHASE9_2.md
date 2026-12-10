# PINN-Cal — Phase 9.2: Configuration Flexibility Audit

**Repository:** `D:\Pinn-Cal`  
**Git Branch / HEAD:** `v4-integration` @ `f8b8119`  
**Mode:** Strictly read-only audit.

---

## 1. Runtime Configuration Audit

| Area | Current State | Flexibility Gap | Recommendation |
|---|---|---|---|
| **Backend Base URL (`frontend/src/api/client.ts:19`)** | `const BASE_URL = 'http://localhost:8000';` | **Hardcoded URL.** Production or tunneled/remote deployments cannot point the compiled bundle to another API origin without editing TypeScript source. | Replace with `import.meta.env.VITE_API_BASE_URL \|\| 'http://localhost:8000'`, and add a documented `frontend/.env.example`. |
| **Environment Variables (`.env*`)** | Zero `.env`, `.env.local`, or `.env.example` files exist (`Get-ChildItem -Filter .env*` returned empty). | No documented environment contract for frontend dev/prod builds (unlike backend `backend/app/main.py:75` which reads `ALLOWED_ORIGINS`). | Document `VITE_API_BASE_URL` cleanly in `frontend/.env.example` without storing secrets. |
| **Development vs Production Config (`vite.config.ts`)** | `defineConfig({ plugins: [react()] })` (7 lines). | Clean and portable; optional Vite proxy `/api` not needed if `VITE_API_BASE_URL` is configurable. | Keep `vite.config.ts` simple unless explicit `manualChunks` splitting is approved. |
| **HTML Document Title (`frontend/index.html:7`)** | `<title>frontend</title>` | Generic Vite scaffold string rather than application identity. | Set `<title>PINN-Cal V4 — Physics-Informed Neural Calibration</title>`. |
| **Runtime Hardware / Model / Checkpoint Telemetry** | Consumed via `getRuntimeTelemetrySummary(health, systemStatus, modelStatus)` across `TopStatusBar`, `BottomStatusBar`, `Sidebar`, `OverviewPage`, `SystemStatusPage`, `ResearchStatus`. | **PASS (after Phase 8.2).** Displays live `gpu_name`, Python/PyTorch versions, CUDA state, `checkpoint_path`, `best_epoch`, and honest `'Unavailable'` states when offline. | Keep authoritative runtime source; consider sharing signed-degree formatting (`formatSignedDegrees`) across `BeamLab`, `BeforeAfterView`, `CalibrationExplorer`, and `SimulationStory`. |

---

## 2. UI Configuration Audit

| Area | Current Implementation | Assessment |
|---|---|---|
| **Array & Simulation Bounds (`ControlPanel.tsx`, `appStore.ts`)** | `DEFAULT_CONFIG` (`64` elements, `28 GHz`, `0.5λ`, `+20°`), `PARAM_BOUNDS`, `FREQ_OPTIONS`, `ELEMENT_OPTIONS`. | Aligned cleanly with backend Pydantic validation bounds; well-structured declarative tables (`PARAM_BOUNDS`, `PRESETS`). |
| **Display Labels, Units & Formatting** | Consistent engineering units (`GHz`, `λ`, `°`, `dB`, `%`); `formatSignedDegrees` in `runtimeStatus.ts` plus local `fmtDeg` helpers in 4 result components. | Minor duplication of signed angle formatting across 4 chart/result files; low priority consolidation candidate. |
| **Theme Tokens (`design-system.css` + `plotlyTheme.ts`)** | Complete `--ds-*` token set for both `:root` (Light) and `[data-theme="dark"]`, mirrored in `getPlotlyThemeTokens(theme)`. | Cleanly centralized **except** `HowItWorksModal.tsx`, `WorkflowPipeline.tsx`, `ErrorBoundary.tsx`, and `AsyncPlot.tsx` fallback which still hardcode light hex colors inline. |
| **Responsive Breakpoints (`design-system.css`)** | `1480px`, `1439px`, `1380px`, `1279px`, `1199px`, `1023px`, `899px`, `820px`, `767px`, `600px`. | Tested across `1920`, `1366`, `1024`, `768` with `0px` horizontal overflow (`PASS`), though `WorkflowPipeline.tsx:118` uses inline `gridTemplateColumns: 'repeat(5, 1fr)'` bypassing responsive CSS. |
| **Plotly Config (`Plot` components)** | `config={{ displayModeBar: false, responsive: true }}` in `Dashboard`/charts vs default modebar in `BeamLab`/`RobustnessLab`. | Consistent and appropriate per workspace. |

---

## 3. Hardcoding Classification Table

| Constant / Value | Location(s) | Category | Treatment Applied / Recommended |
|---|---|---|---|
| `64` elements, `28 GHz`, `0.50 λ`, `Z_in = 73.1 + 42.5j Ω` | `OverviewPage`, `ResearchStatus`, `ControlPanel`, `ElementInspector` | **Scientific reference constant** | **Retain & document** (frozen V4 reference domain). |
| `δ = 0.15`, `α = 0.50`, `|Δc| ≤ √2·α`, `33,088` params, `128→128→64→128` | `ResearchStatus`, `PinnDetectorFlow`, `OverviewPage` | **Scientific reference constant** | **Retain & document** (frozen Step 64 model architecture; live `modelStatus` overrides telemetry where present). |
| Step 64 Holdout NMSE (`-14.23 dB` / `-14.81 dB`), `5,000` samples, `800/200/200` split, `0.0253°` pointing error, `0.99979` corr | `ResearchStatus`, `SystemStatusPage`, `OverviewPage` | **Scientific reference constant** | **Retain & document** as static reference benchmark, strictly labeled distinct from live runs. |
| `health`, `gpu_name`, `cuda_available`, `python_version`, `pytorch_version`, `checkpoint_path`, `best_epoch` | `SystemStatusPage`, `ResearchStatus`, `OverviewPage`, `TopStatusBar`, `Sidebar`, `BottomStatusBar` | **Runtime/environment value** | **Obtained from live `/api/*` telemetry** via `getRuntimeTelemetrySummary()` (replaces prior hardcoded `GTX 1650` fallback). |
| `'Unavailable (backend offline)'`, `'—'` | `runtimeStatus.ts`, `PinnDetectorFlow`, `BeamLab`, `SystemStatusPage` | **Fabricated fallback replacement** | **Replace/Retain honest unavailable state** (`PASS` — never synthesizes GPU names, zero residuals, or analytical data under PINN labels). |
| `'http://localhost:8000'` | `api/client.ts:19` | **Runtime/environment value (Machine-specific default)** | **Make configurable** via `import.meta.env.VITE_API_BASE_URL \|\| 'http://localhost:8000'`. |
| `<title>frontend</title>` | `frontend/index.html:7` | **UI configuration** | **Update** to `PINN-Cal V4 — Physics-Informed Neural Calibration`. |
| Palette & Trace colors (`#285F91`, `#B7791F`, `#287A52`, `#B83A3A`, dark tokens) | `design-system.css`, `plotlyTheme.ts` | **Presentation-only value** | **Shared design tokens** (`PASS`). |
| Inline `#f8fafc`, `#f1f5f9`, `#0f172a`, `#fef2f2`, `repeat(5, 1fr)` | `HowItWorksModal.tsx`, `WorkflowPipeline.tsx`, `ErrorBoundary.tsx`, `AsyncPlot.tsx` | **Presentation-only value (uncentralized)** | **Migrate to CSS `--ds-*` variables / classes** in Phase 9.6 upon approval. |

---

## 4. Prioritized Flexibility Action Plan

1. **Priority 1 (Low risk, High portability):** Parameterize `BASE_URL` in `api/client.ts` with `import.meta.env.VITE_API_BASE_URL` + add `frontend/.env.example` and update `frontend/index.html` `<title>`.
2. **Priority 2 (Low risk, Dark-mode parity):** Convert inline hex colors in `HowItWorksModal.tsx`, `WorkflowPipeline.tsx`, `ErrorBoundary.tsx`, and `AsyncPlot.tsx` to `--ds-*` tokens.
3. **Priority 3 (Optional hygiene):** Deduplicate local `fmtDeg` / `formatSignedDeg` helpers onto `formatSignedDegrees` in `runtimeStatus.ts`.
