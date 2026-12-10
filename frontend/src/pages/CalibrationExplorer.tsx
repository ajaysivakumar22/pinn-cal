import React, { useMemo } from 'react';
import { AsyncPlot as Plot } from '../components/common/AsyncPlot';
import { useAppStore } from '../store/appStore';
import type { SimulationRequest } from '../types/api';
import {
  EngineeringButton,
  EngineeringEmptyState,
  EngineeringLoading,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringSectionHeader,
  EngineeringStatusBadge,
  ParameterGroup,
  PropertyRow,
} from '../components/ui';
import { getPlotlyThemeTokens } from '../utils/plotlyTheme';
import { CalibrationConfigPanel } from '../components/calibration/CalibrationConfigPanel';
import { CalibrationComparisonPanel } from '../components/calibration/CalibrationComparisonPanel';
import { CalibrationDiagnosticMap } from '../components/calibration/CalibrationDiagnosticMap';
import { METRIC_OPTIONS, formatSignedDeg, getElementMetricValue } from '../components/calibration/calibrationUtils';

export const CalibrationExplorer: React.FC = () => {
  const {
    config,
    setConfig,
    resetConfig,
    runSimulation,
    simulateState,
    simulateError,
    simulationResult,
    calibrationMetric,
    setCalibrationMetric,
    selectedElement,
    setSelectedElement,
    setActiveView,
    superMode,
    theme,
  } = useAppStore();
  const pt = getPlotlyThemeTokens(theme);

  const isComputing = simulateState === 'computing';
  const hasError = simulateState === 'error' || !!simulateError;
  const hasResult = !!simulationResult;
  const pinnActive = simulationResult?.pinn_available === true;

  const applyPreset = (preset: Partial<SimulationRequest>) => {
    setConfig(preset);
  };

  const isDefaultPreset =
    config.target_angle_deg === 20 &&
    config.snr_db === 20 &&
    config.phase_sigma_deg === 20 &&
    config.gain_sigma_db === 2 &&
    Math.abs(config.coupling_mismatch_fraction - 0.2) < 0.01 &&
    config.seed === 42;

  const elements = simulationResult?.elements;
  const numElements = elements?.length ?? 64;
  const fallbackIdx = numElements > 15 ? 15 : 0;
  const activeIdx =
    selectedElement !== null && selectedElement >= 0 && selectedElement < numElements
      ? selectedElement
      : fallbackIdx;
  const activeElem = elements?.[activeIdx];

  const elemDetails = useMemo(() => {
    if (!activeElem) return null;
    const obsPhase = activeElem.phase_error_deg;
    const obsGain = activeElem.gain_error_db;
    const elemPinnValid =
      pinnActive &&
      activeElem.pinn_correction_real !== null &&
      activeElem.pinn_correction_imag !== null;

    const cpRe = elemPinnValid ? activeElem.pinn_correction_real! : activeElem.analytical_correction_real;
    const cpIm = elemPinnValid ? activeElem.pinn_correction_imag! : activeElem.analytical_correction_imag;
    const cMag = elemPinnValid
      ? (activeElem.pinn_correction_magnitude ?? Math.sqrt(cpRe * cpRe + cpIm * cpIm))
      : activeElem.analytical_correction_magnitude;
    const cPhase = elemPinnValid
      ? (activeElem.pinn_correction_phase_deg ?? (Math.atan2(cpIm, cpRe) * 180) / Math.PI)
      : activeElem.analytical_correction_phase_deg;
    const cGainDb = 20 * Math.log10(Math.max(cMag, 1e-12));

    const vCorrRe = activeElem.hardware_real * cpRe - activeElem.hardware_imag * cpIm;
    const vCorrIm = activeElem.hardware_real * cpIm + activeElem.hardware_imag * cpRe;
    const corrPhase = (Math.atan2(vCorrIm, vCorrRe) * 180) / Math.PI;
    const corrMag = Math.sqrt(vCorrRe * vCorrRe + vCorrIm * vCorrIm);
    const corrGainDb = 20 * Math.log10(Math.max(corrMag, 1e-12));

    const phaseResidual = ((((corrPhase - activeElem.ideal_phase_deg + 180) % 360) + 360) % 360) - 180;
    const gainResidual = corrGainDb - 20 * Math.log10(Math.max(activeElem.ideal_magnitude, 1e-12));

    return {
      isPinnWeight: elemPinnValid,
      obsPhase,
      obsGain,
      rawMag: activeElem.hardware_magnitude,
      cMag,
      cPhase,
      cGainDb,
      phaseResidual,
      gainResidual,
    };
  }, [activeElem, pinnActive]);

  const currentMetricDef = METRIC_OPTIONS.find((m) => m.id === calibrationMetric) ?? METRIC_OPTIONS[0];

  const stats = useMemo(() => {
    if (!elements || elements.length === 0) {
      return { mean: null as number | null, std: null as number | null, maxAbs: null as number | null, values: [] as Array<number | null> };
    }

    const values = elements.map((e) => getElementMetricValue(e, calibrationMetric, pinnActive));
    const numeric = values.filter((v): v is number => v !== null && Number.isFinite(v));
    if (numeric.length === 0) {
      return { mean: null, std: null, maxAbs: null, values };
    }
    const mean = numeric.reduce((a, b) => a + b, 0) / numeric.length;
    const variance = numeric.reduce((a, b) => a + (b - mean) ** 2, 0) / numeric.length;
    const std = Math.sqrt(variance);
    const maxAbs = Math.max(...numeric.map((v) => Math.abs(v)));

    return { mean, std, maxAbs, values };
  }, [elements, calibrationMetric, pinnActive]);

  const histData = useMemo(() => {
    const numeric = stats.values.filter((v): v is number => v !== null && Number.isFinite(v));
    if (numeric.length === 0) return [];
    return [
      {
        x: numeric,
        type: 'histogram' as const,
        marker: { color: 'rgba(40, 95, 145, 0.72)', line: { color: '#285F91', width: 1 } },
        nbinsx: 18,
        hovertemplate: 'Bin: %{x}<br>Count: %{y}<extra></extra>',
      },
    ];
  }, [stats.values]);

  const histLayout = useMemo(
    () => ({
      margin: { t: 15, r: 15, b: 36, l: 42 },
      paper_bgcolor: 'transparent',
      plot_bgcolor: 'transparent',
      font: { family: "'Inter', sans-serif", size: 10, color: pt.fontColor },
      xaxis: {
        title: { text: `${currentMetricDef.label} ${currentMetricDef.unit ? `(${currentMetricDef.unit})` : ''}`, font: { size: 10 } },
        gridcolor: pt.gridColor,
        tickfont: { size: 9, family: "'JetBrains Mono', monospace" },
      },
      yaxis: {
        title: { text: 'Element Count', font: { size: 10 } },
        gridcolor: pt.gridColor,
        tickfont: { size: 9, family: "'JetBrains Mono', monospace" },
      },
      bargap: 0.05,
    }),
    [currentMetricDef, pt],
  );

  const beam = simulationResult?.beam;
  const isPinnBeamActive = pinnActive && beam?.pinn != null;
  const activeBeamSummary = isPinnBeamActive && beam?.pinn ? beam.pinn : beam?.analytical ?? null;
  const beamSummaryLabel = isPinnBeamActive ? 'PINN-Cal V4' : 'Analytical Fallback';

  const beamTraces = useMemo(() => {
    if (!beam) return [];

    const traceDefs = [
      { key: 'ideal', label: 'Ideal', trace: beam.ideal, color: '#287A52', dash: 'dash', width: 1.5 },
      { key: 'uncalibrated', label: 'Uncalibrated', trace: beam.uncalibrated, color: '#B83A3A', dash: 'solid', width: 1.8 },
      { key: 'analytical', label: 'Analytical Baseline', trace: beam.analytical, color: '#B7791F', dash: 'solid', width: 2 },
      { key: 'pinn', label: 'PINN-Cal V4', trace: isPinnBeamActive ? beam.pinn : null, color: '#285F91', dash: 'solid', width: 2.4 },
    ];

    return traceDefs
      .filter((d) => d.trace !== null && d.trace !== undefined)
      .map((d) => ({
        x: d.trace!.angles_deg,
        y: d.trace!.power_db,
        type: 'scattergl' as const,
        mode: 'lines' as const,
        name: d.label,
        line: { color: d.color, width: d.width, dash: d.dash },
        hovertemplate: `<b>${d.label}</b><br>Angle: %{x:.1f}°<br>Power: %{y:.2f} dB<extra></extra>`,
      }));
  }, [beam, isPinnBeamActive]);

  const targetAngle = simulationResult?.request?.target_angle_deg ?? config.target_angle_deg;

  const beamLayout = useMemo(
    () => ({
      margin: { t: 18, r: 16, b: 84, l: 44 },
      paper_bgcolor: 'transparent',
      plot_bgcolor: 'transparent',
      font: { family: "'Inter', sans-serif", size: 10, color: pt.fontColor },
      showlegend: true,
      legend: {
        orientation: 'h' as const,
        x: 0,
        y: -0.38,
        yanchor: 'top' as const,
        font: { size: 9 },
        bgcolor: 'transparent',
      },
      xaxis: {
        title: { text: 'Angle (deg)', font: { size: 10 }, standoff: 8 },
        range: [-90, 90],
        gridcolor: pt.gridColor,
        tickfont: { size: 9, family: "'JetBrains Mono', monospace" },
      },
      yaxis: {
        title: { text: 'Power (dB)', font: { size: 10 } },
        range: [-45, 5],
        gridcolor: pt.gridColor,
        tickfont: { size: 9, family: "'JetBrains Mono', monospace" },
      },
      shapes: [
        {
          type: 'line' as const,
          x0: targetAngle,
          x1: targetAngle,
          y0: -45,
          y1: 5,
          line: { color: '#287A52', width: 1.5, dash: 'dot' as const },
        },
      ],
    }),
    [targetAngle, pt],
  );

  const cal = simulationResult?.calibration;
  const metrics = simulationResult?.metrics;
  const ana = cal?.analytical;
  const pinn = cal?.pinn ?? null;

  return (
    <div className="ds-results-page calibration-console-page">
      <EngineeringSectionHeader
        eyebrow="CALIBRATION ANALYSIS"
        title="Calibration Console"
        description="Configure RF hardware impairments, execute PINN-Cal V4 alongside the analytical baseline, and inspect vector/element metrics."
        actions={
          <EngineeringStatusBadge
            tone={!hasResult ? 'neutral' : pinnActive ? 'info' : 'warning'}
            label={!hasResult ? 'Ready' : pinnActive ? 'PINN-Cal V4 Active' : 'Analytical Fallback'}
          />
        }
      />

      <div className="ds-results-grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <CalibrationConfigPanel
            config={config}
            onApplyPreset={applyPreset}
            onResetConfig={resetConfig}
            onRunSimulation={runSimulation}
            isComputing={isComputing}
            hasResult={hasResult}
            superMode={superMode}
            isDefaultPreset={isDefaultPreset}
          />

          {/* Element Preview paired beneath Configuration to balance two-column workstation layout */}
          <EngineeringPanel
            title={`Selected Element #${activeIdx + 1}`}
            subtitle="Per-element RF transition"
            actions={
              <EngineeringButton compact variant="secondary" onClick={() => setActiveView('simulation')}>
                Inspect in Live Array →
              </EngineeringButton>
            }
          >
            {!hasResult || !elemDetails ? (
              <EngineeringEmptyState
                title="No Element Telemetry"
                description={`Run calibration to inspect element #${activeIdx + 1} metrics.`}
              />
            ) : (
              <div className="ds-results-grid-3 ds-results-grid-3--balanced">
                <ParameterGroup title="Observed / Impaired">
                  <PropertyRow label="Phase Err" value={formatSignedDeg(elemDetails.obsPhase)} />
                  <PropertyRow label="Gain Err" value={`${elemDetails.obsGain > 0 ? '+' : ''}${elemDetails.obsGain.toFixed(2)}`} unit="dB" />
                  <PropertyRow label="|V_hw|" value={elemDetails.rawMag.toFixed(3)} />
                </ParameterGroup>
                <ParameterGroup title={elemDetails.isPinnWeight ? 'V4 Estimated (ĉ)' : 'Analytical Fallback'}>
                  <PropertyRow label="|c|" value={elemDetails.cMag.toFixed(3)} />
                  <PropertyRow label="∠c" value={formatSignedDeg(elemDetails.cPhase)} />
                  <PropertyRow label="Gain Comp" value={`${elemDetails.cGainDb > 0 ? '+' : ''}${elemDetails.cGainDb.toFixed(2)}`} unit="dB" />
                </ParameterGroup>
                <ParameterGroup title="Post-Compensation">
                  <PropertyRow label="Phase Res" value={formatSignedDeg(elemDetails.phaseResidual, 2)} />
                  <PropertyRow label="Gain Res" value={`${elemDetails.gainResidual > 0 ? '+' : ''}${elemDetails.gainResidual.toFixed(2)}`} unit="dB" />
                  <PropertyRow label="Source" value={elemDetails.isPinnWeight ? 'PINN V4' : 'Analytical'} />
                </ParameterGroup>
              </div>
            )}
          </EngineeringPanel>
        </div>

        {/* RIGHT: LIVE RESULTS & INPUT-VS-OUTPUT SUMMARY */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          {isComputing ? (
            <EngineeringLoading
              label="Calibration Running"
              detail="Evaluating coupled RF currents and PINN-Cal V4 inference..."
            />
          ) : hasError ? (
            <EngineeringNotice
              tone="error"
              title="Calibration Unavailable"
              body={simulateError || 'Simulation encountered an unexpected backend error.'}
              action={
                <EngineeringButton compact onClick={runSimulation}>
                  Retry
                </EngineeringButton>
              }
            />
          ) : hasResult ? (
            <EngineeringNotice
              tone={pinnActive ? 'success' : 'warning'}
              title={pinnActive ? 'Calibration Complete · PINN-Cal V4' : 'Calibration Complete · Analytical Fallback'}
              body={
                activeBeamSummary
                  ? `${beamSummaryLabel} Peak: ${formatSignedDeg(activeBeamSummary.peak_angle_deg, 2)} · Pointing Error: ${Math.abs(activeBeamSummary.pointing_error_deg).toFixed(2)}° · Correlation: ${activeBeamSummary.beam_correlation != null ? `${(activeBeamSummary.beam_correlation * 100).toFixed(1)}%` : '—'}`
                  : 'Solution available.'
              }
            />
          ) : (
            <EngineeringNotice
              tone="info"
              title="Ready to Calibrate"
              body="Configure RF impairment parameters and click Run Calibration Bench."
            />
          )}

          {/* Input Conditions vs Measured Outputs */}
          <EngineeringPanel
            title="Current Experiment Summary"
            subtitle="Inputs vs measured calibration outputs"
          >
            <div className="ds-results-grid-2">
              <ParameterGroup title="Simulation Inputs" rightLabel="Request">
                <PropertyRow label="Target Heading" value={formatSignedDeg(config.target_angle_deg)} />
                <PropertyRow label="Receiver SNR" value={config.snr_db.toFixed(0)} unit="dB" />
                <PropertyRow label="Phase Impairment σ" value={config.phase_sigma_deg.toFixed(0)} unit="deg" />
                <PropertyRow label="Gain Impairment σ" value={config.gain_sigma_db.toFixed(2)} unit="dB" />
                <PropertyRow label="Coupling ΔZ" value={`±${(config.coupling_mismatch_fraction * 100).toFixed(0)}%`} />
                <PropertyRow label="Seed" value={config.seed} />
              </ParameterGroup>

              <ParameterGroup title="Measured Outputs" rightLabel={beamSummaryLabel}>
                {hasResult && cal && metrics ? (
                  <>
                    <PropertyRow label="Analytical NMSE" value={ana ? ana.nmse_db.toFixed(2) : '—'} unit={ana ? 'dB' : undefined} />
                    <PropertyRow label="PINN-Cal V4 NMSE" value={pinnActive && pinn ? pinn.nmse_db.toFixed(2) : 'Unavailable'} unit={pinnActive && pinn ? 'dB' : undefined} />
                    <PropertyRow label={`Peak (${beamSummaryLabel})`} value={formatSignedDeg(activeBeamSummary?.peak_angle_deg)} />
                    <PropertyRow label={`Pointing Err (${beamSummaryLabel})`} value={activeBeamSummary ? activeBeamSummary.pointing_error_deg.toFixed(2) : '—'} unit={activeBeamSummary ? '°' : undefined} />
                    <PropertyRow label={`Correlation (${beamSummaryLabel})`} value={activeBeamSummary?.beam_correlation != null ? `${(activeBeamSummary.beam_correlation * 100).toFixed(1)}%` : '—'} />
                    <PropertyRow label={`HPBW (${beamSummaryLabel})`} value={activeBeamSummary?.beamwidth_3db_deg != null ? `${activeBeamSummary.beamwidth_3db_deg.toFixed(1)}°` : '—'} />
                  </>
                ) : (
                  <EngineeringEmptyState title="Awaiting Run" description="Run simulation to populate outputs." />
                )}
              </ParameterGroup>
            </div>
          </EngineeringPanel>

          {/* Compact Beam Restoration Preview */}
          <EngineeringPanel
            title="Beam Restoration Preview"
            subtitle={beamSummaryLabel}
            actions={
              <EngineeringButton compact variant="secondary" onClick={() => setActiveView('beam')}>
                View Full Beam Lab →
              </EngineeringButton>
            }
          >
            {!hasResult || !beam ? (
              <EngineeringEmptyState
                title="Awaiting Beam Pattern"
                description="Run calibration to render synthesized beam pattern preview."
              />
            ) : (
              <div>
                <div style={{ height: 190, width: '100%' }}>
                  <Plot
                    data={beamTraces}
                    layout={beamLayout}
                    useResizeHandler
                    style={{ width: '100%', height: '100%' }}
                    config={{ displayModeBar: false, responsive: true }}
                  />
                </div>
                <div className="ds-results-grid-4" style={{ marginTop: 8 }}>
                  <PropertyRow label="Target" value={formatSignedDeg(targetAngle)} />
                  <PropertyRow label="Peak" value={formatSignedDeg(activeBeamSummary?.peak_angle_deg)} />
                  <PropertyRow label="Pointing Err" value={activeBeamSummary ? `${activeBeamSummary.pointing_error_deg.toFixed(2)}°` : '—'} />
                  <PropertyRow label="PSLL" value={activeBeamSummary?.psll_db != null ? `${activeBeamSummary.psll_db.toFixed(1)} dB` : '—'} />
                </div>
              </div>
            )}
          </EngineeringPanel>
        </div>
      </div>

      <CalibrationComparisonPanel
        ana={ana}
        pinn={pinn}
        pinnActive={pinnActive}
        beam={beam}
        isPinnBeamActive={isPinnBeamActive}
        activeBeamSummary={activeBeamSummary}
        beamSummaryLabel={beamSummaryLabel}
        numElements={numElements}
      />

      <CalibrationDiagnosticMap
        elements={elements}
        numElements={numElements}
        activeIdx={activeIdx}
        pinnActive={pinnActive}
        calibrationMetric={calibrationMetric}
        onSelectMetric={setCalibrationMetric}
        onSelectElement={setSelectedElement}
        currentMetricDef={currentMetricDef}
        stats={stats}
        histData={histData}
        histLayout={histLayout}
      />
    </div>
  );
};
