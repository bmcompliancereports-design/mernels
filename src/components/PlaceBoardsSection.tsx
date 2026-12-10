import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Maximize2, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { PERSISTENT_ATTRIBUTION, PROJECT_ASSETS } from '../data/assets';
import { computePlaceBoardsTelemetry } from '../lib/choreography';
import { ensureMotionPlugins, scheduleScrollRefresh } from '../lib/motion';
import { MakilingRidgeline } from './motifs/MakilingRidgeline';

export function PlaceBoardsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopStageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Desktop parallax & continuous bottom ridgeline refs
  const plate1ImgRef = useRef<HTMLImageElement | null>(null);
  const plate2ImgRef = useRef<HTMLImageElement | null>(null);
  const desktopRidgelinePrimaryRef = useRef<SVGPathElement | null>(null);
  const desktopRidgelineWrapRef = useRef<HTMLDivElement | null>(null);
  const desktopPulseRingRef = useRef<HTMLSpanElement | null>(null);
  const mobilePulseRingRef = useRef<HTMLSpanElement | null>(null);

  // Zero-re-render DOM refs for exhibition plate readout (ZERO React setState on scroll)
  const plateCounterRef = useRef<HTMLSpanElement | null>(null);
  const plateTitleRef = useRef<HTMLSpanElement | null>(null);

  // Accessible Map Lightbox refs & state
  const modalBackdropRef = useRef<HTMLDivElement | null>(null);
  const modalPanelRef = useRef<HTMLDivElement | null>(null);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [mapZoom, setMapZoom] = useState(1);

  useGSAP(
    () => {
      if (typeof window === 'undefined' || !sectionRef.current) return;
      ensureMotionPlugins();

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          isMobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
          isReduced: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, isMobile, isReduced } = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
            isReduced: boolean;
          };

          // =================================================================
          // REDUCED MOTION: Zero pins, zero horizontal scroll hijacking,
          // zero clip-path hiding — everything immediately readable
          // =================================================================
          if (isReduced) {
            gsap.set(
              '[data-place-mobile-heading-line], [data-place-mobile-aperture], [data-place-mobile-copy]',
              {
                clearProps: 'clipPath,transform',
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                y: 0,
                yPercent: 0,
                skewY: 0,
              }
            );
            gsap.set('[data-place-mobile-img]', { scale: 1 });
            gsap.set('[data-place-mobile-ridgeline] path', { strokeDashoffset: 0 });
            return;
          }

          // =================================================================
          // MOBILE CHOREOGRAPHY (< 1024px, non-reduced):
          // Bold masked headline + dramatic 18%/8% aperture unveils + 1.2x zoom + scrub: 0.5 ridgeline
          // =================================================================
          if (isMobile) {
            const mobileHeadingLines = gsap.utils.toArray<HTMLElement>(
              '[data-place-mobile-heading-line]'
            );
            if (mobileHeadingLines.length > 0) {
              gsap.fromTo(
                mobileHeadingLines,
                { yPercent: 100, skewY: 3, opacity: 0 },
                {
                  yPercent: 0,
                  skewY: 0,
                  opacity: 1,
                  duration: 0.85,
                  stagger: 0.08,
                  ease: 'power4.out',
                  scrollTrigger: {
                    trigger: '[data-place-mobile-header]',
                    start: 'top 90%',
                    toggleActions: 'play none none none',
                    invalidateOnRefresh: true,
                  },
                }
              );
            }

            const mobilePlates = gsap.utils.toArray<HTMLElement>('[data-place-mobile-plate]');
            mobilePlates.forEach((plate) => {
              const aperture = plate.querySelector<HTMLElement>('[data-place-mobile-aperture]');
              const img = plate.querySelector<HTMLElement>('[data-place-mobile-img]');
              const copyNodes = plate.querySelectorAll<HTMLElement>('[data-place-mobile-copy]');

              const tl = gsap.timeline({
                scrollTrigger: {
                  trigger: plate,
                  start: 'top 90%',
                  toggleActions: 'play none none none',
                  invalidateOnRefresh: true,
                },
              });

              if (aperture) {
                tl.fromTo(
                  aperture,
                  { clipPath: 'inset(18% 8% 18% 8%)', opacity: 0.2 },
                  {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    opacity: 1,
                    duration: 0.9,
                    ease: 'power4.out',
                  },
                  0
                );
              }

              if (img) {
                tl.fromTo(
                  img,
                  { scale: 1.2 },
                  { scale: 1, duration: 1.0, ease: 'power3.out' },
                  0
                );
              }

              if (copyNodes.length > 0) {
                tl.fromTo(
                  copyNodes,
                  { y: 18, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.72,
                    stagger: 0.08,
                    ease: 'power3.out',
                  },
                  0.12
                );
              }
            });

            // Live scroll-scrubbed MakilingRidgeline draw (scrub: 0.5)
            const mobileRidgeWrap = sectionRef.current?.querySelector<HTMLElement>(
              '[data-place-mobile-ridgeline]'
            );
            const mobilePrimaryPath =
              mobileRidgeWrap?.querySelector<SVGPathElement>('[data-ridgeline-primary]');
            if (mobileRidgeWrap && mobilePrimaryPath && typeof mobilePrimaryPath.getTotalLength === 'function') {
              const len = mobilePrimaryPath.getTotalLength();
              gsap.set(mobilePrimaryPath, { strokeDasharray: len, strokeDashoffset: len });
              gsap.to(mobilePrimaryPath, {
                strokeDashoffset: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: mobileRidgeWrap,
                  start: 'top 92%',
                  end: 'bottom 60%',
                  scrub: 0.5,
                  invalidateOnRefresh: true,
                },
              });
            }

            // Subtle GPU-composited crimson coordinate pulse ring on Plate III
            if (mobilePulseRingRef.current) {
              gsap.fromTo(
                mobilePulseRingRef.current,
                { scale: 0.75, opacity: 0.75 },
                {
                  scale: 2.35,
                  opacity: 0,
                  duration: 2.2,
                  repeat: -1,
                  ease: 'power2.out',
                }
              );
            }

            return;
          }

          if (!isDesktop || !desktopStageRef.current || !trackRef.current) {
            return;
          }

          // =================================================================
          // DESKTOP (>= 1024px): Saisei Architecture / UND NY Pinned
          // Horizontal Museum Exhibition Wall (pin: true, end: '+=240%', scrub: 1.0)
          // =================================================================
          const stageEl = desktopStageRef.current;
          const trackEl = trackRef.current;

          // Kinetic entrance on Panel 01 editorial anchor when Chapter 02 arrives
          const anchorLines = gsap.utils.toArray<HTMLElement>('[data-place-anchor-line]');
          if (anchorLines.length > 0) {
            gsap.fromTo(
              anchorLines,
              { clipPath: 'inset(0% 0% 100% 0%)', y: 24, opacity: 0 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                y: 0,
                opacity: 1,
                duration: 0.85,
                stagger: 0.08,
                ease: 'power4.out',
                clearProps: 'clipPath,transform',
                scrollTrigger: {
                  trigger: stageEl,
                  start: 'top 78%',
                  toggleActions: 'play none none none',
                  invalidateOnRefresh: true,
                },
              }
            );
          }

          // Subtle GPU-composited crimson pulse ring on Los Baños coordinate pinpoint (Plate III)
          if (desktopPulseRingRef.current) {
            gsap.fromTo(
              desktopPulseRingRef.current,
              { scale: 0.75, opacity: 0.78 },
              {
                scale: 2.45,
                opacity: 0,
                duration: 2.2,
                repeat: -1,
                ease: 'power2.out',
              }
            );
          }

          // Prepare continuous full-width bottom Makiling ridgeline stroke draw (0% -> 100%)
          const primaryPath = desktopRidgelinePrimaryRef.current;
          let primaryPathLen = 0;
          if (primaryPath && typeof primaryPath.getTotalLength === 'function') {
            primaryPathLen = primaryPath.getTotalLength();
            gsap.set(primaryPath, {
              strokeDasharray: primaryPathLen,
              strokeDashoffset: primaryPathLen,
            });
          }

          const secondaryPaths = desktopRidgelineWrapRef.current
            ? gsap.utils.toArray<SVGPathElement>(
                'path:not([data-ridgeline-primary])',
                desktopRidgelineWrapRef.current
              )
            : [];
          if (secondaryPaths.length > 0) {
            gsap.set(secondaryPaths, { opacity: 0 });
          }

          // Initial inner-image parallax states (GPU transform only)
          if (plate1ImgRef.current) {
            gsap.set(plate1ImgRef.current, {
              scale: 1.08,
              xPercent: -6,
              transformOrigin: 'center center',
            });
          }
          if (plate2ImgRef.current) {
            gsap.set(plate2ImgRef.current, {
              scale: 1.08,
              xPercent: 5,
              transformOrigin: 'center center',
            });
          }

          // Compute exact horizontal travel distance so Panel 04 lands cleanly inside right margin
          const getScrollDistance = () =>
            Math.max(0, trackEl.scrollWidth - stageEl.clientWidth);

          let lastPlateIdx = -1;

          const galleryTl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: stageEl,
              start: 'top top',
              end: '+=240%',
              pin: true,
              scrub: 1.0,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const telemetry = computePlaceBoardsTelemetry(self.progress);
                if (telemetry.activePlateIndex !== lastPlateIdx) {
                  lastPlateIdx = telemetry.activePlateIndex;
                  if (plateCounterRef.current) {
                    plateCounterRef.current.textContent = telemetry.counterLabel;
                  }
                  if (plateTitleRef.current) {
                    plateTitleRef.current.textContent = telemetry.plateTitle;
                  }
                }
              },
            },
          });

          // 1) Continuous right-to-left architectural gallery glide
          galleryTl.to(
            trackEl,
            {
              x: () => -getScrollDistance(),
              duration: 1.0,
              ease: 'none',
            },
            0
          );

          // 2) Plate I (Mount Makiling) gentle scrubbed horizontal inner-image parallax (-6% -> +6%)
          if (plate1ImgRef.current) {
            galleryTl.to(
              plate1ImgRef.current,
              {
                xPercent: 6,
                duration: 0.72,
                ease: 'none',
              },
              0
            );
          }

          // 3) Plate II (Aerial Los Baños) opposing subtle horizontal inner-image parallax (+5% -> -5%)
          if (plate2ImgRef.current) {
            galleryTl.to(
              plate2ImgRef.current,
              {
                xPercent: -5,
                duration: 0.78,
                ease: 'none',
              },
              0.22
            );
          }

          // 4) Continuous full-width Makiling ridgeline stroke draw synced 0% -> 100%
          if (primaryPath && primaryPathLen > 0) {
            galleryTl.to(
              primaryPath,
              {
                strokeDashoffset: 0,
                duration: 1.0,
                ease: 'none',
              },
              0
            );
          }
          if (secondaryPaths.length > 0) {
            galleryTl.to(
              secondaryPaths,
              {
                opacity: 0.55,
                duration: 0.8,
                stagger: 0.08,
                ease: 'none',
              },
              0.15
            );
          }
        }
      );

      scheduleScrollRefresh(120);

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  // Smooth GPU-composited open animation for Inspect Map lightbox (opacity + scale: 0.97 -> 1)
  useGSAP(
    () => {
      if (!mapModalOpen || typeof window === 'undefined') return;
      ensureMotionPlugins();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.set([modalBackdropRef.current, modalPanelRef.current], { opacity: 1, scale: 1 });
        return;
      }

      if (modalBackdropRef.current) {
        gsap.fromTo(
          modalBackdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.24, ease: 'power2.out' }
        );
      }
      if (modalPanelRef.current) {
        gsap.fromTo(
          modalPanelRef.current,
          { opacity: 0, scale: 0.97 },
          { opacity: 1, scale: 1, duration: 0.34, ease: 'power3.out' }
        );
      }
    },
    { dependencies: [mapModalOpen] }
  );

  useEffect(() => {
    if (!mapModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMapModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mapModalOpen]);

  const openMapModal = () => {
    setMapZoom(1);
    setMapModalOpen(true);
  };

  return (
    <section
      id="los-banos"
      ref={sectionRef}
      aria-label="Place Boards: Beneath Mount Makiling — Los Baños Exhibition Wall"
      className="relative overflow-x-clip bg-[#F9F9F7] text-[#111111]"
    >
      {/* =================================================================== */}
      {/* DESKTOP PINNED HORIZONTAL MUSEUM EXHIBITION WALL (>= 1024px)        */}
      {/* pin: true | end: "+=240%" | scrub: 1.0 | anticipatePin: 1           */}
      {/* =================================================================== */}
      <div
        ref={desktopStageRef}
        data-testid="place-desktop-wall"
        className="relative hidden h-[100svh] min-h-[640px] w-full flex-col justify-between overflow-hidden bg-[#F9F9F7] lg:flex motion-reduce:hidden!"
      >
        {/* Top Architectural Exhibition Margin Header (below 56px site nav) */}
        <div className="relative z-20 shrink-0 px-10 pt-[4.5rem] xl:px-14">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 border-b border-black/[0.08] pb-3.5">
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.12em] uppercase text-[#575754]">
              <span className="text-[#C4161C]">Chapter 02</span>
              <span aria-hidden="true">·</span>
              <span>Los Baños Architectural Exhibition</span>
            </div>

            {/* Zero-re-render DOM-ref plate index readout */}
            <div
              aria-live="polite"
              className="flex items-center gap-3 font-mono text-[11px] tracking-[0.08em] text-[#575754]"
            >
              <span
                ref={plateTitleRef}
                data-testid="place-plate-title"
                className="uppercase text-[#111111]"
              >
                Plate I · Mount Makiling
              </span>
              <span aria-hidden="true" className="text-black/25">
                /
              </span>
              <span
                ref={plateCounterRef}
                data-testid="place-plate-counter"
                className="tabular-nums text-[#C4161C]"
              >
                01 / 03
              </span>
            </div>
          </div>
        </div>

        {/* Continuous Horizontal Exhibition Track (4 Balanced Museum Panels) */}
        <div className="relative z-10 flex flex-1 items-center overflow-hidden">
          <div
            ref={trackRef}
            data-testid="place-horizontal-track"
            className="flex w-max items-center gap-[5vw] pl-10 pr-[8vw] will-change-transform xl:pl-14"
          >
            {/* ------------------------------------------------------------- */}
            {/* PANEL 01 — Editorial Anchor (w-[38vw] min-w-[420px])          */}
            {/* ------------------------------------------------------------- */}
            <div
              data-testid="place-panel-anchor"
              className="w-[38vw] min-w-[420px] max-w-[540px] shrink-0 pr-4"
            >
              <div className="overflow-hidden">
                <p
                  data-place-anchor-line
                  className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#C4161C] will-change-[transform,clip-path,opacity]"
                >
                  Chapter 02 · Place
                </p>
              </div>
              <h2
                className="mt-4 font-display text-[clamp(2.5rem,4.1vw,4.15rem)] font-normal leading-[1.02] tracking-[-0.03em] text-[#111111]"
                style={{ textWrap: 'balance' }}
              >
                <span
                  data-place-anchor-line
                  className="block will-change-[transform,clip-path,opacity]"
                >
                  Beneath Mount
                </span>
                <span
                  data-place-anchor-line
                  className="block font-light italic text-[#111111]/85 will-change-[transform,clip-path,opacity]"
                >
                  Makiling
                </span>
              </h2>
              <div className="mt-6 max-w-md overflow-hidden">
                <p
                  data-place-anchor-line
                  className="text-[15px] leading-[1.68] text-[#575754] will-change-[transform,clip-path,opacity]"
                >
                  Anchored between the forested slopes of Mount Makiling and Laguna de Bay—the exact
                  landscape surrounding Mer-Nel’s Cake House since 1996.
                </p>
              </div>

              <div className="mt-8 border-t border-black/10 pt-4">
                <div className="overflow-hidden">
                  <p
                    data-place-anchor-line
                    className="font-mono text-[11px] tracking-[0.1em] uppercase tabular-nums text-[#111111] will-change-[transform,clip-path,opacity]"
                  >
                    14°10′N 121°14′E · Elev. 1,090m
                  </p>
                </div>
                <div className="mt-5 overflow-hidden">
                  <div
                    data-place-anchor-line
                    className="inline-flex items-center gap-4 font-mono text-[11px] tracking-[0.12em] uppercase text-[#575754] will-change-[transform,clip-path,opacity]"
                  >
                    <span>Traverse exhibition wall</span>
                    <span aria-hidden="true" className="h-px w-12 bg-black/25" />
                    <span aria-hidden="true" className="text-[#C4161C]">
                      →
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* PANEL 02 — Plate I: Mount Makiling (Upper Architectural Axis) */}
            {/* ------------------------------------------------------------- */}
            <figure
              data-testid="place-panel-1"
              className="-mt-8 w-[54vw] max-w-[820px] shrink-0"
            >
              <div className="place-board-mask relative aspect-[16/10] max-h-[54svh] w-full overflow-hidden bg-[#F9F9F7]">
                <img
                  ref={plate1ImgRef}
                  src={PROJECT_ASSETS.placeBoards.mtMakiling}
                  alt="Fine-art morning daylight horizon photograph of Mount Makiling rising in soft mist above the tropical forest canopy of Los Baños, Laguna"
                  width={1600}
                  height={900}
                  referrerPolicy="no-referrer"
                  onLoad={() => scheduleScrollRefresh(100)}
                  className="relative -left-[8%] h-full w-[116%] max-w-none object-cover object-center will-change-transform"
                />
              </div>
              <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 border-t border-black/[0.08] pt-3 font-mono text-[11px] text-[#575754]">
                <span className="tracking-[0.08em] uppercase text-[#111111]">
                  Plate I · Mount Makiling
                </span>
                <span className="tabular-nums">1,090m Summit · Morning Horizon Study</span>
              </figcaption>
            </figure>

            {/* ------------------------------------------------------------- */}
            {/* PANEL 03 — Plate II: Aerial Los Baños (Staggered Lower mt-14) */}
            {/* STRICTLY ZERO TEXT OVERLAYS ON PHOTOGRAPH                     */}
            {/* ------------------------------------------------------------- */}
            <figure
              data-testid="place-panel-2"
              className="mt-14 w-[48vw] max-w-[740px] shrink-0"
            >
              <div className="place-board-mask relative aspect-[4/3] max-h-[52svh] w-full overflow-hidden bg-[#F9F9F7]">
                <img
                  ref={plate2ImgRef}
                  src={PROJECT_ASSETS.placeBoards.aerialLosBanos}
                  alt="Serene morning aerial photograph of Los Baños green tree canopy and low-rise neighborhoods meeting the calm shoreline of Laguna de Bay"
                  width={1400}
                  height={1050}
                  referrerPolicy="no-referrer"
                  onLoad={() => scheduleScrollRefresh(100)}
                  className="relative -left-[8%] h-full w-[116%] max-w-none object-cover object-center will-change-transform"
                />
              </div>
              <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 border-t border-black/[0.08] pt-3 font-mono text-[11px] text-[#575754]">
                <span className="tracking-[0.08em] uppercase text-[#111111]">
                  Plate II · Los Baños &amp; Laguna de Bay
                </span>
                <span className="tabular-nums">14°10′N · 121°14′E</span>
              </figcaption>
            </figure>

            {/* ------------------------------------------------------------- */}
            {/* PANEL 04 — Plate III: Swiss Topographic Elevation Plate       */}
            {/* Crisp print + Inspect Map outside margin + Crimson pulse dot  */}
            {/* ------------------------------------------------------------- */}
            <div
              data-testid="place-panel-3"
              className="-mt-2 w-[min(52vw,72svh)] max-w-[760px] shrink-0"
            >
              {/* Controls strictly outside print margin */}
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-[#111111]">
                    Plate III · Topographic Elevation Print
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#575754]">
                    Mt. Makiling · 1,090m · Scale 1:55,000
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openMapModal}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-black/20 bg-white px-4 py-2 font-mono text-[11px] tracking-[0.08em] uppercase text-[#111111] whitespace-nowrap shrink-0 transition-colors hover:border-[#C4161C] hover:text-[#C4161C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4161C]"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect Map</span>
                </button>
              </div>

              {/* Archival Swiss Topographic Elevation Print (locked exact 4:3 — zero letterboxing) */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F9F9F7] ring-1 ring-black/[0.08]">
                <img
                  src={PROJECT_ASSETS.placeBoards.elevationMap}
                  alt="Swiss architectural topographic elevation print of Mount Makiling (1,090m) and Los Baños, Laguna (14°10′N 121°14′E) in monochrome black contour lines on archival off-white paper with a crimson pinpoint at Los Baños"
                  width={1200}
                  height={896}
                  referrerPolicy="no-referrer"
                  onLoad={() => scheduleScrollRefresh(100)}
                  className="block h-full w-full object-cover"
                />
                {/* Delicate static crimson locator halo + GPU-composited expanding pulse ring at Los Baños (50.0%, 66.4%) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[66.4%] left-[50%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C4161C]/45"
                />
                <span
                  ref={desktopPulseRingRef}
                  data-testid="place-map-pulse"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[66.4%] left-[50%] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C4161C] will-change-[transform,opacity]"
                />
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-black/[0.08] pt-2.5 font-mono text-[11px] text-[#575754]">
                <span className="tabular-nums text-[#111111]">
                  Los Baños Marker · 14°10′N 121°14′E
                </span>
                <span>Archival Monochrome Print</span>
              </div>
            </div>
          </div>
        </div>

        {/* Continuous Full-Width Makiling Ridgeline Scrubbed 0% -> 100% Across Bottom Margin */}
        <div
          ref={desktopRidgelineWrapRef}
          data-testid="place-bottom-ridgeline"
          className="pointer-events-none relative z-20 shrink-0 pb-4"
        >
          <div className="w-full px-4 xl:px-8">
            <MakilingRidgeline
              pathRef={desktopRidgelinePrimaryRef}
              strokeColor="#111111"
              strokeWidth={1.15}
              opacity={0.42}
              showSecondaryContours={true}
              className="h-14 w-full"
            />
          </div>
          <div className="mx-auto mt-1 flex max-w-[1440px] items-center justify-between gap-4 border-t border-black/[0.08] px-10 pt-2.5 font-mono text-[10px] tracking-[0.1em] uppercase text-[#575754] xl:px-14">
            <span>Mount Makiling → Los Baños → Cake Collection</span>
            <span className="tabular-nums">14°10′N · 121°14′E · Elev. 1,090m</span>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MOBILE (< 1024px) & REDUCED-MOTION VERTICAL EDITORIAL SPREAD        */}
      {/* Zero pins, zero horizontal scroll hijacking, full immediate clarity */}
      {/* =================================================================== */}
      <div
        data-testid="place-mobile-fallback"
        className="block bg-[#F9F9F7] px-5 py-16 sm:px-8 lg:hidden lg:px-12 lg:py-24 motion-reduce:block!"
      >
        <div className="mx-auto max-w-[1344px]">
          {/* Editorial Lead-In */}
          <div
            data-place-mobile-header
            className="grid grid-cols-1 gap-6 border-b border-black/10 pb-10 lg:grid-cols-12 lg:items-end"
          >
            <div className="lg:col-span-7">
              <div className="overflow-hidden">
                <p
                  data-place-mobile-heading-line
                  className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#C4161C] will-change-transform"
                >
                  Chapter 02 · Place
                </p>
              </div>
              <h2
                className="mt-3 font-display text-[clamp(2.25rem,8vw,3.75rem)] font-normal leading-[1.04] tracking-[-0.025em] text-[#111111]"
                style={{ textWrap: 'balance' }}
              >
                <span className="block overflow-hidden pb-1">
                  <span data-place-mobile-heading-line className="block will-change-transform">
                    Beneath Mount <span className="font-light italic text-[#111111]/85">Makiling</span>
                  </span>
                </span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden">
                <p
                  data-place-mobile-heading-line
                  className="max-w-md text-[15px] leading-[1.68] text-[#575754] will-change-transform"
                >
                  Anchored between the forested slopes of Mount Makiling and Laguna de Bay—the exact
                  landscape surrounding Mer-Nel’s Cake House since 1996.
                </p>
              </div>
              <p className="mt-3 font-mono text-[11px] tracking-[0.1em] uppercase tabular-nums text-[#111111]">
                14°10′N 121°14′E · Elev. 1,090m
              </p>
            </div>
          </div>

          {/* Staggered Vertical Exhibition Plates */}
          <div className="mt-12 space-y-16 lg:space-y-20">
            {/* Plate I — Mount Makiling */}
            <figure data-place-mobile-plate className="w-full">
              <div
                data-place-mobile-aperture
                className="place-board-mask relative aspect-[16/10] w-full overflow-hidden bg-[#ECECE8] will-change-[clip-path,opacity]"
              >
                <img
                  data-place-mobile-img
                  src={PROJECT_ASSETS.placeBoards.mtMakiling}
                  alt="Fine-art morning daylight horizon photograph of Mount Makiling rising in soft mist above the tropical forest canopy of Los Baños, Laguna"
                  width={1600}
                  height={900}
                  referrerPolicy="no-referrer"
                  onLoad={() => scheduleScrollRefresh(100)}
                  className="h-full w-full object-cover object-center will-change-transform"
                />
              </div>
              <figcaption
                data-place-mobile-copy
                className="mt-3.5 flex flex-wrap items-baseline justify-between gap-3 border-t border-black/[0.08] pt-3 font-mono text-[11px] text-[#575754]"
              >
                <span className="tracking-[0.08em] uppercase text-[#111111]">
                  Plate I · Mount Makiling
                </span>
                <span className="tabular-nums">1,090m Summit · Morning Horizon Study</span>
              </figcaption>
            </figure>

            {/* Plate II — Aerial Los Baños (STRICTLY ZERO TEXT OVERLAYS ON IMAGE) */}
            <figure
              data-place-mobile-plate
              className="mx-auto w-full max-w-[960px] lg:ml-auto lg:mr-0"
            >
              <div
                data-place-mobile-aperture
                className="place-board-mask relative aspect-[4/3] w-full overflow-hidden bg-[#ECECE8] will-change-[clip-path,opacity]"
              >
                <img
                  data-place-mobile-img
                  src={PROJECT_ASSETS.placeBoards.aerialLosBanos}
                  alt="Serene morning aerial photograph of Los Baños green tree canopy and low-rise neighborhoods meeting the calm shoreline of Laguna de Bay"
                  width={1400}
                  height={1050}
                  referrerPolicy="no-referrer"
                  onLoad={() => scheduleScrollRefresh(100)}
                  className="h-full w-full object-cover object-center will-change-transform"
                />
              </div>
              <figcaption
                data-place-mobile-copy
                className="mt-3.5 flex flex-wrap items-baseline justify-between gap-3 border-t border-black/[0.08] pt-3 font-mono text-[11px] text-[#575754]"
              >
                <span className="tracking-[0.08em] uppercase text-[#111111]">
                  Plate II · Los Baños &amp; Laguna de Bay
                </span>
                <span className="tabular-nums">14°10′N · 121°14′E</span>
              </figcaption>
            </figure>

            {/* Plate III — Swiss Topographic Elevation Plate */}
            <div data-place-mobile-plate className="w-full">
              <div
                data-place-mobile-copy
                className="mb-4 flex flex-wrap items-end justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-[#111111]">
                    Plate III · Topographic Elevation Print
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#575754]">
                    Mt. Makiling · 1,090m · Scale 1:55,000
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openMapModal}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-black/20 bg-white px-4 py-2 font-mono text-[11px] tracking-[0.08em] uppercase text-[#111111] whitespace-nowrap shrink-0 transition-colors hover:border-[#C4161C] hover:text-[#C4161C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4161C]"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect Map</span>
                </button>
              </div>

              <div
                data-place-mobile-aperture
                className="relative aspect-[4/3] w-full overflow-hidden bg-[#F9F9F7] ring-1 ring-black/[0.08] will-change-[clip-path,opacity]"
              >
                <img
                  data-place-mobile-img
                  src={PROJECT_ASSETS.placeBoards.elevationMap}
                  alt="Swiss architectural topographic elevation print of Mount Makiling (1,090m) and Los Baños, Laguna (14°10′N 121°14′E) in monochrome black contour lines on archival off-white paper with a crimson pinpoint at Los Baños"
                  width={1400}
                  height={1050}
                  referrerPolicy="no-referrer"
                  onLoad={() => scheduleScrollRefresh(100)}
                  className="block h-full w-full object-contain will-change-transform"
                />
                <span
                  ref={mobilePulseRingRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[66.4%] left-[50%] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C4161C] will-change-[transform,opacity] motion-reduce:hidden"
                />
              </div>

              <div
                data-place-mobile-copy
                className="mt-3 flex flex-wrap items-baseline justify-between gap-3 border-t border-black/[0.08] pt-2.5 font-mono text-[11px] text-[#575754]"
              >
                <span className="tabular-nums text-[#111111]">
                  Los Baños Marker · 14°10′N 121°14′E
                </span>
                <span>Archival Monochrome Print</span>
              </div>
            </div>
          </div>

          {/* Full Makiling Ridgeline Bridge into Chapter 03 */}
          <div data-place-mobile-ridgeline className="mt-14 pt-6">
            <MakilingRidgeline
              strokeColor="#111111"
              strokeWidth={1.15}
              opacity={0.38}
              showSecondaryContours={true}
              className="h-14 w-full"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] pt-2.5 font-mono text-[10px] tracking-[0.1em] uppercase text-[#575754]">
              <span>Mount Makiling → Los Baños → Cake Collection</span>
              <span className="tabular-nums">14°10′N · 121°14′E · Elev. 1,090m</span>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* ACCESSIBLE HIGH-RES TOPOGRAPHIC PRINT LIGHTBOX MODAL                */}
      {/* =================================================================== */}
      {mapModalOpen && (
        <div
          ref={modalBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mount Makiling Topographic Elevation Print high-resolution viewer"
          className="fixed inset-0 z-[60] flex flex-col bg-[#111111] text-white will-change-[opacity]"
        >
          <div
            ref={modalPanelRef}
            className="flex h-full w-full flex-col will-change-[transform,opacity]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 px-5 py-3.5 sm:px-8">
              <div>
                <p className="font-display text-lg font-normal text-white">
                  Mount Makiling &amp; Los Baños — Topographic Elevation Print
                </p>
                <p className="font-mono text-[11px] tabular-nums text-white/65">
                  14°10′N 121°14′E · Summit 1,090m · Scale 1:55,000
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
                  aria-label="Zoom out map"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/25 text-white transition-colors hover:border-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-mono text-xs tabular-nums">
                  {Math.round(mapZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.min(2.75, Number((z + 0.35).toFixed(2))))}
                  aria-label="Zoom in map"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/25 text-white transition-colors hover:border-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMapZoom(1)}
                  aria-label="Reset map zoom"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/25 text-white transition-colors hover:border-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMapModalOpen(false)}
                  aria-label="Close map viewer"
                  className="ml-2 inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] bg-[#C4161C] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#A51117]"
                >
                  <X className="h-4 w-4" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 sm:p-8">
              <div className="mx-auto flex min-h-full items-start justify-center">
                <img
                  src={PROJECT_ASSETS.placeBoards.elevationMap}
                  alt="High-resolution Swiss architectural topographic elevation print of Mount Makiling and Los Baños"
                  referrerPolicy="no-referrer"
                  style={{
                    transform: `scale(${mapZoom})`,
                    transformOrigin: 'top center',
                    transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="max-h-[82vh] w-auto max-w-full bg-[#F9F9F7]"
                />
              </div>
            </div>

            <div className="border-t border-white/15 px-5 py-2.5 text-[11px] text-white/60 sm:px-8">
              {PERSISTENT_ATTRIBUTION}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
