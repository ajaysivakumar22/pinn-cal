import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TopStatusBar } from '../components/layout/TopStatusBar';
import { Sidebar } from '../components/layout/Sidebar';
import { BottomStatusBar } from '../components/layout/BottomStatusBar';
import { OverviewPage } from '../pages/OverviewPage';
import { SystemStatusPage } from '../pages/SystemStatusPage';
import { ConceptTrigger } from '../components/common/ConceptExplainer';
import { PinnDetectorFlow } from '../components/array/PinnDetectorFlow';
import { useAppStore } from '../store/appStore';
import { getPlotlyThemeTokens } from '../utils/plotlyTheme';
import { getRuntimeTelemetrySummary } from '../utils/runtimeStatus';

describe('PINN-Cal Phase 8.2 Visual Defect Resolution & Flexibility', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('defaults theme to light regardless of OS prefers-color-scheme, while persisting dark toggle', async () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    vi.resetModules();
    const { useAppStore: freshStore } = await import('../store/appStore');
    expect(freshStore.getState().theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    freshStore.getState().setTheme('dark');
    expect(localStorage.getItem('pinn_cal_theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('consistently reports Offline across TopStatusBar, Sidebar, BottomStatusBar, and OverviewPage when backend is unreachable and never fabricates GTX 1650', () => {
    useAppStore.setState({
      health: null,
      systemStatus: null,
      modelStatus: null,
      selectedElement: null,
      simulateState: 'idle',
      simulationResult: null,
    });

    const summary = getRuntimeTelemetrySummary(null, null, null);
    expect(summary.backendOnline).toBe(false);
    expect(summary.backendTitleLabel).toBe('Offline');
    expect(summary.deviceFullName).toBe('Unavailable (backend offline)');

    const { container } = render(
      <>
        <TopStatusBar onOpenMobileNav={vi.fn()} />
        <Sidebar isOpenOnMobile={false} />
        <OverviewPage />
        <BottomStatusBar />
      </>,
    );

    const text = container.textContent ?? '';
    expect(text).not.toContain('GTX 1650');
    expect(text).not.toContain('Checking');
    expect(container.querySelector('.ds-shell-statusbar')).toHaveTextContent('Backend:Offline');
    expect(screen.getAllByText('Unavailable (backend offline)').length).toBeGreaterThanOrEqual(2);
  });

  it('displays arbitrary live backend GPU hardware dynamically across Overview and shell views', () => {
    useAppStore.setState({
      health: {
        status: 'ok',
        timestamp: 1,
        uptime_s: 10,
        scientific_core_available: true,
        scientific_core_error: null,
        pinn_model_loaded: true,
        pinn_model_error: null,
      },
      systemStatus: {
        python_version: '3.12.0',
        pytorch_version: '2.6.0+cu124',
        cuda_available: true,
        gpu_name: 'NVIDIA H100 PCIe',
        cuda_device_count: 1,
        platform: 'Linux',
        scientific_core_available: true,
        scientific_core_error: null,
        backend_uptime_s: 10,
      },
      modelStatus: {
        model_name: 'PINNCalV4',
        version: '4.0.0',
        architecture: 'PINNCalV4',
        tikhonov_delta: 0.15,
        residual_alpha: 0.5,
        bounded: true,
        parameter_count: 33088,
        trainable_parameters: 33088,
        best_epoch: 29,
        checkpoint: 'experimental/v4/models/custom.pth',
        checkpoint_path: '/workspace/models/custom.pth',
        checkpoint_sha256: 'abc',
        loaded: true,
        load_error: null,
        expected_elements: 64,
        expected_frequency_hz: 28e9,
        expected_spacing_lambda: 0.5,
      },
    });

    render(
      <>
        <Sidebar isOpenOnMobile={false} />
        <OverviewPage />
      </>,
    );

    expect(screen.getAllByText('NVIDIA H100 PCIe')).toHaveLength(2);
  });

  it('renders full checkpoint path with wrap-safe container and copy support in SystemStatusPage', () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const fullPath = 'D:\\Pinn-Cal\\experimental\\v4\\models\\pinn_v4_tikhonov015_seed42.pth';
    useAppStore.setState({
      health: {
        status: 'ok',
        timestamp: 1,
        uptime_s: 5,
        scientific_core_available: true,
        scientific_core_error: null,
        pinn_model_loaded: true,
        pinn_model_error: null,
      },
      modelStatus: {
        model_name: 'PINNCalV4',
        version: '4.0.0',
        architecture: 'PINNCalV4',
        tikhonov_delta: 0.15,
        residual_alpha: 0.5,
        bounded: true,
        parameter_count: 33088,
        trainable_parameters: 33088,
        best_epoch: 29,
        checkpoint: 'pinn_v4_tikhonov015_seed42.pth',
        checkpoint_path: fullPath,
        checkpoint_sha256: 'abc',
        loaded: true,
        load_error: null,
        expected_elements: 64,
        expected_frequency_hz: 28e9,
        expected_spacing_lambda: 0.5,
      },
    });

    render(<SystemStatusPage />);
    expect(screen.getByText(fullPath)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Copy checkpoint path/i }));
    expect(writeText).toHaveBeenCalledWith(fullPath);
  });

  it('uses pill layout for labeled ConceptTrigger, nowrap equation tokens in Stage 03, and theme-aware Plotly palettes', () => {
    useAppStore.setState({ simulationResult: null, simulateState: 'idle' });

    const { container } = render(
      <>
        <ConceptTrigger conceptKey="mutual_coupling" label="Coupling Physics" />
        <ConceptTrigger conceptKey="snr" />
        <PinnDetectorFlow />
      </>,
    );

    const labeledTrigger = screen.getByRole('button', { name: /Learn about mutual coupling/i });
    expect(labeledTrigger).toHaveClass('ds-concept-trigger');
    expect(labeledTrigger).not.toHaveClass('ds-concept-trigger--icon');

    const iconTrigger = screen.getByRole('button', { name: /Learn about snr/i });
    expect(iconTrigger).toHaveClass('ds-concept-trigger--icon');

    const nowrapTokens = Array.from(container.querySelectorAll('.ds-eq-nowrap')).map((el) => el.textContent);
    expect(nowrapTokens).toContain('Re/Im(c_prior)');

    const lightTokens = getPlotlyThemeTokens('light');
    const darkTokens = getPlotlyThemeTokens('dark');
    expect(lightTokens.fontColor).not.toBe(darkTokens.fontColor);
    expect(darkTokens.fontColor).toBe('#E2E8F0');
  });
});
