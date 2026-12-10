import { useEffect, useState } from 'react';
import type { CakePlateItem } from '../data/catalog';

interface CakeStudyPlateProps {
  cake: CakePlateItem;
  /** Eager-load flagship / above-the-fold plates; lazy-load remaining catalog images */
  priority?: boolean;
  /** Compact mode for 56px Price List thumbnails */
  compact?: boolean;
  /** Extra classes applied directly to the real <img> */
  imgClassName?: string;
}

/**
 * Prioritizes real studio photographs (seamless #FFFFFF object-contain integration)
 * whenever `cake.photoSrc` is present, falling back to an architectural culinary
 * elevation diagram ONLY when no photograph exists or the image genuinely fails to load.
 */
export function CakeStudyPlate({
  cake,
  priority = false,
  compact = false,
  imgClassName = '',
}: CakeStudyPlateProps) {
  const [imageFailed, setImageFailed] = useState(false);

  // Reset error flag whenever photoSrc changes (e.g., after live Google Drive sync)
  useEffect(() => {
    setImageFailed(false);
  }, [cake.photoSrc]);

  if (cake.photoSrc && !imageFailed) {
    return (
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        <img
          src={cake.photoSrc}
          alt={cake.photoAlt ?? cake.name}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setImageFailed(true)}
          style={{
            objectPosition: cake.photoObjectPosition ?? 'center center',
          }}
          className={`h-full w-full object-contain ${
            compact ? 'p-1' : 'p-4 sm:p-6'
          } ${imgClassName}`}
        />
      </div>
    );
  }

  const accent = cake.plateAccent;
  const secondary = cake.secondaryAccent ?? '#C4161C';

  return (
    <div
      className={`relative z-10 flex h-full w-full flex-col items-center justify-center bg-white ${
        compact ? 'p-1.5' : 'p-6 sm:p-8'
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 360 240"
        fill="none"
        className={compact ? 'h-full w-full' : 'h-full w-full max-h-[210px] max-w-[320px]'}
      >
        {/* Subtle studio alignment crosshairs */}
        <line
          x1="20"
          y1="120"
          x2="340"
          y2="120"
          stroke="#111111"
          strokeOpacity="0.08"
          strokeWidth="0.75"
          strokeDasharray="3 5"
        />
        <line
          x1="180"
          y1="16"
          x2="180"
          y2="224"
          stroke="#111111"
          strokeOpacity="0.08"
          strokeWidth="0.75"
          strokeDasharray="3 5"
        />

        {cake.formFactor === 'round' && (
          <g>
            <circle cx="180" cy="120" r="82" stroke={accent} strokeWidth="1.4" strokeOpacity="0.88" />
            <circle
              cx="180"
              cy="120"
              r="76"
              stroke={accent}
              strokeWidth="0.85"
              strokeDasharray="4 4"
              strokeOpacity="0.52"
            />
            <circle
              cx="180"
              cy="120"
              r="64"
              fill={accent}
              fillOpacity="0.07"
              stroke={secondary}
              strokeWidth="1"
              strokeOpacity="0.58"
            />
            {Array.from({ length: 16 }, (_, i) => {
              const angle = (i * Math.PI * 2) / 16;
              const cx = 180 + Math.cos(angle) * 72;
              const cy = 120 + Math.sin(angle) * 72;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r="3.2"
                  fill="#FFFFFF"
                  stroke={accent}
                  strokeWidth="0.95"
                />
              );
            })}
            <circle cx="180" cy="120" r="14" stroke={secondary} strokeWidth="1.05" strokeOpacity="0.78" />
            <circle cx="164" cy="128" r="9" stroke={accent} strokeWidth="0.9" strokeOpacity="0.65" />
            <circle cx="196" cy="126" r="9" stroke={accent} strokeWidth="0.9" strokeOpacity="0.65" />
            <line x1="98" y1="214" x2="262" y2="214" stroke="#111111" strokeOpacity="0.35" strokeWidth="0.75" />
            <line x1="98" y1="209" x2="98" y2="219" stroke="#111111" strokeOpacity="0.35" strokeWidth="0.75" />
            <line x1="262" y1="209" x2="262" y2="219" stroke="#111111" strokeOpacity="0.35" strokeWidth="0.75" />
          </g>
        )}

        {cake.formFactor === 'rectangle' && (
          <g>
            <rect
              x="64"
              y="46"
              width="232"
              height="148"
              rx="3"
              fill={accent}
              fillOpacity="0.06"
              stroke={accent}
              strokeWidth="1.4"
            />
            <rect
              x="74"
              y="56"
              width="212"
              height="128"
              rx="2"
              stroke={secondary}
              strokeWidth="0.9"
              strokeDasharray="4 4"
              strokeOpacity="0.65"
            />
            <circle cx="92" cy="74" r="9" stroke={secondary} strokeWidth="1" />
            <circle cx="268" cy="74" r="9" stroke={secondary} strokeWidth="1" />
            <circle cx="92" cy="166" r="9" stroke={secondary} strokeWidth="1" />
            <circle cx="268" cy="166" r="9" stroke={secondary} strokeWidth="1" />
            <rect x="128" y="96" width="104" height="48" stroke={accent} strokeWidth="0.8" strokeOpacity="0.45" />
            <line x1="64" y1="212" x2="296" y2="212" stroke="#111111" strokeOpacity="0.35" strokeWidth="0.75" />
            <line x1="64" y1="207" x2="64" y2="217" stroke="#111111" strokeOpacity="0.35" strokeWidth="0.75" />
            <line x1="296" y1="207" x2="296" y2="217" stroke="#111111" strokeOpacity="0.35" strokeWidth="0.75" />
          </g>
        )}

        {cake.formFactor === 'roll-and-round' && (
          <g>
            <circle cx="112" cy="118" r="56" fill={accent} fillOpacity="0.08" stroke={accent} strokeWidth="1.35" />
            <circle cx="112" cy="118" r="44" stroke={secondary} strokeWidth="0.85" strokeDasharray="3 4" />
            <circle cx="112" cy="118" r="14" stroke={accent} strokeWidth="0.95" />
            <rect
              x="196"
              y="76"
              width="114"
              height="84"
              rx="42"
              fill={accent}
              fillOpacity="0.08"
              stroke={accent}
              strokeWidth="1.35"
            />
            <ellipse cx="290" cy="118" rx="18" ry="42" fill="#FFFFFF" stroke={accent} strokeWidth="1.2" />
            <path
              d="M 290 118 C 296 113, 297 125, 288 128 C 279 131, 276 113, 285 104 C 295 95, 304 114, 297 132"
              stroke={secondary}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </g>
        )}

        {cake.formFactor === 'heart' && (
          <g>
            <path
              d="M180 198 C 180 198, 96 144, 96 92 C 96 64, 118 46, 144 46 C 162 46, 174 56, 180 68 C 186 56, 198 46, 216 46 C 242 46, 264 64, 264 92 C 264 144, 180 198, 180 198 Z"
              fill={accent}
              fillOpacity="0.08"
              stroke={accent}
              strokeWidth="1.4"
            />
            <circle cx="180" cy="134" r="11" stroke={secondary} strokeWidth="1.05" />
            <circle cx="160" cy="126" r="9" stroke={accent} strokeWidth="0.95" />
            <circle cx="200" cy="126" r="9" stroke={accent} strokeWidth="0.95" />
          </g>
        )}
      </svg>

      {!compact && (
        <span className="mt-2 font-mono text-[10px] tracking-[0.12em] uppercase text-[#575754]">
          Studio Plate · {cake.sizeLabel}
        </span>
      )}
    </div>
  );
}
