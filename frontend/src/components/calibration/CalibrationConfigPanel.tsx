import React from 'react';
import type { SimulationRequest } from '../../types/api';
import { ConceptTrigger } from '../common/ConceptExplainer';
import {
  EngineeringButton,
  EngineeringPanel,
  EngineeringToolbar,
  ParameterGroup,
  ToolbarDivider,
} from '../ui';
import { formatSignedDeg } from './calibrationUtils';

export interface CalibrationConfigPanelProps {
  config: SimulationRequest;
  onApplyPreset: (preset: Partial<SimulationRequest>) => void;
  onResetConfig: () => void;
  onRunSimulation: () => void;
  isComputing: boolean;
  hasResult: boolean;
  superMode: boolean;
  isDefaultPreset: boolean;
}

export const CalibrationConfigPanel: React.FC<CalibrationConfigPanelProps> = ({
  config,
  onApplyPreset,
  onResetConfig,
  onRunSimulation,
  isComputing,
  hasResult,
  superMode,
  isDefaultPreset,
}) => (
  <EngineeringPanel
    title="Experiment Configuration"
    subtitle="Live hardware & channel parameters"
    actions={<ConceptTrigger conceptKey="phase_error" label="Physics Guide" />}
  >
    <div style={{ marginBottom: 12 }}>
      <EngineeringToolbar ariaLabel="Calibration presets">
        <EngineeringButton
          compact
          variant={isDefaultPreset ? 'secondary' : 'ghost'}
          onClick={() =>
            onApplyPreset({
              target_angle_deg: 20,
              snr_db: 20,
              phase_sigma_deg: 20,
              gain_sigma_db: 2,
              coupling_mismatch_fraction: 0.2,
              seed: 42,
            })
          }
        >
          Default (+20°, 20 dB)
        </EngineeringButton>
        <EngineeringButton
          compact
          variant={config.snr_db === 10 ? 'secondary' : 'ghost'}
          onClick={() => onApplyPreset({ snr_db: 10 })}
        >
          Low SNR (10 dB)
        </EngineeringButton>
        <EngineeringButton
          compact
          variant={config.snr_db === 40 ? 'secondary' : 'ghost'}
          onClick={() => onApplyPreset({ snr_db: 40 })}
        >
          High SNR (40 dB)
        </EngineeringButton>
        <EngineeringButton
          compact
          variant={config.phase_sigma_deg === 35 ? 'secondary' : 'ghost'}
          onClick={() => onApplyPreset({ phase_sigma_deg: 35 })}
        >
          Phase σ=35°
        </EngineeringButton>
        <EngineeringButton
          compact
          variant={config.gain_sigma_db === 4 ? 'secondary' : 'ghost'}
          onClick={() => onApplyPreset({ gain_sigma_db: 4 })}
        >
          Gain σ=4 dB
        </EngineeringButton>
      </EngineeringToolbar>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <ParameterGroup title="Steering & Channel" rightLabel="θ₀ / SNR">
        <div className="ds-controls-two-col">
          <div>
            <label className="ds-field-label" htmlFor="ctrl-target-angle">
              Target Angle ({formatSignedDeg(config.target_angle_deg)})
            </label>
            <input
              id="ctrl-target-angle"
              aria-label="Target Angle"
              type="range"
              className="console-slider"
              min={-85}
              max={85}
              step={1}
              value={config.target_angle_deg}
              onChange={(e) => onApplyPreset({ target_angle_deg: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="ds-field-label" htmlFor="ctrl-snr">
              Receiver SNR ({config.snr_db.toFixed(0)} dB)
            </label>
            <input
              id="ctrl-snr"
              aria-label="Signal-to-Noise Ratio"
              type="range"
              className="console-slider"
              min={-10}
              max={60}
              step={1}
              value={config.snr_db}
              onChange={(e) => onApplyPreset({ snr_db: Number(e.target.value) })}
            />
          </div>
        </div>
      </ParameterGroup>

      <ParameterGroup title="Transceiver Impairments" rightLabel="σ_ϕ / σ_g">
        <div className="ds-controls-two-col">
          <div>
            <label className="ds-field-label" htmlFor="ctrl-phase-sigma">
              Phase Error σ ({config.phase_sigma_deg.toFixed(0)}°)
            </label>
            <input
              id="ctrl-phase-sigma"
              aria-label="Phase Error Sigma"
              type="range"
              className="console-slider red-track"
              min={0}
              max={90}
              step={1}
              value={config.phase_sigma_deg}
              onChange={(e) => onApplyPreset({ phase_sigma_deg: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="ds-field-label" htmlFor="ctrl-gain-sigma">
              Gain Error σ ({config.gain_sigma_db.toFixed(2)} dB)
            </label>
            <input
              id="ctrl-gain-sigma"
              aria-label="Gain Error Sigma"
              type="range"
              className="console-slider amber-track"
              min={0}
              max={10}
              step={0.25}
              value={config.gain_sigma_db}
              onChange={(e) => onApplyPreset({ gain_sigma_db: Number(e.target.value) })}
            />
          </div>
        </div>
      </ParameterGroup>

      <ParameterGroup title="Coupling Mismatch & Seed" rightLabel="ΔZ / Seed">
        <div className="ds-controls-two-col">
          <div>
            <label className="ds-field-label" htmlFor="ctrl-coupling-mismatch">
              Coupling Mismatch (±{(config.coupling_mismatch_fraction * 100).toFixed(0)}%)
            </label>
            <input
              id="ctrl-coupling-mismatch"
              aria-label="Coupling Mismatch"
              type="range"
              className="console-slider cyan-track"
              min={0}
              max={0.99}
              step={0.01}
              value={config.coupling_mismatch_fraction}
              onChange={(e) => onApplyPreset({ coupling_mismatch_fraction: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="ds-field-label" htmlFor="ctrl-seed">
              Random Seed ({config.seed})
            </label>
            <input
              id="ctrl-seed"
              aria-label="Random Seed"
              type="range"
              className="console-slider purple-track"
              min={0}
              max={9999}
              step={1}
              value={config.seed}
              onChange={(e) => onApplyPreset({ seed: Number(e.target.value) })}
            />
          </div>
        </div>
      </ParameterGroup>

      <EngineeringToolbar ariaLabel="Calibration run actions">
        <EngineeringButton
          id="btn-run-calibration"
          variant="primary"
          onClick={onRunSimulation}
          disabled={isComputing}
          aria-busy={isComputing}
        >
          {isComputing
            ? 'Calibrating Array…'
            : superMode && hasResult
            ? '★ Run Calibration Again'
            : hasResult
            ? 'Run Calibration Again'
            : 'Run Calibration Bench'}
        </EngineeringButton>
        <ToolbarDivider />
        <EngineeringButton
          id="btn-reset-calibration"
          onClick={onResetConfig}
          disabled={isComputing}
        >
          Reset Standard Parameters
        </EngineeringButton>
      </EngineeringToolbar>
    </div>
  </EngineeringPanel>
);
