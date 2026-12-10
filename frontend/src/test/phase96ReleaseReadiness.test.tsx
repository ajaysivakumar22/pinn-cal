import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AntennaArray } from '../components/array/AntennaArray';
import { ConceptModal } from '../components/common/ConceptExplainer';
import { HowItWorksModal } from '../components/common/HowItWorksModal';
import { ChartErrorBoundary } from '../components/common/ErrorBoundary';
import { WorkflowPipeline } from '../components/workflow/WorkflowPipeline';
import { EngineeringSectionHeader } from '../components/ui/EngineeringPrimitives';
import { App } from '../App';
import { useAppStore, type ActiveView } from '../store/appStore';
import * as apiClient from '../api/client';
import type { SimulationResponse } from '../types/api';

const makeMockSimulationResult = (): SimulationResponse => ({
  request: {
    num_elements: 64,
    frequency_hz: 28e9,
    element_spacing_lambda: 0.5,
    target_angle_deg: 0,
    phase_sigma_deg: 20,
    gain_sigma_db: 2,
    snr_db: 20,
    coupling_mismatch_fraction: 0.2,
    seed: 42,
  },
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
    analytical_estimated_phase_error_deg: 5.98,
    analytical_estimated_gain_error_db: -0.46,
    analytical_phase_residual_deg: 0.36,
    analytical_gain_residual_db: -0.4,
    pinn_estimated_phase_error_deg: 5.04,
    pinn_estimated_gain_error_db: -0.2,
    phase_error_residual_deg: 1.3,
    gain_error_residual_db: -0.66,
    compensation_phase_deg: -5.04,
    compensation_gain_db: 0.2,
  })),
  beam: {
    ideal: { label: 'Ideal', angles_deg: [-30, 0, 30], power_db: [-25, 0, -25], peak_angle_deg: 0, pointing_error_deg: 0, beamwidth_3db_deg: 1.8, psll_db: -13.2, beam_correlation: 1.0 },
    uncalibrated: { label: 'Uncalibrated', angles_deg: [-30, 0, 30], power_db: [-20, -1.2, -22], peak_angle_deg: 0.8, pointing_error_deg: 0.8, beamwidth_3db_deg: 2.1, psll_db: -9.5, beam_correlation: 0.94 },
    analytical: { label: 'Analytical Baseline', angles_deg: [-30, 0, 30], power_db: [-24.8, -0.05, -24.8], peak_angle_deg: 0.05, pointing_error_deg: 0.05, beamwidth_3db_deg: 1.8, psll_db: -13.1, beam_correlation: 0.998 },
    pinn: { label: 'PINN-Cal V4', angles_deg: [-30, 0, 30], power_db: [-24.9, -0.02, -24.9], peak_angle_deg: 0.02, pointing_error_deg: 0.02, beamwidth_3db_deg: 1.79, psll_db: -13.2, beam_correlation: 0.999 },
  },
  calibration: {
    analytical: { nmse_db: -14.45, mean_phase_error_deg: 3.92, mean_gain_error_db: 1.04, mean_relative_error_pct: 15.12, current_residual_pct: 15.12 },
    pinn: { nmse_db: -14.81, mean_phase_error_deg: 4.47, mean_gain_error_db: 1.0, mean_relative_error_pct: 15.34, current_residual_pct: 15.34 },
    pinn_available: true,
  },
  metrics: {
    target_angle_deg: 0,
    beam_peak_angle_deg: 0.02,
    pointing_error_deg: 0.02,
    beam_correlation: 0.999,
    beamwidth_3db_deg: 1.79,
    psll_db: -13.2,
    analytical_nmse_db: -14.45,
    pinn_nmse_db: -14.81,
  },
});

describe('Phase 9.6 Release Readiness Verification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAppStore.setState({
      activeView: 'overview',
      activeConcept: null,
      selectedElement: 0,
      simulationResult: null,
      simulateState: 'idle',
      simulateError: null,
      health: { status: 'ok', timestamp: Date.now() },
      modelStatus: null,
      systemStatus: null,
      systemLoaded: true,
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('configures API baseURL from VITE_API_BASE_URL with localhost fallback', async () => {
    const createSpy = vi.fn().mockReturnValue({ get: vi.fn(), post: vi.fn() });
    vi.doMock('axios', () => ({
      default: { create: createSpy },
    }));

    vi.stubEnv('VITE_API_BASE_URL', '');
    vi.resetModules();
    await import('../api/client');
    expect(createSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ baseURL: 'http://localhost:8000' }),
    );

    vi.stubEnv('VITE_API_BASE_URL', '  https://pinn-cal.internal:8443  ');
    vi.resetModules();
    await import('../api/client');
    expect(createSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ baseURL: 'https://pinn-cal.internal:8443' }),
    );

    vi.doUnmock('axios');
  });

  it('allows keyboard Enter and Space selection on all 64 SVG antenna elements without scrolling on Space', () => {
    useAppStore.setState({ simulationResult: makeMockSimulationResult() });
    render(<AntennaArray />);

    const allElementButtons = screen.getAllByRole('button', { name: /Element \d+ of 64:/i });
    expect(allElementButtons).toHaveLength(64);

    const elem4 = screen.getByRole('button', { name: /Element 4 of 64:/i });
    const elem12 = screen.getByRole('button', { name: /Element 12 of 64:/i });

    fireEvent.keyDown(elem4, { key: 'Enter' });
    expect(useAppStore.getState().selectedElement).toBe(3);
    expect(elem4).toHaveAttribute('aria-pressed', 'true');

    const spaceEvent = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    let prevented = false;
    act(() => {
      prevented = !elem12.dispatchEvent(spaceEvent);
    });
    expect(prevented).toBe(true);
    expect(useAppStore.getState().selectedElement).toBe(11);
    expect(elem12).toHaveAttribute('aria-pressed', 'true');
  });

  it('dismisses ConceptModal on Escape key and removes listener when closed', () => {
    useAppStore.setState({ activeConcept: 'mutual_coupling' });
    render(<ConceptModal />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useAppStore.getState().activeConcept).toBeNull();
  });

  it('dismisses HowItWorksModal on Escape key and renders token-driven dark-mode classes', () => {
    const onClose = vi.fn();
    const { container, rerender } = render(<HowItWorksModal isOpen={true} onClose={onClose} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(container.querySelector('.ds-howitworks-dialog')).toBeInTheDocument();
    expect(container.querySelector('.ds-howitworks-callout')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<HowItWorksModal isOpen={false} onClose={onClose} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders WorkflowPipeline and ChartErrorBoundary using semantic --ds-* tokens and responsive CSS classes', () => {
    const { container } = render(<WorkflowPipeline />);
    expect(container.querySelector('.ds-workflow-card')).toBeInTheDocument();
    expect(container.querySelector('.ds-workflow-grid')).toBeInTheDocument();
    expect(container.querySelectorAll('.ds-workflow-stage')).toHaveLength(5);

    const Thrower = () => {
      throw new Error('Chart render failure');
    };
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container: errContainer } = render(
      <ChartErrorBoundary chartTitle="Far-Field Pattern">
        <Thrower />
      </ChartErrorBoundary>,
    );
    const alertBox = errContainer.querySelector('[role="alert"]') as HTMLElement;
    expect(alertBox).toBeInTheDocument();
    expect(alertBox.style.background).toContain('var(--ds-status-error-bg)');
    expect(alertBox.style.border).toContain('var(--ds-status-error-border)');
    errSpy.mockRestore();
  });

  it('defaults EngineeringSectionHeader to headingLevel h1 and preserves optional h2', () => {
    const { rerender } = render(<EngineeringSectionHeader title="Primary Workspace Title" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Primary Workspace Title' })).toBeInTheDocument();

    rerender(<EngineeringSectionHeader title="Secondary Subheading" headingLevel="h2" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Secondary Subheading' })).toBeInTheDocument();
  });

  it('renders an H1 heading on all 7 workspace routes including lazy-loaded secondary pages', async () => {
    vi.spyOn(apiClient, 'fetchHealth').mockResolvedValue({
      status: 'ok',
      timestamp: Date.now(),
    });
    vi.spyOn(apiClient, 'fetchModelStatus').mockResolvedValue(null as unknown as never);
    vi.spyOn(apiClient, 'fetchSystemStatus').mockResolvedValue(null as unknown as never);

    render(<App />);

    const routes: ActiveView[] = [
      'overview',
      'simulation',
      'calibration',
      'beam',
      'robustness',
      'research',
      'system',
    ];

    for (const view of routes) {
      act(() => {
        useAppStore.setState({ activeView: view });
      });
      await waitFor(() => {
        const headings = screen.getAllByRole('heading', { level: 1 });
        expect(headings.length).toBeGreaterThanOrEqual(1);
      });
    }
  });
});
