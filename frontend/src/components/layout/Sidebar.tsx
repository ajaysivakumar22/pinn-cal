import React from 'react';
import { useAppStore } from '../../store/appStore';
import type { ActiveView } from '../../types/api';
import { FrankyMascot } from '../ui';
import {
  getFrankySimulationExpression,
  getRuntimeTelemetrySummary,
} from '../../utils/runtimeStatus';

interface ProjectTreeNode {
  id: ActiveView;
  index: string;
  label: string;
  icon: string;
  childDiagnosticsLabel?: string;
}

interface ProjectTreeGroup {
  title: string;
  items: ProjectTreeNode[];
}

const PROJECT_TREE_GROUPS: ProjectTreeGroup[] = [
  {
    title: 'Project',
    items: [
      { id: 'overview', index: '01', label: 'Overview', icon: '◈' },
    ],
  },
  {
    title: 'Simulation & Array',
    items: [
      {
        id: 'simulation',
        index: '02',
        label: 'Live Array & Inspector',
        icon: '▦',
        childDiagnosticsLabel: 'PINN V4 Diagnostics',
      },
      { id: 'calibration', index: '03', label: 'Calibration Console', icon: '⌖' },
      { id: 'beam', index: '04', label: 'Beam Restoration Lab', icon: '∿' },
    ],
  },
  {
    title: 'Verification & Runtime',
    items: [
      { id: 'robustness', index: '05', label: 'Robustness Lab', icon: '▤' },
      { id: 'research', index: '06', label: 'Research & Benchmarks', icon: '⊞' },
      { id: 'system', index: '07', label: 'System & Diagnostics', icon: '⚙' },
    ],
  },
];

export interface SidebarProps {
  isOpenOnMobile?: boolean;
  onCloseMobile?: () => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpenOnMobile = false,
  onCloseMobile,
  className = '',
}) => {
  const {
    activeView,
    setActiveView,
    systemStatus,
    health,
    modelStatus,
    simulateState,
    simulationResult,
    superMode,
    toggleSuperMode,
  } = useAppStore();

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const handleSelectDiagnosticsBranch = () => {
    setActiveView('simulation');
    if (onCloseMobile) {
      onCloseMobile();
    }
    if (typeof document !== 'undefined') {
      window.setTimeout(() => {
        const el = document.querySelector('.pinn-detector-section');
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 0);
    }
  };

  const isItemActive = (itemId: ActiveView) => {
    if (activeView === itemId) return true;
    // Preserve 'dashboard' alias -> 'simulation' mapping from App.tsx
    if (itemId === 'simulation' && activeView === 'dashboard') return true;
    return false;
  };

  const telemetry = getRuntimeTelemetrySummary(health, systemStatus, modelStatus);
  const assistantExpression = getFrankySimulationExpression(health, simulateState, simulationResult);

  return (
    <aside
      className={`ds-shell-sidebar ${isOpenOnMobile ? 'mobile-open' : ''} ${className}`.trim()}
      aria-label="Application Primary Navigation Rail"
    >
      <div>
        <div className="ds-tree-header">
          <div>
            <div className="ds-tree-header-title">Project Tree</div>
            <div className="ds-tree-header-sub">PINN-Cal V4 · 64E ULA</div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              className="ds-sidebar-close-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation rail"
            >
              ✕
            </button>
          )}
        </div>

        <nav className="ds-tree-nav" role="navigation" aria-label="Main Navigation">
          {PROJECT_TREE_GROUPS.map((group) => (
            <div key={group.title} className="ds-tree-group">
              <div className="ds-tree-group-label">{group.title}</div>
              <ul className="ds-tree-list">
                {group.items.map((item) => {
                  const active = isItemActive(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`ds-tree-item-btn ${active ? 'is-active' : ''}`}
                        onClick={() => handleSelectView(item.id)}
                        aria-current={active ? 'page' : undefined}
                      >
                        <span className="ds-tree-index" aria-hidden="true">{item.index}</span>
                        <span className="ds-tree-icon" aria-hidden="true">{item.icon}</span>
                        <span className="ds-tree-label">{item.label}</span>
                      </button>

                      {item.childDiagnosticsLabel && (
                        <ul className="ds-tree-sublist">
                          <li>
                            <button
                              type="button"
                              className="ds-tree-subitem-btn"
                              onClick={handleSelectDiagnosticsBranch}
                              title="Jump to PINN V4 Three-Stage Diagnostic Flow inside Live Array"
                            >
                              <span>{item.childDiagnosticsLabel}</span>
                              <span className="ds-tree-subitem-tag">V4</span>
                            </button>
                          </li>
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="ds-sidebar-footer">
        <div
          className={`ds-assistant-strip ${superMode ? 'is-super' : ''}`}
          role="region"
          aria-label="Franky Assistant Control"
        >
          <FrankyMascot
            expression={assistantExpression}
            size="xs"
            placement="assistant"
            message={superMode ? 'Super Guide: ON' : 'Assistant: Standby'}
          />
          <button
            type="button"
            className={`ds-btn ds-btn--sm ${superMode ? 'ds-btn--primary' : ''}`}
            onClick={toggleSuperMode}
            aria-pressed={superMode}
            aria-label="Toggle Super Presentation Mode"
          >
            {superMode ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="ds-runtime-box" aria-label="Runtime telemetry status">
          <div className="ds-runtime-title">System Runtime</div>
          <div className="ds-runtime-row">
            <span>Backend</span>
            <span className="ds-runtime-val">{telemetry.backendBadgeLabel}</span>
          </div>
          <div className="ds-runtime-row">
            <span>Compute</span>
            <span className="ds-runtime-val">{telemetry.computeModeLabel}</span>
          </div>
          <div className="ds-runtime-row">
            <span>Device</span>
            <span className="ds-runtime-val" title={telemetry.deviceFullName}>
              {telemetry.deviceCompactName}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
