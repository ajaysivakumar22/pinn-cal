import React, { useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { ConceptTrigger } from '../components/common/ConceptExplainer';
import {
  EngineeringButton,
  EngineeringMetric,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringSectionHeader,
  EngineeringStatusBadge,
  ParameterGroup,
  PropertyRow,
} from '../components/ui';

import { getRuntimeTelemetrySummary } from '../utils/runtimeStatus';

export const ResearchStatus: React.FC = () => {
  const { health, systemStatus, modelStatus, loadSystemStatus, superMode } = useAppStore();

  useEffect(() => {
    loadSystemStatus();
  }, []);

  const env = systemStatus;
  const model = modelStatus;
  const telemetry = getRuntimeTelemetrySummary(health, systemStatus, modelStatus);
  const backendOnline = telemetry.backendOnline;
  const modelLoaded = telemetry.modelLoaded;

  return (
    <div className="ds-results-page research-provenance-page">
      <EngineeringSectionHeader
        eyebrow="SCIENTIFIC PROVENANCE & BENCHMARKS"
        title="Research & Benchmarks"
        description="Separation of frozen V4 scientific reference specifications from live backend runtime and checkpoint telemetry."
        actions={
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <EngineeringStatusBadge
              tone={!env && !model ? 'warning' : modelLoaded ? 'success' : 'warning'}
              label={!env && !model ? 'Backend Offline (Ref Only)' : modelLoaded ? 'V4 Live & Verified' : 'Model Not Loaded'}
            />
            {superMode && <EngineeringStatusBadge tone="info" label="Super Mode" />}
            <EngineeringButton variant="secondary" compact onClick={loadSystemStatus}>
              Refresh Diagnostics
            </EngineeringButton>
          </div>
        }
      />

      <EngineeringNotice
        tone={!env && !model ? 'warning' : 'info'}
        title="Provenance Category Distinction"
        body={
          !env && !model
            ? 'Live backend telemetry is currently unreachable. Live runtime fields show Unavailable/— while frozen V4 scientific reference figures remain clearly tagged below.'
            : 'Live runtime diagnostics reflect active backend responses; frozen reference metrics originate from the locked Step 64 evaluation.'
        }
        action={<ConceptTrigger conceptKey="pinn" label="Architecture Guide" />}
      />

      {/* 1. SCIENTIFIC CORE COMPLIANCE (FROZEN REFERENCE) */}
      <EngineeringPanel
        title="Scientific Core — Frozen Reference"
        subtitle="Electromagnetic reciprocity, passivity, and split segregation"
        actions={<EngineeringStatusBadge tone="info" label="Frozen Reference" />}
      >
        <div className="ds-results-grid-4">
          <EngineeringMetric label="Scientific Core" value="scientific-core-v1.0" caption="Locked baseline physics" />
          <EngineeringMetric label="Reciprocal Mesh" value="Z = Zᵀ" tone="success" caption="Audited on 64-port mesh" />
          <EngineeringMetric label="Energy Passivity" value="Re{Z} > 0" tone="success" caption="Positive-real impedance" />
          <EngineeringMetric label="Controlled Split" value="800 / 200 / 200" caption="Train / Val / Test segregated" />
        </div>
      </EngineeringPanel>

      {/* 2. ARCHITECTURE SPEC & LIVE CHECKPOINT PROVENANCE */}
      <div className="ds-results-grid-2">
        <EngineeringPanel
          title="PINN-Cal V4 Neural Architecture"
          subtitle="Frozen model specification"
          actions={<EngineeringStatusBadge tone="info" label="Frozen Architecture" />}
        >
          <div className="ds-results-grid-3 ds-results-grid-3--balanced" style={{ marginBottom: 12 }}>
            <EngineeringMetric label="Trainable Weights" value="33,088 weights" caption="100% trainable MLP" />
            <EngineeringMetric label="Tikhonov δ" value="δ = 0.15" caption="Physics preconditioner" />
            <EngineeringMetric label="Residual Bound α" value="α = 0.50" caption="tanh bounded output" />
          </div>

          <ParameterGroup title="Layer Topology" rightLabel="128 → 128 → 64 → 128">
            <PropertyRow label="Input Layer (128)" value="Re/Im(c_prior) · 128 real features" />
            <PropertyRow label="Hidden Layers" value="Dense 128 (ReLU) → Dense 64 (ReLU)" />
            <PropertyRow label="Output Layer (128)" value="Δc ∈ [−0.50, +0.50]⁶⁴" />
            <PropertyRow label="Final Calibration" value="ĉ = c_prior + Δc" />
          </ParameterGroup>

          <p className="ds-field-hint" style={{ marginTop: 8, marginBottom: 0 }}>
            Specification: 33,088 weights across 128 → 128 → 64 → 128 layers (strictly 128 real features).
          </p>
        </EngineeringPanel>

        <EngineeringPanel
          title="Checkpoint Verification (Live vs Target Spec)"
          subtitle={model ? 'Live backend /api/model-status response' : 'Backend unreachable — live checkpoint unverified'}
          actions={
            <EngineeringStatusBadge
              tone={!model ? 'warning' : modelLoaded ? 'success' : 'error'}
              label={!model ? 'Live Status Unavailable' : modelLoaded ? 'Loaded (weights_only)' : 'Not Loaded'}
            />
          }
        >
          <div className="ds-table-wrap">
            <table className="ds-table">
              <tbody>
                <tr>
                  <td style={{ minWidth: 145 }}>Target Reference Model</td>
                  <td className="ds-table-num">PINN-Cal V4 (Frozen Reference Spec)</td>
                </tr>
                <tr>
                  <td>Reference Checkpoint File</td>
                  <td className="ds-table-num" style={{ overflowWrap: 'anywhere', wordBreak: 'normal' }}>
                    {model ? model.checkpoint : 'pinn_v4_tikhonov015_seed42.pth (Spec target — live unverified)'}
                  </td>
                </tr>
                <tr>
                  <td>Live Verification Status</td>
                  <td className="ds-table-num">
                    {!model ? 'Unavailable (backend offline)' : modelLoaded ? 'Verified Loaded' : `Not Loaded${model.load_error ? `: ${model.load_error}` : ''}`}
                  </td>
                </tr>
                <tr>
                  <td>Live Parameter Count</td>
                  <td className="ds-table-num">
                    {model?.trainable_parameters != null ? `${model.trainable_parameters.toLocaleString()} weights` : 'Unavailable'}
                  </td>
                </tr>
                <tr>
                  <td>Live Reported Best Epoch</td>
                  <td className="ds-table-num">
                    {model?.best_epoch != null ? `Epoch ${model.best_epoch}` : 'Not reported by checkpoint'}
                  </td>
                </tr>
                <tr>
                  <td>Live Inference Device</td>
                  <td className="ds-table-num">{model?.device ?? 'Unavailable'}</td>
                </tr>
                <tr>
                  <td>Filesystem Path (Live)</td>
                  <td className="ds-table-num" style={{ overflowWrap: 'anywhere', wordBreak: 'normal' }}>
                    {model?.checkpoint_path ?? 'Unavailable'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </EngineeringPanel>
      </div>

      {/* 3. RF SPECIFICATION & LIVE RUNTIME DIAGNOSTICS */}
      <div className="ds-results-grid-2">
        <EngineeringPanel
          title="RF Array Specifications"
          subtitle="Target 64-element ULA geometry"
          actions={<EngineeringStatusBadge tone="info" label="Frozen RF Spec" />}
        >
          <PropertyRow label="Array Geometry" value="64-element ULA" />
          <PropertyRow label="Operating Frequency" value="28" unit="GHz (mmWave n257/n261)" />
          <PropertyRow label="Free-Space Wavelength (λ)" value="10.71" unit="mm" />
          <PropertyRow label="Inter-Element Pitch (d)" value="0.50 λ" unit="(5.35 mm)" />
          <PropertyRow label="Self-Impedance (Z_self)" value="73.1 + 42.5j" unit="Ω" />
          <PropertyRow label="Mutual Coupling" value="c₁ = 0.12, decay α = 0.55" />
          <PropertyRow label="Training / Simulation Sector" value="±60° train / ±85° sim" />
        </EngineeringPanel>

        <EngineeringPanel
          title="Live Runtime Diagnostics"
          subtitle={env ? 'Active /api/system-status telemetry' : 'Backend unreachable — runtime unverified'}
          actions={
            <EngineeringStatusBadge
              tone={backendOnline && env ? 'success' : 'warning'}
              label={backendOnline && env ? 'Live Telemetry' : 'Offline / Unverified'}
            />
          }
        >
          <PropertyRow label="Backend Status" value={backendOnline ? 'Online' : health ? health.status : 'Offline / Unreachable'} />
          <PropertyRow label="Python Runtime" value={env?.python_version ?? '—'} />
          <PropertyRow label="PyTorch Framework" value={env?.pytorch_version ?? '—'} />
          <PropertyRow
            label="CUDA Acceleration"
            value={env ? (env.cuda_available ? 'Available (Active GPU)' : 'Unavailable (CPU)') : 'Unavailable'}
          />
          <PropertyRow label="GPU Hardware" value={env ? (env.gpu_name ?? 'None detected') : 'Unavailable'} />
          <PropertyRow label="CUDA Device Count" value={env ? env.cuda_device_count : '—'} />
          <PropertyRow label="Platform" value={env?.platform ?? '—'} />
          <PropertyRow
            label="Backend Uptime"
            value={env?.backend_uptime_s != null ? `${env.backend_uptime_s.toFixed(1)} s` : '—'}
          />
        </EngineeringPanel>
      </div>

      {/* 4. DATASET SPLIT & VALIDATED BLIND HOLDOUT BENCHMARK */}
      <div className="ds-results-grid-2">
        <EngineeringPanel
          title="Controlled Development Split"
          subtitle="Training, validation, and dev test partition"
          actions={<EngineeringStatusBadge tone="neutral" label="Seed 42 · Ref" />}
        >
          <div className="ds-results-grid-3 ds-results-grid-3--balanced" style={{ marginBottom: 10 }}>
            <EngineeringMetric label="Train" value="800" caption="66.7% · Training" />
            <EngineeringMetric label="Validation" value="200" caption="16.7% · Model selection" />
            <EngineeringMetric label="Test" value="200" caption="16.7% · Dev comparison" />
          </div>
          <p className="ds-field-hint" style={{ margin: 0 }}>
            Strictly segregated from the 5,000-sample blind holdout dataset.
          </p>
        </EngineeringPanel>

        <EngineeringPanel
          title="Final Blind Holdout Scope"
          subtitle="Independent Step 64 verification set"
          actions={<EngineeringStatusBadge tone="warning" label="Blind / Closed" />}
        >
          <div className="ds-results-grid-2" style={{ marginBottom: 10 }}>
            <EngineeringMetric label="Holdout Samples" value="5,000" caption="Independent realizations" />
            <EngineeringMetric label="Condition Regimes" value="10" caption="SNR / ΔZ / Scan sweep" />
          </div>
          <p className="ds-field-hint" style={{ margin: 0 }}>
            Locked prior to training and never used for hyperparameter selection or early stopping.
          </p>
        </EngineeringPanel>
      </div>

      {/* 5. VALIDATED V4 BENCHMARK TABLE (FROZEN HOLD-OUT EVIDENCE) */}
      <EngineeringPanel
        title="Validated V4 Benchmark (5,000-Sample Blind Holdout)"
        subtitle="Frozen Step 64 reference benchmark — distinct from live single-run simulations"
        actions={<EngineeringStatusBadge tone="info" label="Frozen Reference" />}
      >
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Evaluation Metric</th>
                <th className="ds-trace-label-ana">Analytical Baseline</th>
                <th className="ds-trace-label-pinn">PINN-Cal V4</th>
                <th>Reference Delta</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Normalized Mean Squared Error (NMSE)</strong></td>
                <td className="ds-table-num">−14.23 dB</td>
                <td className="ds-table-num">−14.81 dB</td>
                <td className="ds-table-num">+0.58 dB improvement</td>
              </tr>
              <tr>
                <td><strong>Mean Phase Error</strong></td>
                <td className="ds-table-num">3.96°</td>
                <td className="ds-table-num">4.47°</td>
                <td className="ds-table-num">+0.51° (prior trade-off)</td>
              </tr>
              <tr>
                <td><strong>Mean Gain Error</strong></td>
                <td className="ds-table-num">1.07 dB</td>
                <td className="ds-table-num">1.00 dB</td>
                <td className="ds-table-num">−0.07 dB improvement</td>
              </tr>
              <tr>
                <td><strong>Relative Calibration Error</strong></td>
                <td className="ds-table-num">15.13%</td>
                <td className="ds-table-num">15.34%</td>
                <td className="ds-table-num">+0.21%</td>
              </tr>
              <tr>
                <td><strong>Beam Pointing Accuracy Error</strong></td>
                <td className="ds-table-num">0.0253°</td>
                <td className="ds-table-num">0.0253°</td>
                <td className="ds-table-num">Sub-0.03° aligned</td>
              </tr>
              <tr>
                <td><strong>Far-Field Beam Correlation (Pearson r)</strong></td>
                <td className="ds-table-num">0.99979</td>
                <td className="ds-table-num">0.99979</td>
                <td className="ds-table-num">Near-unity restoration</td>
              </tr>
            </tbody>
          </table>
        </div>
      </EngineeringPanel>
    </div>
  );
};
