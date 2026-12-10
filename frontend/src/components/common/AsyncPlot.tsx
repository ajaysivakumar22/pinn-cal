import React, { lazy, Suspense } from 'react';
import type { PlotParams } from 'react-plotly.js';
import { ChartErrorBoundary } from './ErrorBoundary';

// Lazy-load modular Plotly component registering only scatter, scattergl, bar, and histogram
const LazyPlotComponent = lazy(() => import('./PlotlyPlot'));

export const AsyncPlot: React.FC<PlotParams & { fallbackHeight?: string | number }> = ({
  fallbackHeight = 320,
  ...props
}) => {
  return (
    <ChartErrorBoundary fallbackTitle="Visualization failed to render.">
      <Suspense
        fallback={
          <div
            style={{
              height: typeof fallbackHeight === 'number' ? `${fallbackHeight}px` : fallbackHeight,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--ds-bg-panel-subtle)',
              border: '1px dashed var(--ds-border-strong)',
              borderRadius: 'var(--ds-radius-sm)',
              color: 'var(--ds-text-secondary)',
              fontSize: '0.8125rem',
              gap: '8px',
            }}
            aria-live="polite"
          >
            <div style={{ animation: 'spin 1s linear infinite', fontSize: '1.25rem' }}>⚡</div>
            <span>Loading scientific visualization engine...</span>
          </div>
        }
      >
        <LazyPlotComponent {...props} />
      </Suspense>
    </ChartErrorBoundary>
  );
};

export default AsyncPlot;
