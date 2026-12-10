import { useState, type CSSProperties } from 'react';
import {
  FRANKY_ASSET_BASE_PATH,
  FRANKY_ASSET_MANIFEST,
  FRANKY_SIZE_PX,
  type FrankyExpression,
  type FrankyPlacement,
  type FrankySize,
} from './frankySpec';

export interface FrankyMascotProps {
  expression?: FrankyExpression;
  size?: FrankySize;
  placement?: FrankyPlacement;
  message?: string;
  assetSrc?: string;
  usePlaceholder?: boolean;
  decorative?: boolean;
  className?: string;
}

/**
 * Reusable contextual mascot slot for PINN-Cal.
 * Renders the approved transparent SVG asset for `expression` (or `assetSrc` override)
 * with automatic fallback to the accessible placeholder emblem if image loading fails
 * or `usePlaceholder` is requested.
 */
export function FrankyMascot({
  expression = 'ready',
  size = 'sm',
  placement = 'assistant',
  message,
  assetSrc,
  usePlaceholder = false,
  decorative = false,
  className,
}: FrankyMascotProps) {
  const spec = FRANKY_ASSET_MANIFEST[expression];
  const px = FRANKY_SIZE_PX[size];
  const resolvedSrc = assetSrc ?? `${FRANKY_ASSET_BASE_PATH}/${spec.filenameWebp}`;

  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPlaceholder = usePlaceholder || failedSrc === resolvedSrc;

  const toneClass =
    expression === 'warning'
      ? 'ds-franky-avatar--warning'
      : expression === 'error'
        ? 'ds-franky-avatar--error'
        : expression === 'complete'
          ? 'ds-franky-avatar--complete'
          : '';

  const fixedBoxStyle: CSSProperties = {
    width: `${px}px`,
    height: `${px}px`,
    flexShrink: 0,
  };

  const placeholderStyle: CSSProperties = {
    ...fixedBoxStyle,
    fontSize: size === 'xs' ? '9px' : size === 'sm' ? '10px' : size === 'md' ? '13px' : '16px',
  };

  return (
    <div
      className={className ? `ds-franky-slot ${className}` : 'ds-franky-slot'}
      data-franky-expression={expression}
      data-franky-placement={placement}
      data-franky-size={size}
      data-asset-status={showPlaceholder ? 'placeholder' : 'approved-asset'}
    >
      {!showPlaceholder ? (
        <img
          src={resolvedSrc}
          alt={decorative ? '' : spec.altTemplate}
          aria-hidden={decorative || undefined}
          width={px}
          height={px}
          decoding="async"
          title={spec.poseNote}
          onError={() => setFailedSrc(resolvedSrc)}
          className={`ds-franky-portrait ${toneClass}`.trim()}
          style={{
            ...fixedBoxStyle,
            objectFit: 'cover',
            objectPosition: 'center 8%',
            display: 'block',
          }}
        />
      ) : (
        <span
          className={`ds-franky-avatar ${toneClass}`.trim()}
          style={placeholderStyle}
          role={decorative ? undefined : 'img'}
          aria-label={decorative ? undefined : `${spec.altTemplate} (placeholder)`}
          aria-hidden={decorative || undefined}
          title={spec.poseNote}
        >
          <span>FR</span>
        </span>
      )}

      {message ? (
        <div className="ds-franky-caption">
          <span className="ds-franky-tag">FRANKY · {spec.statusTag}</span>
          <span className="ds-franky-message">{message}</span>
        </div>
      ) : null}
    </div>
  );
}
