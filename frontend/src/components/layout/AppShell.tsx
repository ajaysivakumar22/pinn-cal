import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { TopStatusBar } from './TopStatusBar';
import { BottomStatusBar } from './BottomStatusBar';
import { ConceptModal } from '../common/ConceptExplainer';
import { HowItWorksModal } from '../common/HowItWorksModal';
import { EngineeringNotice } from '../ui';
import { useAppStore } from '../../store/appStore';

export interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    activeView,
    isHowItWorksOpen,
    setIsHowItWorksOpen,
    loadSystemStatus,
    simulateState,
    simulateError,
    theme,
  } = useAppStore();

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Preserve exact 15s system/model polling cadence
  useEffect(() => {
    loadSystemStatus();
    const interval = setInterval(loadSystemStatus, 15_000);
    return () => clearInterval(interval);
  }, [loadSystemStatus]);

  // Synchronize document data-theme attribute
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  // Close mobile navigation drawer on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileNavOpen) {
        setIsMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileNavOpen]);

  return (
    <div className="ds-shell-root">
      {/* Mobile Drawer Backdrop */}
      {isMobileNavOpen && (
        <div
          className="sidebar-backdrop-overlay"
          onClick={() => setIsMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* A. 44px Top Application Header */}
      <TopStatusBar onOpenMobileNav={() => setIsMobileNavOpen(true)} />

      {/* B + C. Middle Workbench Area: 224px Left Project Tree + Fluid Central Workspace */}
      <div className="ds-shell-body">
        <Sidebar
          isOpenOnMobile={isMobileNavOpen}
          onCloseMobile={() => setIsMobileNavOpen(false)}
        />

        <main className="ds-shell-main" role="main">
          <div className="ds-shell-workspace app-page-content">
            {activeView !== 'simulation' &&
              activeView !== 'dashboard' &&
              simulateState === 'error' &&
              simulateError && (
                <EngineeringNotice
                  tone="error"
                  title="Simulation Computation Error"
                  body={simulateError}
                />
              )}

            {children}
          </div>
        </main>
      </div>

      {/* E. 26px Bottom Status Bar */}
      <BottomStatusBar />

      {/* Global Modals */}
      <ConceptModal />
      <HowItWorksModal
        isOpen={isHowItWorksOpen}
        onClose={() => setIsHowItWorksOpen(false)}
      />
    </div>
  );
};

export default AppShell;
