import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store/appStore';
import {
  EngineeringButton,
  EngineeringMetric,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringSectionHeader,
  EngineeringStatusBadge,
  PropertyRow,
} from '../components/ui';
import { getRuntimeTelemetrySummary } from '../utils/runtimeStatus';

export const SystemStatusPage: React.FC = () => {
  const { health, systemStatus, modelStatus, loadSystemStatus } = useAppStore();
  const [copiedPath, setCopiedPath] = useState(false);

  useEffect(() => {
    loadSystemStatus();
  }, []);

  const env = systemStatus;
  const model = modelStatus;
  const telemetry = getRuntimeTelemetrySummary(health, systemStatus, modelStatus);
  const backendOnline = telemetry.backendOnline;
  const modelLoaded = telemetry.modelLoaded;
  const checkpointPath = model?.checkpoint_path ?? model?.checkpoint ?? null;

  const handleCopyPath = async () => {
    if (!checkpointPath || typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(checkpointPath);
      setCopiedPath(true);
      window.setTimeout(() => setCopiedPath(false), 1800);
    } catch {
      // Clipboard write unavailable in headless/non-HTTPS contexts
    }
  };

  return (
    <div className="ds-results-page" style={{ maxWidth: 1200, margin: '0 auto' }}>
      <EngineeringSectionHeader
        eyebrow="BACKEND & RUNTIME TELEMETRY"
        title="System & Model Status"
        description="Live backend health, compute environment telemetry, and active V4 checkpoint verification."
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <EngineeringStatusBadge
              tone={backendOnline ? 'success' : 'error'}
              label={backendOnline ? 'Backend Online' : 'Backend Unreachable'}
            />
            <EngineeringButton variant="secondary" compact onClick={loadSystemStatus}>
              Refresh Status
            </EngineeringButton>
          </div>
        }
      />

      {!backendOnline && (
        <EngineeringNotice
          tone="warning"
          title="Backend Telemetry Unavailable"
          body="Unable to confirm live Python/CUDA runtime or loaded checkpoint weights. Fields below show Unavailable/— rather than assumed hardware or model state."
        />
      )}

      <div className="ds-results-grid-3 ds-results-grid-3--balanced">
        {/* 1. Live Runtime Environment */}
        <EngineeringPanel
          title="Runtime Environment"
          subtitle="Live /api/system-status"
          actions={
            <EngineeringStatusBadge
              tone={!env ? 'warning' : env.cuda_available ? 'success' : 'neutral'}
              label={!env ? 'Unverified' : env.cuda_available ? 'CUDA Available' : 'CPU Mode'}
            />
          }
        >
          <PropertyRow label="Backend Health" value={health?.status ?? 'Offline / Unknown'} />
          <PropertyRow label="Python Version" value={env?.python_version ?? '—'} />
          <PropertyRow label="PyTorch Version" value={env?.pytorch_version ?? '—'} />
          <PropertyRow
            label="CUDA Availability"
            value={!env ? 'Unavailable' : env.cuda_available ? 'Available' : 'Unavailable (CPU)'}
          />
          <PropertyRow label="GPU Device" value={!env ? 'Unavailable' : env.gpu_name ?? 'None detected'} />
          <PropertyRow label="CUDA Device Count" value={env ? env.cuda_device_count : '—'} />
          <PropertyRow label="Operating System" value={env?.platform ?? '—'} />
          <PropertyRow
            label="Backend Uptime"
            value={env?.backend_uptime_s != null ? `${env.backend_uptime_s.toFixed(1)} s` : '—'}
          />
          <PropertyRow
            label="Scientific Core"
            value={env ? (env.scientific_core_available ? 'Available' : `Error: ${env.scientific_core_error ?? 'Unavailable'}`) : 'Unverified'}
          />
        </EngineeringPanel>

        {/* 2. Live PINN Checkpoint Status */}
        <EngineeringPanel
          title="PINN Architecture & Checkpoint"
          subtitle="Live /api/model-status"
          actions={
            <EngineeringStatusBadge
              tone={!model ? 'warning' : modelLoaded ? 'success' : 'error'}
              label={!model ? 'Unverified' : modelLoaded ? 'Loaded' : 'Not Loaded'}
            />
          }
        >
          <PropertyRow label="Model Name" value={model?.model_name ?? 'Unavailable'} />
          <PropertyRow label="Version" value={model?.version ? `V${model.version}` : '—'} />
          <div className="ds-prop-row ds-prop-row--stacked">
            <span className="ds-prop-label">Checkpoint File</span>
            <span className="ds-prop-value">
              <span className="ds-checkpoint-path-wrap">
                <code
                  className="ds-checkpoint-path-code"
                  title={checkpointPath ?? 'Unavailable (backend offline)'}
                >
                  {checkpointPath ?? 'Unavailable (backend offline)'}
                </code>
                {checkpointPath && (
                  <EngineeringButton
                    compact
                    variant="ghost"
                    onClick={handleCopyPath}
                    aria-label="Copy checkpoint path"
                    title="Copy full checkpoint path"
                  >
                    {copiedPath ? 'Copied' : 'Copy'}
                  </EngineeringButton>
                )}
              </span>
            </span>
          </div>
          <PropertyRow
            label="Checkpoint Status"
            value={!model ? 'Unavailable' : modelLoaded ? 'Loaded (weights_only=True)' : `Not Loaded${model.load_error ? ` (${model.load_error})` : ''}`}
          />
          <PropertyRow
            label="Trainable Parameters"
            value={model?.trainable_parameters != null ? model.trainable_parameters.toLocaleString() : '—'}
          />
          <PropertyRow
            label="Tikhonov δ / Bound α"
            value={
              model
                ? `δ=${model.tikhonov_delta} · α=${model.residual_alpha}${model.bounded ? '' : ' (unbounded)'}`
                : '—'
            }
          />
          <PropertyRow
            label="Best Epoch"
            value={model?.best_epoch != null ? `Epoch ${model.best_epoch}` : 'Not reported'}
          />
          <PropertyRow label="Inference Device" value={model?.device ?? 'Unavailable'} />
          <PropertyRow
            label="Validated Domain"
            value={
              model?.pinn_trained_for
                ? `${model.pinn_trained_for.num_elements}E @ ${model.pinn_trained_for.frequency_label}`
                : '—'
            }
          />
        </EngineeringPanel>

        {/* 3. Frozen Reference Specification */}
        <EngineeringPanel
          title="Frozen Baseline Reference"
          subtitle="Static Step 64 benchmark metadata"
          actions={<EngineeringStatusBadge tone="info" label="Frozen Spec" />}
        >
          <PropertyRow label="Scientific Core Tag" value="scientific-core-v1.0" />
          <PropertyRow label="Expected V4 Weights" value="pinn_v4_tikhonov015_seed42.pth" />
          <PropertyRow label="Controlled Split" value="800 Train / 200 Val / 200 Test" />
          <PropertyRow label="Blind Holdout Scope" value="5,000 samples · 10 conditions" />
          <PropertyRow label="Split Seed" value="42" />
          <PropertyRow label="Holdout Analytical NMSE" value="−14.23 dB (15.13% rel)" />
          <PropertyRow label="Holdout PINN-Cal V4 NMSE" value="−14.81 dB (15.34% rel)" />
          <p className="ds-field-hint" style={{ marginTop: 10, marginBottom: 0 }}>
            Static reference metrics above document the Step 64 blind holdout audit and are independent of live runtime status.
          </p>
        </EngineeringPanel>
      </div>

      {/* 4. Runtime Verification Summary */}
      <EngineeringPanel
        title="Runtime Verification Summary"
        subtitle="Live diagnostic readiness derived directly from backend health & model telemetry"
        actions={
          <EngineeringStatusBadge
            tone={backendOnline && modelLoaded ? 'success' : backendOnline ? 'warning' : 'error'}
            label={backendOnline && modelLoaded ? 'Verified Ready' : backendOnline ? 'Partial Ready' : 'Offline'}
          />
        }
      >
        <div className="ds-results-grid-4">
          <EngineeringMetric
            label="API Health Endpoint"
            value={health?.status === 'ok' ? 'Healthy' : backendOnline ? (health?.status ?? 'Online') : 'Offline'}
            tone={backendOnline ? 'success' : 'warning'}
            caption={backendOnline ? '/api/health responsive' : 'Start FastAPI on port 8000'}
          />
          <EngineeringMetric
            label="Scientific Core"
            value={
              health
                ? health.scientific_core_available
                  ? 'Available'
                  : 'Unavailable'
                : 'Unverified'
            }
            tone={health?.scientific_core_available ? 'success' : 'warning'}
            caption="Mutual impedance & beam solver"
          />
          <EngineeringMetric
            label="PINN V4 Weights"
            value={model ? (modelLoaded ? 'Loaded' : 'Not Loaded') : 'Unverified'}
            tone={modelLoaded ? 'neural' : 'warning'}
            caption={
              model?.trainable_parameters != null
                ? `${model.trainable_parameters.toLocaleString()} weights`
                : '33,088 weights target'
            }
          />
          <EngineeringMetric
            label="Hardware Device"
            value={env ? (env.cuda_available ? 'CUDA Active' : 'CPU Fallback') : 'Unavailable'}
            tone={env?.cuda_available ? 'success' : 'default'}
            caption={telemetry.deviceCompactName}
          />
        </div>
      </EngineeringPanel>
    </div>
  );
};
