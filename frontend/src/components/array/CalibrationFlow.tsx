import React from 'react';
import { useAppStore } from '../../store/appStore';
import { ConceptTrigger } from '../common/ConceptExplainer';
import { EngineeringPanel, EngineeringStatusBadge } from '../ui';

export const CalibrationFlow: React.FC = () => {
  const { simulationResult, selectedElement, config } = useAppStore();

  const elements = simulationResult?.elements;
  const numElements = elements?.length ?? config.num_elements;
  const fallbackIdx = numElements > 16 ? 16 : 0;
  const currentIdx =
    selectedElement !== null && selectedElement >= 0 && selectedElement < numElements
      ? selectedElement
      : fallbackIdx;

  const elem = elements?.[currentIdx] ?? null;
  const hasSimulation = simulationResult !== null && elem !== null;
  const isPinnAvailable =
    hasSimulation &&
    simulationResult.pinn_available === true &&
    elem.pinn_correction_real !== null &&
    elem.pinn_correction_imag !== null;

  // Authoritative values strictly from simulation output; never fabricate idle placeholders
  const truePhase = elem ? (elem.true_phase_error_deg ?? elem.phase_error_deg) : null;
  const trueGain = elem ? (elem.true_gain_error_db ?? elem.gain_error_db) : null;

  const pinnEstPhase =
    isPinnAvailable && elem
      ? (elem.pinn_estimated_phase_error_deg ??
        (elem.pinn_correction_phase_deg !== null ? -elem.pinn_correction_phase_deg : null))
      : null;
  const pinnEstGain =
    isPinnAvailable && elem
      ? (elem.pinn_estimated_gain_error_db ??
        (elem.pinn_correction_magnitude !== null
          ? -20 * Math.log10(Math.max(elem.pinn_correction_magnitude, 1e-6))
          : null))
      : null;

  const compPhase =
    isPinnAvailable && elem
      ? (elem.pinn_correction_phase_deg ?? (pinnEstPhase !== null ? -pinnEstPhase : null))
      : null;
  const compGain =
    isPinnAvailable && elem
      ? (elem.pinn_correction_magnitude !== null
          ? 20 * Math.log10(Math.max(elem.pinn_correction_magnitude, 1e-6))
          : pinnEstGain !== null
            ? -pinnEstGain
            : null)
      : null;

  const residualPhase =
    isPinnAvailable && elem
      ? (elem.phase_error_residual_deg ??
        (truePhase !== null && pinnEstPhase !== null ? truePhase - pinnEstPhase : null))
      : null;
  const residualGain =
    isPinnAvailable && elem
      ? (elem.gain_error_residual_db ??
        (trueGain !== null && pinnEstGain !== null ? trueGain - pinnEstGain : null))
      : null;

  const fmtDeg = (v: number | null) =>
    v === null ? '—' : `${v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2)}°`;
  const fmtDb = (v: number | null) =>
    v === null ? '—' : `${v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2)} dB`;

  return (
    <EngineeringPanel
      title="RF Impairment & Compensation Lifecycle"
      subtitle={`ELEMENT #${currentIdx + 1}`}
      actions={
        <>
          <EngineeringStatusBadge
            tone={!hasSimulation ? 'neutral' : isPinnAvailable ? 'info' : 'warning'}
            label={!hasSimulation ? 'Awaiting Simulation' : isPinnAvailable ? 'PINN V4 Active' : 'PINN Unavailable (Analytical Fallback)'}
          />
          <ConceptTrigger conceptKey="compensation_weights" label="C = H⁻¹" />
        </>
      }
      className="calibration-flow-card"
    >
      <div className="calibration-flow-grid">
        {/* 1. IMPAIRED STATE */}
        <div className="flow-step-box impaired">
          <div className="flow-step-label">1. IMPAIRED STATE (HW)</div>
          <div className="flow-step-desc">Hardware channel error</div>
          <div className="flow-step-values">
            <div className="val-row">
              <span className="name">Phase Error:</span>
              <span className="val red">{fmtDeg(truePhase)}</span>
            </div>
            <div className="val-row">
              <span className="name">Gain Error:</span>
              <span className="val red">{fmtDb(trueGain)}</span>
            </div>
          </div>
          <div className="flow-subtext">
            {hasSimulation ? 'Ground truth in simulation' : 'Awaiting simulation'}
          </div>
        </div>

        <div className="flow-arrow" aria-hidden="true">→</div>

        {/* 2. PINN ESTIMATE */}
        <div className="flow-step-box estimate">
          <div className="flow-step-label">
            {hasSimulation && !isPinnAvailable ? '2. PINN ESTIMATE (UNAVAILABLE)' : '2. PINN ESTIMATE'}
          </div>
          <div className="flow-step-desc">
            {hasSimulation && !isPinnAvailable
              ? 'PINN disabled; analytical baseline only'
              : 'Derived from predicted ĉ'}
          </div>
          <div className="flow-step-values">
            <div className="val-row">
              <span className="name">Est Phase:</span>
              <span className="val purple">{fmtDeg(pinnEstPhase)}</span>
            </div>
            <div className="val-row">
              <span className="name">Est Gain:</span>
              <span className="val purple">{fmtDb(pinnEstGain)}</span>
            </div>
          </div>
          <div className="flow-subtext">θ̂ = −arg(ĉ), Ĝ = −20log|ĉ|</div>
        </div>

        <div className="flow-arrow" aria-hidden="true">→</div>

        {/* 3. INVERSE COMPENSATION */}
        <div className="flow-step-box compensation">
          <div className="flow-step-label">
            {hasSimulation && !isPinnAvailable ? '3. PINN WEIGHT (UNAVAILABLE)' : '3. COMPENSATION'}
          </div>
          <div className="flow-step-desc">
            {hasSimulation && !isPinnAvailable ? 'No PINN weight computed' : 'Inverse compensation weight'}
          </div>
          <div className="flow-step-values">
            <div className="val-row">
              <span className="name">Phase Weight:</span>
              <span className="val blue">{fmtDeg(compPhase)}</span>
            </div>
            <div className="val-row">
              <span className="name">Gain Weight:</span>
              <span className="val blue">{fmtDb(compGain)}</span>
            </div>
          </div>
          <div className="flow-subtext">ĉ_n from backend prediction</div>
        </div>

        <div className="flow-arrow" aria-hidden="true">→</div>

        {/* 4. POST-COMPENSATION STATE */}
        <div className="flow-step-box corrected">
          <div className="flow-step-label">4. POST-COMPENSATION STATE</div>
          <div className="flow-step-desc">Restored excitation residual</div>
          <div className="flow-step-values">
            <div className="val-row">
              <span className="name">Phase Residual:</span>
              <span className="val green">{fmtDeg(residualPhase)}</span>
            </div>
            <div className="val-row">
              <span className="name">Gain Residual:</span>
              <span className="val green">{fmtDb(residualGain)}</span>
            </div>
          </div>
          <div className="flow-subtext">
            {hasSimulation
              ? isPinnAvailable
                ? 'Post-compensation residual'
                : 'PINN residual unavailable'
              : 'Awaiting simulation'}
          </div>
        </div>
      </div>
    </EngineeringPanel>
  );
};
