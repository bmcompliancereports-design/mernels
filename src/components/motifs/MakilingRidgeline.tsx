interface MakilingRidgelineProps {
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
  opacity?: number;
  showSecondaryContours?: boolean;
  pathRef?: React.Ref<SVGPathElement>;
}

/**
 * Motif 3 — Makiling Ridgeline
 * Continuous topographic elevation contour echoing the unmistakable silhouette
 * of Mount Makiling rising behind Los Baños, Laguna.
 */
export function MakilingRidgeline({
  className = 'w-full h-auto',
  strokeColor = '#111111',
  strokeWidth = 1.1,
  opacity = 0.14,
  showSecondaryContours = true,
  pathRef,
}: MakilingRidgelineProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 180"
      fill="none"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      {/* Primary Mount Makiling summit ridgeline (west foothills -> Peak 2 -> saddle -> Peak 1 -> Los Baños descent) */}
      <path
        ref={pathRef}
        data-ridgeline-primary
        d="M 0 156 C 85 152, 148 144, 212 124 C 258 109, 294 84, 342 64 C 374 50, 396 42, 424 34 C 452 26, 474 28, 496 42 C 516 55, 534 62, 558 58 C 578 55, 594 46, 616 44 C 642 42, 666 56, 704 76 C 756 102, 816 112, 872 126 C 948 144, 1054 152, 1200 158"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {showSecondaryContours && (
        <>
          {/* Mid-elevation topographic contour line */}
          <path
            d="M 40 166 C 140 162, 224 148, 304 118 C 360 97, 412 72, 464 70 C 516 68, 558 84, 612 80 C 662 76, 718 104, 792 126 C 892 154, 1030 162, 1168 166"
            stroke={strokeColor}
            strokeWidth={strokeWidth * 0.72}
            strokeDasharray="3 5"
            opacity="0.58"
          />
          {/* Base foothills elevation line */}
          <path
            d="M 110 174 C 248 168, 366 138, 466 122 C 556 108, 636 116, 736 138 C 856 164, 996 172, 1124 174"
            stroke={strokeColor}
            strokeWidth={strokeWidth * 0.55}
            opacity="0.38"
          />
        </>
      )}
    </svg>
  );
}
