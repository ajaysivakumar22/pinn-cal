import React, { lazy, Suspense } from 'react';
import { AppShell } from './components/layout/AppShell';
import { EngineeringLoading } from './components/ui';
import { OverviewPage } from './pages/OverviewPage';
import { Dashboard } from './pages/Dashboard';
import { useAppStore } from './store/appStore';

// Lazy-load secondary workspace views while keeping Overview and shell immediately available
const CalibrationExplorer = lazy(() =>
  import('./pages/CalibrationExplorer').then((m) => ({ default: m.CalibrationExplorer })),
);
const BeamLab = lazy(() => import('./pages/BeamLab').then((m) => ({ default: m.BeamLab })));
const RobustnessLab = lazy(() =>
  import('./pages/RobustnessLab').then((m) => ({ default: m.RobustnessLab })),
);
const ResearchStatus = lazy(() =>
  import('./pages/ResearchStatus').then((m) => ({ default: m.ResearchStatus })),
);
const SystemStatusPage = lazy(() =>
  import('./pages/SystemStatusPage').then((m) => ({ default: m.SystemStatusPage })),
);

export const App: React.FC = () => {
  const { activeView } = useAppStore();

  const isOverview = activeView === 'overview';
  const isSimulation = activeView === 'simulation' || activeView === 'dashboard';
  const isCalibration = activeView === 'calibration';
  const isBeam = activeView === 'beam';
  const isRobustness = activeView === 'robustness';
  const isResearch = activeView === 'research';
  const isSystem = activeView === 'system';

  return (
    <AppShell>
      {isOverview && <OverviewPage />}
      {isSimulation && <Dashboard />}
      <Suspense fallback={<EngineeringLoading label="Loading workspace module…" />}>
        {isCalibration && <CalibrationExplorer />}
        {isBeam && <BeamLab />}
        {isRobustness && <RobustnessLab />}
        {isResearch && <ResearchStatus />}
        {isSystem && <SystemStatusPage />}
      </Suspense>
    </AppShell>
  );
};

export default App;
