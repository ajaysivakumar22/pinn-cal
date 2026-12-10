import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  EngineeringButton,
  EngineeringEmptyState,
  EngineeringInput,
  EngineeringLoading,
  EngineeringMetric,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringSectionHeader,
  EngineeringSelect,
  EngineeringStatusBadge,
  EngineeringTabs,
  EngineeringToolbar,
  FRANKY_ASSET_MANIFEST,
  FRANKY_MAX_ASSET_KB,
  FrankyMascot,
  ParameterGroup,
  PropertyRow,
  ToolbarDivider,
} from '../components/ui';

describe('PINN-Cal Phase 2 Design System Primitives', () => {
  it('renders panel, section header, toolbar, and buttons', () => {
    const onRun = vi.fn();
    render(
      <div>
        <EngineeringSectionHeader
          eyebrow="SOLVER SETUP"
          title="Array Calibration"
          description="Configure 28 GHz array impairments."
        />
        <EngineeringToolbar ariaLabel="Simulation actions">
          <EngineeringButton variant="primary" onClick={onRun}>
            Run Simulation
          </EngineeringButton>
          <ToolbarDivider />
          <EngineeringButton variant="ghost" compact>
            Reset
          </EngineeringButton>
        </EngineeringToolbar>
        <EngineeringPanel
          title="RF Parameters"
          subtitle="64-element ULA"
          footer="Authoritative backend values"
        >
          <p>Workspace content</p>
        </EngineeringPanel>
      </div>,
    );

    expect(screen.getByText('SOLVER SETUP')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Array Calibration' })).toBeInTheDocument();
    expect(screen.getByRole('toolbar', { name: 'Simulation actions' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Run Simulation' }));
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(screen.getByText('64-element ULA')).toBeInTheDocument();
    expect(screen.getByText('Authoritative backend values')).toBeInTheDocument();
  });

  it('renders input units, hints, and accessible validation errors', () => {
    render(
      <div>
        <EngineeringInput
          label="Carrier Frequency"
          unit="GHz"
          hint="V4 frozen range: 28 GHz"
          defaultValue="28"
        />
        <EngineeringInput
          label="Steering Angle"
          unit="deg"
          error="Must be within [-60, +60] deg"
          defaultValue="75"
        />
        <EngineeringSelect
          label="Calibration Mode"
          options={[
            { value: 'pinn', label: 'PINN-Cal V4' },
            { value: 'analytical', label: 'Analytical Baseline' },
          ]}
          defaultValue="pinn"
        />
      </div>,
    );

    const freqInput = screen.getByLabelText('Carrier Frequency');
    expect(freqInput).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText('GHz')).toBeInTheDocument();
    expect(screen.getByText('V4 frozen range: 28 GHz')).toBeInTheDocument();

    const angleInput = screen.getByLabelText('Steering Angle');
    expect(angleInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Must be within [-60, +60] deg');

    expect(screen.getByLabelText('Calibration Mode')).toHaveValue('pinn');
  });

  it('supports keyboard navigation across EngineeringTabs', () => {
    const onChange = vi.fn();
    render(
      <EngineeringTabs
        ariaLabel="Diagnostic views"
        activeId="prior"
        onChange={onChange}
        tabs={[
          { id: 'prior', label: 'Physics Prior' },
          { id: 'residual', label: 'Neural Residual' },
          { id: 'disabled', label: 'Locked', disabled: true },
          { id: 'final', label: 'Final Output' },
        ]}
      />,
    );

    const priorTab = screen.getByRole('tab', { name: 'Physics Prior' });
    expect(priorTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(priorTab, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('residual');

    fireEvent.keyDown(priorTab, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('final');

    fireEvent.keyDown(priorTab, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith('final');

    fireEvent.keyDown(priorTab, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith('prior');
  });

  it('renders non-colour status badges, notices, groups, rows, metrics, loading, and empty states', () => {
    render(
      <div>
        <EngineeringStatusBadge tone="success" label="V4 Loaded" />
        <EngineeringStatusBadge tone="warning" label="Analytical Fallback" />
        <EngineeringNotice
          tone="error"
          title="Backend Offline"
          body="Start FastAPI server on port 8000."
        />
        <ParameterGroup title="Coupling Matrix" rightLabel="64x64">
          <PropertyRow label="Tikhonov δ" value="0.15" />
          <PropertyRow label="Element #1 |ĉ|" value="1.042" unit="V" />
        </ParameterGroup>
        <EngineeringMetric
          label="Calibration NMSE"
          value="-24.8"
          unit="dB"
          caption="PINN-Cal V4"
          tone="success"
        />
        <EngineeringLoading label="Computing physics and V4 inference" />
        <EngineeringEmptyState
          title="No simulation executed"
          description="Select parameters and run a sweep to inspect elements."
          mascot={<FrankyMascot expression="ready" size="md" placement="empty" />}
        />
      </div>,
    );

    expect(screen.getByText('[OK]')).toBeInTheDocument();
    expect(screen.getByText('V4 Loaded')).toBeInTheDocument();
    expect(screen.getByText('[!]')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Backend Offline');
    expect(screen.getByRole('group', { name: 'Coupling Matrix' })).toBeInTheDocument();
    expect(screen.getByText('0.15')).toBeInTheDocument();
    expect(screen.getByText('-24.8')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('No simulation executed')).toBeInTheDocument();
  });

  it('renders FrankyMascot approved SVG asset, placeholder override, and onError fallback', () => {
    const { container } = render(
      <div>
        <FrankyMascot
          expression="computing"
          size="sm"
          placement="assistant"
          message="Solving Tikhonov prior + bounded Δc."
        />
        <FrankyMascot
          expression="complete"
          size="md"
          placement="completion"
          assetSrc="/assets/franky/franky-complete.svg"
        />
        <FrankyMascot
          expression="warning"
          size="xs"
          placement="empty"
          usePlaceholder
        />
      </div>,
    );

    const activeSlot = container.querySelector('[data-franky-placement="assistant"]');
    expect(activeSlot).toHaveAttribute('data-asset-status', 'approved-asset');
    expect(activeSlot).toHaveAttribute('data-franky-expression', 'computing');
    expect(screen.getByText('FRANKY · SOLVING')).toBeInTheDocument();
    expect(screen.getByText('Solving Tikhonov prior + bounded Δc.')).toBeInTheDocument();

    const approvedSlot = container.querySelector('[data-franky-placement="completion"]');
    expect(approvedSlot).toHaveAttribute('data-asset-status', 'approved-asset');
    expect(screen.getByRole('img', { name: 'Franky confirming calibration complete' })).toHaveAttribute(
      'src',
      '/assets/franky/franky-complete.svg',
    );

    const explicitPlaceholder = container.querySelector('[data-franky-placement="empty"]');
    expect(explicitPlaceholder).toHaveAttribute('data-asset-status', 'placeholder');

    expect(Object.keys(FRANKY_ASSET_MANIFEST)).toHaveLength(6);
    expect(FRANKY_MAX_ASSET_KB).toBe(25);
  });
});
