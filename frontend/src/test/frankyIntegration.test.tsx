import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  FRANKY_ASSET_BASE_PATH,
  FRANKY_ASSET_MANIFEST,
  FRANKY_MAX_ASSET_KB,
  FRANKY_SIZE_PX,
  FrankyMascot,
  type FrankyExpression,
  type FrankySize,
} from '../components/ui';
import { FrankyGuide } from '../components/common/FrankyGuide';
import { StarCelebration } from '../components/common/StarCelebration';
import { DEFAULT_CONFIG, useAppStore } from '../store/appStore';

describe('PINN-Cal Phase 7 Franky Visual Identity Integration', () => {
  beforeEach(() => {
    useAppStore.setState({
      superMode: false,
      frankyMessage: null,
      showStarCelebration: false,
      simulateState: 'idle',
      workflowStage: 'idle',
      simulationResult: null,
    });
  });

  it('provides transparent, <= 25 KB post-timeskip Franky portrait and expression specs for all 6 states', () => {
    const expressions = Object.keys(FRANKY_ASSET_MANIFEST) as FrankyExpression[];
    expect(expressions).toEqual(['ready', 'analyzing', 'computing', 'complete', 'warning', 'error']);

    for (const expr of expressions) {
      const spec = FRANKY_ASSET_MANIFEST[expr];
      const diskPath = resolve(process.cwd(), 'public/assets/franky', spec.filenameWebp);
      expect(existsSync(diskPath)).toBe(true);

      const bytes = statSync(diskPath).size;
      expect(bytes).toBeGreaterThan(200);
      expect(bytes).toBeLessThanOrEqual(FRANKY_MAX_ASSET_KB * 1024);

      const { unmount } = render(<FrankyMascot expression={expr} size="sm" />);
      const img = screen.getByRole('img', { name: spec.altTemplate });
      expect(img).toHaveAttribute('src', `${FRANKY_ASSET_BASE_PATH}/${spec.filenameWebp}`);
      unmount();
    }
  });

  it('preserves fixed box dimensions across all size variants without layout shift', () => {
    const sizes: FrankySize[] = ['xs', 'sm', 'md', 'lg'];
    for (const size of sizes) {
      const expectedPx = FRANKY_SIZE_PX[size];
      const { container, unmount } = render(<FrankyMascot expression="ready" size={size} />);
      const img = container.querySelector('img');
      expect(img).toHaveAttribute('width', String(expectedPx));
      expect(img).toHaveAttribute('height', String(expectedPx));
      expect(img).toHaveStyle({ width: `${expectedPx}px`, height: `${expectedPx}px` });
      unmount();
    }
  });

  it('falls back to accessible placeholder on image load error and recovers cleanly when src changes', () => {
    const { container, rerender } = render(
      <FrankyMascot expression="ready" assetSrc="/assets/franky/missing.svg" />,
    );

    const slot = container.querySelector('[data-franky-expression="ready"]');
    expect(slot).toHaveAttribute('data-asset-status', 'approved-asset');

    const img = screen.getByRole('img', { name: 'Franky engineering assistant ready' });
    fireEvent.error(img);

    expect(slot).toHaveAttribute('data-asset-status', 'placeholder');
    expect(screen.getByText('FR')).toBeInTheDocument();

    // Switching assetSrc clears failed state and restores image rendering
    rerender(<FrankyMascot expression="ready" assetSrc="/assets/franky/franky-post-timeskip.webp" />);
    expect(slot).toHaveAttribute('data-asset-status', 'approved-asset');
  });

  it('integrates unified FrankyMascot into FrankyGuide and StarCelebration', () => {
    act(() => {
      useAppStore.setState({
        superMode: true,
        simulateState: 'success',
        workflowStage: 'completed',
        showStarCelebration: true,
        simulationResult: {
          request: { ...DEFAULT_CONFIG },
          pinn_available: true,
          pinn_compatibility_message: 'Active',
          elements: [],
          beam: {
            ideal: { label: 'Ideal', angles_deg: [0], power_db: [0], peak_angle_deg: 0, pointing_error_deg: 0, beamwidth_3db_deg: 1.8, psll_db: -13.2, beam_correlation: 1 },
            uncalibrated: { label: 'Uncalibrated', angles_deg: [0], power_db: [0], peak_angle_deg: 1, pointing_error_deg: 1, beamwidth_3db_deg: 2, psll_db: -10, beam_correlation: 0.9 },
            analytical: { label: 'Analytical Baseline', angles_deg: [0], power_db: [0], peak_angle_deg: 0, pointing_error_deg: 0, beamwidth_3db_deg: 1.8, psll_db: -13, beam_correlation: 0.99 },
            pinn: { label: 'PINN-Cal V4', angles_deg: [0], power_db: [0], peak_angle_deg: 0, pointing_error_deg: 0, beamwidth_3db_deg: 1.8, psll_db: -13.2, beam_correlation: 0.999 },
          },
          calibration: {
            analytical: { nmse_db: -14, mean_phase_error_deg: 4, mean_gain_error_db: 1, mean_relative_error_pct: 15, current_residual_pct: 15 },
            pinn: { nmse_db: -18, mean_phase_error_deg: 1.5, mean_gain_error_db: 0.3, mean_relative_error_pct: 8, current_residual_pct: 8 },
            pinn_available: true,
          },
          metrics: {
            target_angle_deg: 20,
            beam_peak_angle_deg: 20,
            pointing_error_deg: 0.02,
            beam_correlation: 0.999,
            beamwidth_3db_deg: 1.8,
            psll_db: -13.2,
            analytical_nmse_db: -14,
            pinn_nmse_db: -18,
          },
        },
      });
    });

    const { container } = render(
      <>
        <FrankyGuide />
        <StarCelebration />
      </>,
    );

    expect(container.querySelector('[data-franky-placement="assistant"]')).toHaveAttribute('data-asset-status', 'approved-asset');
    expect(container.querySelector('[data-franky-placement="completion"]')).toHaveAttribute('data-asset-status', 'approved-asset');
    expect(screen.getAllByText(/Calibration verified/i)).toHaveLength(2);
  });
});
