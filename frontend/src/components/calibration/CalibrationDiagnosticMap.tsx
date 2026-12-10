import React from 'react';
import { AsyncPlot as Plot } from '../common/AsyncPlot';
import type { CalibrationExplorerMetric } from '../../store/appStore';
import type { ElementState } from '../../types/api';
import {
  EngineeringEmptyState,
  EngineeringMetric,
  EngineeringPanel,
  EngineeringSelect,
} from '../ui';
import { METRIC_OPTIONS, getElementMetricValue } from './calibrationUtils';

export interface CalibrationDiagnosticMapProps {
  elements: ElementState[] | undefined;
  numElements: number;
  activeIdx: number;
  pinnActive: boolean;
  calibrationMetric: CalibrationExplorerMetric;
  onSelectMetric: (metric: CalibrationExplorerMetric) => void;
  onSelectElement: (index: number) => void;
  currentMetricDef: { id: CalibrationExplorerMetric; label: string; unit: string; description: string };
  stats: {
    mean: number | null;
    std: number | null;
    maxAbs: number | null;
    values: Array<number | null>;
  };
  histData: Array<{
    x: number[];
    type: 'histogram';
    marker: { color: string; line: { color: string; width: number } };
    nbinsx: number;
    hovertemplate: string;
  }>;
  histLayout: Record<string, unknown>;
}

export const CalibrationDiagnosticMap: React.FC<CalibrationDiagnosticMapProps> = ({
  elements,
  numElements,
  activeIdx,
  pinnActive,
  calibrationMetric,
  onSelectMetric,
  onSelectElement,
  currentMetricDef,
  stats,
  histData,
  histLayout,
}) => (
  <div className="ds-results-grid-2-wide">
    <EngineeringPanel
      title={`${numElements}-Element Diagnostic Map`}
      subtitle={currentMetricDef.description}
      actions={
        <EngineeringSelect
          label="Diagnostic Metric"
          aria-label="Diagnostic Metric"
          options={METRIC_OPTIONS.map((opt) => ({ value: opt.id, label: opt.label }))}
          value={calibrationMetric}
          onChange={(e) => onSelectMetric(e.target.value as CalibrationExplorerMetric)}
          style={{ height: 26, fontSize: 11 }}
        />
      }
    >
      {!elements ? (
        <EngineeringEmptyState title="Awaiting simulation" description="Run simulation to populate element heatmap." />
      ) : (
        <div>
          <div className="ds-element-map-grid">
            {elements.map((elem, idx) => {
              const val = getElementMetricValue(elem, calibrationMetric, pinnActive);
              const isSelected = activeIdx === idx;
              const maxVal = Math.max(stats.maxAbs ?? 0, 1e-4);
              const ratio = val !== null ? Math.max(-1, Math.min(1, val / maxVal)) : 0;

              let bg: string | undefined;
              if (val !== null && ratio > 0.05) {
                bg = `rgba(40, 95, 145, ${0.12 + 0.55 * ratio})`;
              } else if (val !== null && ratio < -0.05) {
                bg = `rgba(184, 58, 58, ${0.12 + 0.55 * Math.abs(ratio)})`;
              }

              return (
                <button
                  type="button"
                  key={idx}
                  onClick={() => onSelectElement(idx)}
                  className={`ds-element-cell ${isSelected ? 'is-selected' : ''}`}
                  style={bg ? { backgroundColor: bg } : undefined}
                  title={
                    val !== null
                      ? `Element #${idx + 1}: ${val.toFixed(2)} ${currentMetricDef.unit}`
                      : `Element #${idx + 1}: Unavailable`
                  }
                >
                  <div className="ds-element-cell-idx">#{idx + 1}</div>
                  <div className="ds-element-cell-val">
                    {val === null ? '—' : val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1)}
                  </div>
                </button>
              );
            })}
          </div>
          {stats.maxAbs !== null && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 11, color: 'var(--ds-text-secondary)' }}>
              <span className="ds-num">−{stats.maxAbs.toFixed(1)} {currentMetricDef.unit}</span>
              <span>Amplitude/Phase Deviation Scale</span>
              <span className="ds-num">+{stats.maxAbs.toFixed(1)} {currentMetricDef.unit}</span>
            </div>
          )}
        </div>
      )}
    </EngineeringPanel>

    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
      <EngineeringPanel title="Population Statistics" subtitle="Active diagnostic metric across elements">
        <div className="ds-results-grid-3">
          <EngineeringMetric
            label="Sample Mean (μ)"
            value={stats.mean === null ? '—' : stats.mean > 0 ? `+${stats.mean.toFixed(2)}` : stats.mean.toFixed(2)}
            unit={stats.mean !== null ? currentMetricDef.unit : undefined}
          />
          <EngineeringMetric
            label="Std Dev (σ)"
            value={stats.std === null ? '—' : stats.std.toFixed(2)}
            unit={stats.std !== null ? currentMetricDef.unit : undefined}
          />
          <EngineeringMetric
            label="Max |Deviation|"
            value={stats.maxAbs === null ? '—' : stats.maxAbs.toFixed(2)}
            unit={stats.maxAbs !== null ? currentMetricDef.unit : undefined}
            tone="warning"
          />
        </div>
      </EngineeringPanel>

      <EngineeringPanel title="Error Distribution Histogram" subtitle="Frequency distribution across array">
        {histData.length === 0 ? (
          <EngineeringEmptyState
            title={elements ? 'Metric Unavailable' : 'Awaiting simulation'}
            description={elements ? 'PINN estimates are unavailable for this realization.' : 'Run calibration to inspect distribution.'}
          />
        ) : (
          <div style={{ height: 220, width: '100%' }}>
            <Plot
              data={histData}
              layout={histLayout}
              useResizeHandler
              style={{ width: '100%', height: '100%' }}
              config={{ displayModeBar: false, responsive: true }}
            />
          </div>
        )}
      </EngineeringPanel>
    </div>
  </div>
);
