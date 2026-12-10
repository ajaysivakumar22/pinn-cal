import React from 'react';
import { useAppStore } from '../../store/appStore';
import {
  EngineeringButton,
  EngineeringEmptyState,
  EngineeringPanel,
  EngineeringSelect,
  EngineeringStatusBadge,
  FrankyMascot,
  PropertyRow,
} from '../ui';

export const ElementInspector: React.FC = () => {
  const { simulationResult, selectedElement, setSelectedElement, config } = useAppStore();

  const elements = simulationResult?.elements;
  const numElements = elements?.length ?? config.num_elements;

  const fallbackIdx = numElements > 16 ? 16 : 0;
  const activeIdx =
    selectedElement !== null && selectedElement >= 0 && selectedElement < numElements
      ? selectedElement
      : fallbackIdx;
  const elem = elements?.[activeIdx];
  const n = activeIdx + 1;

  if (!elements || !elem) {
    return (
      <EngineeringPanel
        title="Element Inspector"
        subtitle="320px Dock"
        compact
      >
        <EngineeringEmptyState
          title="Select an Antenna Element"
          description="Click any element in the 64-element ULA canvas after running a simulation to inspect transceiver RF metrics and V4 compensation."
          mascot={<FrankyMascot expression="analyzing" size="lg" placement="inspector" />}
        />
      </EngineeringPanel>
    );
  }

  // Element physical ULA coordinate relative to aperture center (in wavelengths)
  const spacingLambda = simulationResult.request?.element_spacing_lambda ?? config.element_spacing_lambda;
  const positionLambda = (activeIdx - (numElements - 1) / 2) * spacingLambda;

  // 1. Observed / Impaired Values
  const obsPhaseError = elem.phase_error_deg;
  const obsGainError = elem.gain_error_db;
  const hwPhase = elem.hardware_phase_deg;
  const hwMag = elem.hardware_magnitude;
  const isSevereImpaired = Math.abs(obsGainError) > 1.2 || Math.abs(obsPhaseError) > 12;

  // 2. V4 Estimated Compensation Values (authoritative backend values)
  const pinnCr = elem.pinn_correction_real;
  const pinnCi = elem.pinn_correction_imag;
  const isPinnAvailable =
    simulationResult.pinn_available === true && pinnCr !== null && pinnCi !== null;
  const cpRe = isPinnAvailable ? pinnCr : (elem.analytical_correction_real ?? 1.0);
  const cpIm = isPinnAvailable ? pinnCi : (elem.analytical_correction_imag ?? 0.0);

  let cMag = isPinnAvailable
    ? elem.pinn_correction_magnitude
    : elem.analytical_correction_magnitude;
  let cPhase = isPinnAvailable
    ? elem.pinn_correction_phase_deg
    : elem.analytical_correction_phase_deg;
  if (cMag == null) {
    cMag = Math.sqrt(cpRe * cpRe + cpIm * cpIm);
  }
  if (cPhase == null) {
    cPhase = (Math.atan2(cpIm, cpRe) * 180) / Math.PI;
  }
  const cGainDb = 20 * Math.log10(Math.max(cMag, 1e-12));

  // PINN V4 Diagnostic Decomposition (Physics Prior + Learned Neural Residual)
  const priorRe = isPinnAvailable ? (elem.pinn_physics_prior_real ?? null) : null;
  const priorIm = isPinnAvailable ? (elem.pinn_physics_prior_imag ?? null) : null;
  const hasPinnPrior = priorRe !== null && priorIm !== null;
  const priorMag = hasPinnPrior
    ? (elem.pinn_physics_prior_magnitude ?? Math.sqrt(priorRe * priorRe + priorIm * priorIm))
    : null;
  const priorPhase = hasPinnPrior
    ? (elem.pinn_physics_prior_phase_deg ?? (Math.atan2(priorIm, priorRe) * 180) / Math.PI)
    : null;

  const resRe = isPinnAvailable ? (elem.pinn_neural_residual_real ?? null) : null;
  const resIm = isPinnAvailable ? (elem.pinn_neural_residual_imag ?? null) : null;
  const hasNeuralRes = resRe !== null && resIm !== null;
  const resMag = hasNeuralRes
    ? (elem.pinn_neural_residual_magnitude ?? Math.sqrt(resRe * resRe + resIm * resIm))
    : null;
  const resPhase = hasNeuralRes
    ? (elem.pinn_neural_residual_phase_deg ?? (Math.atan2(resIm, resRe) * 180) / Math.PI)
    : null;

  // 3. Post-Compensation Values: V_post,n = V_hw,n · c_hat,n
  const vCorrRe = elem.hardware_real * cpRe - elem.hardware_imag * cpIm;
  const vCorrIm = elem.hardware_real * cpIm + elem.hardware_imag * cpRe;
  const corrPhase = (Math.atan2(vCorrIm, vCorrRe) * 180) / Math.PI;
  const corrMag = Math.sqrt(vCorrRe * vCorrRe + vCorrIm * vCorrIm);
  const corrGainDb = 20 * Math.log10(Math.max(corrMag, 1e-12));

  // Residual relative to ideal reference
  const truePhase = elem.true_phase_error_deg ?? elem.phase_error_deg;
  const trueGain = elem.true_gain_error_db ?? elem.gain_error_db;
  const pinnEstPhase =
    elem.pinn_estimated_phase_error_deg ??
    (elem.pinn_correction_phase_deg !== null ? -elem.pinn_correction_phase_deg : null);
  const pinnEstGain =
    elem.pinn_estimated_gain_error_db ??
    (elem.pinn_correction_magnitude !== null
      ? -20 * Math.log10(Math.max(elem.pinn_correction_magnitude, 1e-6))
      : null);

  const displayPhaseRes =
    elem.phase_error_residual_deg ??
    (pinnEstPhase !== null
      ? ((((truePhase - pinnEstPhase + 180) % 360) + 360) % 360) - 180
      : elem.analytical_phase_residual_deg ?? (corrPhase - elem.ideal_phase_deg));

  const displayGainRes =
    elem.gain_error_residual_db ??
    (pinnEstGain !== null
      ? trueGain - pinnEstGain
      : elem.analytical_gain_residual_db ?? corrGainDb);

  const fmtDeg = (v: number) => `${v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2)}°`;
  const fmtDb = (v: number) => `${v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2)} dB`;

  const elementOptions = Array.from({ length: numElements }, (_, i) => ({
    value: String(i),
    label: `Element #${i + 1}`,
  }));

  return (
    <EngineeringPanel
      title="Element Inspector"
      subtitle={`Port ${n}/${numElements}`}
      actions={
        <span className="ds-inspector-badge">ELEMENT #{n}</span>
      }
      compact
      className="element-inspector-card"
    >
      <div role="region" aria-label="Selected Element Detail Inspector">
        {/* Compact Header & Stepper Navigation */}
        <h3 className="ds-panel-title" style={{ marginBottom: 2 }}>
          Transceiver RF Microstrip Port #{n}
        </h3>
        <p className="ds-inspector-sub">
          ULA Position: <span className="ds-num">{positionLambda >= 0 ? `+${positionLambda.toFixed(2)}` : positionLambda.toFixed(2)} λ</span> · Z_in = 73.1 + 42.5j Ω
        </p>

        <div className="ds-inspector-nav">
          <EngineeringButton
            compact
            onClick={() => setSelectedElement(Math.max(0, activeIdx - 1))}
            disabled={activeIdx === 0}
            title="Inspect previous element"
          >
            ◀ Prev
          </EngineeringButton>
          <EngineeringSelect
            label="Jump to element"
            aria-label="Directly jump to element"
            options={elementOptions}
            value={String(activeIdx)}
            onChange={(e) => setSelectedElement(Number(e.target.value))}
            containerClassName="ds-field--inline"
            style={{ height: 24, fontSize: 11 }}
          />
          <EngineeringButton
            compact
            onClick={() => setSelectedElement(Math.min(numElements - 1, activeIdx + 1))}
            disabled={activeIdx === numElements - 1}
            title="Inspect next element"
          >
            Next ▶
          </EngineeringButton>
        </div>

        <div className="ds-preset-row" style={{ marginBottom: 8 }}>
          <EngineeringButton
            compact
            variant={activeIdx === 0 ? 'secondary' : 'default'}
            onClick={() => setSelectedElement(0)}
          >
            #1
          </EngineeringButton>
          {numElements >= 32 && (
            <EngineeringButton
              compact
              variant={activeIdx === 31 ? 'secondary' : 'default'}
              onClick={() => setSelectedElement(31)}
            >
              #32
            </EngineeringButton>
          )}
          <EngineeringButton
            compact
            variant={activeIdx === numElements - 1 ? 'secondary' : 'default'}
            onClick={() => setSelectedElement(numElements - 1)}
          >
            #{numElements}
          </EngineeringButton>
        </div>

        <div className="ds-inspector-sections">
          {/* 01 — IDEAL EXCITATION */}
          <div className="ds-inspector-section">
            <div className="ds-inspector-sec-head">
              <h4 className="ds-inspector-sec-title">01 · Ideal Excitation</h4>
              <EngineeringStatusBadge tone="info" label="Reference" />
            </div>
            <PropertyRow label="Phase (ϕ_ideal)" value={fmtDeg(elem.ideal_phase_deg)} />
            <PropertyRow label="Magnitude / Gain" value={`${elem.ideal_magnitude.toFixed(3)} (0.00 dB)`} />
            <PropertyRow
              label="Complex Ideal"
              value={`${elem.ideal_real.toFixed(3)} ${elem.ideal_imag >= 0 ? '+' : ''}${elem.ideal_imag.toFixed(3)}j`}
            />
          </div>

          {/* 02 — OBSERVED / IMPAIRED HARDWARE */}
          <div className="ds-inspector-section ds-inspector-section--impaired">
            <div className="ds-inspector-sec-head">
              <h4 className="ds-inspector-sec-title">02 · Observed / Impaired</h4>
              <EngineeringStatusBadge
                tone={isSevereImpaired ? 'error' : 'warning'}
                label={isSevereImpaired ? 'Severe' : 'Impaired'}
              />
            </div>
            <PropertyRow label="Phase Impairment" value={fmtDeg(obsPhaseError)} />
            <PropertyRow label="Gain Impairment" value={fmtDb(obsGainError)} />
            <PropertyRow
              label="Hardware V_hw"
              value={`${hwMag.toFixed(3)} ∠${hwPhase > 0 ? `+${hwPhase.toFixed(1)}` : hwPhase.toFixed(1)}°`}
            />
            <PropertyRow
              label="Observed I_obs"
              value={`${elem.observed_real.toFixed(4)} ${elem.observed_imag >= 0 ? '+' : ''}${elem.observed_imag.toFixed(4)}j`}
            />
          </div>

          {/* 03 — V4 ESTIMATED COMPENSATION + DECOMPOSITION */}
          <div className={`ds-inspector-section ${isPinnAvailable ? 'ds-inspector-section--pinn' : 'ds-inspector-section--prior'}`}>
            <div className="ds-inspector-sec-head">
              <h4 className="ds-inspector-sec-title">03 · V4 Estimated Compensation</h4>
              <EngineeringStatusBadge
                tone={isPinnAvailable ? 'info' : 'warning'}
                label={isPinnAvailable ? 'PINN V4' : 'Analytical'}
              />
            </div>
            <p className="ds-inspector-sec-desc">
              {isPinnAvailable
                ? 'Complex compensation weights ĉ = c_prior + Δc estimated by PINN-Cal V4.'
                : 'Analytical baseline compensation weights (PINN-Cal V4 unavailable fallback).'}
            </p>
            <PropertyRow
              label={isPinnAvailable ? 'Final PINN Phase (∠ĉ)' : 'Analytical Phase (∠c_ana)'}
              value={fmtDeg(cPhase)}
            />
            <PropertyRow
              label={isPinnAvailable ? 'Final PINN Gain (|ĉ|)' : 'Analytical Gain (|c_ana|)'}
              value={`${fmtDb(cGainDb)} (${cMag.toFixed(3)})`}
            />
            <PropertyRow
              label={isPinnAvailable ? 'Final PINN Correction (ĉ_n):' : 'Analytical Fallback (c_ana,n):'}
              value={`${cpRe.toFixed(4)} ${cpIm >= 0 ? '+' : ''}${cpIm.toFixed(4)}j`}
            />
            {isPinnAvailable ? (
              <>
                <PropertyRow
                  label="Physics Prior (c_prior):"
                  value={
                    priorMag !== null && priorPhase !== null && priorRe !== null && priorIm !== null
                      ? `${priorMag.toFixed(3)} ∠${priorPhase > 0 ? `+${priorPhase.toFixed(1)}` : priorPhase.toFixed(1)}° (${priorRe.toFixed(4)} ${priorIm >= 0 ? '+' : ''}${priorIm.toFixed(4)}j)`
                      : '—'
                  }
                />
                <PropertyRow
                  label="Learned Residual (Δc, net output):"
                  value={
                    resMag !== null && resPhase !== null && resRe !== null && resIm !== null
                      ? `${resMag.toFixed(4)} ∠${resPhase > 0 ? `+${resPhase.toFixed(1)}` : resPhase.toFixed(1)}° (${resRe.toFixed(4)} ${resIm >= 0 ? '+' : ''}${resIm.toFixed(4)}j)`
                      : '—'
                  }
                />
              </>
            ) : (
              <PropertyRow
                label="PINN V4 Decomposition:"
                value="Unavailable (analytical fallback)"
              />
            )}
          </div>

          {/* 04 — POST-COMPENSATION STATE */}
          <div className="ds-inspector-section ds-inspector-section--restored">
            <div className="ds-inspector-sec-head">
              <h4 className="ds-inspector-sec-title">04 · Post-Compensation State</h4>
              <EngineeringStatusBadge tone="success" label="Restored" />
            </div>
            <PropertyRow label="Restored Phase" value={fmtDeg(corrPhase)} />
            <PropertyRow label="Restored Gain" value={`${fmtDb(corrGainDb)} (${corrMag.toFixed(3)})`} />
            <PropertyRow label="Phase Residual" value={fmtDeg(displayPhaseRes)} />
            <PropertyRow label="Gain Residual" value={fmtDb(displayGainRes)} />
          </div>

          {/* 05 — SIMULATION TRUTH BENCHMARK */}
          <div className="ds-inspector-section" role="note" aria-label="Simulation Benchmark Reference">
            <div className="ds-inspector-sec-head">
              <h4 className="ds-inspector-sec-title">Simulation Ground Truth</h4>
              <EngineeringStatusBadge tone="neutral" label="Ref" />
            </div>
            <PropertyRow label="True Phase Error" value={fmtDeg(truePhase)} />
            <PropertyRow label="True Gain Error" value={fmtDb(trueGain)} />
          </div>
        </div>
      </div>
    </EngineeringPanel>
  );
};
