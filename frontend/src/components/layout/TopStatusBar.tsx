import React from 'react';
import { useAppStore } from '../../store/appStore';
import type { ActiveView } from '../../types/api';
import { ThemeToggle } from '../common/ThemeToggle';
import { EngineeringButton } from '../ui';
import {
  formatSignedDegrees,
  getRuntimeTelemetrySummary,
} from '../../utils/runtimeStatus';

export interface TopStatusBarProps {
  onOpenMobileNav: () => void;
  className?: string;
}

const VIEW_TITLES: Record<ActiveView, string> = {
  overview: 'Overview',
  simulation: 'Live Array & Inspector',
  dashboard: 'Live Array & Inspector',
  calibration: 'Calibration Console',
  beam: 'Beam Restoration Lab',
  robustness: 'Robustness Lab',
  research: 'Research & Benchmarks',
  system: 'System & Diagnostics',
};

export const TopStatusBar: React.FC<TopStatusBarProps> = ({
  onOpenMobileNav,
  className = '',
}) => {
  const {
    activeView,
    config,
    systemStatus,
    health,
    modelStatus,
    setIsHowItWorksOpen,
  } = useAppStore();

  const telemetry = getRuntimeTelemetrySummary(health, systemStatus, modelStatus);
  const targetAngle = config.target_angle_deg;
  const workspaceLabel = VIEW_TITLES[activeView] ?? 'Overview';

  return (
    <header
      className={`ds-shell-header ${className}`.trim()}
      role="banner"
      aria-label="Application Telemetry and Status Header"
    >
      {/* Left: Mobile Drawer Trigger + Brand + Active Workspace + Array Spec */}
      <div className="ds-shell-header-left">
        <button
          type="button"
          className="ds-mobile-menu-btn"
          onClick={onOpenMobileNav}
          aria-label="Open primary navigation rail"
        >
          ☰
        </button>

        <div className="ds-shell-brand">
          <span className="ds-shell-brand-title">PINN-Cal</span>
          <span className="ds-shell-brand-version">{telemetry.versionTag}</span>
          <span className="ds-shell-brand-subtitle">Physics-Informed Neural Calibration</span>
        </div>

        <span className="ds-shell-divider" aria-hidden="true" />

        <div className="ds-shell-context-pill" title={`Active workspace: ${workspaceLabel}`}>
          <span className="ds-shell-context-label">Workspace:</span>
          <strong>{workspaceLabel}</strong>
        </div>

        <div
          className="ds-shell-spec-strip"
          title={`Array geometry: ${config.num_elements}-element ULA, ${(config.frequency_hz / 1e9).toFixed(0)} GHz, ${config.element_spacing_lambda}λ, target ${targetAngle}°`}
        >
          <span><strong>{config.num_elements}</strong> ELEMENTS</span>
          <span aria-hidden="true">·</span>
          <span><strong>{(config.frequency_hz / 1e9).toFixed(0)} GHz</strong> mmWAVE</span>
          <span aria-hidden="true">·</span>
          <span>{config.element_spacing_lambda.toFixed(2)}λ</span>
          <span aria-hidden="true">·</span>
          <span>
            Target <strong>{formatSignedDegrees(targetAngle)}</strong>
          </span>
        </div>
      </div>

      {/* Right: Health & Model Chips + Supported App Actions + Compact Franky */}
      <div className="ds-shell-header-right">
        <div
          className={`ds-shell-chip ${telemetry.backendOnline ? 'ds-shell-chip--ok' : 'ds-shell-chip--error'}`}
          title={`Backend status: ${telemetry.backendTitleLabel}`}
        >
          <span className="ds-shell-chip-label">BACKEND</span>
          <span className="ds-shell-chip-val">{telemetry.backendBadgeLabel}</span>
        </div>

        <div
          className={`ds-shell-chip ${telemetry.modelLoaded ? 'ds-shell-chip--info' : 'ds-shell-chip--warn'}`}
          title={
            modelStatus
              ? `${modelStatus.model_name} ${telemetry.versionTag} · ${telemetry.paramCountFormatted} parameters · δ=${modelStatus.tikhonov_delta}, α=${modelStatus.residual_alpha}`
              : 'Model metadata unavailable (backend offline)'
          }
        >
          <span className="ds-shell-chip-label">PINN-Cal V4</span>
          <span className="ds-shell-chip-val">{telemetry.paramCountFormatted} PARAMS</span>
        </div>

        <div
          className={`ds-shell-chip ${
            !telemetry.backendOnline || !systemStatus
              ? 'ds-shell-chip--error'
              : telemetry.cudaAvailable
                ? 'ds-shell-chip--ok'
                : 'ds-shell-chip--warn'
          }`}
          title={
            telemetry.backendOnline
              ? `Compute hardware: ${telemetry.deviceFullName}`
              : 'Compute hardware unavailable (backend offline)'
          }
        >
          <span className="ds-shell-chip-label">CUDA ACCEL</span>
          <span className="ds-shell-chip-val">{telemetry.computeChipValue}</span>
        </div>

        <EngineeringButton
          variant="ghost"
          compact
          onClick={() => setIsHowItWorksOpen(true)}
          title="Open PINN-Cal 8-step workflow overview"
          className="ds-shell-how-btn"
        >
          How it Works
        </EngineeringButton>

        <ThemeToggle />
      </div>
    </header>
  );
};

export default TopStatusBar;
