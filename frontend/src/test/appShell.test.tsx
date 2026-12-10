import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { AppShell } from '../components/layout/AppShell';
import { BottomStatusBar } from '../components/layout/BottomStatusBar';
import { Sidebar } from '../components/layout/Sidebar';
import { TopStatusBar } from '../components/layout/TopStatusBar';
import * as apiClient from '../api/client';
import { useAppStore } from '../store/appStore';
import type { ActiveView } from '../types/api';

describe('PINN-Cal Phase 3 Application Shell', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAppStore.setState({
      activeView: 'overview',
      simulateState: 'idle',
      simulateError: null,
      simulationResult: null,
      selectedElement: null,
      isHowItWorksOpen: false,
      health: {
        status: 'ok',
        timestamp: Date.now(),
        uptime_s: 42,
        scientific_core_available: true,
        scientific_core_error: null,
        pinn_model_loaded: true,
        pinn_model_error: null,
      },
      systemStatus: {
        python_version: '3.11.15',
        pytorch_version: '2.5.1+cu121',
        cuda_available: true,
        gpu_name: 'NVIDIA GeForce GTX 1650',
        cuda_device_count: 1,
        platform: 'Windows',
        scientific_core_available: true,
        scientific_core_error: null,
        backend_uptime_s: 42,
      },
      modelStatus: {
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
      },
    });
  });

  it('renders 44px header with clean PINN-Cal wordmark, workspace context, and supported How it Works action', () => {
    render(<TopStatusBar onOpenMobileNav={vi.fn()} />);

    const banner = screen.getByRole('banner');
    expect(banner).toBeInTheDocument();
    expect(banner.textContent).not.toContain('P★');
    expect(screen.getByText('Workspace:')).toBeInTheDocument();
    expect(screen.getByText('Overview')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /How it Works/i }));
    expect(useAppStore.getState().isHowItWorksOpen).toBe(true);
  });

  it('navigates across all 7 ActiveView destinations, PINN V4 Diagnostics node, and dashboard alias', () => {
    const onCloseMobile = vi.fn();
    render(<Sidebar isOpenOnMobile onCloseMobile={onCloseMobile} />);

    const routes: Array<{ label: string; expectedView: ActiveView }> = [
      { label: 'Overview', expectedView: 'overview' },
      { label: 'Live Array & Inspector', expectedView: 'simulation' },
      { label: 'Calibration Console', expectedView: 'calibration' },
      { label: 'Beam Restoration Lab', expectedView: 'beam' },
      { label: 'Robustness Lab', expectedView: 'robustness' },
      { label: 'Research & Benchmarks', expectedView: 'research' },
      { label: 'System & Diagnostics', expectedView: 'system' },
    ];

    for (const route of routes) {
      fireEvent.click(screen.getByRole('button', { name: route.label }));
      expect(useAppStore.getState().activeView).toBe(route.expectedView);
    }

    // Sub-node maps cleanly to existing 'simulation' view without inventing a route
    fireEvent.click(screen.getByRole('button', { name: /PINN V4 Diagnostics/i }));
    expect(useAppStore.getState().activeView).toBe('simulation');

    // Legacy 'dashboard' alias highlights 'Live Array & Inspector'
    act(() => {
      useAppStore.setState({ activeView: 'dashboard' });
    });
    expect(
      screen.getByRole('button', { name: 'Live Array & Inspector' }),
    ).toHaveAttribute('aria-current', 'page');

    expect(onCloseMobile).toHaveBeenCalled();
  });

  it('renders 26px BottomStatusBar exclusively from live Zustand application state', () => {
    const { rerender } = render(<BottomStatusBar />);

    expect(screen.getByRole('contentinfo')).toHaveTextContent('Backend:Online');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Model:PINNCalV4 v4.0.0 (Loaded)');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Sim:Ready (Idle)');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Selected Element:None');

    act(() => {
      useAppStore.setState({
        health: {
          status: 'degraded',
          timestamp: Date.now(),
          uptime_s: 50,
          scientific_core_available: true,
          scientific_core_error: null,
          pinn_model_loaded: false,
          pinn_model_error: 'Not loaded',
        },
        modelStatus: null,
        simulateState: 'computing',
        selectedElement: 11,
      });
    });
    rerender(<BottomStatusBar />);

    expect(screen.getByRole('contentinfo')).toHaveTextContent('Backend:Offline');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Model:Unavailable');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Sim:Computing…');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Selected Element:#12 / 64');
  });

  it('keeps AppShell mounted and adds zero extra API polling when switching workspace views', async () => {
    const healthSpy = vi.spyOn(apiClient, 'fetchHealth').mockRejectedValue(new Error('offline'));
    const sysSpy = vi.spyOn(apiClient, 'fetchSystemStatus').mockRejectedValue(new Error('offline'));
    const modelSpy = vi.spyOn(apiClient, 'fetchModelStatus').mockRejectedValue(new Error('offline'));

    await act(async () => {
      render(
        <AppShell>
          <div>Workspace Content</div>
        </AppShell>,
      );
    });

    const initialCalls =
      healthSpy.mock.calls.length + sysSpy.mock.calls.length + modelSpy.mock.calls.length;

    fireEvent.click(screen.getByRole('button', { name: 'Calibration Console' }));
    fireEvent.click(screen.getByRole('button', { name: 'Beam Restoration Lab' }));
    fireEvent.click(screen.getByRole('button', { name: 'Research & Benchmarks' }));

    const afterCalls =
      healthSpy.mock.calls.length + sysSpy.mock.calls.length + modelSpy.mock.calls.length;
    expect(afterCalls).toBe(initialCalls);
  });
});
