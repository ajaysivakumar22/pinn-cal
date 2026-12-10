import React from 'react';
import { useAppStore, type WorkflowStage } from '../../store/appStore';

interface StageMeta {
  id: WorkflowStage;
  num: string;
  title: string;
  tagline: string;
  activeDescription: string;
}

const STAGES: StageMeta[] = [
  {
    id: 'observe',
    num: '01',
    title: 'OBSERVE',
    tagline: 'Measure RF currents',
    activeDescription: 'Sampling coupled antenna currents under hidden mutual impedance & noise...',
  },
  {
    id: 'diagnose',
    num: '02',
    title: 'DIAGNOSE',
    tagline: 'Estimate RF errors',
    activeDescription: 'Evaluating PINN neural inference to estimate per-element phase & gain errors...',
  },
  {
    id: 'calibrate',
    num: '03',
    title: 'CALIBRATE',
    tagline: 'Compute compensation',
    activeDescription: 'Forming complex inverse compensation weights C = H^-1...',
  },
  {
    id: 'restore',
    num: '04',
    title: 'RESTORE',
    tagline: 'Correct excitation',
    activeDescription: 'Synthesizing corrected array excitation V_corr = C ⊙ V_hw...',
  },
  {
    id: 'verify',
    num: '05',
    title: 'VERIFY',
    tagline: 'Validate beam pattern',
    activeDescription: 'Computing far-field radiation pattern, correlation, HPBW, and PSLL...',
  },
];

export const WorkflowPipeline: React.FC = () => {
  const { workflowStage, simulateState, simulationResult } = useAppStore();

  const isSimulating = simulateState === 'computing';
  const isDone = simulateState === 'success' && simulationResult !== null;

  return (
    <div className="workflow-pipeline-card ds-workflow-card">
      <div className="ds-workflow-header">
        <div className="ds-workflow-header-title">
          <span className="ds-workflow-title">
            Physical Calibration Pipeline
          </span>
          <span className="ds-workflow-subtitle">
            · 5-Stage RF Restoration Flow
          </span>
        </div>
        <div>
          {isSimulating && (
            <span className="badge ds-workflow-badge ds-workflow-badge--computing">
              Computing physics in real time...
            </span>
          )}
          {isDone && !isSimulating && (
            <span className="badge ds-workflow-badge ds-workflow-badge--done">
              Pipeline Complete · Array Calibrated
            </span>
          )}
        </div>
      </div>

      <div className="workflow-stages-grid ds-workflow-grid">
        {STAGES.map((s, idx) => {
          let stageStatus: 'pending' | 'active' | 'completed' = 'pending';

          if (isDone && !isSimulating) {
            stageStatus = 'completed';
          } else if (isSimulating) {
            const currentIdx = STAGES.findIndex((st) => st.id === workflowStage);
            if (idx < currentIdx) stageStatus = 'completed';
            else if (idx === currentIdx) stageStatus = 'active';
            else stageStatus = 'pending';
          }

          const isActive = stageStatus === 'active';
          const isCompleted = stageStatus === 'completed';

          return (
            <div
              key={s.id}
              className={`workflow-stage-cell ds-workflow-stage ${isActive ? 'active is-active' : ''} ${isCompleted ? 'completed is-completed' : ''}`}
            >
              <div className="ds-workflow-stage-top">
                <span className="ds-workflow-stage-num">
                  {s.num}
                </span>
                {isCompleted && (
                  <span className="ds-workflow-stage-check" aria-hidden="true">✓</span>
                )}
                {isActive && (
                  <span className="ds-workflow-stage-dot" aria-hidden="true" />
                )}
              </div>

              <div className="ds-workflow-stage-title">
                {s.title}
              </div>

              <div className="ds-workflow-stage-desc">
                {isActive ? s.activeDescription : s.tagline}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
