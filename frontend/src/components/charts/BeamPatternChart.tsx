import React, { useMemo } from 'react';
import { AsyncPlot as Plot } from '../common/AsyncPlot';
import { useAppStore } from '../../store/appStore';
import { EngineeringEmptyState, EngineeringLoading, EngineeringPanel, FrankyMascot } from '../ui';
import { getPlotlyThemeTokens } from '../../utils/plotlyTheme';

const TRACE_COLORS = {
  ideal: '#287A52',
  uncalibrated: '#B83A3A',
  analytical: '#B7791F',
  pinn: '#285F91',
};

const TRACE_DASH: Record<string, string> = {
  ideal: 'dash',
  uncalibrated: 'solid',
  analytical: 'solid',
  pinn: 'solid',
};

export const BeamPatternChart: React.FC = () => {
  const { simulationResult, simulateState, config, theme } = useAppStore();
  const pt = getPlotlyThemeTokens(theme);

  const beam = simulationResult?.beam;
  const pinnActive = simulationResult?.pinn_available === true;

  const traces = useMemo(() => {
    if (!beam) return [];

    const defs = [
      { key: 'ideal', label: 'Ideal', trace: beam.ideal },
      { key: 'uncalibrated', label: 'Uncalibrated', trace: beam.uncalibrated },
      { key: 'analytical', label: 'Analytical Baseline', trace: beam.analytical },
      { key: 'pinn', label: 'PINN-Cal V4', trace: pinnActive ? beam.pinn : null },
    ];

    return defs
      .filter((d) => d.trace !== null)
      .map((d) => ({
        x: d.trace!.angles_deg,
        y: d.trace!.power_db,
        type: 'scattergl' as const,
        mode: 'lines' as const,
        name: d.label,
        line: {
          color: TRACE_COLORS[d.key as keyof typeof TRACE_COLORS],
          width: d.key === 'ideal' ? 1.5 : 2,
          dash: TRACE_DASH[d.key],
        },
        hovertemplate: `<b>${d.label}</b><br>Angle: %{x:.1f}°<br>Power: %{y:.2f} dB<extra></extra>`,
      }));
  }, [beam, pinnActive]);

  const targetAngle = config.target_angle_deg;
  const hasBeam = Boolean(beam);

  const shapes = useMemo(() => {
    if (!hasBeam) return [];
    return [
      {
        type: 'line' as const,
        x0: targetAngle,
        x1: targetAngle,
        y0: -60,
        y1: 2,
        line: { color: '#738092', width: 1, dash: 'dot' as const },
      },
    ];
  }, [targetAngle, hasBeam]);

  const layout = useMemo(
    () => ({
      margin: { t: 24, r: 16, b: 84, l: 50 },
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
        title: { text: 'Angle (degrees)', font: { size: 11 } },
        range: [-90, 90],
        zeroline: true,
        zerolinecolor: pt.zeroLineColor,
        gridcolor: pt.gridColor,
        tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      },
      yaxis: {
        title: { text: 'Normalized Power (dB)', font: { size: 11 } },
        range: [-60, 4],
        zeroline: false,
        gridcolor: pt.gridColor,
        tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      },
      shapes,
      hovermode: 'x unified' as const,
    }),
    [shapes, pt],
  );

  const isEmpty = !beam && simulateState !== 'computing';
  const summaryTrace = pinnActive && beam?.pinn ? beam.pinn : beam?.analytical;

  return (
    <EngineeringPanel
      title="Beam Pattern"
      actions={
        beam && summaryTrace ? (
          <div style={{ display: 'flex', gap: 10, fontSize: 11 }}>
            <span>
              Peak: <strong className="ds-num">{summaryTrace.peak_angle_deg.toFixed(1)}°</strong>
            </span>
            {summaryTrace.beamwidth_3db_deg != null && (
              <span>
                BW<sub>3dB</sub>:{' '}
                <strong className="ds-num">{summaryTrace.beamwidth_3db_deg.toFixed(2)}°</strong>
              </span>
            )}
            {summaryTrace.psll_db != null && (
              <span>
                PSLL: <strong className="ds-num">{summaryTrace.psll_db.toFixed(1)} dB</strong>
              </span>
            )}
          </div>
        ) : undefined
      }
    >
      {isEmpty && (
        <EngineeringEmptyState
          title="No Beam Pattern Yet"
          description="Run a simulation to see far-field radiation beam patterns."
          mascot={<FrankyMascot expression="ready" size="sm" placement="empty" decorative />}
        />
      )}
      {simulateState === 'computing' && (
        <EngineeringLoading label="Computing beam patterns…" />
      )}
      {beam && traces.length > 0 && (
        <Plot
          data={traces}
          layout={layout}
          config={{ displayModeBar: false, responsive: true }}
          style={{ width: '100%', height: 300 }}
          useResizeHandler
        />
      )}
    </EngineeringPanel>
  );
};
