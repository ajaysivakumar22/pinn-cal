import React from 'react';
import { useAppStore } from '../../store/appStore';
import { ConceptTrigger } from '../common/ConceptExplainer';

export const PinnDetectorFlow: React.FC = () => {
  const { simulationResult, selectedElement, superMode, modelStatus, setActiveView } = useAppStore();

  const elements = simulationResult?.elements;
  const numElements = elements?.length ?? 64;
  const selIdx = selectedElement !== null && selectedElement < numElements ? selectedElement : 16;
  const activeElem = elements?.[selIdx] ?? null;
  const hasSimulation = simulationResult != null && activeElem !== null;

  const totalParams = modelStatus?.trainable_parameters ?? 33088;
  const delta = modelStatus?.tikhonov_delta ?? 0.15;
  const alpha = modelStatus?.residual_alpha ?? 0.50;
  const modulusCeiling = Math.SQRT2 * alpha;
  const isCheckpointLoaded = modelStatus?.loaded === true;

  const formatSignedAngle = (deg: number): string =>
    deg > 0 ? `+${deg.toFixed(1)}°` : `${deg.toFixed(1)}°`;
  const formatSignedDb = (db: number): string =>
    db > 0 ? `+${db.toFixed(2)}` : db.toFixed(2);
  const formatComplexRect = (re: number, im: number, decimals = 4): string =>
    `${re.toFixed(decimals)} ${im >= 0 ? '+' : ''}${im.toFixed(decimals)}j`;

  // 1. STAGE 01: Observed Complex Current
  const obsRe = hasSimulation ? activeElem.observed_real : null;
  const obsIm = hasSimulation ? activeElem.observed_imag : null;
  const obsMag =
    obsRe !== null && obsIm !== null ? Math.sqrt(obsRe * obsRe + obsIm * obsIm) : null;
  const obsPhase =
    obsRe !== null && obsIm !== null ? (Math.atan2(obsIm, obsRe) * 180) / Math.PI : null;

  // 4. STAGE 04: Final PINN Correction (or analytical fallback when unavailable)
  const pinnCr = activeElem?.pinn_correction_real ?? null;
  const pinnCi = activeElem?.pinn_correction_imag ?? null;
  const isPinnAvailable =
    hasSimulation &&
    simulationResult.pinn_available === true &&
    pinnCr !== null &&
    pinnCi !== null;

  const anaRe = hasSimulation ? activeElem.analytical_correction_real : null;
  const anaIm = hasSimulation ? activeElem.analytical_correction_imag : null;
  const anaMag = hasSimulation
    ? (activeElem.analytical_correction_magnitude ??
        (anaRe !== null && anaIm !== null
          ? Math.sqrt(anaRe * anaRe + anaIm * anaIm)
          : null))
    : null;
  const anaPhase = hasSimulation
    ? (activeElem.analytical_correction_phase_deg ??
        (anaRe !== null && anaIm !== null
          ? (Math.atan2(anaIm, anaRe) * 180) / Math.PI
          : null))
    : null;

  // 2. STAGE 02: Physics Prior (V4 c_prior when PINN active; analytical fallback when PINN unavailable)
  const pinnPriorRe = activeElem?.pinn_physics_prior_real ?? null;
  const pinnPriorIm = activeElem?.pinn_physics_prior_imag ?? null;
  const hasPinnPrior =
    isPinnAvailable && pinnPriorRe !== null && pinnPriorIm !== null;
  const priorRe = hasPinnPrior ? pinnPriorRe : !isPinnAvailable ? anaRe : null;
  const priorIm = hasPinnPrior ? pinnPriorIm : !isPinnAvailable ? anaIm : null;
  const priorMag = hasPinnPrior
    ? (activeElem.pinn_physics_prior_magnitude ??
        Math.sqrt(pinnPriorRe * pinnPriorRe + pinnPriorIm * pinnPriorIm))
    : !isPinnAvailable
    ? anaMag
    : null;
  const priorPhase = hasPinnPrior
    ? (activeElem.pinn_physics_prior_phase_deg ??
        (Math.atan2(pinnPriorIm, pinnPriorRe) * 180) / Math.PI)
    : !isPinnAvailable
    ? anaPhase
    : null;

  const cpRe = isPinnAvailable ? pinnCr : anaRe;
  const cpIm = isPinnAvailable ? pinnCi : anaIm;
  const cMag = isPinnAvailable
    ? (activeElem.pinn_correction_magnitude ?? Math.sqrt(pinnCr * pinnCr + pinnCi * pinnCi))
    : anaMag;
  const cPhase = isPinnAvailable
    ? (activeElem.pinn_correction_phase_deg ?? (Math.atan2(pinnCi, pinnCr) * 180) / Math.PI)
    : anaPhase;
  const cGainDb = cMag !== null ? 20 * Math.log10(Math.max(cMag, 1e-12)) : null;

  // 3. STAGE 03: Learned Neural Network Residual (Δc from model output; never physical calibration error)
  const pinnResRe = activeElem?.pinn_neural_residual_real ?? null;
  const pinnResIm = activeElem?.pinn_neural_residual_imag ?? null;
  const hasNeuralResidual =
    isPinnAvailable && pinnResRe !== null && pinnResIm !== null;
  const deltaCRe = hasNeuralResidual ? pinnResRe : null;
  const deltaCIm = hasNeuralResidual ? pinnResIm : null;
  const deltaCMag = hasNeuralResidual
    ? (activeElem.pinn_neural_residual_magnitude ??
        Math.sqrt(pinnResRe * pinnResRe + pinnResIm * pinnResIm))
    : null;
  const deltaCPhase = hasNeuralResidual
    ? (activeElem.pinn_neural_residual_phase_deg ??
        (Math.atan2(pinnResIm, pinnResRe) * 180) / Math.PI)
    : null;

  // 5. STAGE 05: Post-Compensation Array (V_post = V_hw · c_hat)
  const hwRe = hasSimulation ? activeElem.hardware_real : null;
  const hwIm = hasSimulation ? activeElem.hardware_imag : null;
  const canComputePost =
    hasSimulation && hwRe !== null && hwIm !== null && cpRe !== null && cpIm !== null;
  const vCorrRe = canComputePost ? hwRe * cpRe - hwIm * cpIm : null;
  const vCorrIm = canComputePost ? hwRe * cpIm + hwIm * cpRe : null;
  const corrMag =
    vCorrRe !== null && vCorrIm !== null
      ? Math.sqrt(vCorrRe * vCorrRe + vCorrIm * vCorrIm)
      : null;
  const corrPhase =
    vCorrRe !== null && vCorrIm !== null
      ? (Math.atan2(vCorrIm, vCorrRe) * 180) / Math.PI
      : null;
  const corrGainDb =
    corrMag !== null ? 20 * Math.log10(Math.max(corrMag, 1e-12)) : null;

  // Global Beam Restoration Metrics (prefer beam.pinn when PINN is active and trace exists)
  const pinnBeam = simulationResult?.beam?.pinn ?? null;
  const analyticalBeam = simulationResult?.beam?.analytical ?? null;
  const isPinnBeamActive = hasSimulation && isPinnAvailable && pinnBeam !== null;
  const activeBeamTrace = hasSimulation
    ? isPinnBeamActive
      ? pinnBeam
      : analyticalBeam
    : null;
  const pointingError = activeBeamTrace?.pointing_error_deg ?? null;
  const beamCorr =
    activeBeamTrace?.beam_correlation != null
      ? `${(activeBeamTrace.beam_correlation * 100).toFixed(1)}%`
      : '—';
  const activeNmseDb = hasSimulation
    ? isPinnBeamActive
      ? (simulationResult?.calibration?.pinn?.nmse_db ?? null)
      : (simulationResult?.calibration?.analytical?.nmse_db ?? null)
    : null;

  const disclaimerText = !hasSimulation
    ? isCheckpointLoaded
      ? 'V4 CHECKPOINT LOADED · AWAITING SIMULATION'
      : 'V4 CHECKPOINT NOT LOADED · AWAITING SIMULATION'
    : isPinnAvailable
    ? 'ESTIMATED BY PINN-CAL V4 · NOT GROUND TRUTH'
    : 'PINN-CAL V4 UNAVAILABLE · ANALYTICAL FALLBACK';

  const handleScrollToBeam = () => {
    const beamSection = document.getElementById('section-beam');
    if (beamSection) {
      beamSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      setActiveView('beam');
    }
  };

  return (
    <section className="pinn-detector-section" aria-label="PINN-Cal V4 Scientific Pipeline Experience">
      {/* 1. PIPELINE HEADER & TECHNICAL INFORMATION STRIP (Requirement 17) */}
      <div className="detector-section-header">
        <div className="section-title-wrap">
          <div className="section-step-num">02 · TWO-STAGE HYBRID INVERSE ARCHITECTURE</div>
          <h2 className="section-main-heading">
            PINN-Cal V4: Physics + Bounded Residual Calibration
          </h2>
          <p className="section-sub-heading">
            Closed-form Tikhonov regularized prior combined with a bounded neural residual network strictly constrained by physical impedance laws.
          </p>
        </div>

        {/* Technical Strip (Requirement 17) */}
        <div className="detector-actions-row">
          <div className="pipeline-tech-strip" role="region" aria-label="Model Architecture Specifications">
            <span className="spec-tag-pill highlight-gold">
              δ = {delta.toFixed(2)} TIKHONOV
            </span>
            <span className="spec-tag-pill highlight-purple">
              α = {alpha.toFixed(2)} BOUND
            </span>
            <span className="spec-tag-pill">
              {totalParams.toLocaleString()} PARAMETERS
            </span>
            <span className="spec-tag-pill mono">
              128 → 128 → 64 → 128
            </span>
            <span className="spec-tag-pill inspecting-badge">
              INSPECTING ELEMENT #{selIdx + 1} OF 64
            </span>
          </div>
          <ConceptTrigger conceptKey="pinn_architecture" label="V4 Theory" />
        </div>
      </div>

      {/* Super Mode Operator Presence Cue (Outside pipeline computation) */}
      {superMode && (
        <div className="pipeline-operator-cue" role="status" aria-label="Franky Operator Status">
          <span className="operator-icon" aria-hidden="true">★</span>
          <span className="operator-text">SUPER RF ENGINEER observing calibration flow</span>
        </div>
      )}

      {/* 2. FIVE-STAGE HORIZONTAL PIPELINE CANVAS (Requirements 3 to 8, 15) */}
      <div className="detector-pipeline-five-grid" role="region" aria-label="Five-stage scientific calibration flow">
        {/* ==============================================================
            STAGE 01: OBSERVED / IMPAIRED CURRENT
            ============================================================== */}
        <div className="pipeline-stage-card stage-card-01">
          <div className="stage-card-header">
            <div className="stage-num-badge badge-cyan">01</div>
            <span className="stage-role-label">PORT OBSERVATION</span>
          </div>

          <h3 className="stage-title">OBSERVED / IMPAIRED CURRENT</h3>
          <p className="stage-desc">
            Measured complex port currents from the impaired 64-element ULA across the reciprocal Z-network with hardware perturbations.
          </p>

          <div className="stage-data-box">
            {/* Input / Process / Output Hierarchy (Requirement 15) */}
            <div className="hierarchy-row">
              <span className="h-tag input-tag">INPUT:</span>
              <span className="h-val">V_hw perturbed by mutual coupling & noise</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag process-tag">PROCESS:</span>
              <span className="h-val">Coupled-current generation through reciprocal Z-impedance network</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag output-tag">OUTPUT:</span>
              <span className="h-val mono">I_obs ∈ ℂ⁶⁴ (64 complex currents)</span>
            </div>

            {/* Live Element Data Display */}
            <div className="stage-live-telemetry">
              <div className="telemetry-label">Element #{selIdx + 1} Current:</div>
              <div className="telemetry-value-lg cyan-text mono">
                {obsRe !== null && obsIm !== null
                  ? `${obsRe.toFixed(4)} ${obsIm >= 0 ? '+' : ''}${obsIm.toFixed(4)}j`
                  : '—'}
              </div>
              <div className="telemetry-sub-metrics">
                <span>|I_obs|: <strong>{obsMag !== null ? obsMag.toFixed(4) : '—'}</strong></span>
                <span>∠I_obs: <strong>{obsPhase !== null ? formatSignedAngle(obsPhase) : '—'}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* TRANSITION ARROW 01 → 02 */}
        <div className="pipeline-flow-arrow" aria-hidden="true">
          <div className="arrow-line" />
          <span className="arrow-pulse">→</span>
          <span className="arrow-sub">I_obs (64)</span>
        </div>

        {/* ==============================================================
            STAGE 02: TIKHONOV PHYSICS PRECONDITIONER
            ============================================================== */}
        <div className="pipeline-stage-card stage-card-02">
          <div className="stage-card-header">
            <div className="stage-num-badge badge-amber">02</div>
            <span className="stage-role-label">PHYSICS REGULARIZER</span>
          </div>

          <h3 className="stage-title">TIKHONOV PRECONDITIONER</h3>
          <p className="stage-desc">
            Closed-form Tikhonov regularization stabilizes the physics-derived compensation prior under noisy/incomplete inversion.
          </p>

          <div className="stage-data-box">
            {/* Input / Process / Output Hierarchy */}
            <div className="hierarchy-row">
              <span className="h-tag input-tag">INPUT:</span>
              <span className="h-val">Port currents I_obs ∈ ℂ⁶⁴</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag process-tag">PROCESS:</span>
              <span className="h-val mono">c_prior = V_ideal · conj(V_hw) / (|V_hw|² + δ²)</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag output-tag">OUTPUT:</span>
              <span className="h-val mono">c_prior ∈ ℂ⁶⁴ (Re/Im → 128 real features)</span>
            </div>

            {/* Key Prominent Constant (Requirement 5) */}
            <div className="stage-live-telemetry">
              <div className="telemetry-label">Regularization Parameter:</div>
              <div className="telemetry-value-lg amber-text mono">
                δ = {delta.toFixed(2)}
              </div>
              <div className="telemetry-sub-metrics">
                <span>
                  {hasPinnPrior
                    ? `Physics Prior c_prior #${selIdx + 1}:`
                    : hasSimulation && !isPinnAvailable
                    ? `Analytical Fallback c_ana #${selIdx + 1}:`
                    : `Physics Prior c_prior #${selIdx + 1}:`}{' '}
                  <strong>
                    {priorMag !== null && priorPhase !== null
                      ? `${priorMag.toFixed(3)} ∠${formatSignedAngle(priorPhase)}`
                      : '—'}
                  </strong>
                </span>
                <span>Features: <strong>128 Real Features</strong></span>
              </div>
              <div className="telemetry-sub-metrics">
                <span>
                  Re / Im:{' '}
                  <strong>
                    {priorRe !== null && priorIm !== null
                      ? formatComplexRect(priorRe, priorIm)
                      : '—'}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* TRANSITION ARROW 02 → 03 */}
        <div className="pipeline-flow-arrow" aria-hidden="true">
          <div className="arrow-line" />
          <span className="arrow-pulse">→</span>
          <span className="arrow-sub">c_prior (128D)</span>
        </div>

        {/* ==============================================================
            STAGE 03: BOUNDED NEURAL RESIDUAL
            ============================================================== */}
        <div className="pipeline-stage-card stage-card-03">
          <div className="stage-card-header">
            <div className="stage-num-badge badge-purple">03</div>
            <span className="stage-role-label">BOUNDED RESIDUAL NET</span>
          </div>

          <h3 className="stage-title">BOUNDED NEURAL RESIDUAL</h3>
          <p className="stage-desc">
            Compact MLP learns residual correction <span className="mono">Re(Δc), Im(Δc) = α · tanh(r)</span> independently bounded in [−{alpha.toFixed(2)}, +{alpha.toFixed(2)}] (<span className="mono">|Δc| ≤ {modulusCeiling.toFixed(3)}</span>).
          </p>

          <div className="stage-data-box">
            {/* Input / Process / Output Hierarchy */}
            <div className="hierarchy-row">
              <span className="h-tag input-tag">INPUT:</span>
              <span className="h-val mono">Re/Im(c_prior) (128 real features)</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag process-tag">PROCESS:</span>
              <span className="h-val">128 → 128 → 64 → 128 MLP</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag output-tag">OUTPUT:</span>
              <span className="h-val mono">Re(Δc), Im(Δc) ∈ [−{alpha.toFixed(2)}, +{alpha.toFixed(2)}]⁶⁴</span>
            </div>

            {/* Neural Schematic & Live Residual (Requirement 6) */}
            <div className="stage-live-telemetry">
              <div className="telemetry-label">Independent Real &amp; Imag Bound (Learned Network Output):</div>
              <div className="telemetry-value-lg purple-text mono">
                |Re|, |Im| ≤ {alpha.toFixed(2)}
              </div>
              <div className="telemetry-sub-metrics">
                <span>
                  Learned Residual Δc #{selIdx + 1} (network output):{' '}
                  <strong>
                    {deltaCMag !== null && deltaCPhase !== null
                      ? `${deltaCMag.toFixed(4)} ∠${formatSignedAngle(deltaCPhase)}`
                      : '—'}
                  </strong>
                </span>
                <span>Complex Ceiling (√2·α): <strong>|Δc| ≤ {modulusCeiling.toFixed(3)}</strong></span>
              </div>
              <div className="telemetry-sub-metrics">
                <span>
                  Re / Im (not physical error):{' '}
                  <strong>
                    {deltaCRe !== null && deltaCIm !== null
                      ? formatComplexRect(deltaCRe, deltaCIm)
                      : '—'}
                  </strong>
                </span>
              </div>
            </div>

            {/* Neural Nodes Mini Schematic */}
            <div className="neural-nodes-canvas">
              <svg viewBox="0 0 160 52" className="neural-svg" aria-label="128 to 128 to 64 to 128 Neural Layer Schematic">
                {/* L1 Input */}
                {[12, 26, 40].map((y, i) => (
                  <circle key={`l1-${i}`} cx="18" cy={y} r="3.5" fill="#0284c7" />
                ))}
                {/* L2 Hidden 128 */}
                {[10, 21, 32, 43].map((y, i) => (
                  <circle key={`l2-${i}`} cx="58" cy={y} r="3" fill="#7c3aed" className={superMode ? 'pulse-node' : ''} />
                ))}
                {/* L3 Hidden 64 */}
                {[14, 26, 38].map((y, i) => (
                  <circle key={`l3-${i}`} cx="102" cy={y} r="3" fill="#7c3aed" className={superMode ? 'pulse-node' : ''} />
                ))}
                {/* L4 Output 128 */}
                {[14, 38].map((y, i) => (
                  <circle key={`l4-${i}`} cx="142" cy={y} r="3.5" fill="#8b5cf6" />
                ))}

                {/* Synaptic Connections */}
                <line x1="18" y1="26" x2="58" y2="21" stroke="#cbd5e1" strokeWidth="0.9" strokeDasharray="2,2" />
                <line x1="18" y1="26" x2="58" y2="32" stroke="#cbd5e1" strokeWidth="0.9" strokeDasharray="2,2" />
                <line x1="58" y1="21" x2="102" y2="26" stroke="#cbd5e1" strokeWidth="0.9" />
                <line x1="58" y1="32" x2="102" y2="26" stroke="#cbd5e1" strokeWidth="0.9" />
                <line x1="102" y1="26" x2="142" y2="26" stroke="#8b5cf6" strokeWidth="1.2" />
              </svg>
              <div className="neural-labels">
                <span>128 In</span>
                <span>128/64 Hidden</span>
                <span>128 Out</span>
              </div>
            </div>
          </div>
        </div>

        {/* TRANSITION ARROW 03 → 04 */}
        <div className="pipeline-flow-arrow" aria-hidden="true">
          <div className="arrow-line" />
          <span className="arrow-pulse">→</span>
          <span className="arrow-sub">Δc (128D)</span>
        </div>

        {/* ==============================================================
            STAGE 04: ESTIMATED COMPENSATION
            ============================================================== */}
        <div className="pipeline-stage-card stage-card-04">
          <div className="stage-card-header">
            <div className="stage-num-badge badge-indigo">04</div>
            <span className="stage-role-label">FINAL ESTIMATE</span>
          </div>

          <h3 className="stage-title">ESTIMATED COMPENSATION</h3>
          <p className="stage-desc">
            Superposition of physics prior and neural residual yields estimated complex compensation weights:
          </p>

          <div className="stage-data-box">
            {/* Input / Process / Output Hierarchy */}
            <div className="hierarchy-row">
              <span className="h-tag input-tag">INPUT:</span>
              <span className="h-val">Prior c_prior + Residual Δc</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag process-tag">PROCESS:</span>
              <span className="h-val">ĉ_n = c_prior,n + Δc_n</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag output-tag">OUTPUT:</span>
              <span className="h-val mono">ĉ ∈ ℂ⁶⁴ (Estimated Weights)</span>
            </div>

            {/* Live Compensation Data (Requirement 7) */}
            <div className="stage-live-telemetry">
              <div className="telemetry-label">Estimated Formula:</div>
              <div className="telemetry-value-lg indigo-text mono">
                ĉ = c_prior + Δc
              </div>
              <div className="telemetry-sub-metrics">
                <span>
                  {isPinnAvailable
                    ? `Final PINN Correction ĉ #${selIdx + 1}:`
                    : hasSimulation
                    ? `Analytical Fallback c_ana #${selIdx + 1}:`
                    : `Weight #${selIdx + 1}:`}{' '}
                  <strong>
                    {cMag !== null && cPhase !== null
                      ? `${cMag.toFixed(3)} ∠${formatSignedAngle(cPhase)}`
                      : '—'}
                  </strong>
                </span>
                <span>Gain dB: <strong>{cGainDb !== null ? `${formatSignedDb(cGainDb)} dB` : '—'}</strong></span>
              </div>
              <div className="telemetry-sub-metrics">
                <span>
                  Re / Im:{' '}
                  <strong>
                    {cpRe !== null && cpIm !== null
                      ? formatComplexRect(cpRe, cpIm)
                      : '—'}
                  </strong>
                </span>
              </div>
            </div>

            <div className="estimate-disclaimer-pill">
              {disclaimerText}
            </div>
          </div>
        </div>

        {/* TRANSITION ARROW 04 → 05 */}
        <div className="pipeline-flow-arrow" aria-hidden="true">
          <div className="arrow-line" />
          <span className="arrow-pulse">→</span>
          <span className="arrow-sub">ĉ · V_hw</span>
        </div>

        {/* ==============================================================
            STAGE 05: POST-COMPENSATION ARRAY
            ============================================================== */}
        <div className="pipeline-stage-card stage-card-05">
          <div className="stage-card-header">
            <div className="stage-num-badge badge-green">05</div>
            <span className="stage-role-label">RESTORED APERTURE</span>
          </div>

          <h3 className="stage-title">POST-COMPENSATION ARRAY</h3>
          <p className="stage-desc">
            Applying estimated compensation to observed hardware state yields restored excitation and radiation beam:
          </p>

          <div className="stage-data-box">
            {/* Input / Process / Output Hierarchy */}
            <div className="hierarchy-row">
              <span className="h-tag input-tag">INPUT:</span>
              <span className="h-val">V_hw,n and estimated weights ĉ_n</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag process-tag">PROCESS:</span>
              <span className="h-val">V_post,n = V_hw,n · ĉ_n</span>
            </div>
            <div className="hierarchy-row">
              <span className="h-tag output-tag">OUTPUT:</span>
              <span className="h-val mono">Restored Radiation Beam</span>
            </div>

            {/* Live Restored Aperture Metrics (Requirement 8) */}
            <div className="stage-live-telemetry">
              <div className="telemetry-label">
                {!hasSimulation
                  ? 'Restored Beam Correlation:'
                  : isPinnBeamActive
                  ? 'Restored Beam Correlation (PINN-Cal V4):'
                  : 'Restored Beam Correlation (Analytical Fallback):'}
              </div>
              <div className="telemetry-value-lg green-text mono">
                {beamCorr}
              </div>
              <div className="telemetry-sub-metrics">
                <span>Pointing Error: <strong>{pointingError !== null ? `${pointingError.toFixed(2)}°` : '—'}</strong></span>
                <span>NMSE: <strong>{activeNmseDb !== null ? `${activeNmseDb.toFixed(1)} dB` : '—'}</strong></span>
              </div>
              <div className="telemetry-sub-metrics">
                <span>V_post #{selIdx + 1}: <strong>{corrGainDb !== null ? `${formatSignedDb(corrGainDb)} dB` : '—'}</strong></span>
                <span>∠V_post: <strong>{corrPhase !== null ? formatSignedAngle(corrPhase) : '—'}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. PIPELINE FOOTER & RESTORED BEAM LINK (Requirement 18) */}
      <div className="detector-pipeline-footer" role="region" aria-label="Pipeline Mathematical Conclusion">
        <div className="pipeline-equation-statement">
          <span className="eq-term">PHYSICS PRIOR (c_prior)</span>
          <span className="eq-op">+</span>
          <span className="eq-term">BOUNDED NEURAL RESIDUAL (Δc)</span>
          <span className="eq-op">=</span>
          <span className="eq-term highlight-eq">ESTIMATED COMPENSATION (ĉ)</span>
          <span className="eq-op">→</span>
          <span className="eq-term green-eq">POST-COMPENSATION ARRAY (V_post)</span>
        </div>

        <button
          type="button"
          className="btn btn-secondary beam-inspect-btn"
          onClick={handleScrollToBeam}
          title="Scroll down to inspect far-field radiation beam restoration"
        >
          <span>Inspect Restored Beam Pattern</span>
          <span className="btn-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
};
