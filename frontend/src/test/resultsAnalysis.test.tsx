import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { BeforeAfterView } from '../components/charts/BeforeAfterView';
import { CalibrationPanel } from '../components/charts/CalibrationPanel';
import { ElementAnalysisChart } from '../components/charts/ElementAnalysisChart';
import { SimulationStory } from '../components/common/SimulationStory';
import { CalibrationExplorer } from '../pages/CalibrationExplorer';
import { BeamLab } from '../pages/BeamLab';
import { RobustnessLab } from '../pages/RobustnessLab';
import { ResearchStatus } from '../pages/ResearchStatus';
import { SystemStatusPage } from '../pages/SystemStatusPage';
import * as apiClient from '../api/client';
import { DEFAULT_CONFIG, useAppStore } from '../store/appStore';
import type { RobustnessResponse, SimulationResponse } from '../types/api';

const makeSim = (pinnAvailable: boolean): SimulationResponse => ({
  request: { ...DEFAULT_CONFIG },
  pinn_available: pinnAvailable,
  pinn_compatibility_message: pinnAvailable
    ? 'PINN model active: 64 elements @ 28 GHz.'
    : 'PINN unavailable for 32 elements.',
  elements: Array.from({ length: 64 }, (_, i) => ({
    element_index: i,
    ideal_real: 1,
    ideal_imag: 0,
    ideal_magnitude: 1,
    ideal_phase_deg: 0,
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
    pinn_correction_real: pinnAvailable ? 1.02 : null,
    pinn_correction_imag: pinnAvailable ? -0.09 : null,
    pinn_correction_magnitude: pinnAvailable ? 1.023 : null,
    pinn_correction_phase_deg: pinnAvailable ? -5.04 : null,
  })),
  beam: {
    ideal: { label: 'Ideal', angles_deg: [-30, 0, 30], power_db: [-25, 0, -25], peak_angle_deg: 0, pointing_error_deg: 0, beamwidth_3db_deg: 1.8, psll_db: -13.2, beam_correlation: 1.0 },
    uncalibrated: { label: 'Uncalibrated', angles_deg: [-30, 0, 30], power_db: [-20, -1.2, -22], peak_angle_deg: 0.8, pointing_error_deg: 0.8, beamwidth_3db_deg: 2.1, psll_db: -9.5, beam_correlation: 0.94 },
    analytical: { label: 'Analytical Baseline', angles_deg: [-30, 0, 30], power_db: [-24.8, -0.05, -24.8], peak_angle_deg: 0.05, pointing_error_deg: 0.05, beamwidth_3db_deg: 1.8, psll_db: -13.1, beam_correlation: 0.998 },
    pinn: pinnAvailable
      ? { label: 'PINN-Cal V4', angles_deg: [-30, 0, 30], power_db: [-24.9, -0.02, -24.9], peak_angle_deg: 0.02, pointing_error_deg: 0.02, beamwidth_3db_deg: 1.79, psll_db: -13.2, beam_correlation: 0.999 }
      : null,
  },
  calibration: {
    analytical: {
      nmse_db: -14.45,
      mean_phase_error_deg: 3.92,
      mean_gain_error_db: 1.04,
      mean_relative_error_pct: 15.12,
      current_residual_pct: 15.12,
    },
    pinn: pinnAvailable
      ? {
          nmse_db: -18.2,
          mean_phase_error_deg: 1.4,
          mean_gain_error_db: 0.3,
          mean_relative_error_pct: 8.1,
          current_residual_pct: 8.1,
        }
      : null,
    pinn_available: pinnAvailable,
  },
  metrics: {
    target_angle_deg: 20,
    beam_peak_angle_deg: 0.05, // intentionally analytical summary
    pointing_error_deg: 0.05,
    beam_correlation: 0.998,
    beamwidth_3db_deg: 1.78,
    psll_db: -13.2,
    analytical_nmse_db: -14.45,
    pinn_nmse_db: pinnAvailable ? -18.2 : null,
  },
});

const mockSnrRobustness: RobustnessResponse = {
  sweep_type: 'snr',
  levels: [40, 20, 10],
  points: [
    {
      level: 40,
      analytical_nmse_db: -25.1,
      pinn_nmse_db: -25.4,
      analytical_phase_error_deg: 1.1,
      pinn_phase_error_deg: 1.0,
      analytical_gain_error_db: 0.25,
      pinn_gain_error_db: 0.2,
      analytical_relative_error_pct: 4.5,
      pinn_relative_error_pct: 4.2,
    },
    {
      level: 10,
      analytical_nmse_db: -6.2,
      pinn_nmse_db: -11.4,
      analytical_phase_error_deg: 9.8,
      pinn_phase_error_deg: 5.1,
      analytical_gain_error_db: 2.1,
      pinn_gain_error_db: 1.1,
      analytical_relative_error_pct: 38.0,
      pinn_relative_error_pct: 21.5,
    },
  ],
  pinn_available: true,
  note: 'Fresh SNR sweep.',
};

describe('PINN-Cal Phase 6 Results & Analysis Pages', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAppStore.setState({
      config: { ...DEFAULT_CONFIG },
      simulationResult: makeSim(true),
      simulateState: 'success',
      simulateError: null,
      robustnessResult: null,
      robustnessState: 'idle',
      robustnessError: null,
      health: null,
      systemStatus: null,
      modelStatus: null,
      selectedElement: 0,
      calibrationMetric: 'phase_error',
    });
  });

  it('clearly distinguishes Analytical Baseline vs PINN-Cal V4 and handles PINN unavailable without analytical leak', () => {
    const { rerender } = render(
      <>
        <BeforeAfterView />
        <BeamLab />
      </>,
    );

    expect(screen.getAllByText('PINN-Cal V4').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/After Peak \(PINN-Cal V4\)/i)).toHaveLength(1);
    expect(screen.getAllByText('+0.02°').length).toBeGreaterThanOrEqual(2);

    // Switch to PINN unavailable: BeamLab must show Unavailable for PINN-Cal V4 Peak instead of analytical 0.05°
    act(() => {
      useAppStore.setState({ simulationResult: makeSim(false) });
    });
    rerender(
      <>
        <BeforeAfterView />
        <BeamLab />
      </>,
    );

    expect(screen.getByText(/PINN-Cal V4 Unavailable for This Configuration/i)).toBeInTheDocument();
    expect(screen.getByText('After Peak (Analytical Fallback)')).toBeInTheDocument();
    expect(screen.getAllByText('Unavailable').length).toBeGreaterThanOrEqual(5);
    expect(screen.queryByText('+0.02°')).not.toBeInTheDocument();
  });

  it('renders clean SimulationStory text without raw LaTeX and awaits cleanly when missing', () => {
    const { container, rerender } = render(
      <>
        <CalibrationPanel />
        <ElementAnalysisChart />
        <SimulationStory />
      </>,
    );

    expect(container.textContent).toContain('C = H⁻¹');
    expect(container.textContent).not.toContain('$C =');

    act(() => {
      useAppStore.setState({ simulationResult: null, simulateState: 'idle' });
    });
    rerender(
      <>
        <CalibrationPanel />
        <ElementAnalysisChart />
        <SimulationStory />
      </>,
    );

    expect(screen.getAllByText(/Awaiting simulation/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText('Simulation Debrief')).not.toBeInTheDocument();
  });

  it('handles missing PINN estimates in CalibrationExplorer without fake zero shading', () => {
    act(() => {
      useAppStore.setState({
        simulationResult: makeSim(false),
        calibrationMetric: 'pinn_phase_est',
      });
    });

    const { container } = render(<CalibrationExplorer />);
    expect(screen.getAllByText('Analytical Fallback').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Metric Unavailable')).toBeInTheDocument();
    expect(container.querySelector('.ds-element-map-grid')).toHaveTextContent('—');
  });

  it('detects stale RobustnessLab results and keeps labels bound to executed sweep_type', async () => {
    vi.spyOn(apiClient, 'postRobustness').mockResolvedValue(mockSnrRobustness);

    render(<RobustnessLab />);
    fireEvent.click(screen.getByRole('button', { name: /Start Monte Carlo Experiment/i }));

    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      useAppStore.setState({
        robustnessResult: mockSnrRobustness,
        robustnessState: 'success',
      });
    });

    expect(screen.getByText(/Fresh Live Monte Carlo Result · Signal-to-Noise Ratio/i)).toBeInTheDocument();

    // Change dropdown to coupling without re-running
    fireEvent.change(screen.getByLabelText(/Sweep Parameter/i), { target: { value: 'coupling' } });

    expect(screen.getByText('Stale Monte Carlo Results')).toBeInTheDocument();
    expect(screen.getByText('Stale Results')).toBeInTheDocument();
    // Charts and table stay tied to actual returned SNR sweep (dB), not newly selected coupling fraction
    expect(screen.getByText(/Calibration Accuracy: NMSE vs Signal-to-Noise Ratio/i)).toBeInTheDocument();
    expect(screen.getByText('Level (dB)')).toBeInTheDocument();
  });

  it('transitions RobustnessLab cleanly from running to error state and supports retry', async () => {
    vi.spyOn(apiClient, 'postRobustness').mockRejectedValueOnce(new Error('Monte Carlo sweep timeout'));

    render(<RobustnessLab />);
    fireEvent.click(screen.getByRole('button', { name: /Start Monte Carlo Experiment/i }));
    expect(screen.getByText('Monte Carlo Sweep Executing')).toBeInTheDocument();

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByText('Robustness Data Unavailable')).toBeInTheDocument();
    expect(screen.getByText('Monte Carlo sweep timeout')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Retry Experiment/i })).toBeInTheDocument();
  });

  it('does not fabricate hardware/model metadata or stale V3 paths when backend is offline', () => {
    vi.spyOn(apiClient, 'fetchHealth').mockRejectedValue(new Error('offline'));
    vi.spyOn(apiClient, 'fetchSystemStatus').mockRejectedValue(new Error('offline'));
    vi.spyOn(apiClient, 'fetchModelStatus').mockRejectedValue(new Error('offline'));

    const { container } = render(
      <>
        <ResearchStatus />
        <SystemStatusPage />
      </>,
    );

    expect(container.textContent).not.toContain('models/pinn_cal_final_best.pth');
    expect(container.textContent).not.toContain('NVIDIA GeForce GTX 1650');
    expect(container.textContent).not.toContain('3.11.15');
    expect(container.textContent).not.toContain('Epoch 29');
    expect(screen.getByText('Backend Unreachable')).toBeInTheDocument();
    expect(screen.getAllByText(/Unavailable \(backend offline\)/i).length).toBeGreaterThanOrEqual(2);
  });
});
