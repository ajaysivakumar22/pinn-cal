import type { CalibrationExplorerMetric } from '../../store/appStore';
import type { ElementState } from '../../types/api';
import { formatSignedDegrees } from '../../utils/runtimeStatus';

export const METRIC_OPTIONS: {
  id: CalibrationExplorerMetric;
  label: string;
  unit: string;
  description: string;
}[] = [
  { id: 'phase_error', label: 'Phase Error (Ground Truth)', unit: '°', description: 'Simulated transceiver phase error.' },
  { id: 'gain_error', label: 'Gain Error (Ground Truth)', unit: 'dB', description: 'Simulated transceiver gain error.' },
  { id: 'pinn_phase_est', label: 'PINN Phase Estimate', unit: '°', description: 'Model-estimated phase error (−arg(ĉ)).' },
  { id: 'pinn_gain_est', label: 'PINN Gain Estimate', unit: 'dB', description: 'Model-estimated gain error (−20·log10|ĉ|).' },
  { id: 'phase_residual', label: 'Phase Residual (Post-Comp)', unit: '°', description: 'Residual phase deviation after PINN compensation.' },
  { id: 'gain_residual', label: 'Gain Residual (Post-Comp)', unit: 'dB', description: 'Residual gain deviation after PINN compensation.' },
  { id: 'correction_magnitude', label: 'Active Weight Magnitude (|c|)', unit: '', description: 'Norm of active complex compensation weight.' },
];

export function formatSignedDeg(value: number | null | undefined, decimals = 1): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return formatSignedDegrees(value, decimals);
}

export function getElementMetricValue(
  elem: ElementState,
  metric: CalibrationExplorerMetric,
  pinnAvailable: boolean,
): number | null {
  switch (metric) {
    case 'phase_error':
      return elem.true_phase_error_deg ?? elem.phase_error_deg;
    case 'gain_error':
      return elem.true_gain_error_db ?? elem.gain_error_db;
    case 'pinn_phase_est':
      if (!pinnAvailable) return null;
      return (
        elem.pinn_estimated_phase_error_deg ??
        (elem.pinn_correction_phase_deg !== null ? -elem.pinn_correction_phase_deg : null)
      );
    case 'pinn_gain_est':
      if (!pinnAvailable) return null;
      return (
        elem.pinn_estimated_gain_error_db ??
        (elem.pinn_correction_magnitude !== null
          ? -20 * Math.log10(Math.max(elem.pinn_correction_magnitude, 1e-6))
          : null)
      );
    case 'phase_residual': {
      if (!pinnAvailable) return null;
      if (elem.phase_error_residual_deg != null) return elem.phase_error_residual_deg;
      const gt = elem.true_phase_error_deg ?? elem.phase_error_deg;
      const est =
        elem.pinn_estimated_phase_error_deg ??
        (elem.pinn_correction_phase_deg !== null ? -elem.pinn_correction_phase_deg : null);
      if (est == null) return null;
      return ((((gt - est + 180) % 360) + 360) % 360) - 180;
    }
    case 'gain_residual': {
      if (!pinnAvailable) return null;
      if (elem.gain_error_residual_db != null) return elem.gain_error_residual_db;
      const gt = elem.true_gain_error_db ?? elem.gain_error_db;
      const est =
        elem.pinn_estimated_gain_error_db ??
        (elem.pinn_correction_magnitude !== null
          ? -20 * Math.log10(Math.max(elem.pinn_correction_magnitude, 1e-6))
          : null);
      if (est == null) return null;
      return gt - est;
    }
    case 'correction_magnitude':
      return pinnAvailable && elem.pinn_correction_magnitude !== null
        ? elem.pinn_correction_magnitude
        : elem.analytical_correction_magnitude;
  }
}
