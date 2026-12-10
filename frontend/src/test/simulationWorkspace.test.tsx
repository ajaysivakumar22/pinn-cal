import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Dashboard } from '../pages/Dashboard';
import { CalibrationFlow } from '../components/array/CalibrationFlow';
import { ControlPanel } from '../components/controls/ControlPanel';
import { ElementInspector } from '../components/array/ElementInspector';
import * as apiClient from '../api/client';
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

const mockSimulation: SimulationResponse = {
  request: { ...DEFAULT_CONFIG },
  pinn_available: true,
  pinn_compatibility_message: 'PINN model active: 64 elements @ 28 GHz.',
  elements: Array.from({ length: 64 }, (_, i) => ({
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
    observed_real: 0.012,
    observed_imag: -0.004,
    analytical_correction_real: 1.05,
    analytical_correction_imag: -0.11,
    analytical_correction_magnitude: 1.055,
    analytical_correction_phase_deg: -5.98,
    pinn_correction_real: 1.02,
    pinn_correction_imag: -0.09,
    pinn_correction_magnitude: 1.023,
    pinn_correction_phase_deg: -5.04,
    pinn_physics_prior_real: 1.0,
    pinn_physics_prior_imag: -0.08,
    pinn_physics_prior_magnitude: 1.0032,
    pinn_physics_prior_phase_deg: -4.57,
    pinn_neural_residual_real: 0.02,
    pinn_neural_residual_imag: -0.01,
    pinn_neural_residual_magnitude: 0.02236,
    pinn_neural_residual_phase_deg: -26.57,
    true_phase_error_deg: 6.34,
    true_gain_error_db: -0.86,
    pinn_estimated_phase_error_deg: 5.04,
    pinn_estimated_gain_error_db: -0.2,
    phase_error_residual_deg: 1.3,
    gain_error_residual_db: -0.66,
  })),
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

describe('PINN-Cal Phase 4 Main Simulation Workspace', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAppStore.setState({
      config: { ...DEFAULT_CONFIG },
      simulationResult: mockSimulation,
      simulateState: 'success',
      simulateError: null,
      modelStatus: mockModelStatus,
      selectedElement: 0,
      arrayDisplayMode: 'calibrated',
    });
  });

  it('renders single docked ElementInspector (removes duplicate inline inspector) and Franky slots', () => {
    const { container } = render(<Dashboard />);

    // Exactly ONE ElementInspector mounted in the right dock
    const inspectors = screen.getAllByRole('region', { name: 'Selected Element Detail Inspector' });
    expect(inspectors).toHaveLength(1);
    expect(screen.getByRole('complementary', { name: 'Docked Element Inspector' })).toContainElement(inspectors[0]);

    // No marketing hero banner heading
    expect(screen.queryByText(/THE ANTENNA IS IMPAIRED/i)).not.toBeInTheDocument();

    // Franky approved post-timeskip portrait present in simulation workspace toolbar
    expect(container.querySelector('[data-franky-placement="workspace"]')).toHaveAttribute('data-asset-status', 'approved-asset');

    // Narrow inspector toggle collapses/expands dock
    const toggleBtn = screen.getByRole('button', { name: /Hide Element Inspector/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByRole('complementary', { name: 'Docked Element Inspector' })).toHaveClass('is-collapsed');
  });

  it('synchronizes array element selection and ULA coordinate with docked ElementInspector', () => {
    const { rerender } = render(<ElementInspector />);
    expect(screen.getByText('ELEMENT #1')).toBeInTheDocument();
    expect(screen.getByText('-15.75 λ')).toBeInTheDocument();

    act(() => {
      useAppStore.getState().setSelectedElement(31);
    });
    rerender(<ElementInspector />);

    expect(screen.getByText('ELEMENT #32')).toBeInTheDocument();
    expect(screen.getByText('-0.25 λ')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(useAppStore.getState().selectedElement).toBe(32);
  });

  it('enforces existing parameter bounds and executes simulation workflow cleanly', async () => {
    const postSpy = vi.spyOn(apiClient, 'postSimulation').mockResolvedValue(mockSimulation);
    render(<ControlPanel />);

    const angleInput = screen.getByLabelText(/Steering Angle/i);
    fireEvent.change(angleInput, { target: { value: '75' } });
    expect(screen.getByRole('alert')).toHaveTextContent('Allowed range: [-60, 60] deg');
    expect(useAppStore.getState().config.target_angle_deg).toBe(20);

    fireEvent.change(angleInput, { target: { value: '30' } });
    expect(useAppStore.getState().config.target_angle_deg).toBe(30);

    // Switching away from 64 elements triggers compatibility guard without blocking run
    fireEvent.change(screen.getByLabelText(/Elements/i), { target: { value: '32' } });
    expect(screen.getByText(/PINN Compatibility Guard/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset Standard Parameters/i }));
    expect(useAppStore.getState().config).toEqual(DEFAULT_CONFIG);

    fireEvent.click(screen.getByRole('button', { name: /Run Calibration/i }));
    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith(DEFAULT_CONFIG);
    });
  });

  it('removes synthetic idle placeholders in CalibrationFlow and labels PINN unavailable explicitly', () => {
    act(() => {
      useAppStore.setState({ simulationResult: null, simulateState: 'idle' });
    });
    const { container, rerender } = render(<CalibrationFlow />);

    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(8);
    expect(container.textContent).not.toContain('18.50');
    expect(container.textContent).not.toContain('20.00');

    // Analytical fallback mode with null PINN predictions must not show fake PINN numbers
    act(() => {
      useAppStore.setState({
        simulateState: 'success',
        simulationResult: {
          ...mockSimulation,
          pinn_available: false,
          elements: mockSimulation.elements.map((e) => ({
            ...e,
            pinn_correction_real: null,
            pinn_correction_imag: null,
            pinn_correction_magnitude: null,
            pinn_correction_phase_deg: null,
            pinn_estimated_phase_error_deg: null,
            pinn_estimated_gain_error_db: null,
            phase_error_residual_deg: null,
            gain_error_residual_db: null,
          })),
        },
      });
    });
    rerender(<CalibrationFlow />);

    expect(screen.getByText(/PINN Unavailable \(Analytical Fallback\)/i)).toBeInTheDocument();
    expect(screen.getByText('2. PINN ESTIMATE (UNAVAILABLE)')).toBeInTheDocument();
    expect(screen.getByText('+6.34°')).toBeInTheDocument(); // Real impaired error remains visible
    expect(container.textContent).not.toContain('18.50');
  });
});
