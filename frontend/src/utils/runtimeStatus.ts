import type {
  ComputeState,
  HealthStatus,
  ModelStatus,
  SimulationResponse,
  SystemStatus,
} from '../types/api';
import type { FrankyExpression } from '../components/ui/frankySpec';

export interface RuntimeTelemetrySummary {
  backendOnline: boolean;
  backendBadgeLabel: 'ONLINE' | 'OFFLINE';
  backendTitleLabel: 'Online' | 'Offline';
  cudaAvailable: boolean;
  computeChipValue: 'ONLINE' | 'CPU MODE' | 'OFFLINE';
  computeModeLabel: 'CUDA' | 'CPU MODE' | 'UNAVAILABLE';
  deviceFullName: string;
  deviceCompactName: string;
  modelLoaded: boolean;
  modelSummaryLabel: string;
  paramCountFormatted: string;
  versionTag: string;
  checkpointDisplay: string;
  checkpointFullPath: string | null;
}

/**
 * Derive unified backend, hardware compute, and model status across shell headers,
 * sidebars, status bars, and status views without duplicating fallback heuristics.
 */
export function getRuntimeTelemetrySummary(
  health: HealthStatus | null,
  systemStatus: SystemStatus | null,
  modelStatus: ModelStatus | null,
): RuntimeTelemetrySummary {
  const backendOnline = health?.status === 'ok';
  const cudaAvailable = backendOnline && Boolean(systemStatus?.cuda_available);

  let deviceFullName = 'Unavailable (backend offline)';
  let deviceCompactName = 'Unavailable';
  if (backendOnline && systemStatus) {
    if (systemStatus.gpu_name) {
      deviceFullName = systemStatus.gpu_name;
      deviceCompactName = systemStatus.gpu_name.replace(/^NVIDIA GeForce\s+/i, '');
    } else if (systemStatus.cuda_available) {
      deviceFullName = 'CUDA Device';
      deviceCompactName = 'CUDA Device';
    } else {
      deviceFullName = 'CPU (No CUDA GPU)';
      deviceCompactName = 'CPU Mode';
    }
  }

  const computeChipValue: RuntimeTelemetrySummary['computeChipValue'] =
    !backendOnline || !systemStatus ? 'OFFLINE' : cudaAvailable ? 'ONLINE' : 'CPU MODE';

  const computeModeLabel: RuntimeTelemetrySummary['computeModeLabel'] =
    !backendOnline || !systemStatus ? 'UNAVAILABLE' : cudaAvailable ? 'CUDA' : 'CPU MODE';

  const modelLoaded = Boolean(modelStatus?.loaded ?? health?.pinn_model_loaded);
  let modelSummaryLabel = 'Unavailable';
  if (modelStatus) {
    modelSummaryLabel = `${modelStatus.model_name} v${modelStatus.version} (${
      modelStatus.loaded ? 'Loaded' : 'Not Loaded'
    })`;
  } else if (health) {
    modelSummaryLabel = health.pinn_model_loaded ? 'V4 Loaded' : 'Unavailable';
  }

  const paramCountFormatted =
    modelStatus?.trainable_parameters != null
      ? modelStatus.trainable_parameters.toLocaleString()
      : '—';

  const versionTag = modelStatus?.version ? `V${modelStatus.version}` : 'V4';
  const checkpointFullPath = modelStatus?.checkpoint_path ?? modelStatus?.checkpoint ?? null;
  const checkpointDisplay = checkpointFullPath ?? 'Unavailable (backend offline)';

  return {
    backendOnline,
    backendBadgeLabel: backendOnline ? 'ONLINE' : 'OFFLINE',
    backendTitleLabel: backendOnline ? 'Online' : 'Offline',
    cudaAvailable,
    computeChipValue,
    computeModeLabel,
    deviceFullName,
    deviceCompactName,
    modelLoaded,
    modelSummaryLabel,
    paramCountFormatted,
    versionTag,
    checkpointDisplay,
    checkpointFullPath,
  };
}

/**
 * Single source of truth for Franky mascot state derived from backend and simulation telemetry.
 */
export function getFrankySimulationExpression(
  health: HealthStatus | null,
  simulateState: ComputeState,
  simulationResult: SimulationResponse | null,
): FrankyExpression {
  if (simulateState === 'computing') return 'computing';
  if (simulateState === 'error') return 'error';
  if (simulateState === 'success') {
    return simulationResult?.pinn_available ? 'complete' : 'warning';
  }
  if (health && health.status !== 'ok') {
    return 'warning';
  }
  return 'ready';
}

export function formatSignedDegrees(angleDeg: number, decimals = 1): string {
  const fixed = angleDeg.toFixed(decimals);
  return angleDeg > 0 ? `+${fixed}°` : `${fixed}°`;
}
