import React from 'react';
import type { BeamTrace, CalibrationMetrics, SimulationResponse } from '../../types/api';
import { ConceptTrigger } from '../common/ConceptExplainer';
import { EngineeringMetric, EngineeringPanel } from '../ui';

export interface CalibrationComparisonPanelProps {
  ana: CalibrationMetrics | undefined;
  pinn: CalibrationMetrics | null;
  pinnActive: boolean;
  beam: SimulationResponse['beam'] | undefined;
  isPinnBeamActive: boolean;
  activeBeamSummary: BeamTrace | null;
  beamSummaryLabel: string;
  numElements: number;
}

export const CalibrationComparisonPanel: React.FC<CalibrationComparisonPanelProps> = ({
  ana,
  pinn,
  pinnActive,
  beam,
  isPinnBeamActive,
  activeBeamSummary,
  beamSummaryLabel,
  numElements,
}) => (
  <>
    {/* PRIMARY METRIC WALL (Explicitly separates PINN vs Analytical Fallback) */}
    <EngineeringPanel
      title="Primary Metric Wall"
      subtitle={pinnActive && pinn ? 'PINN-Cal V4 & Active Beam Summary' : 'PINN-Cal V4 Unavailable · Analytical Beam Summary'}
    >
      <div className="ds-results-grid-4">
        <EngineeringMetric
          label="PINN-Cal V4 NMSE"
          value={pinnActive && pinn ? pinn.nmse_db.toFixed(2) : 'Unavailable'}
          unit={pinnActive && pinn ? 'dB' : undefined}
          caption={`${numElements}-element vector error`}
          tone={pinnActive && pinn ? 'neural' : 'warning'}
        />
        <EngineeringMetric
          label="Analytical NMSE"
          value={ana ? ana.nmse_db.toFixed(2) : '—'}
          unit={ana ? 'dB' : undefined}
          caption="Tikhonov linear baseline"
        />
        <EngineeringMetric
          label="PINN Phase Error"
          value={pinnActive && pinn ? pinn.mean_phase_error_deg.toFixed(2) : 'Unavailable'}
          unit={pinnActive && pinn ? '°' : undefined}
          caption="Post-comp mean error"
        />
        <EngineeringMetric
          label="PINN Gain Error"
          value={pinnActive && pinn ? pinn.mean_gain_error_db.toFixed(2) : 'Unavailable'}
          unit={pinnActive && pinn ? 'dB' : undefined}
          caption="Post-comp gain disparity"
        />
        <EngineeringMetric
          label={`Pointing Error (${beamSummaryLabel})`}
          value={activeBeamSummary ? activeBeamSummary.pointing_error_deg.toFixed(2) : '—'}
          unit={activeBeamSummary ? '°' : undefined}
          caption="Main lobe deviation"
          tone="success"
        />
        <EngineeringMetric
          label={`Beam Correlation (${beamSummaryLabel})`}
          value={activeBeamSummary?.beam_correlation != null ? `${(activeBeamSummary.beam_correlation * 100).toFixed(1)}%` : '—'}
          caption="vs ideal target pattern"
          tone="success"
        />
        <EngineeringMetric
          label={`3 dB Beamwidth (${beamSummaryLabel})`}
          value={activeBeamSummary?.beamwidth_3db_deg != null ? activeBeamSummary.beamwidth_3db_deg.toFixed(1) : '—'}
          unit={activeBeamSummary?.beamwidth_3db_deg != null ? '°' : undefined}
          caption="Half-power width"
        />
        <EngineeringMetric
          label={`PSLL (${beamSummaryLabel})`}
          value={activeBeamSummary?.psll_db != null ? activeBeamSummary.psll_db.toFixed(1) : '—'}
          unit={activeBeamSummary?.psll_db != null ? 'dB' : undefined}
          caption="First sidelobe suppression"
        />
      </div>
    </EngineeringPanel>

    {/* METHOD COMPARISON TABLE */}
    <EngineeringPanel
      title="Method Comparison"
      subtitle="Analytical Baseline vs PINN-Cal V4"
      actions={<ConceptTrigger conceptKey="analytical_baseline" label="Physics Preconditioner" />}
    >
      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Metric Parameter</th>
              <th className="ds-trace-label-ana">Analytical Baseline</th>
              <th className="ds-trace-label-pinn">PINN-Cal V4</th>
              <th>Evaluation Scope</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>NMSE (Normalized MSE)</strong></td>
              <td className="ds-table-num">{ana ? `${ana.nmse_db.toFixed(3)} dB` : '—'}</td>
              <td className="ds-table-num">{pinnActive && pinn ? `${pinn.nmse_db.toFixed(3)} dB` : 'Unavailable'}</td>
              <td>{numElements} elements RF vector error</td>
            </tr>
            <tr>
              <td><strong>Mean Phase Error</strong></td>
              <td className="ds-table-num">{ana ? `${ana.mean_phase_error_deg.toFixed(3)}°` : '—'}</td>
              <td className="ds-table-num">{pinnActive && pinn ? `${pinn.mean_phase_error_deg.toFixed(3)}°` : 'Unavailable'}</td>
              <td>Transceiver phase deviation</td>
            </tr>
            <tr>
              <td><strong>Mean Gain Error</strong></td>
              <td className="ds-table-num">{ana ? `${ana.mean_gain_error_db.toFixed(3)} dB` : '—'}</td>
              <td className="ds-table-num">{pinnActive && pinn ? `${pinn.mean_gain_error_db.toFixed(3)} dB` : 'Unavailable'}</td>
              <td>Front-end gain deviation</td>
            </tr>
            <tr>
              <td><strong>Mean Relative Error</strong></td>
              <td className="ds-table-num">{ana ? `${ana.mean_relative_error_pct.toFixed(2)}%` : '—'}</td>
              <td className="ds-table-num">{pinnActive && pinn ? `${pinn.mean_relative_error_pct.toFixed(2)}%` : 'Unavailable'}</td>
              <td>Complex weight norm deviation</td>
            </tr>
            {ana?.current_residual_pct != null && (
              <tr>
                <td><strong>Coupled Current Residual</strong></td>
                <td className="ds-table-num">{ana.current_residual_pct.toFixed(2)}%</td>
                <td className="ds-table-num">
                  {pinnActive && pinn && pinn.current_residual_pct != null ? `${pinn.current_residual_pct.toFixed(2)}%` : 'Unavailable'}
                </td>
                <td>Z-impedance mutual current match</td>
              </tr>
            )}
            <tr>
              <td><strong>Beam Pointing Error</strong></td>
              <td className="ds-table-num">{beam?.analytical ? `${beam.analytical.pointing_error_deg.toFixed(2)}°` : '—'}</td>
              <td className="ds-table-num">{isPinnBeamActive && beam?.pinn ? `${beam.pinn.pointing_error_deg.toFixed(2)}°` : 'Unavailable'}</td>
              <td>Radiation peak heading shift</td>
            </tr>
            <tr>
              <td><strong>Beam Correlation</strong></td>
              <td className="ds-table-num">
                {beam?.analytical?.beam_correlation != null ? `${(beam.analytical.beam_correlation * 100).toFixed(1)}%` : '—'}
              </td>
              <td className="ds-table-num">
                {isPinnBeamActive && beam?.pinn?.beam_correlation != null ? `${(beam.pinn.beam_correlation * 100).toFixed(1)}%` : 'Unavailable'}
              </td>
              <td>Pattern overlap vs ideal synthesized</td>
            </tr>
            <tr>
              <td><strong>3 dB Beamwidth</strong></td>
              <td className="ds-table-num">{beam?.analytical?.beamwidth_3db_deg != null ? `${beam.analytical.beamwidth_3db_deg.toFixed(1)}°` : '—'}</td>
              <td className="ds-table-num">{isPinnBeamActive && beam?.pinn?.beamwidth_3db_deg != null ? `${beam.pinn.beamwidth_3db_deg.toFixed(1)}°` : 'Unavailable'}</td>
              <td>Main lobe angular resolution</td>
            </tr>
            <tr>
              <td><strong>Peak Side-Lobe Level (PSLL)</strong></td>
              <td className="ds-table-num">{beam?.analytical?.psll_db != null ? `${beam.analytical.psll_db.toFixed(1)} dB` : '—'}</td>
              <td className="ds-table-num">{isPinnBeamActive && beam?.pinn?.psll_db != null ? `${beam.pinn.psll_db.toFixed(1)} dB` : 'Unavailable'}</td>
              <td>Side lobe suppression level</td>
            </tr>
          </tbody>
        </table>
      </div>
    </EngineeringPanel>
  </>
);
