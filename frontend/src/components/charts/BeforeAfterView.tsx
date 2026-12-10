import React, { useMemo } from 'react';
import { AsyncPlot as Plot } from '../common/AsyncPlot';
import { useAppStore } from '../../store/appStore';
import { ConceptTrigger } from '../common/ConceptExplainer';
import {
  EngineeringEmptyState,
  EngineeringMetric,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringStatusBadge,
} from '../ui';
import { getPlotlyThemeTokens } from '../../utils/plotlyTheme';

export const BeforeAfterView: React.FC = () => {
  const { simulationResult, config, theme } = useAppStore();
  const pt = getPlotlyThemeTokens(theme);

  const beam = simulationResult?.beam;
  const isPinnActive = simulationResult?.pinn_available === true && beam?.pinn != null;
  const targetAngle = simulationResult?.request?.target_angle_deg ?? config.target_angle_deg;

  // Uncalibrated (Before) vs Calibrated (After) Plotly Traces
  const chartData = useMemo(() => {
    if (!beam) return [];

    const traces: Array<{
      x: number[];
      y: number[];
      type: 'scatter';
      mode: 'lines';
      name: string;
      line: { color: string; width: number; dash?: string };
      hovertemplate: string;
    }> = [
      {
        x: beam.ideal.angles_deg,
        y: beam.ideal.power_db,
        type: 'scatter',
        mode: 'lines',
        name: 'Ideal Target Pattern',
        line: { color: '#287A52', width: 1.8, dash: 'dash' },
        hovertemplate: 'Ideal: %{y:.1f} dB at %{x:.1f}°<extra></extra>',
      },
      {
        x: beam.uncalibrated.angles_deg,
        y: beam.uncalibrated.power_db,
        type: 'scatter',
        mode: 'lines',
        name: 'Before: Uncalibrated Hardware',
        line: { color: '#B83A3A', width: 2.2 },
        hovertemplate: 'Before: %{y:.1f} dB at %{x:.1f}°<extra></extra>',
      },
      {
        x: beam.analytical.angles_deg,
        y: beam.analytical.power_db,
        type: 'scatter',
        mode: 'lines',
        name: 'After: Analytical Baseline',
        line: { color: '#B7791F', width: 2.2 },
        hovertemplate: 'Analytical Baseline: %{y:.1f} dB at %{x:.1f}°<extra></extra>',
      },
    ];

    if (isPinnActive && beam.pinn) {
      traces.push({
        x: beam.pinn.angles_deg,
        y: beam.pinn.power_db,
        type: 'scatter',
        mode: 'lines',
        name: 'After: PINN-Cal V4',
        line: { color: '#285F91', width: 2.6 },
        hovertemplate: 'PINN-Cal V4: %{y:.1f} dB at %{x:.1f}°<extra></extra>',
      });
    }

    return traces;
  }, [beam, isPinnActive]);

  const shapes = useMemo(
    () => [
      {
        type: 'line' as const,
        x0: targetAngle,
        x1: targetAngle,
        y0: -50,
        y1: 2,
        line: { color: '#287A52', width: 1.5, dash: 'dot' as const },
      },
    ],
    [targetAngle],
  );

  const annotations = useMemo(
    () => [
      {
        x: targetAngle,
        y: 1.2,
        xref: 'x' as const,
        yref: 'y' as const,
        text: `Target: ${targetAngle > 0 ? `+${targetAngle}°` : `${targetAngle}°`}`,
        showarrow: true,
        arrowhead: 2,
        arrowsize: 1,
        arrowwidth: 1.2,
        arrowcolor: '#287A52',
        font: { family: "'JetBrains Mono', monospace", size: 10, color: pt.targetAnnotationText },
        bgcolor: pt.targetAnnotationBg,
        bordercolor: pt.targetAnnotationBorder,
        borderwidth: 1,
        borderpad: 3,
      },
    ],
    [targetAngle, pt],
  );

  const layout = useMemo(
    () => ({
      margin: { t: 28, r: 18, b: 84, l: 55 },
      paper_bgcolor: 'transparent',
      plot_bgcolor: 'transparent',
      font: { family: "'Inter', sans-serif", size: 11, color: pt.fontColor },
      legend: {
        orientation: 'h' as const,
        x: 0,
        y: -0.24,
        yanchor: 'top' as const,
        bgcolor: pt.legendBg,
        bordercolor: pt.legendBorder,
        borderwidth: 1,
        font: { size: 10.5 },
      },
      xaxis: {
        title: { text: 'Spatial Radiation Angle θ (degrees)', font: { size: 11 } },
        range: [-80, 80],
        gridcolor: pt.gridColor,
        zerolinecolor: pt.zeroLineColor,
        tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      },
      yaxis: {
        title: { text: 'Normalized Radiation Power (dB)', font: { size: 11 } },
        range: [-45, 5],
        gridcolor: pt.gridColor,
        tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      },
      shapes,
      annotations,
      hovermode: 'x unified' as const,
    }),
    [shapes, annotations, pt],
  );

  // Authoritative trace for restored metrics: explicit PINN when active, otherwise Analytical Fallback
  const restoredTrace = isPinnActive && beam?.pinn ? beam.pinn : beam?.analytical ?? null;
  const restoredSourceLabel = isPinnActive ? 'PINN-Cal V4' : 'Analytical Fallback';
  const fmtSignedDeg = (v: number | null | undefined) =>
    v == null || !Number.isFinite(v) ? '—' : `${v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2)}°`;

  return (
    <EngineeringPanel
      title="Beam Restoration: Before → After Calibration"
      subtitle="Far-field normalized spatial power (−80° to +80°)"
      actions={
        <>
          <EngineeringStatusBadge
            tone={!beam ? 'neutral' : isPinnActive ? 'info' : 'warning'}
            label={!beam ? 'Awaiting Data' : isPinnActive ? 'PINN-Cal V4' : 'Analytical Fallback'}
          />
          <ConceptTrigger conceptKey="beam_correlation" label="Correlation" />
          <ConceptTrigger conceptKey="psll" label="PSLL" />
        </>
      }
      className="before-after-card"
    >
      <EngineeringNotice
        tone="info"
        title="Beam Restoration Principle"
        body={`Applying inverse compensation C = H⁻¹ realigns spatial phase coherence toward target ${targetAngle > 0 ? `+${targetAngle}°` : `${targetAngle}°`}.`}
      />

      <div style={{ width: '100%', height: 340, marginTop: 12 }}>
        {!beam ? (
          <EngineeringEmptyState
            title="Awaiting simulation data"
            description="Run a simulation to inspect far-field radiation before and after calibration."
          />
        ) : (
          <Plot
            data={chartData}
            layout={layout}
            useResizeHandler
            style={{ width: '100%', height: '100%' }}
            config={{ displayModeBar: false, responsive: true }}
          />
        )}
      </div>

      {beam && restoredTrace && (
        <div className="ds-results-grid-6" style={{ marginTop: 12 }}>
          <EngineeringMetric
            label="Target Heading"
            value={fmtSignedDeg(targetAngle)}
            caption="Commanded θ₀"
            tone="success"
          />
          <EngineeringMetric
            label="Before Peak"
            value={fmtSignedDeg(beam.uncalibrated.peak_angle_deg)}
            caption={`Error: ${Math.abs(beam.uncalibrated.pointing_error_deg).toFixed(2)}°`}
            tone="error"
          />
          <EngineeringMetric
            label={`After Peak (${restoredSourceLabel})`}
            value={fmtSignedDeg(restoredTrace.peak_angle_deg)}
            caption={`Residual: ${Math.abs(restoredTrace.pointing_error_deg).toFixed(2)}°`}
            tone="success"
          />
          <EngineeringMetric
            label="Pointing Error"
            value={`${Math.abs(restoredTrace.pointing_error_deg).toFixed(2)}°`}
            caption={`From ${Math.abs(beam.uncalibrated.pointing_error_deg).toFixed(1)}° (${restoredSourceLabel})`}
          />
          <EngineeringMetric
            label="Beam Correlation"
            value={
              restoredTrace.beam_correlation != null
                ? restoredTrace.beam_correlation.toFixed(4)
                : '—'
            }
            caption={restoredSourceLabel}
            tone="success"
          />
          <EngineeringMetric
            label="HPBW / PSLL"
            value={
              restoredTrace.beamwidth_3db_deg != null && restoredTrace.psll_db != null
                ? `${restoredTrace.beamwidth_3db_deg.toFixed(2)}° / ${restoredTrace.psll_db.toFixed(1)}`
                : '—'
            }
            unit={restoredTrace.psll_db != null ? 'dB' : undefined}
            caption={restoredSourceLabel}
          />
        </div>
      )}
    </EngineeringPanel>
  );
};
