import React from 'react';
import { useAppStore } from '../../store/appStore';
import { getRuntimeTelemetrySummary } from '../../utils/runtimeStatus';

/**
 * 26px Engineering Workbench Bottom Status Bar.
 * Reads exclusively from existing Zustand store state via shared runtime status helpers.
 */
export const BottomStatusBar: React.FC = () => {
  const {
    health,
    systemStatus,
    modelStatus,
    simulateState,
    simulationResult,
    selectedElement,
    config,
  } = useAppStore();

  const telemetry = getRuntimeTelemetrySummary(health, systemStatus, modelStatus);

  const modelDotClass = telemetry.modelLoaded
    ? 'ds-statusbar-dot--ok'
    : health !== null || modelStatus !== null
      ? 'ds-statusbar-dot--warn'
      : '';

  let simLabel = 'Ready (Idle)';
  let simDotClass = '';
  if (simulateState === 'computing') {
    simLabel = 'Computing…';
    simDotClass = 'ds-statusbar-dot--warn';
  } else if (simulateState === 'error') {
    simLabel = 'Fault';
    simDotClass = 'ds-statusbar-dot--error';
  } else if (simulateState === 'success') {
    simLabel = simulationResult?.pinn_available ? 'Complete (PINN V4)' : 'Complete (Analytical Fallback)';
    simDotClass = simulationResult?.pinn_available ? 'ds-statusbar-dot--ok' : 'ds-statusbar-dot--warn';
  }

  const elementLabel =
    selectedElement !== null ? `#${selectedElement + 1} / ${config.num_elements}` : 'None';

  return (
    <footer
      className="ds-shell-statusbar"
      role="contentinfo"
      aria-label="Simulation Workbench Status Bar"
    >
      <div className="ds-statusbar-group">
        <span className="ds-statusbar-item">
          <span
            className={`ds-statusbar-dot ${telemetry.backendOnline ? 'ds-statusbar-dot--ok' : 'ds-statusbar-dot--error'}`.trim()}
            aria-hidden="true"
          />
          <span>Backend:</span>
          <span className="ds-statusbar-val">{telemetry.backendTitleLabel}</span>
        </span>

        <span className="ds-shell-divider" aria-hidden="true" />

        <span className="ds-statusbar-item">
          <span className={`ds-statusbar-dot ${modelDotClass}`.trim()} aria-hidden="true" />
          <span>Model:</span>
          <span className="ds-statusbar-val">{telemetry.modelSummaryLabel}</span>
        </span>
      </div>

      <div className="ds-statusbar-group">
        <span className="ds-statusbar-item">
          <span className={`ds-statusbar-dot ${simDotClass}`.trim()} aria-hidden="true" />
          <span>Sim:</span>
          <span className="ds-statusbar-val">{simLabel}</span>
        </span>

        <span className="ds-shell-divider" aria-hidden="true" />

        <span className="ds-statusbar-item">
          <span>Selected Element:</span>
          <span className="ds-statusbar-val">{elementLabel}</span>
        </span>
      </div>
    </footer>
  );
};

export default BottomStatusBar;
