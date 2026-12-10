import React, { useMemo } from 'react';
import { AsyncPlot as Plot } from '../components/common/AsyncPlot';
import { useAppStore } from '../store/appStore';
import { ConceptTrigger } from '../components/common/ConceptExplainer';
import {
  EngineeringButton,
  EngineeringEmptyState,
  EngineeringInput,
  EngineeringLoading,
  EngineeringMetric,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringSectionHeader,
  EngineeringStatusBadge,
  EngineeringToolbar,
  ParameterGroup,
  PropertyRow,
  ToolbarDivider,
} from '../components/ui';
import { getPlotlyThemeTokens } from '../utils/plotlyTheme';

export const BeamLab: React.FC = () => {
  const { simulationResult, config, setConfig, runSimulation, simulateState, simulateError, setActiveView, superMode, theme } =
    useAppStore();
  const pt = getPlotlyThemeTokens(theme);

  const beam = simulationResult?.beam;
  const targetAngle = config.target_angle_deg;
  const isComputing = simulateState === 'computing';
  const hasResult = !!simulationResult && !!beam;
  const hasError = simulateState === 'error' || !!simulateError;
  const isPinnActive = simulationResult?.pinn_available === true && beam?.pinn != null;

  // Primary Far-Field Radiation Pattern Traces
  const chartData = useMemo(() => {
    if (!beam) return [];

    const defs = [
      {
        key: 'ideal',
        label: 'Ideal Target Pattern (Synthesized)',
        trace: beam.ideal,
        color: '#287A52',
        width: 1.8,
        dash: 'dash',
      },
      {
        key: 'uncalibrated',
        label: 'Uncalibrated / Impaired (Distorted)',
        trace: beam.uncalibrated,
        color: '#B83A3A',
        width: 2.0,
        dash: 'solid',
      },
      {
        key: 'analytical',
        label: 'Analytical Baseline (Compensated)',
        trace: beam.analytical,
        color: '#B7791F',
        width: 2.2,
        dash: 'solid',
      },
    ];

    if (isPinnActive && beam.pinn) {
      defs.push({
        key: 'pinn',
        label: 'PINN-Cal V4 (Restored Pattern)',
        trace: beam.pinn,
        color: '#285F91',
        width: 2.8,
        dash: 'solid',
      });
    }

    return defs
      .filter((d) => d.trace !== null && d.trace !== undefined)
      .map((d) => ({
        x: d.trace!.angles_deg,
        y: d.trace!.power_db,
        type: 'scatter' as const,
        mode: 'lines' as const,
        name: d.label,
        line: { color: d.color, width: d.width, dash: d.dash as 'solid' | 'dash' },
        hovertemplate: `<b>%{data.name}</b><br>Angle θ: %{x:.1f}°<br>Power P(θ): %{y:.2f} dB<extra></extra>`,
      }));
  }, [beam, isPinnActive]);

  const shapes = useMemo(() => {
    const s: Array<{
      type: 'line';
      x0: number;
      x1: number;
      y0: number;
      y1: number;
      line: { color: string; width: number; dash: 'dot' | 'dash' };
    }> = [
      {
        type: 'line',
        x0: targetAngle,
        x1: targetAngle,
        y0: -50,
        y1: 4,
        line: { color: '#287A52', width: 1.5, dash: 'dot' },
      },
    ];

    if (isPinnActive && beam?.pinn) {
      s.push({
        type: 'line',
        x0: beam.pinn.peak_angle_deg,
        x1: beam.pinn.peak_angle_deg,
        y0: -50,
        y1: 4,
        line: { color: '#285F91', width: 1.5, dash: 'dash' },
      });
    }

    return s;
  }, [targetAngle, beam, isPinnActive]);

  const annotations = useMemo(() => {
    if (!beam) return [];

    const ann: Array<Record<string, unknown>> = [
      {
        x: targetAngle,
        y: 2,
        xref: 'x',
        yref: 'y',
        ax: -46,
        ay: -20,
        text: `Target: ${targetAngle > 0 ? `+${targetAngle.toFixed(1)}°` : `${targetAngle.toFixed(1)}°`}`,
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
    ];

    if (isPinnActive && beam.pinn) {
      ann.push({
        x: beam.pinn.peak_angle_deg,
        y: -1.5,
        xref: 'x',
        yref: 'y',
        ax: 48,
        ay: 20,
        text: `V4 Peak: ${beam.pinn.peak_angle_deg > 0 ? `+${beam.pinn.peak_angle_deg.toFixed(2)}°` : `${beam.pinn.peak_angle_deg.toFixed(2)}°`}`,
        showarrow: true,
        arrowhead: 2,
        arrowsize: 1,
        arrowwidth: 1.2,
        arrowcolor: '#285F91',
        font: { family: "'JetBrains Mono', monospace", size: 10, color: pt.peakAnnotationText },
        bgcolor: pt.peakAnnotationBg,
        bordercolor: pt.peakAnnotationBorder,
        borderwidth: 1,
        borderpad: 3,
      });
    }

    return ann;
  }, [beam, targetAngle, isPinnActive, pt]);

  const layout = useMemo(
    () => ({
      margin: { t: 40, r: 20, b: 92, l: 58 },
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
        title: { text: 'Far-Field Spatial Radiation Angle θ (degrees)', font: { size: 11 } },
        range: [-90, 90],
        gridcolor: pt.gridColor,
        zerolinecolor: pt.zeroLineColor,
        tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      },
      yaxis: {
        title: { text: 'Normalized Radiation Power P(θ) (dB)', font: { size: 11 } },
        range: [-50, 8],
        gridcolor: pt.gridColor,
        zerolinecolor: pt.zeroLineColor,
        tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      },
      shapes,
      annotations,
      hovermode: 'x unified' as const,
    }),
    [shapes, annotations, pt],
  );

  // Strict separation: PINN metrics come ONLY from beam.pinn when PINN is active (never fallback silently to analytical)
  const pinnPeak = isPinnActive && beam?.pinn ? beam.pinn.peak_angle_deg : null;
  const pinnError = isPinnActive && beam?.pinn ? beam.pinn.pointing_error_deg : null;
  const pinnCorr = isPinnActive && beam?.pinn ? beam.pinn.beam_correlation : null;
  const pinnHpbw = isPinnActive && beam?.pinn ? beam.pinn.beamwidth_3db_deg : null;
  const pinnPsll = isPinnActive && beam?.pinn ? beam.pinn.psll_db : null;

  const anaPeak = beam?.analytical?.peak_angle_deg ?? null;
  const anaError = beam?.analytical?.pointing_error_deg ?? null;
  const anaCorr = beam?.analytical?.beam_correlation ?? null;
  const anaHpbw = beam?.analytical?.beamwidth_3db_deg ?? null;
  const anaPsll = beam?.analytical?.psll_db ?? null;

  const uncalPeak = beam?.uncalibrated?.peak_angle_deg ?? null;
  const uncalError = beam?.uncalibrated?.pointing_error_deg ?? null;
  const uncalCorr = beam?.uncalibrated?.beam_correlation ?? null;
  const uncalHpbw = beam?.uncalibrated?.beamwidth_3db_deg ?? null;
  const uncalPsll = beam?.uncalibrated?.psll_db ?? null;

  const activeRestoredPeak = isPinnActive ? pinnPeak : anaPeak;
  const activeRestoredError = isPinnActive ? pinnError : anaError;
  const activeRestoredCorr = isPinnActive ? pinnCorr : anaCorr;
  const activeRestoredHpbw = isPinnActive ? pinnHpbw : anaHpbw;
  const activeRestoredPsll = isPinnActive ? pinnPsll : anaPsll;
  const activeRestoredLabel = isPinnActive ? 'PINN-Cal V4' : 'Analytical Fallback';

  const fmtDeg = (v: number | null | undefined, decimals = 2) =>
    v == null || !Number.isFinite(v) ? '—' : `${v > 0 ? `+${v.toFixed(decimals)}` : v.toFixed(decimals)}°`;

  return (
    <div className="ds-results-page beam-lab-page">
      <EngineeringSectionHeader
        eyebrow="SPATIAL RADIATION BENCH"
        title="Beam Restoration Lab"
        description={`Evaluate far-field array synthesis for ${config.num_elements} elements @ ${(config.frequency_hz / 1e9).toFixed(0)} GHz (${config.element_spacing_lambda.toFixed(2)}λ spacing).`}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <EngineeringStatusBadge
              tone={!hasResult ? 'neutral' : isPinnActive ? 'info' : 'warning'}
              label={!hasResult ? 'Ready' : isPinnActive ? 'PINN-Cal V4 Active' : 'Analytical Fallback'}
            />
            {superMode && hasResult && (
              <EngineeringStatusBadge tone="success" label="Beam Restored" />
            )}
          </div>
        }
      />

      {/* Steering Control Toolbar */}
      <EngineeringPanel
        title="Target Steering Command (θ₀)"
        subtitle="Adjust boresight steering heading and re-synthesize far-field pattern"
        actions={<ConceptTrigger conceptKey="beamforming" label="Spatial Beamforming" />}
      >
        <EngineeringToolbar ariaLabel="Beam steering controls">
          <EngineeringInput
            id="beam-target-angle-num"
            label="Steering Angle"
            type="number"
            unit="deg"
            min={-85}
            max={85}
            step={1}
            value={targetAngle}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v) && v >= -85 && v <= 85) {
                setConfig({ target_angle_deg: v });
              }
            }}
            containerClassName="ds-field--inline"
            style={{ width: 90 }}
          />
          <div style={{ flex: '1 1 220px', minWidth: 180 }}>
            <label htmlFor="beam-target-angle" className="ds-field-label">
              Sector Scan ({fmtDeg(targetAngle, 1)})
            </label>
            <input
              id="beam-target-angle"
              aria-label="Target Steering Angle"
              type="range"
              className="beam-steering-slider"
              min={-85}
              max={85}
              step={1}
              value={targetAngle}
              onChange={(e) => setConfig({ target_angle_deg: Number(e.target.value) })}
            />
          </div>
          <ToolbarDivider />
          <EngineeringButton
            variant="primary"
            onClick={runSimulation}
            disabled={isComputing}
            aria-busy={isComputing}
          >
            {isComputing ? 'Computing Aperture…' : 'Re-Synthesize Beam Pattern'}
          </EngineeringButton>
        </EngineeringToolbar>
      </EngineeringPanel>

      {/* Status Banners */}
      {isComputing ? (
        <EngineeringLoading label="Computing Far-Field Radiation Pattern…" />
      ) : hasError ? (
        <EngineeringNotice
          tone="error"
          title="Beam Data Unavailable"
          body={simulateError || 'Simulation encountered an unexpected error.'}
          action={
            <EngineeringButton compact onClick={runSimulation}>
              Retry Simulation
            </EngineeringButton>
          }
        />
      ) : !hasResult ? (
        <EngineeringNotice
          tone="info"
          title="Ready for Beam Analysis"
          body="Run the calibration bench to generate and inspect the synthesized far-field radiation pattern."
          action={
            <EngineeringButton compact variant="primary" onClick={runSimulation}>
              Run Calibration Bench
            </EngineeringButton>
          }
        />
      ) : !isPinnActive ? (
        <EngineeringNotice
          tone="warning"
          title="PINN-Cal V4 Unavailable for This Configuration"
          body={simulationResult.pinn_compatibility_message || 'Showing Analytical Baseline and Uncalibrated patterns.'}
        />
      ) : null}

      {/* Main Plot + Side Alignment Column */}
      <div className="ds-results-grid-2-wide">
        <EngineeringPanel
          title="Far-Field Radiation Pattern P(θ)"
          subtitle="181 angular points (−90° to +90°)"
          actions={
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <EngineeringStatusBadge tone="success" label="Ideal" />
              <EngineeringStatusBadge tone="error" label="Impaired" />
              <EngineeringStatusBadge tone="warning" label="Analytical" />
              {isPinnActive && <EngineeringStatusBadge tone="info" label="PINN-Cal V4" />}
            </div>
          }
        >
          {!beam ? (
            <EngineeringEmptyState
              title="Awaiting spatial simulation data"
              description="Execute simulation to plot far-field patterns."
            />
          ) : (
            <div style={{ width: '100%', height: 370 }}>
              <Plot
                data={chartData}
                layout={layout}
                useResizeHandler
                style={{ width: '100%', height: '100%' }}
                config={{ displayModeBar: true, responsive: true }}
              />
            </div>
          )}
        </EngineeringPanel>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <EngineeringPanel
            title="Main Lobe Pointing Alignment"
            subtitle={hasResult ? activeRestoredLabel : 'Awaiting run'}
          >
            <PropertyRow label="Commanded Target (θ₀)" value={fmtDeg(targetAngle, 1)} />
            <PropertyRow label="Uncalibrated Peak" value={fmtDeg(uncalPeak)} />
            <PropertyRow
              label="Uncalibrated Pointing Error"
              value={uncalError != null ? `${Math.abs(uncalError).toFixed(2)}°` : '—'}
            />
            <PropertyRow
              label="Analytical Peak"
              value={fmtDeg(anaPeak)}
            />
            <PropertyRow
              label="PINN-Cal V4 Peak"
              value={isPinnActive ? fmtDeg(pinnPeak) : 'Unavailable'}
            />
            <PropertyRow
              label={`Restored Error (${activeRestoredLabel})`}
              value={activeRestoredError != null ? `${Math.abs(activeRestoredError).toFixed(2)}°` : '—'}
            />
          </EngineeringPanel>

          <EngineeringPanel title="Navigation Shortcuts" subtitle="Cross-workspace drilldown">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <EngineeringButton variant="secondary" onClick={() => setActiveView('calibration')}>
                Inspect Element Calibration →
              </EngineeringButton>
              <EngineeringButton onClick={() => setActiveView('simulation')}>
                View Live Array &amp; Inspector →
              </EngineeringButton>
            </div>
          </EngineeringPanel>
        </div>
      </div>

      {/* Before -> After Progression */}
      <EngineeringPanel
        title="Beam Restoration: Before → After Calibration"
        subtitle={activeRestoredLabel}
        actions={<ConceptTrigger conceptKey="beam_correlation" label="Beam Correlation" />}
      >
        <div className="ds-results-grid-2">
          <ParameterGroup title="01 · Before Calibration (Uncalibrated Hardware)" rightLabel="Impaired">
            <PropertyRow label="Beam Peak Heading" value={fmtDeg(uncalPeak, 1)} />
            <PropertyRow label="Pointing Error (Δθ)" value={uncalError != null ? `${Math.abs(uncalError).toFixed(2)}°` : '—'} />
            <PropertyRow label="Beam Correlation" value={uncalCorr != null ? `${(uncalCorr * 100).toFixed(1)}%` : '—'} />
            <PropertyRow label="Peak Sidelobe (PSLL)" value={uncalPsll != null ? `${uncalPsll.toFixed(1)} dB` : '—'} />
          </ParameterGroup>

          <ParameterGroup
            title={`02 · After Calibration (${activeRestoredLabel})`}
            rightLabel={isPinnActive ? 'PINN V4' : 'Analytical'}
          >
            <PropertyRow label="Beam Peak Heading" value={fmtDeg(activeRestoredPeak, 1)} />
            <PropertyRow label="Pointing Error (Δθ)" value={activeRestoredError != null ? `${Math.abs(activeRestoredError).toFixed(2)}°` : '—'} />
            <PropertyRow label="Beam Correlation" value={activeRestoredCorr != null ? `${(activeRestoredCorr * 100).toFixed(1)}%` : '—'} />
            <PropertyRow label="Peak Sidelobe (PSLL)" value={activeRestoredPsll != null ? `${activeRestoredPsll.toFixed(1)} dB` : '—'} />
          </ParameterGroup>
        </div>
      </EngineeringPanel>

      {/* 6-Card Beam Metric Wall */}
      <EngineeringPanel title="Beam Metric Wall" subtitle={`Active Output: ${activeRestoredLabel}`}>
        <div className="ds-results-grid-6">
          <EngineeringMetric label="Target Angle" value={fmtDeg(targetAngle, 1)} caption="Commanded θ₀" />
          <EngineeringMetric
            label={`Beam Peak (${activeRestoredLabel})`}
            value={fmtDeg(activeRestoredPeak, 2)}
            caption="Max radiation direction"
          />
          <EngineeringMetric
            label="Pointing Error"
            value={activeRestoredError != null ? Math.abs(activeRestoredError).toFixed(2) : '—'}
            unit={activeRestoredError != null ? '°' : undefined}
            tone="success"
            caption="|θ_peak − θ_target|"
          />
          <EngineeringMetric
            label="Beam Correlation"
            value={activeRestoredCorr != null ? `${(activeRestoredCorr * 100).toFixed(1)}%` : '—'}
            tone="success"
            caption="Similarity vs ideal"
          />
          <EngineeringMetric
            label="3 dB Beamwidth"
            value={activeRestoredHpbw != null ? activeRestoredHpbw.toFixed(2) : '—'}
            unit={activeRestoredHpbw != null ? '°' : undefined}
            caption="Main lobe HPBW"
          />
          <EngineeringMetric
            label="Peak Sidelobe (PSLL)"
            value={activeRestoredPsll != null ? activeRestoredPsll.toFixed(1) : '—'}
            unit={activeRestoredPsll != null ? 'dB' : undefined}
            caption="Sidelobe suppression"
          />
        </div>
      </EngineeringPanel>

      {/* Method Comparison Table */}
      <EngineeringPanel
        title="Far-Field Method Comparison"
        subtitle="Uncalibrated vs Analytical Baseline vs PINN-Cal V4"
        actions={<ConceptTrigger conceptKey="analytical_baseline" label="Physics Baseline" />}
      >
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Radiation Metric</th>
                <th className="ds-trace-label-uncal">Uncalibrated</th>
                <th className="ds-trace-label-ana">Analytical Baseline</th>
                <th className="ds-trace-label-pinn">PINN-Cal V4</th>
                <th>Engineering Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Beam Peak Angle</strong></td>
                <td className="ds-table-num">{uncalPeak != null ? `${uncalPeak.toFixed(2)}°` : '—'}</td>
                <td className="ds-table-num">{anaPeak != null ? `${anaPeak.toFixed(2)}°` : '—'}</td>
                <td className="ds-table-num">{isPinnActive && pinnPeak != null ? `${pinnPeak.toFixed(2)}°` : 'Unavailable'}</td>
                <td>Computed maximum radiation direction</td>
              </tr>
              <tr>
                <td><strong>Pointing Error (Δθ)</strong></td>
                <td className="ds-table-num">{uncalError != null ? `${Math.abs(uncalError).toFixed(2)}°` : '—'}</td>
                <td className="ds-table-num">{anaError != null ? `${Math.abs(anaError).toFixed(2)}°` : '—'}</td>
                <td className="ds-table-num">{isPinnActive && pinnError != null ? `${Math.abs(pinnError).toFixed(2)}°` : 'Unavailable'}</td>
                <td>Angular shift from target heading</td>
              </tr>
              <tr>
                <td><strong>Beam Correlation</strong></td>
                <td className="ds-table-num">{uncalCorr != null ? `${(uncalCorr * 100).toFixed(1)}%` : '—'}</td>
                <td className="ds-table-num">{anaCorr != null ? `${(anaCorr * 100).toFixed(1)}%` : '—'}</td>
                <td className="ds-table-num">{isPinnActive && pinnCorr != null ? `${(pinnCorr * 100).toFixed(1)}%` : 'Unavailable'}</td>
                <td>Pattern similarity vs ideal synthesized beam</td>
              </tr>
              <tr>
                <td><strong>3 dB Beamwidth (HPBW)</strong></td>
                <td className="ds-table-num">{uncalHpbw != null ? `${uncalHpbw.toFixed(2)}°` : '—'}</td>
                <td className="ds-table-num">{anaHpbw != null ? `${anaHpbw.toFixed(2)}°` : '—'}</td>
                <td className="ds-table-num">{isPinnActive && pinnHpbw != null ? `${pinnHpbw.toFixed(2)}°` : 'Unavailable'}</td>
                <td>Main lobe angular width at −3 dB point</td>
              </tr>
              <tr>
                <td><strong>Peak Sidelobe Level (PSLL)</strong></td>
                <td className="ds-table-num">{uncalPsll != null ? `${uncalPsll.toFixed(1)} dB` : '—'}</td>
                <td className="ds-table-num">{anaPsll != null ? `${anaPsll.toFixed(1)} dB` : '—'}</td>
                <td className="ds-table-num">{isPinnActive && pinnPsll != null ? `${pinnPsll.toFixed(1)} dB` : 'Unavailable'}</td>
                <td>First adjacent sidelobe suppression ratio</td>
              </tr>
            </tbody>
          </table>
        </div>
      </EngineeringPanel>
    </div>
  );
};
