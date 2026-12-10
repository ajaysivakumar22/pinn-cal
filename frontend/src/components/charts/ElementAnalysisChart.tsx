import React, { useMemo, useState } from 'react';
import { AsyncPlot as Plot } from '../common/AsyncPlot';
import { useAppStore } from '../../store/appStore';
import { EngineeringEmptyState, EngineeringPanel, EngineeringTabs } from '../ui';
import { getPlotlyThemeTokens } from '../../utils/plotlyTheme';

function wrapDeg(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

export const ElementAnalysisChart: React.FC = () => {
  const { simulationResult, theme } = useAppStore();
  const pt = getPlotlyThemeTokens(theme);
  const [metricTab, setMetricTab] = useState<'phase' | 'gain'>('phase');

  const elements = simulationResult?.elements;
  const pinnAvailable = simulationResult?.pinn_available === true;

  const chartData = useMemo(() => {
    if (!elements || elements.length === 0) return [];

    const indices = elements.map((e) => e.element_index + 1);

    if (metricTab === 'phase') {
      const impairedPhase = elements.map((e) => e.phase_error_deg);

      const anaPhaseResidual = elements.map((e) => {
        const correctedPhase = e.hardware_phase_deg + e.analytical_correction_phase_deg;
        return wrapDeg(correctedPhase - e.ideal_phase_deg);
      });

      const pinnPhaseResidual = pinnAvailable
        ? elements.map((e) => {
            if (e.pinn_correction_phase_deg === null) return null;
            const correctedPhase = e.hardware_phase_deg + e.pinn_correction_phase_deg;
            return wrapDeg(correctedPhase - e.ideal_phase_deg);
          })
        : null;

      const traces: Array<Record<string, unknown>> = [
        {
          x: indices,
          y: impairedPhase,
          type: 'bar',
          name: 'Hardware Impairment',
          marker: { color: 'rgba(184, 58, 58, 0.42)', line: { color: '#B83A3A', width: 1 } },
          hovertemplate: 'Elem %{x}: %{y:.2f}°<extra>Hardware</extra>',
        },
        {
          x: indices,
          y: anaPhaseResidual,
          type: 'scatter',
          mode: 'lines+markers',
          name: 'Analytical Residual',
          line: { color: '#B7791F', width: 1.8 },
          marker: { size: 4, color: '#B7791F' },
          hovertemplate: 'Elem %{x}: %{y:.2f}°<extra>Analytical</extra>',
        },
      ];

      if (pinnAvailable && pinnPhaseResidual) {
        traces.push({
          x: indices,
          y: pinnPhaseResidual,
          type: 'scatter',
          mode: 'lines+markers',
          name: 'PINN-Cal V4 Residual',
          line: { color: '#285F91', width: 1.8 },
          marker: { size: 4, color: '#285F91' },
          hovertemplate: 'Elem %{x}: %{y:.2f}°<extra>PINN-Cal V4</extra>',
        });
      }

      return traces;
    }

    const impairedGain = elements.map((e) => e.gain_error_db);

    const anaGainResidual = elements.map((e) => {
      const vCorrMag = e.hardware_magnitude * e.analytical_correction_magnitude;
      const vIdealMag = Math.max(e.ideal_magnitude, 1e-9);
      return 20 * Math.log10(Math.max(vCorrMag / vIdealMag, 1e-9));
    });

    const pinnGainResidual = pinnAvailable
      ? elements.map((e) => {
          if (e.pinn_correction_magnitude === null) return null;
          const vCorrMag = e.hardware_magnitude * e.pinn_correction_magnitude;
          const vIdealMag = Math.max(e.ideal_magnitude, 1e-9);
          return 20 * Math.log10(Math.max(vCorrMag / vIdealMag, 1e-9));
        })
      : null;

    const traces: Array<Record<string, unknown>> = [
      {
        x: indices,
        y: impairedGain,
        type: 'bar',
        name: 'Hardware Impairment',
        marker: { color: 'rgba(184, 58, 58, 0.42)', line: { color: '#B83A3A', width: 1 } },
        hovertemplate: 'Elem %{x}: %{y:.2f} dB<extra>Hardware</extra>',
      },
      {
        x: indices,
        y: anaGainResidual,
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Analytical Residual',
        line: { color: '#B7791F', width: 1.8 },
        marker: { size: 4, color: '#B7791F' },
        hovertemplate: 'Elem %{x}: %{y:.2f} dB<extra>Analytical</extra>',
      },
    ];

    if (pinnAvailable && pinnGainResidual) {
      traces.push({
        x: indices,
        y: pinnGainResidual,
        type: 'scatter',
        mode: 'lines+markers',
        name: 'PINN-Cal V4 Residual',
        line: { color: '#285F91', width: 1.8 },
        marker: { size: 4, color: '#285F91' },
        hovertemplate: 'Elem %{x}: %{y:.2f} dB<extra>PINN-Cal V4</extra>',
      });
    }

    return traces;
  }, [elements, metricTab, pinnAvailable]);

  const layout = useMemo(
    () => ({
      margin: { t: 28, r: 16, b: 78, l: 48 },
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
        font: { size: 10 },
      },
      xaxis: {
        title: { text: 'Array Element Index', font: { size: 11 } },
        gridcolor: pt.gridColor,
        tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      },
      yaxis: {
        title: {
          text: metricTab === 'phase' ? 'Phase Error (°)' : 'Gain Error (dB)',
          font: { size: 11 },
        },
        gridcolor: pt.gridColor,
        tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      },
      barmode: 'overlay' as const,
      hovermode: 'x unified' as const,
    }),
    [metricTab, pt],
  );

  return (
    <EngineeringPanel
      title="Element-Level Error Analysis"
      subtitle="Impairment vs post-compensation residual"
      actions={
        <EngineeringTabs
          ariaLabel="Error metric domain"
          activeId={metricTab}
          onChange={setMetricTab}
          tabs={[
            { id: 'phase', label: 'Phase Error' },
            { id: 'gain', label: 'Gain Error' },
          ]}
        />
      }
    >
      {!elements ? (
        <EngineeringEmptyState
          title="Awaiting simulation"
          description="Execute a simulation run to plot element-level phase and gain residuals."
        />
      ) : (
        <div style={{ width: '100%', height: 260 }}>
          <Plot
            data={chartData}
            layout={layout}
            useResizeHandler
            style={{ width: '100%', height: '100%' }}
            config={{ displayModeBar: false, responsive: true }}
          />
        </div>
      )}
    </EngineeringPanel>
  );
};
