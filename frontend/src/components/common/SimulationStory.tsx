import React from 'react';
import { useAppStore } from '../../store/appStore';
import { EngineeringPanel, EngineeringStatusBadge } from '../ui';

export const SimulationStory: React.FC = () => {
  const { simulationResult, simulateState, config, superMode } = useAppStore();

  if (simulateState !== 'success' || !simulationResult) {
    return null;
  }

  const { beam, calibration, pinn_available } = simulationResult;
  const req = simulationResult.request ?? config;
  const pinnActive = pinn_available === true && calibration.pinn !== null && beam.pinn !== null;

  const targetAngle = req.target_angle_deg;
  const restoredBeam = pinnActive && beam.pinn ? beam.pinn : beam.analytical;
  const restoredLabel = pinnActive ? 'PINN-Cal V4' : 'Analytical Baseline';

  const peakAngle = restoredBeam.peak_angle_deg;
  const pointingErr = Math.abs(restoredBeam.pointing_error_deg);
  const correlation = restoredBeam.beam_correlation ?? 0;
  const anaNmse = calibration.analytical.nmse_db;
  const pinnNmse = calibration.pinn?.nmse_db;

  const uncalPeak = beam.uncalibrated.peak_angle_deg;
  const uncalErr = Math.abs(beam.uncalibrated.pointing_error_deg);

  const fmtDeg = (v: number, decimals = 1) => `${v > 0 ? `+${v.toFixed(decimals)}` : v.toFixed(decimals)}°`;

  const uncalPointingSentence =
    uncalErr < 0.05
      ? `The uncalibrated beam peak remained aligned at ${fmtDeg(uncalPeak)}, producing a pointing error of ${uncalErr.toFixed(2)}°.`
      : `Hardware phase and gain errors shifted the uncalibrated beam peak to ${fmtDeg(uncalPeak)}, resulting in an uncalibrated pointing error of ${uncalErr.toFixed(2)}°.`;

  const restorationSentence =
    pointingErr < 0.05
      ? `Following ${restoredLabel} calibration, the restored beam peak aligned with the target at ${fmtDeg(peakAngle)} (residual pointing error ${pointingErr.toFixed(2)}°).`
      : `Following ${restoredLabel} calibration, the restored beam peaked at ${fmtDeg(peakAngle)}, reducing pointing error to ${pointingErr.toFixed(2)}°.`;

  return (
    <EngineeringPanel
      title="Simulation Debrief"
      subtitle="Derived from current realization"
      actions={
        <EngineeringStatusBadge
          tone={pinnActive ? 'info' : 'warning'}
          label={superMode ? 'Super Report Active' : restoredLabel}
        />
      }
      className="simulation-story-card"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, lineHeight: 1.55 }}>
        <p style={{ margin: 0 }}>
          <strong>Command:</strong> The <span className="ds-num">{req.num_elements}</span>-element uniform linear array was steered toward{' '}
          <strong className="ds-num">{fmtDeg(targetAngle)}</strong> at{' '}
          <strong className="ds-num">{(req.frequency_hz / 1e9).toFixed(0)} GHz</strong> ({req.element_spacing_lambda.toFixed(2)}λ spacing).
        </p>

        <p style={{ margin: 0 }}>
          <strong>Impairment:</strong> Random element phase skews (<strong className="ds-num">σ = {req.phase_sigma_deg.toFixed(1)}°</strong>)
          and gain perturbations (<strong className="ds-num">σ = {req.gain_sigma_db.toFixed(1)} dB</strong>), mutual coupling mismatch (
          <strong className="ds-num">±{(req.coupling_mismatch_fraction * 100).toFixed(0)}%</strong>), and thermal noise (
          <strong className="ds-num">SNR = {req.snr_db.toFixed(0)} dB</strong>) perturbed the observed currents.{' '}
          {uncalPointingSentence}
        </p>

        <p style={{ margin: 0 }}>
          <strong>Diagnosis &amp; Calibration:</strong> Complex compensation weights <span className="ds-num">C = H⁻¹</span> were evaluated from the coupled RF port observations.
        </p>

        <p style={{ margin: 0 }}>
          <strong>Restoration &amp; Verification:</strong> {restorationSentence} Restored beam correlation reached{' '}
          <strong className="ds-num">{correlation.toFixed(4)}</strong>.{' '}
          {pinnActive && pinnNmse != null
            ? `On this realization, Analytical Baseline NMSE was ${anaNmse.toFixed(2)} dB and PINN-Cal V4 NMSE was ${pinnNmse.toFixed(2)} dB.`
            : `On this realization, Analytical Baseline NMSE was ${anaNmse.toFixed(2)} dB (PINN-Cal V4 unavailable for this configuration).`}
        </p>
      </div>
    </EngineeringPanel>
  );
};
