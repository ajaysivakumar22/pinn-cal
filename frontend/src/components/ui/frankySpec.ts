export type FrankyExpression =
  | 'ready'
  | 'analyzing'
  | 'computing'
  | 'complete'
  | 'warning'
  | 'error';

export type FrankySize = 'xs' | 'sm' | 'md' | 'lg';

export type FrankyPlacement =
  | 'header'
  | 'assistant'
  | 'status'
  | 'workspace'
  | 'inspector'
  | 'diagnostic'
  | 'results'
  | 'beam'
  | 'research'
  | 'loading'
  | 'empty'
  | 'completion'
  | 'error';

export interface FrankyAssetSpec {
  expression: FrankyExpression;
  filenameSvg: string;
  filenameWebp: string;
  altTemplate: string;
  poseNote: string;
  statusTag: string;
}

export const FRANKY_SIZE_PX: Record<FrankySize, number> = {
  xs: 36,
  sm: 44,
  md: 52,
  lg: 72,
};

export const FRANKY_ASSET_BASE_PATH = '/assets/franky';

export const FRANKY_MAX_ASSET_KB = 25;

export const FRANKY_ASSET_MANIFEST: Record<FrankyExpression, FrankyAssetSpec> = {
  ready: {
    expression: 'ready',
    filenameSvg: 'franky-ready.svg',
    filenameWebp: 'franky-post-timeskip.webp',
    altTemplate: 'Franky engineering assistant ready',
    poseNote: 'Post-timeskip Franky (BF-37) in blue pompadour and sunglasses — ready',
    statusTag: 'READY',
  },
  analyzing: {
    expression: 'analyzing',
    filenameSvg: 'franky-analyzing.svg',
    filenameWebp: 'franky-post-timeskip.webp',
    altTemplate: 'Franky inspecting RF diagnostics',
    poseNote: 'Post-timeskip Franky (BF-37) inspecting phase/gain telemetry',
    statusTag: 'INSPECT',
  },
  computing: {
    expression: 'computing',
    filenameSvg: 'franky-computing.svg',
    filenameWebp: 'franky-post-timeskip.webp',
    altTemplate: 'Franky running PINN-Cal simulation',
    poseNote: 'Post-timeskip Franky (BF-37) active during solver execution',
    statusTag: 'SOLVING',
  },
  complete: {
    expression: 'complete',
    filenameSvg: 'franky-complete.svg',
    filenameWebp: 'franky-post-timeskip.webp',
    altTemplate: 'Franky confirming calibration complete',
    poseNote: 'Post-timeskip Franky (BF-37) confirming verified calibration',
    statusTag: 'VERIFIED',
  },
  warning: {
    expression: 'warning',
    filenameSvg: 'franky-warning.svg',
    filenameWebp: 'franky-post-timeskip.webp',
    altTemplate: 'Franky highlighting engineering caution',
    poseNote: 'Post-timeskip Franky (BF-37) indicating analytical fallback or caution',
    statusTag: 'CAUTION',
  },
  error: {
    expression: 'error',
    filenameSvg: 'franky-error.svg',
    filenameWebp: 'franky-post-timeskip.webp',
    altTemplate: 'Franky reporting simulation fault',
    poseNote: 'Post-timeskip Franky (BF-37) indicating simulation or backend fault',
    statusTag: 'FAULT',
  },
};
