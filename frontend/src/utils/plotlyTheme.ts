import type { AppTheme } from '../store/appStore';

export interface PlotlyThemeTokens {
  fontColor: string;
  gridColor: string;
  zeroLineColor: string;
  legendBg: string;
  legendBorder: string;
  targetAnnotationBg: string;
  targetAnnotationBorder: string;
  targetAnnotationText: string;
  peakAnnotationBg: string;
  peakAnnotationBorder: string;
  peakAnnotationText: string;
}

/**
 * Shared Plotly palette matching PINN-Cal's Light and Dark CSS custom properties.
 */
export function getPlotlyThemeTokens(theme: AppTheme): PlotlyThemeTokens {
  if (theme === 'dark') {
    return {
      fontColor: '#E2E8F0',
      gridColor: '#2E3B4E',
      zeroLineColor: '#475569',
      legendBg: 'rgba(30, 41, 59, 0.94)',
      legendBorder: '#475569',
      targetAnnotationBg: '#132A22',
      targetAnnotationBorder: '#2D6A4F',
      targetAnnotationText: '#6EE7B7',
      peakAnnotationBg: '#16283D',
      peakAnnotationBorder: '#38BDF8',
      peakAnnotationText: '#7DD3FC',
    };
  }

  return {
    fontColor: '#263442',
    gridColor: '#E4E9EF',
    zeroLineColor: '#D4DCE5',
    legendBg: 'rgba(255, 255, 255, 0.94)',
    legendBorder: '#D4DCE5',
    targetAnnotationBg: '#EDF6F1',
    targetAnnotationBorder: '#B8DCC8',
    targetAnnotationText: '#287A52',
    peakAnnotationBg: '#EEF4FA',
    peakAnnotationBorder: '#B5CCE0',
    peakAnnotationText: '#285F91',
  };
}
