import React from 'react';
import { useAppStore } from '../../store/appStore';
import {
  EngineeringEmptyState,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringStatusBadge,
} from '../ui';

export const CalibrationPanel: React.FC = () => {
  const { simulationResult } = useAppStore();

  if (!simulationResult) {
    return (
      <EngineeringPanel title="Calibration Comparison" subtitle="Analytical vs PINN-Cal V4" compact>
        <EngineeringEmptyState
          title="Awaiting simulation"
          description="Execute a simulation run to compare analytical baseline and PINN-Cal V4 metrics."
        />
      </EngineeringPanel>
    );
  }

  const { calibration, pinn_available, pinn_compatibility_message, elements } = simulationResult;
  const ana = calibration.analytical;
  const pinn = calibration.pinn;
  const pinnActive = pinn_available === true && pinn !== null;
  const elemCount = elements?.length ?? 64;

  return (
    <EngineeringPanel
      title="Calibration Comparison"
      subtitle={`${elemCount}-Element Vector Metrics`}
      actions={
        <EngineeringStatusBadge
          tone={pinnActive ? 'info' : 'warning'}
          label={`PINN-Cal V4 ${pinnActive ? 'active' : 'unavailable'}`}
        />
      }
    >
      <EngineeringNotice
        tone={pinnActive ? 'info' : 'warning'}
        title="Live Simulation Results"
        body={`Analytical Baseline NMSE = ${ana.nmse_db.toFixed(2)} dB${pinnActive ? ` · PINN-Cal V4 NMSE = ${pinn.nmse_db.toFixed(2)} dB` : ' · PINN-Cal V4 unavailable (analytical fallback active)'}.`}
      />

      <div className="ds-table-wrap" style={{ marginTop: 10 }}>
        <table className="ds-table comparison-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th className="ds-trace-label-ana">Analytical Baseline</th>
              {pinnActive && <th className="ds-trace-label-pinn">PINN-Cal V4</th>}
            </tr>
          </thead>
          <tbody>
            <MetricRow
              label="NMSE"
              unit="dB"
              ana={ana.nmse_db.toFixed(3)}
              pinn={pinn?.nmse_db.toFixed(3) ?? null}
              pinnAvail={pinnActive}
            />
            <MetricRow
              label="Phase Error"
              unit="°"
              ana={ana.mean_phase_error_deg.toFixed(3)}
              pinn={pinn?.mean_phase_error_deg.toFixed(3) ?? null}
              pinnAvail={pinnActive}
            />
            <MetricRow
              label="Gain Error"
              unit="dB"
              ana={ana.mean_gain_error_db.toFixed(3)}
              pinn={pinn?.mean_gain_error_db.toFixed(3) ?? null}
              pinnAvail={pinnActive}
            />
            <MetricRow
              label="Relative Error"
              unit="%"
              ana={ana.mean_relative_error_pct.toFixed(2)}
              pinn={pinn?.mean_relative_error_pct.toFixed(2) ?? null}
              pinnAvail={pinnActive}
            />
            {ana.current_residual_pct !== null && (
              <MetricRow
                label="Current Residual"
                unit="%"
                ana={ana.current_residual_pct?.toFixed(2) ?? '—'}
                pinn={pinn?.current_residual_pct?.toFixed(2) ?? null}
                pinnAvail={pinnActive}
              />
            )}
          </tbody>
        </table>
      </div>

      {!pinnActive && pinn_compatibility_message && (
        <p className="ds-field-hint" style={{ marginTop: 8, marginBottom: 0 }}>
          {pinn_compatibility_message}
        </p>
      )}
    </EngineeringPanel>
  );
};

const MetricRow: React.FC<{
  label: string;
  unit: string;
  ana: string;
  pinn: string | null;
  pinnAvail: boolean;
}> = ({ label, unit, ana, pinn, pinnAvail }) => (
  <tr>
    <td>
      {label} ({unit})
    </td>
    <td className="ds-table-num">{ana}</td>
    {pinnAvail && <td className="ds-table-num">{pinn ?? '—'}</td>}
  </tr>
);
