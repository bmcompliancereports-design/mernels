import { useId, type ReactNode } from 'react';

export function CardstockGrain({
  opacity = 0.032,
  className = '',
}: {
  opacity?: number;
  className?: string;
}) {
  const filterId = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity }}
    >
      <filter id={`cardstock-${filterId}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#cardstock-${filterId})`} />
    </svg>
  );
}

interface BoxApertureProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  tickTone?: 'red' | 'white' | 'ink';
  showGrainOnBorder?: boolean;
  tickSize?: number;
}

/**
 * Motif 1 — Red-Box Aperture
 * Precision geometric die-cut framing inspired by the rigid Mer-Nel's red cake box.
 * Uses crisp 0-2px architectural corners and 1px alignment fold-score ticks.
 */
export function BoxAperture({
  children,
  className = '',
  innerClassName = '',
  tickTone = 'red',
  showGrainOnBorder = false,
  tickSize = 14,
}: BoxApertureProps) {
  const strokeColor =
    tickTone === 'white'
      ? 'rgba(255, 255, 255, 0.72)'
      : tickTone === 'ink'
        ? 'rgba(17, 17, 17, 0.35)'
        : 'rgba(196, 22, 28, 0.75)';

  return (
    <div className={`relative ${className}`}>
      {/* Corner fold-score alignment ticks (transform & opacity animated via parent scene) */}
      <span
        aria-hidden="true"
        data-aperture-tick="tl"
        className="pointer-events-none absolute -top-2 -left-2 z-20 block"
        style={{
          width: tickSize,
          height: tickSize,
          borderTop: `1px solid ${strokeColor}`,
          borderLeft: `1px solid ${strokeColor}`,
        }}
      />
      <span
        aria-hidden="true"
        data-aperture-tick="tr"
        className="pointer-events-none absolute -top-2 -right-2 z-20 block"
        style={{
          width: tickSize,
          height: tickSize,
          borderTop: `1px solid ${strokeColor}`,
          borderRight: `1px solid ${strokeColor}`,
        }}
      />
      <span
        aria-hidden="true"
        data-aperture-tick="bl"
        className="pointer-events-none absolute -bottom-2 -left-2 z-20 block"
        style={{
          width: tickSize,
          height: tickSize,
          borderBottom: `1px solid ${strokeColor}`,
          borderLeft: `1px solid ${strokeColor}`,
        }}
      />
      <span
        aria-hidden="true"
        data-aperture-tick="br"
        className="pointer-events-none absolute -bottom-2 -right-2 z-20 block"
        style={{
          width: tickSize,
          height: tickSize,
          borderBottom: `1px solid ${strokeColor}`,
          borderRight: `1px solid ${strokeColor}`,
        }}
      />

      {/* Clipped viewport frame */}
      <div
        data-aperture-frame
        className={`relative overflow-hidden rounded-[2px] ${innerClassName}`}
      >
        {children}
        {showGrainOnBorder && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border border-[#C4161C]/20"
          >
            <CardstockGrain opacity={0.025} />
          </div>
        )}
      </div>
    </div>
  );
}
