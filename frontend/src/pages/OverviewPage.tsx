import React from 'react';
import { useAppStore } from '../store/appStore';
import type { ActiveView } from '../types/api';
import {
  EngineeringButton,
  EngineeringPanel,
  EngineeringStatusBadge,
  FrankyMascot,
  PropertyRow,
} from '../components/ui';
import {
  formatSignedDegrees,
  getFrankySimulationExpression,
  getRuntimeTelemetrySummary,
} from '../utils/runtimeStatus';

interface PipelineStageSpec {
  num: string;
  channel: 'neutral' | 'physics' | 'neural' | 'restored';
  tag: string;
  title: string;
  equation: string;
  summary: string;
}

const HYBRID_PIPELINE_STAGES: PipelineStageSpec[] = [
  {
    num: '01',
    channel: 'neutral',
    tag: 'Aperture',
    title: 'Array & Ideal',
    equation: 'V_ideal(θ₀)',
    summary: 'Uniform linear steering excitation across elements.',
  },
  {
    num: '02',
    channel: 'neutral',
    tag: 'RF Model',
    title: 'Coupling & Drift',
    equation: 'I = (Z_L + Z_A)⁻¹ V_oc + n',
    summary: 'Reciprocal Z-matrix coupling with phase/gain & thermal noise.',
  },
  {
    num: '03',
    channel: 'physics',
    tag: 'Physics Prior',
    title: 'Tikhonov Inversion',
    equation: 'c_prior = (Z_AᴴZ_A + δ²I)⁻¹Z_AᴴI',
    summary: 'Closed-form electromagnetic preconditioning (δ = 0.15).',
  },
  {
    num: '04',
    channel: 'neural',
    tag: 'Neural Residual',
    title: 'Bounded Denoiser',
    equation: 'Δc = α·tanh(r_θ(Re/Im(c_prior)))',
    summary: '33,088-weight MLP bounded component-wise by α = 0.50.',
  },
  {
    num: '05',
    channel: 'neural',
    tag: 'Synthesis',
    title: 'Weight Assembly',
    equation: 'ĉ = c_prior + Δc',
    summary: 'Complex per-element calibration coefficients (64 × ℂ).',
  },
  {
    num: '06',
    channel: 'restored',
    tag: 'Verification',
    title: 'Beam Restoration',
    equation: 'V_post = V_hw ⊙ ĉ',
    summary: 'Far-field pattern recovery, NMSE, pointing & correlation audit.',
  },
];

const WORKBENCH_MODULES: { id: ActiveView; idx: string; label: string; role: string }[] = [
  { id: 'simulation', idx: '02', label: 'Live Array & Inspector', role: '64-element ULA canvas, element inspector & V4 diagnostics' },
  { id: 'calibration', idx: '03', label: 'Calibration Console', role: 'Impairment sliders, vector comparison & error histogram' },
  { id: 'beam', idx: '04', label: 'Beam Restoration Lab', role: 'Far-field radiation cuts, steering sweep & sidelobe audit' },
  { id: 'robustness', idx: '05', label: 'Robustness Lab', role: 'Monte Carlo sweeps across SNR, phase noise & coupling mismatch' },
  { id: 'research', idx: '06', label: 'Research & Benchmarks', role: 'Frozen V4 specification, Step 64 holdout & provenance' },
  { id: 'system', idx: '07', label: 'System & Model Status', role: 'Live backend runtime, GPU device & checkpoint verification' },
];

const SPEED_OF_LIGHT_MPS = 299_792_458;

export const OverviewPage: React.FC = () => {
  const {
    config,
    health,
    modelStatus,
    systemStatus,
    simulationResult,
    simulateState,
    setActiveView,
  } = useAppStore();

  const telemetry = getRuntimeTelemetrySummary(health, systemStatus, modelStatus);
  const frankyExpr = getFrankySimulationExpression(health, simulateState, simulationResult);

  const freqGhz = config.frequency_hz / 1e9;
  const wavelengthMm = (SPEED_OF_LIGHT_MPS / Math.max(config.frequency_hz, 1)) * 1000;
  const spacingMm = config.element_spacing_lambda * wavelengthMm;

  const deltaVal = modelStatus?.tikhonov_delta ?? 0.15;
  const alphaVal = modelStatus?.residual_alpha ?? 0.5;

  const liveRunAvailable = simulationResult !== null;
  const livePinnActive = simulationResult?.pinn_available === true;
  const activeBeam = liveRunAvailable
    ? livePinnActive && simulationResult.beam.pinn
      ? simulationResult.beam.pinn
      : simulationResult.beam.analytical
    : null;
  const liveCal = liveRunAvailable
    ? livePinnActive && simulationResult.calibration.pinn
      ? simulationResult.calibration.pinn
      : simulationResult.calibration.analytical
    : null;

  const holdoutRef = modelStatus?.validated_results?.pinn_v4 ?? null;

  let resultsTitle = 'Authoritative Calibration Results';
  let resultsSubtitle = 'Awaiting live simulation or holdout metadata';
  let resultsTone: 'neutral' | 'info' | 'success' | 'warning' = 'neutral';
  let resultsBadgeLabel = 'Idle';

  if (liveRunAvailable) {
    resultsTitle = 'Latest Simulation Results';
    resultsSubtitle = livePinnActive
      ? 'Live session output · PINN-Cal V4 active'
      : 'Live session output · Analytical fallback';
    resultsTone = livePinnActive ? 'success' : 'warning';
    resultsBadgeLabel = livePinnActive ? 'Live PINN V4' : 'Live Analytical';
  } else if (holdoutRef) {
    resultsTitle = 'Validated Benchmark Reference';
    resultsSubtitle = 'Frozen Step 64 blind holdout (5,000 samples · not a live run)';
    resultsTone = 'info';
    resultsBadgeLabel = 'Frozen Step 64 Ref';
  }

  const nmseDisplay = liveRunAvailable
    ? liveCal
      ? `${liveCal.nmse_db.toFixed(2)}`
      : 'Unavailable'
    : holdoutRef
      ? `${holdoutRef.nmse_db.toFixed(2)}`
      : 'Unavailable';

  const corrDisplay = liveRunAvailable
    ? activeBeam?.beam_correlation != null
      ? `${(activeBeam.beam_correlation * 100).toFixed(2)}%`
      : '—'
    : holdoutRef?.beam_correlation != null
      ? `${(holdoutRef.beam_correlation * 100).toFixed(3)}%`
      : '—';

  const pointingDisplay = liveRunAvailable
    ? activeBeam
      ? `${activeBeam.pointing_error_deg.toFixed(3)}`
      : '—'
    : holdoutRef?.pointing_error_deg != null
      ? `${holdoutRef.pointing_error_deg.toFixed(4)}`
      : '—';

  const hpbwDisplay = liveRunAvailable && activeBeam?.beamwidth_3db_deg != null
    ? `${activeBeam.beamwidth_3db_deg.toFixed(2)}`
    : '—';

  const psllDisplay = liveRunAvailable && activeBeam?.psll_db != null
    ? `${activeBeam.psll_db.toFixed(2)}`
    : '—';

  return (
    <div className="ds-overview-page" aria-label="PINN-Cal Engineering Project Overview">
      {/* 1. TECHNICAL PROJECT IDENTITY & WORKBENCH LAUNCH */}
      <section className="ds-overview-identity" aria-label="Project Identity">
        <div className="ds-overview-identity-copy">
          <span className="ds-section-eyebrow">RF PHASED-ARRAY CALIBRATION WORKSTATION</span>
          <h1 className="ds-section-title">PINN-Cal V4 — Physics-Informed Neural Calibration</h1>
          <p className="ds-section-description">
            Combines closed-form Tikhonov electromagnetic preconditioning with bounded neural residual learning
            to compensate mutual coupling, phase noise, and gain drift across phased-array transceivers.
          </p>
          <div className="ds-overview-spec-line" aria-label="Active array baseline">
            <span className="ds-overview-spec-tag">{config.num_elements}-Element ULA</span>
            <span className="ds-overview-spec-tag">{freqGhz.toFixed(0)} GHz</span>
            <span className="ds-overview-spec-tag">{config.element_spacing_lambda.toFixed(2)}λ Spacing</span>
            <span className="ds-overview-spec-tag">Target {formatSignedDegrees(config.target_angle_deg)}</span>
          </div>
        </div>

        <div className="ds-overview-identity-actions">
          <div className="ds-overview-cta-row">
            <EngineeringButton
              variant="primary"
              onClick={() => setActiveView('simulation')}
              aria-label="Open Live Array & Inspector workspace"
            >
              Open Live Array Workbench →
            </EngineeringButton>
            <EngineeringButton
              variant="secondary"
              onClick={() => setActiveView('calibration')}
            >
              Configure Calibration
            </EngineeringButton>
            <FrankyMascot
              expression={frankyExpr}
              size="md"
              placement="workspace"
            />
          </div>
          <span className="ds-field-hint">
            Solver bounds: Tikhonov δ = {deltaVal.toFixed(2)} · Residual |Δc_i| ≤ {alphaVal.toFixed(2)}
          </span>
        </div>
      </section>

      {/* 2. ARRAY SPECIFICATION & LIVE SOLVER TELEMETRY */}
      <div className="ds-results-grid-2">
        <EngineeringPanel
          title="Array Configuration"
          subtitle="Active electromagnetic geometry"
          headingLevel="h2"
          actions={<EngineeringStatusBadge tone="info" label={`${config.num_elements}E ULA`} />}
        >
          <PropertyRow label="Array Geometry" value="Uniform Linear Array (ULA)" />
          <PropertyRow label="Antenna Elements" value={config.num_elements} unit="elements" />
          <PropertyRow label="Carrier Frequency" value={freqGhz.toFixed(1)} unit="GHz" />
          <PropertyRow label="Free-Space Wavelength (λ)" value={wavelengthMm.toFixed(2)} unit="mm" />
          <PropertyRow
            label="Inter-Element Spacing"
            value={`${config.element_spacing_lambda.toFixed(2)} λ`}
            unit={`(${spacingMm.toFixed(2)} mm)`}
          />
          <PropertyRow label="Steering Target (θ₀)" value={formatSignedDegrees(config.target_angle_deg)} />
        </EngineeringPanel>

        <EngineeringPanel
          title="Solver & Runtime Telemetry"
          subtitle="Live backend & checkpoint state"
          headingLevel="h2"
          actions={
            <EngineeringStatusBadge
              tone={telemetry.backendOnline ? 'success' : 'error'}
              label={telemetry.backendOnline ? 'Backend Online' : 'Backend Offline'}
            />
          }
        >
          <PropertyRow
            label="Model Version"
            value={modelStatus?.version ? `${modelStatus.model_name} (V${modelStatus.version})` : 'Unavailable'}
          />
          <PropertyRow
            label="Trainable Parameters"
            value={modelStatus?.trainable_parameters != null ? telemetry.paramCountFormatted : '—'}
            unit={modelStatus?.trainable_parameters != null ? 'weights' : undefined}
          />
          <PropertyRow
            label="Checkpoint Availability"
            value={!modelStatus ? 'Unavailable' : modelStatus.loaded ? 'Loaded (weights_only=True)' : 'Not Loaded'}
          />
          <PropertyRow
            label="CUDA Acceleration"
            value={
              !telemetry.backendOnline
                ? 'Unavailable (backend offline)'
                : !systemStatus
                  ? 'Unavailable'
                  : telemetry.cudaAvailable
                    ? 'Available'
                    : 'CPU Fallback'
            }
          />
          <PropertyRow label="Active Compute Device" value={telemetry.deviceFullName} />
          <PropertyRow
            label="Trained Domain"
            value={
              modelStatus?.pinn_trained_for
                ? `${modelStatus.pinn_trained_for.num_elements}E @ ${modelStatus.pinn_trained_for.frequency_label}`
                : '64E @ 28 GHz (V4 Contract)'
            }
          />
        </EngineeringPanel>
      </div>

      {/* 3. UNIFIED SIX-STAGE HYBRID CALIBRATION WORKFLOW */}
      <EngineeringPanel
        title="Two-Stage Hybrid Calibration Pipeline"
        subtitle="Closed-form physics preconditioner paired with bounded residual denoising"
        headingLevel="h2"
        actions={
          <div className="ds-overview-domain-legend" aria-label="Solver channels">
            <span className="ds-overview-swatch ds-overview-swatch--physics">Physics Prior</span>
            <span className="ds-overview-swatch ds-overview-swatch--neural">Neural Residual</span>
          </div>
        }
      >
        <div className="ds-overview-pipeline-rail" role="list" aria-label="Six-stage PINN-Cal scientific workflow">
          {HYBRID_PIPELINE_STAGES.map((stage) => (
            <div
              key={stage.num}
              role="listitem"
              className={`ds-overview-stage ${stage.channel !== 'neutral' ? `ds-overview-stage--${stage.channel}` : ''}`.trim()}
            >
              <div className="ds-overview-stage-head">
                <span className="ds-overview-stage-num">{stage.num}</span>
                <span className="ds-overview-stage-tag">{stage.tag}</span>
              </div>
              <h3 className="ds-overview-stage-title">{stage.title}</h3>
              <code className="ds-overview-stage-eq">{stage.equation}</code>
              <p className="ds-overview-stage-desc">{stage.summary}</p>
            </div>
          ))}
        </div>
      </EngineeringPanel>

      {/* 4. AUTHORITATIVE RESULTS SUMMARY & WORKBENCH DIRECTORY */}
      <div className="ds-results-grid-2">
        <EngineeringPanel
          title={resultsTitle}
          subtitle={resultsSubtitle}
          headingLevel="h2"
          actions={<EngineeringStatusBadge tone={resultsTone} label={resultsBadgeLabel} />}
        >
          <PropertyRow
            label="Calibration NMSE"
            value={nmseDisplay}
            unit={nmseDisplay !== 'Unavailable' ? 'dB' : undefined}
          />
          <PropertyRow label="Beam Pattern Correlation" value={corrDisplay} />
          <PropertyRow
            label="Main-Lobe Pointing Error"
            value={pointingDisplay}
            unit={pointingDisplay !== '—' ? 'deg' : undefined}
          />
          <PropertyRow
            label="3 dB Half-Power Beamwidth"
            value={hpbwDisplay}
            unit={hpbwDisplay !== '—' ? 'deg' : undefined}
          />
          <PropertyRow
            label="Peak Side-Lobe Level (PSLL)"
            value={psllDisplay}
            unit={psllDisplay !== '—' ? 'dB' : undefined}
          />
          <p className="ds-field-hint" style={{ marginTop: 8, marginBottom: 0 }}>
            {liveRunAvailable
              ? 'Values above reflect the current interactive simulation run in memory.'
              : holdoutRef
                ? 'HPBW and PSLL populate upon running a live simulation; NMSE, correlation, and pointing error above are frozen Step 64 holdout figures.'
                : 'Start a simulation in Live Array or Calibration Console to measure live metrics.'}
          </p>
        </EngineeringPanel>

        <EngineeringPanel
          title="Engineering Workspaces"
          subtitle="Direct access to PINN-Cal modules"
          headingLevel="h2"
        >
          <div className="ds-overview-launcher-list" role="list" aria-label="Workspace modules">
            {WORKBENCH_MODULES.map((mod) => (
              <button
                key={mod.id}
                type="button"
                role="listitem"
                className="ds-overview-launcher-row"
                onClick={() => setActiveView(mod.id)}
              >
                <span className="ds-overview-launcher-main">
                  <span className="ds-overview-launcher-idx">{mod.idx}</span>
                  <span className="ds-overview-launcher-name">{mod.label}</span>
                  <span className="ds-overview-launcher-role">— {mod.role}</span>
                </span>
                <span className="ds-overview-launcher-action" aria-hidden="true">Open →</span>
              </button>
            ))}
          </div>
        </EngineeringPanel>
      </div>
    </div>
  );
};

export default OverviewPage;
