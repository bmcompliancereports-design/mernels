interface IcingFlowerMotifProps {
  size?: number;
  strokeColor?: string;
  strokeWidth?: number;
  className?: string;
  opacity?: number;
}

/**
 * Motif 2 — Icing-Flower Contour
 * Abstracted museum-grade editorial line art inspired by Mer-Nel's signature piped icing rosettes.
 * Engineered with razor-fine mathematical SVG paths suitable for GPU transform/opacity blooms.
 */
export function IcingFlowerMotif({
  size = 180,
  strokeColor = '#C4161C',
  strokeWidth = 0.85,
  className = '',
  opacity = 1,
}: IcingFlowerMotifProps) {
  const outerPetals = Array.from({ length: 12 }, (_, idx) => idx * 30);
  const innerPetals = Array.from({ length: 8 }, (_, idx) => idx * 45 + 22.5);

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      {/* Outer scalloped icing rosette ring */}
      <g stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="round">
        {outerPetals.map((deg) => (
          <path
            key={`outer-${deg}`}
            d="M100 100 C 86 68, 88 30, 100 18 C 112 30, 114 68, 100 100"
            transform={`rotate(${deg} 100 100)`}
            opacity="0.45"
          />
        ))}
      </g>

      {/* Mid scalloped petal contour */}
      <g stroke={strokeColor} strokeWidth={strokeWidth * 1.05} strokeLinecap="round">
        {innerPetals.map((deg) => (
          <path
            key={`inner-${deg}`}
            d="M100 100 C 89 76, 91 52, 100 42 C 109 52, 111 76, 100 100"
            transform={`rotate(${deg} 100 100)`}
            opacity="0.72"
          />
        ))}
      </g>

      {/* Piped central bud spiral */}
      <path
        d="M100 100 C 105 97, 108 103, 102 108 C 94 113, 86 105, 89 96 C 93 85, 107 82, 114 91 C 122 102, 115 118, 100 120 C 83 122, 74 106, 80 90 C 87 72, 110 69, 124 83"
        stroke={strokeColor}
        strokeWidth={strokeWidth * 1.1}
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle
        cx="100"
        cy="100"
        r="90"
        stroke={strokeColor}
        strokeWidth={strokeWidth * 0.6}
        strokeDasharray="2 6"
        opacity="0.3"
      />
    </svg>
  );
}
