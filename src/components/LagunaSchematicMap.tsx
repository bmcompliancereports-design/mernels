import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  MT_MAKILING_COORD,
  buildRouteArcPath,
  projectLagunaCoord,
  type RankedBranch,
} from '../data/branches';

interface LagunaSchematicMapProps {
  branches: readonly RankedBranch[];
  selectedBranchId: string;
  originCoord: { lat: number; lng: number; label: string };
  onSelectBranch: (branchId: string) => void;
}

const VIEW_W = 600;
const VIEW_H = 420;

export function LagunaSchematicMap({
  branches,
  selectedBranchId,
  originCoord,
  onSelectBranch,
}: LagunaSchematicMapProps) {
  const routePathRef = useRef<SVGPathElement | null>(null);
  const pulseRingRef = useRef<SVGCircleElement | null>(null);

  const selectedBranch =
    branches.find((b) => b.id === selectedBranchId) ?? branches[0];

  const originPt = projectLagunaCoord(originCoord.lat, originCoord.lng);
  const selectedPt = projectLagunaCoord(selectedBranch.lat, selectedBranch.lng);
  const makilingPt = projectLagunaCoord(MT_MAKILING_COORD.lat, MT_MAKILING_COORD.lng);
  const routeArcD = buildRouteArcPath(originPt, selectedPt);

  // Animate dynamic crimson SVG route arc drawing via strokeDashoffset
  useEffect(() => {
    const pathEl = routePathRef.current;
    if (!pathEl) return;

    const length = pathEl.getTotalLength();
    if (!Number.isFinite(length) || length <= 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.set(pathEl, { strokeDasharray: length });

    if (reducedMotion) {
      gsap.set(pathEl, { strokeDashoffset: 0 });
      return;
    }

    const tween = gsap.fromTo(
      pathEl,
      { strokeDashoffset: length },
      {
        strokeDashoffset: 0,
        duration: 0.72,
        ease: 'power3.out',
      }
    );

    return () => {
      tween.kill();
    };
  }, [routeArcD]);

  // Concentric crimson beacon pulse ring on selected branch node
  useEffect(() => {
    const ringEl = pulseRingRef.current;
    if (!ringEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.set(ringEl, { scale: 1.35, opacity: 0.45, transformOrigin: 'center center' });
      return;
    }

    const tween = gsap.fromTo(
      ringEl,
      { scale: 1, opacity: 0.85, transformOrigin: 'center center' },
      {
        scale: 2.35,
        opacity: 0,
        duration: 1.65,
        repeat: -1,
        ease: 'power2.out',
      }
    );

    return () => {
      tween.kill();
    };
  }, [selectedBranch.id]);

  // Highway backbone coordinates (Sta. Rosa -> Calamba -> Santo Tomas -> Lipa, and Calamba -> Los Baños -> Maahas)
  const ptStaRosa = projectLagunaCoord(14.2896, 121.0977);
  const ptCalamba = projectLagunaCoord(14.2028, 121.1558);
  const ptSantoTomas = projectLagunaCoord(14.1079, 121.1414);
  const ptLipa = projectLagunaCoord(13.9411, 121.1631);
  const ptLopez = projectLagunaCoord(14.1674, 121.2435);
  const ptMaahas = projectLagunaCoord(14.1708, 121.2587);

  return (
    <div
      data-testid="laguna-schematic-map"
      className="relative w-full overflow-hidden bg-[#F9F9F7]"
    >
      {/* Top Cartographic Scale Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 bg-white px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
        <span>Laguna – Batangas Schematic · 06 Verified Hubs</span>
        <span className="tabular-nums text-[#111111]">
          Origin: {originCoord.label}
        </span>
      </div>

      {/* Responsive 600:420 Swiss Cartographic SVG + Accessible Node Buttons */}
      <div className="relative aspect-[600/420] w-full select-none">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="img"
          aria-label={`Architectural map of Laguna and Batangas showing Mer-Nel’s 6 branches and route from ${originCoord.label} to ${selectedBranch.shortName}`}
          className="h-full w-full"
        >
          {/* Subtle Archival Grid Hairlines */}
          <g stroke="#111111" strokeOpacity="0.06" strokeWidth="1">
            <line x1="0" y1="84" x2="600" y2="84" />
            <line x1="0" y1="168" x2="600" y2="168" />
            <line x1="0" y1="252" x2="600" y2="252" />
            <line x1="0" y1="336" x2="600" y2="336" />
            <line x1="120" y1="0" x2="120" y2="420" />
            <line x1="240" y1="0" x2="240" y2="420" />
            <line x1="360" y1="0" x2="360" y2="420" />
            <line x1="480" y1="0" x2="480" y2="420" />
          </g>

          {/* Laguna de Bay Shoreline Contour (Northeast Basin) */}
          <path
            d="M 196 0 C 216 42, 232 76, 266 106 C 304 139, 364 150, 412 152 C 454 154, 496 144, 544 154 C 572 160, 588 168, 600 174 L 600 0 Z"
            fill="#EAECE7"
            stroke="#111111"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <path
            d="M 224 0 C 242 36, 258 64, 286 88 C 324 120, 380 132, 434 133 C 474 134, 514 125, 560 134 C 580 138, 592 142, 600 146"
            fill="none"
            stroke="#111111"
            strokeOpacity="0.08"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <text
            x="430"
            y="68"
            textAnchor="middle"
            className="fill-[#575754] font-display italic"
            fontSize="14"
            letterSpacing="0.04em"
          >
            Laguna de Bay
          </text>
          <text
            x="430"
            y="84"
            textAnchor="middle"
            className="fill-[#575754]/75 font-mono uppercase"
            fontSize="8.5"
            letterSpacing="0.16em"
          >
            Southern Basin Shoreline
          </text>

          {/* Mount Makiling Topographic Concentric Contours & Peak Marker (1,090m) */}
          <g transform={`translate(${makilingPt.x}, ${makilingPt.y})`}>
            <ellipse
              cx="0"
              cy="0"
              rx="46"
              ry="32"
              fill="none"
              stroke="#111111"
              strokeOpacity="0.1"
              strokeWidth="1"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="31"
              ry="21"
              fill="none"
              stroke="#111111"
              strokeOpacity="0.15"
              strokeWidth="1"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="16"
              ry="11"
              fill="none"
              stroke="#111111"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <polygon points="0,-6 5.5,4 -5.5,4" fill="#111111" fillOpacity="0.65" />
            <text
              x="0"
              y="19"
              textAnchor="middle"
              className="fill-[#575754] font-mono uppercase"
              fontSize="8"
              letterSpacing="0.11em"
            >
              Mt. Makiling · 1,090m
            </text>
          </g>

          {/* Regional Highway Corridors (SLEX / Maharlika & National Hwy) */}
          <g fill="none" stroke="#111111" strokeOpacity="0.16" strokeWidth="1.25">
            <path
              d={`M ${ptStaRosa.x} ${ptStaRosa.y} Q 222 122 ${ptCalamba.x} ${ptCalamba.y} Q 252 192 ${ptSantoTomas.x} ${ptSantoTomas.y} Q 262 292 ${ptLipa.x} ${ptLipa.y}`}
              strokeDasharray="4 4"
            />
            <path
              d={`M ${ptCalamba.x} ${ptCalamba.y} Q 344 166 ${ptLopez.x} ${ptLopez.y} L ${ptMaahas.x} ${ptMaahas.y}`}
              strokeDasharray="4 4"
            />
          </g>

          {/* Animated Crimson Route Arc from User Origin to Selected Branch */}
          <path
            ref={routePathRef}
            data-testid="schematic-route-arc"
            d={routeArcD}
            fill="none"
            stroke="#C4161C"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Origin Coordinate Crosshair */}
          <g transform={`translate(${originPt.x}, ${originPt.y})`}>
            <circle cx="0" cy="0" r="6" fill="none" stroke="#111111" strokeWidth="1.1" />
            <circle cx="0" cy="0" r="2.2" fill="#111111" />
          </g>

          {/* Pulsing Concentric Crimson Beacon Ring on Active Branch */}
          <circle
            ref={pulseRingRef}
            cx={selectedPt.x}
            cy={selectedPt.y}
            r="9"
            fill="none"
            stroke="#C4161C"
            strokeWidth="1.8"
          />

          {/* Plotted Branch Dots + Cartographic Labels */}
          {branches.map((branch) => {
            const pt = projectLagunaCoord(branch.lat, branch.lng);
            const isSelected = branch.id === selectedBranch.id;
            const anchor =
              branch.mapLabelAnchor === 'left'
                ? 'end'
                : branch.mapLabelAnchor === 'top-left'
                ? 'middle'
                : branch.mapLabelAnchor === 'bottom-right'
                ? 'end'
                : 'start';

            return (
              <g key={branch.id}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 7 : 5}
                  fill={isSelected ? '#C4161C' : '#FFFFFF'}
                  stroke={isSelected ? '#FFFFFF' : '#111111'}
                  strokeWidth={isSelected ? 2 : 1.5}
                />
                {branch.isNearest && !isSelected && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="9"
                    fill="none"
                    stroke="#C4161C"
                    strokeOpacity="0.5"
                    strokeWidth="1.1"
                  />
                )}
                <text
                  x={pt.x + branch.mapLabelOffset.dx}
                  y={pt.y + branch.mapLabelOffset.dy}
                  textAnchor={anchor}
                  className={`font-mono ${
                    isSelected ? 'fill-[#C4161C] font-semibold' : 'fill-[#111111]'
                  }`}
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#F9F9F7',
                    strokeWidth: '3.5px',
                    strokeLinejoin: 'round',
                  }}
                  fontSize={isSelected ? '10' : '9'}
                  letterSpacing="0.04em"
                >
                  {branch.shortName}
                </text>
              </g>
            );
          })}

          {/* Corner Cartographic Coordinate Labels */}
          <g className="fill-[#575754]/75 font-mono" fontSize="8" letterSpacing="0.1em">
            <text x="14" y="20">
              14°20′N · LAGUNA
            </text>
            <text x="14" y="406">
              13°55′N · BATANGAS
            </text>
            <text x="586" y="406" textAnchor="end">
              121°15′E · SCALE SCHEMATIC
            </text>
          </g>
        </svg>

        {/* Accessible Transparent Click Targets Aligned Over Every Plotted Branch Node */}
        {branches.map((branch) => {
          const pt = projectLagunaCoord(branch.lat, branch.lng);
          const isSelected = branch.id === selectedBranch.id;
          return (
            <button
              key={branch.id}
              type="button"
              data-testid={`map-node-${branch.id}`}
              aria-label={`Select ${branch.shortName} on map (${branch.distanceKm} km away)`}
              aria-pressed={isSelected}
              onClick={() => onSelectBranch(branch.id)}
              style={{
                left: `${(pt.x / VIEW_W) * 100}%`,
                top: `${(pt.y / VIEW_H) * 100}%`,
              }}
              className="absolute z-10 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#C4161C]"
            />
          );
        })}
      </div>
    </div>
  );
}
