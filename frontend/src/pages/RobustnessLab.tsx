import React, { useState } from 'react';
import { AsyncPlot as Plot } from '../components/common/AsyncPlot';
import { useAppStore } from '../store/appStore';
import type { SweepType, RobustnessPoint } from '../types/api';
import { ConceptTrigger } from '../components/common/ConceptExplainer';
import {
  EngineeringButton,
  EngineeringEmptyState,
  EngineeringInput,
  EngineeringLoading,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringSectionHeader,
  EngineeringSelect,
  EngineeringStatusBadge,
} from '../components/ui';
import { getPlotlyThemeTokens } from '../utils/plotlyTheme';

interface SweepMeta {
  value: SweepType;
  label: string;
  unit: string;
  name: string;
  levels: number[];
  description: string;
  category: string;
}

const SWEEP_OPTIONS: SweepMeta[] = [
  {
    value: 'snr',
    name: 'Signal-to-Noise Ratio (SNR) Sweep',
    label: 'SNR Sweep (40 dB → 10 dB)',
    unit: 'dB',
    levels: [40, 30, 20, 15, 10],
    description:
      'Evaluates calibration resilience as receiver thermal noise increases from pristine laboratory conditions (40 dB) down to severe noise (10 dB).',
    category: 'NOISE STRESS',
  },
  {
    value: 'coupling',
    name: 'Coupling Uncertainty (ΔZ) Sweep',
    label: 'Coupling Mismatch Sweep (0% → 50%)',
    unit: 'fraction',
    levels: [0, 0.1, 0.2, 0.3, 0.5],
    description:
      'Tests tolerance to hidden mutual impedance variations from nominal model Z across 0% to 50% mismatch.',
    category: 'COUPLING STRESS',
  },
  {
    value: 'steering',
    name: 'Steering Sector Scan Sweep',
    label: 'Steering Sector Sweep (−50° → +50°)',
    unit: '°',
    levels: [-50, -30, -10, 10, 30, 50],
    description:
      'Measures angular consistency and aperture calibration accuracy across wide scan sectors from −50° to +50°.',
    category: 'GEOMETRY STRESS',
  },
];

const NUM_SAMPLES_OPTIONS = [20, 50, 100, 200];

function formatLevel(level: number, sweep: string, decimal = false): string {
  if (sweep === 'coupling') return `±${(level * 100).toFixed(0)}%`;
  if (sweep === 'steering') {
    const val = decimal ? level.toFixed(1) : String(level);
    return level > 0 ? `+${val}°` : `${val}°`;
  }
  return `${decimal ? level.toFixed(1) : level} dB`;
}

export const RobustnessLab: React.FC = () => {
  const { robustnessResult, robustnessState, robustnessError, runRobustness, superMode, theme } = useAppStore();
  const pt = getPlotlyThemeTokens(theme);
  const [sweepType, setSweepType] = useState<SweepType>('snr');
  const [numSamples, setNumSamples] = useState(50);
  const [seed, setSeed] = useState(4200);
  const [lastRunParams, setLastRunParams] = useState<{
    sweep_type: SweepType;
    num_samples: number;
    seed: number;
  } | null>(null);

  const isComputing = robustnessState === 'computing';
  const hasResult = !!robustnessResult && robustnessState === 'success';
  const hasError = robustnessState === 'error' || !!robustnessError;

  const handleRun = () => {
    setLastRunParams({ sweep_type: sweepType, num_samples: numSamples, seed });
    runRobustness({ sweep_type: sweepType, num_samples: numSamples, seed });
  };

  const currentSweepMeta = SWEEP_OPTIONS.find((o) => o.value === sweepType) ?? SWEEP_OPTIONS[0];
  const result = robustnessResult;

  // Bind charts, table headers, and level labels strictly to the ACTUAL returned sweep_type
  const resultSweepMeta =
    (result && SWEEP_OPTIONS.find((o) => o.value === result.sweep_type)) ?? currentSweepMeta;

  const isStale = Boolean(
    result &&
      robustnessState !== 'computing' &&
      (result.sweep_type !== sweepType ||
        (lastRunParams !== null &&
          (lastRunParams.num_samples !== numSamples || lastRunParams.seed !== seed))),
  );

  const effectiveResultSamples =
    lastRunParams && result && lastRunParams.sweep_type === result.sweep_type
      ? lastRunParams.num_samples
      : null;

  const pinnActiveInResult = Boolean(result && result.pinn_available);

  const anaNmseTrace = result
    ? {
        x: result.points.map((p: RobustnessPoint) => p.level),
        y: result.points.map((p: RobustnessPoint) => p.analytical_nmse_db),
        type: 'scatter' as const,
        mode: 'lines+markers' as const,
        name: 'Analytical Baseline',
        line: { color: '#B7791F', width: 2.2 },
        marker: { size: 6, color: '#B7791F' },
        hovertemplate: `<b>Analytical Baseline</b><br>${resultSweepMeta.name}: %{x} ${resultSweepMeta.unit}<br>NMSE: %{y:.2f} dB<extra></extra>`,
      }
    : null;

  const pinnNmseTrace =
    result && pinnActiveInResult
      ? {
          x: result.points.map((p: RobustnessPoint) => p.level),
          y: result.points.map((p: RobustnessPoint) => p.pinn_nmse_db ?? null),
          type: 'scatter' as const,
          mode: 'lines+markers' as const,
          name: 'PINN-Cal V4',
          line: { color: '#285F91', width: 2.5 },
          marker: { size: 6, color: '#285F91' },
          hovertemplate: `<b>PINN-Cal V4</b><br>${resultSweepMeta.name}: %{x} ${resultSweepMeta.unit}<br>NMSE: %{y:.2f} dB<extra></extra>`,
        }
      : null;

  const phaseAnaTrace = result
    ? {
        x: result.points.map((p: RobustnessPoint) => p.level),
        y: result.points.map((p: RobustnessPoint) => p.analytical_phase_error_deg),
        type: 'scatter' as const,
        mode: 'lines+markers' as const,
        name: 'Analytical Baseline',
        line: { color: '#B7791F', width: 2.2 },
        marker: { size: 6, color: '#B7791F' },
        hovertemplate: `<b>Analytical Baseline</b><br>${resultSweepMeta.name}: %{x} ${resultSweepMeta.unit}<br>Phase Error: %{y:.2f}°<extra></extra>`,
      }
    : null;

  const phasePinnTrace =
    result && pinnActiveInResult
      ? {
          x: result.points.map((p: RobustnessPoint) => p.level),
          y: result.points.map((p: RobustnessPoint) => p.pinn_phase_error_deg ?? null),
          type: 'scatter' as const,
          mode: 'lines+markers' as const,
          name: 'PINN-Cal V4',
          line: { color: '#285F91', width: 2.4 },
          marker: { size: 6, color: '#285F91' },
          hovertemplate: `<b>PINN-Cal V4</b><br>${resultSweepMeta.name}: %{x} ${resultSweepMeta.unit}<br>Phase Error: %{y:.2f}°<extra></extra>`,
        }
      : null;

  const plotLayout = (yTitle: string) => ({
    margin: { t: 28, r: 20, b: 82, l: 55 },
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
      title: { text: `${resultSweepMeta.name} (${resultSweepMeta.unit})`, font: { size: 11 } },
      gridcolor: pt.gridColor,
      zerolinecolor: pt.zeroLineColor,
      tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
      autorange: resultSweepMeta.value === 'snr' ? ('reversed' as const) : true,
    },
    yaxis: {
      title: { text: yTitle, font: { size: 11 } },
      gridcolor: pt.gridColor,
      zerolinecolor: pt.zeroLineColor,
      tickfont: { size: 10, family: "'JetBrains Mono', monospace" },
    },
    hovermode: 'x unified' as const,
  });

  return (
    <div className="ds-results-page robustness-lab-page">
      <EngineeringSectionHeader
        eyebrow="MONTE CARLO STRESS ANALYSIS"
        title="Robustness Lab"
        description="Stress-test PINN-Cal V4 against the Analytical Baseline using fresh realizations across SNR, mutual coupling uncertainty, and sector steering sweeps."
        actions={
          <EngineeringStatusBadge
            tone={isComputing ? 'info' : isStale ? 'warning' : hasResult ? 'success' : 'neutral'}
            label={
              isComputing
                ? 'Running Sweep'
                : isStale
                ? 'Stale Results'
                : hasResult
                ? 'Results Current'
                : 'Idle'
            }
          />
        }
      />

      {/* Experiment Configuration */}
      <EngineeringPanel
        title="Monte Carlo Experiment Configuration"
        subtitle="64 Elements · 28 GHz · 0.5λ · δ=0.15 · α=0.50"
        actions={<ConceptTrigger conceptKey="nmse" label="NMSE Definition" />}
      >
        <div className="ds-results-grid-4">
          <EngineeringSelect
            id="ctrl-sweep-type"
            label="Sweep Parameter"
            options={SWEEP_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            value={sweepType}
            onChange={(e) => setSweepType(e.target.value as SweepType)}
            disabled={isComputing}
            hint="Operating stress domain"
          />
          <EngineeringSelect
            id="ctrl-num-samples"
            label="Samples / Level"
            options={NUM_SAMPLES_OPTIONS.map((n) => ({ value: String(n), label: `${n} realizations` }))}
            value={String(numSamples)}
            onChange={(e) => setNumSamples(Number(e.target.value))}
            disabled={isComputing}
            hint="Statistical sample depth"
          />
          <EngineeringInput
            id="ctrl-seed"
            label="Random Seed"
            type="number"
            unit="int"
            min={0}
            value={seed}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v) && v >= 0) setSeed(Math.round(v));
            }}
            disabled={isComputing}
            hint="Monte Carlo noise seed"
          />
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <EngineeringButton
              id="btn-run-robustness"
              variant="primary"
              onClick={handleRun}
              disabled={isComputing}
              aria-busy={isComputing}
              style={{ width: '100%' }}
            >
              {isComputing
                ? 'Running Monte Carlo…'
                : hasResult
                ? superMode
                  ? '★ Re-Run Experiment'
                  : 'Re-Run Experiment'
                : 'Start Monte Carlo Experiment'}
            </EngineeringButton>
          </div>
        </div>

        <EngineeringNotice
          tone="info"
          title={`${currentSweepMeta.category}: ${currentSweepMeta.name}`}
          body={currentSweepMeta.description}
          className=""
        />
      </EngineeringPanel>

      {/* Execution / Freshness / Stale State Banners */}
      {isComputing ? (
        <EngineeringLoading
          label="Monte Carlo Sweep Executing"
          detail={`Evaluating Analytical Baseline vs. PINN-Cal V4 across ${currentSweepMeta.levels.length} levels (${numSamples} samples/level)...`}
        />
      ) : hasError ? (
        <EngineeringNotice
          tone="error"
          title="Robustness Data Unavailable"
          body={robustnessError || 'Evaluation encountered an unexpected backend error.'}
          action={
            <EngineeringButton compact onClick={handleRun}>
              Retry Experiment
            </EngineeringButton>
          }
        />
      ) : !result ? (
        <EngineeringNotice
          tone="info"
          title="Ready for Stress Test"
          body="Select a sweep parameter above and click Start Monte Carlo Experiment."
          action={<ConceptTrigger conceptKey="snr" label="Noise Model Guide" />}
        />
      ) : isStale ? (
        <EngineeringNotice
          tone="warning"
          title="Stale Monte Carlo Results"
          body={`Displayed data below was computed for ${resultSweepMeta.name}${lastRunParams ? ` (${lastRunParams.num_samples} samples/level, seed ${lastRunParams.seed})` : ''}. Input configuration has changed — re-run to refresh.`}
          action={
            <EngineeringButton compact variant="primary" onClick={handleRun}>
              Run With New Settings
            </EngineeringButton>
          }
        />
      ) : (
        <EngineeringNotice
          tone={pinnActiveInResult ? 'success' : 'warning'}
          title={
            pinnActiveInResult
              ? `Fresh Live Monte Carlo Result · ${resultSweepMeta.name}`
              : `Fresh Live Result (PINN Unavailable) · ${resultSweepMeta.name}`
          }
          body={`Evaluated ${effectiveResultSamples ?? numSamples} realizations/level across ${result.points.length} levels (Seed ${lastRunParams?.seed ?? seed}).`}
        />
      )}

      {/* Experiment Level Roadmap (matched cleanly to actual result sweep when populated, or planned levels otherwise) */}
      <EngineeringPanel
        title="Experiment Level Roadmap"
        subtitle={
          result
            ? `Showing ${resultSweepMeta.name} (${resultSweepMeta.unit})`
            : `Planned levels for ${currentSweepMeta.name} (${currentSweepMeta.unit})`
        }
      >
        <div className="ds-roadmap-grid">
          {(result ? result.points.map((p) => p.level) : currentSweepMeta.levels).map((lvl, idx) => {
            const activeMeta = result ? resultSweepMeta : currentSweepMeta;
            const pt = result?.points.find((p) => Math.abs(p.level - lvl) < 1e-4);
            return (
              <div key={lvl} className="ds-roadmap-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                    LEVEL {idx + 1}
                  </span>
                  <strong className="ds-num" style={{ fontSize: 12 }}>
                    {formatLevel(lvl, activeMeta.value)}
                  </strong>
                </div>
                <div style={{ fontSize: 11, color: 'var(--ds-text-secondary)' }}>
                  Analytical:{' '}
                  <strong className="ds-num ds-trace-label-ana">
                    {pt ? `${pt.analytical_nmse_db.toFixed(2)} dB` : '—'}
                  </strong>
                </div>
                <div style={{ fontSize: 11, color: 'var(--ds-text-secondary)' }}>
                  PINN-Cal V4:{' '}
                  <strong className="ds-num ds-trace-label-pinn">
                    {pinnActiveInResult && pt?.pinn_nmse_db != null
                      ? `${pt.pinn_nmse_db.toFixed(2)} dB`
                      : result && !pinnActiveInResult
                      ? 'Unavailable'
                      : '—'}
                  </strong>
                </div>
              </div>
            );
          })}
        </div>
      </EngineeringPanel>

      {/* Side-by-Side Plots (labeled strictly from resultSweepMeta) */}
      <div className="ds-results-grid-2">
        <EngineeringPanel
          title={`Calibration Accuracy: NMSE vs ${result ? resultSweepMeta.name : currentSweepMeta.name}`}
          subtitle="Normalized MSE (dB) · Lower is better"
          actions={isStale ? <EngineeringStatusBadge tone="warning" label="Stale" /> : undefined}
        >
          {!result ? (
            <EngineeringEmptyState title="No NMSE Curves Yet" description="Run experiment to generate NMSE vs stress level plot." />
          ) : (
            <div style={{ width: '100%', height: 290 }}>
              <Plot
                data={[anaNmseTrace, pinnNmseTrace].filter(Boolean) as Array<Record<string, unknown>>}
                layout={plotLayout('NMSE (dB)')}
                useResizeHandler
                style={{ width: '100%', height: '100%' }}
                config={{ displayModeBar: false, responsive: true }}
              />
            </div>
          )}
        </EngineeringPanel>

        <EngineeringPanel
          title={`Mean Phase Error vs ${result ? resultSweepMeta.name : currentSweepMeta.name}`}
          subtitle="Mean absolute transceiver phase error (°)"
          actions={isStale ? <EngineeringStatusBadge tone="warning" label="Stale" /> : undefined}
        >
          {!result ? (
            <EngineeringEmptyState title="No Phase Error Curves Yet" description="Run experiment to generate phase error plot." />
          ) : (
            <div style={{ width: '100%', height: 290 }}>
              <Plot
                data={[phaseAnaTrace, phasePinnTrace].filter(Boolean) as Array<Record<string, unknown>>}
                layout={plotLayout('Phase Error (°)')}
                useResizeHandler
                style={{ width: '100%', height: '100%' }}
                config={{ displayModeBar: false, responsive: true }}
              />
            </div>
          )}
        </EngineeringPanel>
      </div>

      {/* Tabulated Results Table */}
      <EngineeringPanel
        title="Tabulated Monte Carlo Evaluation Data"
        subtitle={
          result
            ? `${resultSweepMeta.name} · ${result.points.length} evaluated levels`
            : 'Sample-averaged aggregate metrics'
        }
        actions={
          result ? (
            <EngineeringStatusBadge
              tone={isStale ? 'warning' : pinnActiveInResult ? 'info' : 'warning'}
              label={
                isStale
                  ? `Showing ${resultSweepMeta.value.toUpperCase()} (Stale)`
                  : pinnActiveInResult
                  ? 'PINN V4 + Analytical'
                  : 'PINN Unavailable'
              }
            />
          ) : undefined
        }
      >
        {!result ? (
          <EngineeringEmptyState title="Awaiting Execution" description="Run Monte Carlo experiment to populate evaluation table." />
        ) : (
          <div className="ds-table-wrap">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Level ({resultSweepMeta.unit})</th>
                  <th className="ds-trace-label-ana">Analytical NMSE</th>
                  <th className="ds-trace-label-ana">Analytical Phase</th>
                  <th className="ds-trace-label-ana">Analytical Gain</th>
                  <th className="ds-trace-label-ana">Analytical Rel</th>
                  <th className="ds-trace-label-pinn">PINN-Cal V4 NMSE</th>
                  <th className="ds-trace-label-pinn">PINN Phase</th>
                  <th className="ds-trace-label-pinn">PINN Gain</th>
                  <th className="ds-trace-label-pinn">PINN Rel</th>
                </tr>
              </thead>
              <tbody>
                {result.points.map((p: RobustnessPoint) => (
                  <tr key={p.level}>
                    <td className="ds-table-num">{formatLevel(p.level, resultSweepMeta.value, true)}</td>
                    <td className="ds-table-num">{p.analytical_nmse_db.toFixed(3)} dB</td>
                    <td className="ds-table-num">{p.analytical_phase_error_deg.toFixed(2)}°</td>
                    <td className="ds-table-num">{p.analytical_gain_error_db.toFixed(2)} dB</td>
                    <td className="ds-table-num">{p.analytical_relative_error_pct.toFixed(2)}%</td>
                    <td className="ds-table-num">
                      {pinnActiveInResult && p.pinn_nmse_db != null ? `${p.pinn_nmse_db.toFixed(3)} dB` : 'Unavailable'}
                    </td>
                    <td className="ds-table-num">
                      {pinnActiveInResult && p.pinn_phase_error_deg != null ? `${p.pinn_phase_error_deg.toFixed(2)}°` : '—'}
                    </td>
                    <td className="ds-table-num">
                      {pinnActiveInResult && p.pinn_gain_error_db != null ? `${p.pinn_gain_error_db.toFixed(2)} dB` : '—'}
                    </td>
                    <td className="ds-table-num">
                      {pinnActiveInResult && p.pinn_relative_error_pct != null ? `${p.pinn_relative_error_pct.toFixed(2)}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </EngineeringPanel>

      {/* Distinction Footer: Fresh Monte Carlo vs Frozen Holdout Benchmark */}
      <EngineeringNotice
        tone="info"
        title="Distinction: Fresh Live Monte Carlo vs Frozen Blind Holdout"
        body="All charts and table entries above come strictly from the active live Monte Carlo backend run. They are independent of the frozen Step 64 blind holdout reference benchmark (5,000 samples across 10 conditions, NMSE = −14.81 dB)."
      />
    </div>
  );
};
