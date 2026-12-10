import React, { useEffect, useState } from 'react';
import { WorkflowPipeline } from '../components/workflow/WorkflowPipeline';
import { AntennaArray } from '../components/array/AntennaArray';
import { ControlPanel } from '../components/controls/ControlPanel';
import { PinnDetectorFlow } from '../components/array/PinnDetectorFlow';
import { CalibrationFlow } from '../components/array/CalibrationFlow';
import { ElementInspector } from '../components/array/ElementInspector';
import { BeforeAfterView } from '../components/charts/BeforeAfterView';
import { CalibrationPanel } from '../components/charts/CalibrationPanel';
import { ElementAnalysisChart } from '../components/charts/ElementAnalysisChart';
import { SimulationStory } from '../components/common/SimulationStory';
import { FrankyGuide } from '../components/common/FrankyGuide';
import { StarCelebration } from '../components/common/StarCelebration';
import {
  EngineeringButton,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringSectionHeader,
  EngineeringStatusBadge,
  EngineeringToolbar,
  FrankyMascot,
  ToolbarDivider,
} from '../components/ui';
import type { FrankyExpression } from '../components/ui';
import { useAppStore } from '../store/appStore';

export const Dashboard: React.FC = () => {
  const {
    simulationResult,
    simulateState,
    simulateError,
    runSimulation,
    resetConfig,
    config,
    selectedElement,
  } = useAppStore();

  const [isInspectorOpenNarrow, setIsInspectorOpenNarrow] = useState(true);

  useEffect(() => {
    if (!simulationResult && simulateState === 'idle') {
      runSimulation();
    }
  }, []);

  const isComputing = simulateState === 'computing';
  const isPinnActive = simulationResult?.pinn_available === true;

  let statusTone: 'neutral' | 'warning' | 'success' | 'error' | 'info' = 'neutral';
  let statusLabel = 'Awaiting Simulation';
  let frankyExpr: FrankyExpression = 'ready';
  let frankyText = 'Ready — configure array parameters or run calibration.';

  if (isComputing) {
    statusTone = 'info';
    statusLabel = 'Computing Simulation…';
    frankyExpr = 'computing';
    frankyText = 'Executing physics solver and PINN-Cal V4 inference…';
  } else if (simulateState === 'error') {
    statusTone = 'error';
    statusLabel = 'Simulation Fault';
    frankyExpr = 'error';
    frankyText = 'Simulation failed — check parameters or backend health.';
  } else if (simulateState === 'success' && simulationResult) {
    statusTone = isPinnActive ? 'success' : 'warning';
    statusLabel = isPinnActive ? 'Complete · PINN V4' : 'Complete · Analytical Fallback';
    frankyExpr = isPinnActive ? 'complete' : 'warning';
    frankyText = isPinnActive
      ? '64-element calibration complete. Inspect any element in the Element Inspector.'
      : 'PINN unavailable for this configuration; analytical baseline shown.';
  }

  return (
    <div className="ds-sim-workspace">
      {/* Compact Workbench Header + Command Toolbar */}
      <EngineeringSectionHeader
        eyebrow="SIMULATION WORKBENCH"
        title="Live Array & Inspector"
        description={`${config.num_elements}-element ULA at ${(config.frequency_hz / 1e9).toFixed(0)} GHz (${config.element_spacing_lambda.toFixed(2)}λ spacing), target ${config.target_angle_deg > 0 ? `+${config.target_angle_deg}` : config.target_angle_deg}°`}
        actions={
          <EngineeringStatusBadge tone={statusTone} label={statusLabel} />
        }
      />

      <EngineeringToolbar ariaLabel="Main simulation workspace commands" className="ds-sim-toolbar">
        <div className="ds-sim-toolbar-group">
          <EngineeringButton
            variant="primary"
            compact
            onClick={runSimulation}
            disabled={isComputing}
            aria-busy={isComputing}
          >
            {isComputing ? 'Computing…' : 'Run Simulation'}
          </EngineeringButton>
          <EngineeringButton
            variant="default"
            compact
            onClick={resetConfig}
            disabled={isComputing}
          >
            Reset Defaults
          </EngineeringButton>
          <ToolbarDivider />
          <span className="ds-field-hint">
            Selected Element:{' '}
            <strong className="ds-num">
              {selectedElement !== null ? `#${selectedElement + 1}` : 'None'}
            </strong>
          </span>
        </div>

        <div className="ds-sim-toolbar-group">
          <div className="ds-sim-inspector-toggle-row">
            <EngineeringButton
              variant="secondary"
              compact
              onClick={() => setIsInspectorOpenNarrow((prev) => !prev)}
              aria-expanded={isInspectorOpenNarrow}
            >
              {isInspectorOpenNarrow ? 'Hide Element Inspector' : 'Show Element Inspector'}
            </EngineeringButton>
          </div>
          <FrankyMascot
            expression={frankyExpr}
            size="sm"
            placement="workspace"
            message={frankyText}
          />
        </div>
      </EngineeringToolbar>

      {/* Optional Super Mode Assistant & Toast (preserved) */}
      <FrankyGuide />
      <StarCelebration />

      {/* Simulation Computation Error Alert */}
      {simulateError && (
        <EngineeringNotice
          tone="error"
          title="Simulation Computation Error"
          body={simulateError}
        />
      )}

      {/* PART A (Live Array Aperture) + PART B (Docked Right Element Inspector) */}
      <div className="ds-sim-grid">
        <div className="ds-sim-main">
          <section id="section-simulation" aria-label="Live 64-Element Uniform Linear Array Experience">
            <AntennaArray />
          </section>
        </div>

        <aside
          className={`ds-sim-inspector ${!isInspectorOpenNarrow ? 'is-collapsed' : ''}`.trim()}
          aria-label="Docked Element Inspector"
        >
          <ElementInspector />
        </aside>
      </div>

      {/* Full-Width Simulation Parameter Controls (eliminates right-column blank gutter) */}
      <ControlPanel />

      {/* Pipeline Status Strip */}
      <WorkflowPipeline />

      {/* PART C: PINN-Cal V4 Three-Stage Diagnostic Decomposition */}
      <PinnDetectorFlow />

      {/* Element Compensation Lifecycle */}
      <section id="section-calibration" aria-label="Transceiver Inverse Compensation">
        <CalibrationFlow />
      </section>

      {/* Beam Restoration & Verification Results */}
      <section id="section-beam" aria-label="Beam Restoration">
        <EngineeringPanel
          title="Far-Field Beam Restoration"
          subtitle="Before vs. After Spatial Pattern"
        >
          <BeforeAfterView />
        </EngineeringPanel>
      </section>

      <section id="section-robustness" aria-label="Verification and Scientific Analysis">
        <div className="ds-sim-results-grid">
          <CalibrationPanel />
          <ElementAnalysisChart />
        </div>
        <div style={{ marginTop: 16 }}>
          <SimulationStory />
        </div>
      </section>
    </div>
  );
};
