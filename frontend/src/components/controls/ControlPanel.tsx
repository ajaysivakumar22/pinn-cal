import React, { useState } from 'react';
import { useAppStore } from '../../store/appStore';
import { ConceptTrigger } from '../common/ConceptExplainer';
import {
  EngineeringButton,
  EngineeringInput,
  EngineeringNotice,
  EngineeringPanel,
  EngineeringSelect,
  EngineeringStatusBadge,
  EngineeringToolbar,
  ParameterGroup,
  ToolbarDivider,
} from '../ui';

const FREQ_OPTIONS = [
  { label: '28 GHz (Validated mmWave)', value: String(28e9) },
  { label: '39 GHz (Experimental)', value: String(39e9) },
  { label: '60 GHz (Experimental)', value: String(60e9) },
];

const ELEMENT_OPTIONS = [8, 16, 32, 64, 128].map((n) => ({
  value: String(n),
  label: n === 64 ? '64 elements · (Validated V4)' : `${n} elements`,
}));

interface BoundSpec {
  min: number;
  max: number;
  label: string;
}

const PARAM_BOUNDS: Record<string, BoundSpec> = {
  target_angle_deg: { min: -60, max: 60, label: '[-60, 60] deg' },
  element_spacing_lambda: { min: 0.25, max: 1.0, label: '[0.25, 1.00] λ' },
  phase_sigma_deg: { min: 0, max: 45, label: '[0, 45] deg' },
  gain_sigma_db: { min: 0, max: 6, label: '[0, 6] dB' },
  snr_db: { min: -10, max: 60, label: '[-10, 60] dB' },
  coupling_mismatch_fraction: { min: 0, max: 0.5, label: '[0.00, 0.50]' },
  seed: { min: 0, max: 9999, label: '[0, 9999]' },
};

export const ControlPanel: React.FC = () => {
  const { config, setConfig, resetConfig, runSimulation, simulateState, superMode, modelStatus } =
    useAppStore();

  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});

  const isComputing = simulateState === 'computing';
  const pinnCompatible = config.num_elements === 64 && Math.abs(config.frequency_hz - 28e9) < 1e6;
  const hasValidationErrors = Object.values(fieldErrors).some(Boolean);

  const handleNumericChange = (
    key: keyof typeof config,
    raw: string,
    integer = false,
  ) => {
    const parsed = Number(raw);
    const bounds = PARAM_BOUNDS[key];
    if (!Number.isFinite(parsed) || raw.trim() === '') {
      setFieldErrors((prev) => ({ ...prev, [key]: 'Enter a valid number' }));
      return;
    }
    if (bounds && (parsed < bounds.min || parsed > bounds.max)) {
      setFieldErrors((prev) => ({ ...prev, [key]: `Allowed range: ${bounds.label}` }));
      return;
    }
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    setConfig({ [key]: integer ? Math.round(parsed) : parsed });
  };

  const applyPreset = (preset: Partial<typeof config>) => {
    setFieldErrors({});
    setConfig(preset);
  };

  const handleReset = () => {
    setFieldErrors({});
    resetConfig();
  };

  return (
    <EngineeringPanel
      title="Simulation Parameters Console"
      subtitle="Validated bounds & RF impairments"
      actions={
        <EngineeringStatusBadge
          tone={pinnCompatible ? 'success' : 'warning'}
          label={pinnCompatible ? 'V4 Compatible (64E · 28 GHz)' : 'Analytical Fallback Domain'}
        />
      }
      className="experiment-controls-bench"
    >
      {/* Quick Presets & Run Commands Toolbar */}
      <EngineeringToolbar ariaLabel="Simulation presets and execution" className="ds-preset-row">
        <EngineeringButton
          variant="primary"
          onClick={runSimulation}
          disabled={isComputing || hasValidationErrors}
          id="btn-run-simulation"
          aria-busy={isComputing}
        >
          <span>{isComputing ? 'Computing Physics & V4…' : 'Run Calibration'}</span>
          {superMode && <span aria-hidden="true">★</span>}
        </EngineeringButton>

        <EngineeringButton
          variant="default"
          onClick={handleReset}
          disabled={isComputing}
          id="btn-reset"
        >
          Reset Standard Parameters
        </EngineeringButton>

        <ToolbarDivider />

        <EngineeringButton
          compact
          variant={config.target_angle_deg === 20 && config.snr_db === 20 ? 'secondary' : 'ghost'}
          onClick={() =>
            applyPreset({ target_angle_deg: 20, snr_db: 20, phase_sigma_deg: 20, gain_sigma_db: 2 })
          }
        >
          Demo +20° / 20 dB
        </EngineeringButton>
        <EngineeringButton
          compact
          variant={config.target_angle_deg === 0 ? 'secondary' : 'ghost'}
          onClick={() => applyPreset({ target_angle_deg: 0, snr_db: 20 })}
        >
          Broadside 0°
        </EngineeringButton>
        <EngineeringButton
          compact
          variant={config.snr_db === 10 ? 'secondary' : 'ghost'}
          onClick={() => applyPreset({ snr_db: 10, coupling_mismatch_fraction: 0.3 })}
        >
          Stress 10 dB / ±30% ΔZ
        </EngineeringButton>
        <EngineeringButton
          compact
          variant={config.phase_sigma_deg === 35 ? 'secondary' : 'ghost'}
          onClick={() => applyPreset({ phase_sigma_deg: 35, gain_sigma_db: 4 })}
        >
          High Skew σ=35°
        </EngineeringButton>
      </EngineeringToolbar>

      {/* 4 Logical Engineering Parameter Groups */}
      <div className="ds-controls-grid">
        {/* Group 1: Array Geometry & Operating Frequency */}
        <ParameterGroup
          title="Array Geometry & Carrier"
          rightLabel="ULA"
        >
          <div className="ds-controls-two-col">
            <EngineeringSelect
              id="num-elements"
              label="Array Elements (N)"
              aria-label="Elements"
              options={ELEMENT_OPTIONS}
              value={String(config.num_elements)}
              onChange={(e) => setConfig({ num_elements: Number(e.target.value) })}
            />
            <EngineeringSelect
              id="frequency"
              label="Operating Frequency"
              aria-label="Frequency"
              options={FREQ_OPTIONS}
              value={String(config.frequency_hz)}
              onChange={(e) => setConfig({ frequency_hz: Number(e.target.value) })}
            />
          </div>
          <EngineeringInput
            id="element-spacing"
            label="Element Spacing (d)"
            type="number"
            unit="λ"
            min={0.25}
            max={1.0}
            step={0.05}
            value={config.element_spacing_lambda}
            error={fieldErrors.element_spacing_lambda}
            hint="Inter-element spacing in wavelengths ([0.25, 1.00] λ)."
            onChange={(e) => handleNumericChange('element_spacing_lambda', e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ConceptTrigger conceptKey="mutual_coupling" label="Coupling Physics" />
          </div>
        </ParameterGroup>

        {/* Group 2: Steering Angle */}
        <ParameterGroup
          title="Beam Steering Target"
          rightLabel="[-60°, +60°]"
        >
          <EngineeringInput
            id="target-angle"
            label="Steering Angle (θ₀)"
            type="number"
            unit="deg"
            min={-60}
            max={60}
            step={1}
            value={config.target_angle_deg}
            error={fieldErrors.target_angle_deg}
            hint="Commanded main-lobe heading relative to broadside."
            onChange={(e) => handleNumericChange('target_angle_deg', e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ConceptTrigger conceptKey="beamforming" label="Beamforming" />
          </div>
        </ParameterGroup>

        {/* Group 3: Amplitude & Phase Impairments */}
        <ParameterGroup
          title="RF Hardware Impairments"
          rightLabel="Gaussian σ"
        >
          <div className="ds-controls-two-col">
            <EngineeringInput
              id="phase-sigma"
              label="Phase Error Std Dev (σ_ϕ)"
              type="number"
              unit="deg"
              min={0}
              max={45}
              step={1}
              value={config.phase_sigma_deg}
              error={fieldErrors.phase_sigma_deg}
              hint="[0, 45] deg"
              onChange={(e) => handleNumericChange('phase_sigma_deg', e.target.value)}
            />
            <EngineeringInput
              id="gain-sigma"
              label="Gain Error Std Dev (σ_g)"
              type="number"
              unit="dB"
              min={0}
              max={6}
              step={0.25}
              value={config.gain_sigma_db}
              error={fieldErrors.gain_sigma_db}
              hint="[0, 6] dB"
              onChange={(e) => handleNumericChange('gain_sigma_db', e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ConceptTrigger conceptKey="phase_error" label="Impairments" />
          </div>
        </ParameterGroup>

        {/* Group 4: Noise & Calibration Settings */}
        <ParameterGroup
          title="Measurement & Calibration"
          rightLabel="Seed & Noise"
        >
          <div className="ds-controls-two-col">
            <EngineeringInput
              id="snr"
              label="Receiver SNR"
              type="number"
              unit="dB"
              min={-10}
              max={60}
              step={1}
              value={config.snr_db}
              error={fieldErrors.snr_db}
              hint="[-10, 60] dB"
              onChange={(e) => handleNumericChange('snr_db', e.target.value)}
            />
            <EngineeringInput
              id="coupling-mismatch"
              label="Coupling Mismatch (ΔZ)"
              type="number"
              unit="ratio"
              min={0}
              max={0.5}
              step={0.01}
              value={config.coupling_mismatch_fraction}
              error={fieldErrors.coupling_mismatch_fraction}
              hint="±0–50% ([0.00, 0.50])"
              onChange={(e) => handleNumericChange('coupling_mismatch_fraction', e.target.value)}
            />
          </div>
          <EngineeringInput
            id="seed"
            label="Monte Carlo Seed"
            type="number"
            unit="int"
            min={0}
            max={9999}
            step={1}
            value={config.seed}
            error={fieldErrors.seed}
            hint="Deterministic hardware & noise realization seed."
            onChange={(e) => handleNumericChange('seed', e.target.value, true)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ConceptTrigger conceptKey="snr" label="Receiver Noise" />
          </div>
        </ParameterGroup>
      </div>

      {/* Compatibility Notice */}
      <div style={{ marginTop: 12 }}>
        {!pinnCompatible ? (
          <EngineeringNotice
            tone="warning"
            title="PINN Compatibility Guard (Analytical Fallback)"
            body="PINN-Cal V4 checkpoint was validated exclusively for 64 elements at 28 GHz. Physics simulation and analytical baseline calibration execute normally."
          />
        ) : (
          <EngineeringNotice
            tone="success"
            title="PINN-Cal V4 Checkpoint Active"
            body={`64 Elements @ 28 GHz · ${modelStatus?.trainable_parameters?.toLocaleString() ?? '33,088'} weights · δ=${(modelStatus?.tikhonov_delta ?? 0.15).toFixed(2)}, α=${(modelStatus?.residual_alpha ?? 0.5).toFixed(2)}`}
          />
        )}
      </div>
    </EngineeringPanel>
  );
};
