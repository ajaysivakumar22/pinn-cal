import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { PinnDetectorFlow } from '../components/array/PinnDetectorFlow';
import { DEFAULT_CONFIG, useAppStore } from '../store/appStore';
import type { ModelStatus, SimulationResponse } from '../types/api';

const mockModelStatus: ModelStatus = {
  model_name: 'PINNCalV4',
  version: '4.0.0',
  architecture: 'PINNCalV4 (PhysicsPreconditioner + BoundedResidualDenoiser)',
  tikhonov_delta: 0.15,
  residual_alpha: 0.5,
  bounded: true,
  parameter_count: 33088,
  trainable_parameters: 33088,
  best_epoch: null,
  checkpoint: 'pinn_v4_tikhonov015_seed42.pth',
  checkpoint_sha256: 'e3b0c442',
  loaded: true,
  load_error: null,
  expected_elements: 64,
  expected_frequency_hz: 28e9,
  expected_spacing_lambda: 0.5,
};

const makeElement = (i: number) => ({
  element_index: i,
  ideal_real: 1.0,
  ideal_imag: 0.0,
  ideal_magnitude: 1.0,
  ideal_phase_deg: 0.0,
  hardware_real: 0.9,
  hardware_imag: 0.1,
  hardware_magnitude: 0.905,
  hardware_phase_deg: 6.34,
  gain_error_db: -0.86,
  phase_error_deg: 6.34,
  observed_real: 0.012 + i * 0.001,
  observed_imag: -0.004,
  analytical_correction_real: 1.05,
  analytical_correction_imag: -0.11,
  analytical_correction_magnitude: 1.055,
  analytical_correction_phase_deg: -5.98,
  pinn_correction_real: 1.02 + i * 0.001,
  pinn_correction_imag: -0.09,
  pinn_correction_magnitude: 1.023 + i * 0.001,
  pinn_correction_phase_deg: -5.04,
  pinn_physics_prior_real: 1.0,
  pinn_physics_prior_imag: -0.08,
  pinn_physics_prior_magnitude: 1.0032 + i * 0.001,
  pinn_physics_prior_phase_deg: -4.57,
  pinn_neural_residual_real: 0.02,
  pinn_neural_residual_imag: -0.01,
  pinn_neural_residual_magnitude: 0.0224 + i * 0.0005,
  pinn_neural_residual_phase_deg: -26.57,
});

const mockSimulation: SimulationResponse = {
  request: { ...DEFAULT_CONFIG },
  pinn_available: true,
  pinn_compatibility_message: 'PINN model active: 64 elements @ 28 GHz.',
  elements: Array.from({ length: 64 }, (_, i) => makeElement(i)),
  beam: {
    ideal: { label: 'Ideal', angles_deg: [-30, 0, 30], power_db: [-25, 0, -25], peak_angle_deg: 0, pointing_error_deg: 0, beamwidth_3db_deg: 1.8, psll_db: -13.2, beam_correlation: 1.0 },
    uncalibrated: { label: 'Uncalibrated', angles_deg: [-30, 0, 30], power_db: [-20, -1.2, -22], peak_angle_deg: 0.8, pointing_error_deg: 0.8, beamwidth_3db_deg: 2.1, psll_db: -9.5, beam_correlation: 0.94 },
    analytical: { label: 'Analytical Baseline', angles_deg: [-30, 0, 30], power_db: [-24.8, -0.05, -24.8], peak_angle_deg: 0.05, pointing_error_deg: 0.05, beamwidth_3db_deg: 1.8, psll_db: -13.1, beam_correlation: 0.998 },
    pinn: { label: 'PINN-Cal V4', angles_deg: [-30, 0, 30], power_db: [-24.9, -0.02, -24.9], peak_angle_deg: 0.02, pointing_error_deg: 0.02, beamwidth_3db_deg: 1.79, psll_db: -13.2, beam_correlation: 0.999 },
  },
  calibration: {
    analytical: { nmse_db: -14.45, mean_phase_error_deg: 3.92, mean_gain_error_db: 1.04, mean_relative_error_pct: 15.12, current_residual_pct: 15.12 },
    pinn: { nmse_db: -18.2, mean_phase_error_deg: 1.4, mean_gain_error_db: 0.3, mean_relative_error_pct: 8.1, current_residual_pct: 8.1 },
    pinn_available: true,
  },
  metrics: {
    target_angle_deg: 20,
    beam_peak_angle_deg: 20.02,
    pointing_error_deg: 0.02,
    beam_correlation: 0.999,
    beamwidth_3db_deg: 1.79,
    psll_db: -13.2,
    analytical_nmse_db: -14.45,
    pinn_nmse_db: -18.2,
  },
};

describe('PINN-Cal Phase 5 Diagnostic Refinement', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAppStore.setState({
      config: { ...DEFAULT_CONFIG },
      simulationResult: mockSimulation,
      simulateState: 'success',
      modelStatus: mockModelStatus,
      selectedElement: 0,
    });
  });

  it('renders five-stage flow, compact comparison strip, and clear bound distinction', () => {
    const { container } = render(<PinnDetectorFlow />);

    expect(screen.getByRole('heading', { name: /OBSERVED \/ IMPAIRED CURRENT/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /TIKHONOV PRECONDITIONER/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /BOUNDED NEURAL RESIDUAL/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /ESTIMATED COMPENSATION/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /POST-COMPENSATION ARRAY/i })).toBeInTheDocument();

    const comparison = screen.getByRole('region', { name: 'Selected Element V4 Magnitude Comparison' });
    expect(comparison).toHaveTextContent('Physics Prior |c_prior|');
    expect(comparison).toHaveTextContent('1.0032');
    expect(comparison).toHaveTextContent('Learned Residual |Δc|');
    expect(comparison).toHaveTextContent('0.0224');
    expect(comparison).toHaveTextContent('Final PINN Correction |ĉ|');
    expect(comparison).toHaveTextContent('1.0230');

    // Clarifies bound applies to Δc only, not ĉ
    expect(
      screen.getByText(/bounds the learned residual Δc only — not the final correction ĉ/i),
    ).toBeInTheDocument();

    // Compact layout preserves non-duplicated angle readouts
    expect(screen.getAllByText(/1\.003 ∠-4\.6°/i)).toHaveLength(1);
    expect(screen.getAllByText(/0\.0224 ∠-26\.6°/i)).toHaveLength(1);
    expect(screen.getAllByText(/1\.023 ∠-5\.0°/i)).toHaveLength(1);

    expect(container.querySelector('.ds-diag-comparison-grid')).toBeInTheDocument();
  });

  it('synchronizes comparison strip and all 5 stages when selected element changes', () => {
    const { rerender } = render(<PinnDetectorFlow />);
    expect(screen.getByText(/Selected Element #1 — V4 Magnitude Decomposition/i)).toBeInTheDocument();
    expect(screen.getByText('1.0032')).toBeInTheDocument();

    act(() => {
      useAppStore.getState().setSelectedElement(10);
    });
    rerender(<PinnDetectorFlow />);

    expect(screen.getByText(/Selected Element #11 — V4 Magnitude Decomposition/i)).toBeInTheDocument();
    expect(screen.getByText('INSPECTING ELEMENT #11 OF 64')).toBeInTheDocument();
    expect(screen.getByText('1.0132')).toBeInTheDocument();
    expect(screen.getByText('0.0274')).toBeInTheDocument();
    expect(screen.getByText('1.0330')).toBeInTheDocument();
  });

  it('shows explicit unavailable states when backend scalar magnitudes or PINN outputs are missing', () => {
    // Case A: PINN active, but backend magnitude diagnostic scalars omitted (must NOT infer them)
    act(() => {
      useAppStore.setState({
        simulationResult: {
          ...mockSimulation,
          elements: mockSimulation.elements.map((e) => ({
            ...e,
            pinn_physics_prior_magnitude: null,
            pinn_neural_residual_magnitude: null,
          })),
        },
      });
    });
    const { rerender } = render(<PinnDetectorFlow />);
    const comp = screen.getByRole('region', { name: 'Selected Element V4 Magnitude Comparison' });
    expect(comp).toHaveTextContent('Unavailable');
    expect(comp).toHaveTextContent('1.0230'); // Final authoritative scalar remains displayed

    // Case B: Analytical fallback (PINN unavailable)
    act(() => {
      useAppStore.setState({
        simulationResult: {
          ...mockSimulation,
          pinn_available: false,
          elements: mockSimulation.elements.map((e) => ({
            ...e,
            pinn_correction_real: null,
            pinn_correction_imag: null,
            pinn_correction_magnitude: null,
            pinn_correction_phase_deg: null,
            pinn_physics_prior_real: null,
            pinn_physics_prior_imag: null,
            pinn_physics_prior_magnitude: null,
            pinn_physics_prior_phase_deg: null,
            pinn_neural_residual_real: null,
            pinn_neural_residual_imag: null,
            pinn_neural_residual_magnitude: null,
            pinn_neural_residual_phase_deg: null,
          })),
          beam: { ...mockSimulation.beam, pinn: null },
          calibration: { ...mockSimulation.calibration, pinn: null, pinn_available: false },
        },
      });
    });
    rerender(<PinnDetectorFlow />);

    expect(screen.getByText('PINN Unavailable (Analytical Fallback)')).toBeInTheDocument();
    expect(screen.getAllByText('Unavailable').length).toBeGreaterThanOrEqual(3);
  });

  it('hides theoretical √2·α residual bound when model assumptions or scaling are invalid', () => {
    act(() => {
      useAppStore.setState({
        modelStatus: {
          ...mockModelStatus,
          bounded: false,
          residual_alpha: 0,
        },
      });
    });

    const { container } = render(<PinnDetectorFlow />);
    expect(screen.getByText('α BOUND UNAVAILABLE')).toBeInTheDocument();
    expect(screen.getByText('Bound Unavailable')).toBeInTheDocument();
    expect(
      screen.getByText(/Theoretical residual bound \|Δc\| ≤ √2·α unavailable/i),
    ).toBeInTheDocument();
    expect(container.textContent).not.toContain('0.707');
  });
});
