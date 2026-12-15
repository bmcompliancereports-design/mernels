import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import {
  CAKE_CATEGORIES,
  type CakeCategory,
  type CakePlateItem,
} from '../data/catalog';
import { filterCatalog, formatPhpPrice } from '../lib/catalogLogic';
import {
  clamp,
  computeVelocityWeight,
  getEditorialPlateSpanClass,
} from '../lib/choreography';
import { ensureMotionPlugins, scheduleScrollRefresh, useScene } from '../lib/motion';
import { CakeStudyPlate } from './CakeStudyPlate';
import { GoogleDriveSyncBar, type DriveSyncState } from './GoogleDriveSyncBar';
import { BoxAperture, CardstockGrain } from './motifs/BoxAperture';
import { IcingFlowerMotif } from './motifs/IcingFlowerMotif';
import { MakilingRidgeline } from './motifs/MakilingRidgeline';

interface CakeCollectionSectionProps {
  cakes: readonly CakePlateItem[];
  driveSyncState: DriveSyncState;
  onDriveSignInAndSync: () => void;
  onDriveResync: () => void;
  onDriveSignOut: () => void;
  onInspectCake: (cake: CakePlateItem) => void;
  onSelectForDemoOrder: (cake: CakePlateItem, variant?: string) => void;
  onOpenPriceList: () => void;
}

interface CakePlateCardProps {
  cake: CakePlateItem;
  priority: boolean;
  spanClass: string;
  onInspect: (cake: CakePlateItem) => void;
  onSelectForDemoOrder: (cake: CakePlateItem, variant?: string) => void;
}

function CakePlateCard({
  cake,
  priority,
  spanClass,
  onInspect,
  onSelectForDemoOrder,
}: CakePlateCardProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltFrameRef = useRef<HTMLDivElement | null>(null);
  const flowerRef = useRef<HTMLDivElement | null>(null);
  const cakeHoverRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  // 3D perspective tilt quickTo refs (±7deg)
  const tiltRotateXRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const tiltRotateYRef = useRef<((value: number) => gsap.core.Tween) | null>(null);

  // Bold Icing-Flower bloom quickTo refs (0.12 -> 0.72 opacity, 0.6 -> 1.25 scale, cursor-X rotate)
  const flowerXRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const flowerYRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const flowerRotateRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const flowerScaleXRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const flowerScaleYRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const flowerOpacityRef = useRef<((value: number) => gsap.core.Tween) | null>(null);

  // Pop-Out Cake Levitation quickTo refs (scale: 1.09, y: -12 + realistic studio contact shadow)
  const cakeXRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const cakeYRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const cakeScaleXRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const cakeScaleYRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const shadowOpacityRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const shadowScaleXRef = useRef<((value: number) => gsap.core.Tween) | null>(null);

  useGSAP(
    () => {
      if (
        typeof window === 'undefined' ||
        !tiltFrameRef.current ||
        !flowerRef.current ||
        !cakeHoverRef.current ||
        !shadowRef.current
      ) {
        return;
      }
      ensureMotionPlugins();
      const finePointer = window.matchMedia('(pointer: fine)').matches;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!finePointer || reduced) return;

      const tiltEl = tiltFrameRef.current;
      const flowerEl = flowerRef.current;
      const cakeEl = cakeHoverRef.current;
      const shadowEl = shadowRef.current;

      gsap.set(tiltEl, {
        transformPerspective: 1000,
        transformOrigin: 'center center',
        rotationX: 0,
        rotationY: 0,
      });

      tiltRotateXRef.current = gsap.quickTo(tiltEl, 'rotationX', {
        duration: 0.42,
        ease: 'power3.out',
      });
      tiltRotateYRef.current = gsap.quickTo(tiltEl, 'rotationY', {
        duration: 0.42,
        ease: 'power3.out',
      });

      flowerXRef.current = gsap.quickTo(flowerEl, 'x', { duration: 0.46, ease: 'power3.out' });
      flowerYRef.current = gsap.quickTo(flowerEl, 'y', { duration: 0.46, ease: 'power3.out' });
      flowerRotateRef.current = gsap.quickTo(flowerEl, 'rotation', {
        duration: 0.52,
        ease: 'power3.out',
      });
      flowerScaleXRef.current = gsap.quickTo(flowerEl, 'scaleX', {
        duration: 0.48,
        ease: 'power3.out',
      });
      flowerScaleYRef.current = gsap.quickTo(flowerEl, 'scaleY', {
        duration: 0.48,
        ease: 'power3.out',
      });
      flowerOpacityRef.current = gsap.quickTo(flowerEl, 'opacity', {
        duration: 0.34,
        ease: 'power2.out',
      });

      cakeXRef.current = gsap.quickTo(cakeEl, 'x', { duration: 0.45, ease: 'power3.out' });
      cakeYRef.current = gsap.quickTo(cakeEl, 'y', { duration: 0.45, ease: 'power3.out' });
      cakeScaleXRef.current = gsap.quickTo(cakeEl, 'scaleX', {
        duration: 0.5,
        ease: 'power3.out',
      });
      cakeScaleYRef.current = gsap.quickTo(cakeEl, 'scaleY', {
        duration: 0.5,
        ease: 'power3.out',
      });

      shadowOpacityRef.current = gsap.quickTo(shadowEl, 'opacity', {
        duration: 0.45,
        ease: 'power2.out',
      });
      shadowScaleXRef.current = gsap.quickTo(shadowEl, 'scaleX', {
        duration: 0.48,
        ease: 'power3.out',
      });

      gsap.set(flowerEl, {
        x: 0,
        y: 0,
        rotation: 0,
        scaleX: 0.6,
        scaleY: 0.6,
        opacity: 0.12,
      });
      gsap.set(cakeEl, {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        transformOrigin: 'center center',
      });
      gsap.set(shadowEl, {
        opacity: 0.08,
        scaleX: 0.78,
        transformOrigin: 'center center',
      });
    },
    { scope: stageRef }
  );

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const relX = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    const relY = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);

    // Bold 3D perspective tilt (±7deg)
    tiltRotateYRef.current?.(relX * 14);
    tiltRotateXRef.current?.(-relY * 14);

    // Bold Icing-Flower bloom tracks cursor with lively rotation
    flowerXRef.current?.(relX * 64);
    flowerYRef.current?.(relY * 46);
    flowerRotateRef.current?.(relX * 56);

    // Pop-out cake levitation shifts subtly counter-magnetic for tactile depth
    cakeXRef.current?.(-relX * 18);
    cakeYRef.current?.(-12 - relY * 10);
  }, []);

  const handlePointerEnter = useCallback(() => {
    flowerScaleXRef.current?.(1.25);
    flowerScaleYRef.current?.(1.25);
    flowerOpacityRef.current?.(0.72);

    cakeScaleXRef.current?.(1.09);
    cakeScaleYRef.current?.(1.09);
    cakeYRef.current?.(-12);

    shadowOpacityRef.current?.(0.32);
    shadowScaleXRef.current?.(1.08);
  }, []);

  const handlePointerLeave = useCallback(() => {
    tiltRotateXRef.current?.(0);
    tiltRotateYRef.current?.(0);

    flowerXRef.current?.(0);
    flowerYRef.current?.(0);
    flowerRotateRef.current?.(0);
    flowerScaleXRef.current?.(0.6);
    flowerScaleYRef.current?.(0.6);
    flowerOpacityRef.current?.(0.12);

    cakeXRef.current?.(0);
    cakeYRef.current?.(0);
    cakeScaleXRef.current?.(1);
    cakeScaleYRef.current?.(1);

    shadowOpacityRef.current?.(0.08);
    shadowScaleXRef.current?.(0.78);
  }, []);

  const handlePointerDown = useCallback(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !tiltFrameRef.current) return;
    gsap.to(tiltFrameRef.current, {
      scale: 0.97,
      duration: 0.12,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }, []);

  const handlePointerRelease = useCallback(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !tiltFrameRef.current) return;
    gsap.to(tiltFrameRef.current, {
      scale: 1.0,
      duration: 0.36,
      ease: 'back.out(2)',
      overwrite: 'auto',
    });
  }, []);

  const formattedPrice = formatPhpPrice(cake.pricePhp, cake.priceLabel);

  return (
    <article
      data-cake-plate
      className={`group flex flex-col justify-between border-t border-black/10 pt-6 will-change-transform ${spanClass}`}
    >
      <div>
        {/* Plate Header Index */}
        <div className="mb-4 flex items-center justify-between text-[11px] font-mono text-[#575754]">
          <span className="tabular-nums">Plate {cake.index} / 21</span>
          <span>{cake.category}</span>
        </div>

        {/* Pure Seamless Studio White Canvas with 3D Perspective Tilt + Pop-Out Levitation + Mobile Tap Bounce */}
        <div
          ref={stageRef}
          data-cake-stage
          data-cursor="inspect"
          onPointerMove={handlePointerMove}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={() => {
            handlePointerLeave();
            handlePointerRelease();
          }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerRelease}
          onPointerCancel={handlePointerRelease}
          className="relative"
        >
          <div ref={tiltFrameRef} className="will-change-transform">
            <BoxAperture
              tickTone="red"
              tickSize={cake.featuredTier === 'flagship' ? 14 : 11}
              showGrainOnBorder={cake.featuredTier === 'flagship'}
            >
              <button
                type="button"
                onClick={() => onInspect(cake)}
                aria-label={`Inspect ${cake.name} studio plate`}
                className={`relative block w-full overflow-hidden bg-white text-left focus-visible:outline-offset-[-2px] ${cake.aspectClass}`}
              >
                {/* Motif 3: Scrubbed Makiling Ridgeline parallax silhouette behind each plate */}
                <div
                  data-ridgeline-parallax
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-[7%] bottom-2 z-0 will-change-transform"
                >
                  <MakilingRidgeline
                    strokeColor="#111111"
                    strokeWidth={1}
                    opacity={0.14}
                    showSecondaryContours={false}
                  />
                </div>

                {/* GPU-composited elliptical studio contact shadow that blooms under transparent cake on levitation */}
                <div
                  ref={shadowRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-6 left-1/2 z-[5] h-10 w-[58%] -translate-x-1/2 rounded-full bg-black/35 blur-xl will-change-transform"
                />

                {/* Motif 2: Bold Cursor-Aware Icing-Flower Bloom bursting cleanly behind transparent cake cutout */}
                <div
                  ref={flowerRef}
                  data-mobile-flower
                  data-icing-flower
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[6] flex items-center justify-center will-change-transform"
                >
                  <IcingFlowerMotif
                    size={cake.featuredTier === 'flagship' ? 310 : 250}
                    strokeColor="#C4161C"
                    strokeWidth={1.45}
                  />
                </div>

                {/* 3 separated GPU transform layers: entry counter-zoom -> scrub parallax -> pop-out levitation */}
                <div
                  data-cake-media-zoom
                  className="relative z-10 h-full w-full will-change-transform"
                >
                  <div
                    data-cake-media-parallax
                    className="h-full w-full will-change-transform"
                  >
                    <div
                      ref={cakeHoverRef}
                      data-cake-media-hover
                      className="h-full w-full will-change-transform"
                    >
                      <CakeStudyPlate cake={cake} priority={priority} />
                    </div>
                  </div>
                </div>
              </button>
            </BoxAperture>
          </div>
        </div>

        {/* Read-First Primary Typography (Scroll-velocity variable Fraunces axis 320..760) */}
        <div className="mt-6">
          <h3 className="cake-title-variable text-[clamp(1.375rem,2vw,1.95rem)] tracking-[-0.02em] text-[#111111]">
            <button
              type="button"
              onClick={() => onInspect(cake)}
              className="text-left transition-colors hover:text-[#C4161C]"
            >
              {cake.name}
            </button>
          </h3>

          <p className="mt-2.5 max-w-prose text-[14px] leading-[1.65] text-[#575754]">
            {cake.editorialNote}
          </p>

          {/* Multi-size quick selector when cake offers multiple verified formats */}
          {cake.availableSizes.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {cake.availableSizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onSelectForDemoOrder(cake, size)}
                  className="min-h-[32px] rounded-[2px] border border-black/12 bg-white px-2.5 py-1 font-mono text-[11px] tabular-nums text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
                >
                  {size}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Staged Secondary Micro-Reveal: Verified Size + Price or Inquire */}
      <div
        data-cake-meta
        className="mt-5 flex items-center justify-between gap-4 border-t border-black/10 pt-3.5 text-xs will-change-transform"
      >
        <div className="flex items-center gap-3 font-mono tabular-nums text-[#111111]">
          <span>{cake.sizeLabel}</span>
          <span aria-hidden="true" className="text-black/30">
            /
          </span>
          <span className={formattedPrice ? 'font-medium text-[#C4161C]' : 'text-[#575754]'}>
            {formattedPrice ?? 'Inquire / Seasonal'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onInspect(cake)}
          className="min-h-[36px] font-medium text-[#111111] underline decoration-black/25 underline-offset-4 transition-colors hover:text-[#C4161C] hover:decoration-[#C4161C]"
        >
          Inspect Plate
        </button>
      </div>
    </article>
  );
}

export function CakeCollectionSection({
  cakes,
  driveSyncState,
  onDriveSignInAndSync,
  onDriveResync,
  onDriveSignOut,
  onInspectCake,
  onSelectForDemoOrder,
  onOpenPriceList,
}: CakeCollectionSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<'All' | CakeCategory>('All');
  const filterChangeCountRef = useRef(0);

  const filteredCakes = useMemo(
    () => filterCatalog(cakes, activeCategory),
    [cakes, activeCategory]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: cakes.length };
    for (const cat of CAKE_CATEGORIES) {
      if (cat !== 'All') {
        map[cat] = cakes.filter((c) => c.category === cat).length;
      }
    }
    return map;
  }, [cakes]);

  const handleSelectCategory = (next: 'All' | CakeCategory) => {
    if (next === activeCategory) return;
    filterChangeCountRef.current += 1;
    setActiveCategory(next);
  };

  // Recalculate ScrollTrigger geometry cleanly after filtering
  useEffect(() => {
    scheduleScrollRefresh(90);
  }, [activeCategory, cakes]);

  useScene(
    sectionRef,
    ({ isDesktop, isMobile, isReduced }, gsap, ScrollTrigger) => {
      const plates = gsap.utils.toArray<HTMLElement>('[data-cake-plate]');
      const splitLines = gsap.utils.toArray<HTMLElement>('[data-collection-split-line]');
      const headerRule = sectionRef.current?.querySelector<HTMLElement>('[data-collection-rule]');
      const gridEl = gridRef.current;

      if (isReduced) {
        gsap.set(splitLines, { yPercent: 0, skewY: 0, opacity: 1 });
        if (headerRule) gsap.set(headerRule, { scaleX: 1 });
        gsap.set(plates, { y: 0, opacity: 1, scale: 1 });
        if (gridEl) gsap.set(gridEl, { skewY: 0 });
        gsap.set('[data-aperture-frame]', { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
        gsap.set('[data-cake-media-zoom]', { scale: 1 });
        gsap.set('[data-cake-media-parallax]', { yPercent: 0 });
        gsap.set('[data-ridgeline-parallax]', { xPercent: 0 });
        gsap.set('[data-cake-meta]', { opacity: 1, y: 0 });
        return;
      }

      // 1) Dramatic Split-Line Chapter Reveal ("Every Celebration Has a Name" / "The 21 Cakes of Mer-Nel’s")
      if (splitLines.length > 0 && filterChangeCountRef.current === 0) {
        gsap.fromTo(
          splitLines,
          { yPercent: isMobile ? 100 : 115, skewY: isMobile ? 3 : 4, opacity: 0 },
          {
            yPercent: 0,
            skewY: 0,
            opacity: 1,
            duration: isMobile ? 0.85 : 0.95,
            stagger: 0.1,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: isMobile ? 'top 90%' : 'top 80%',
              toggleActions: 'play none none none',
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (headerRule && filterChangeCountRef.current === 0) {
        gsap.fromTo(
          headerRule,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: isMobile ? 0.9 : 1.05,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: isMobile ? 'top 90%' : 'top 78%',
              toggleActions: 'play none none none',
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 2) Category Filter Kinetic Reflow (y: 36 -> 0, opacity: 0 -> 1, scale: 0.94 -> 1, stagger: 0.045)
      if (filterChangeCountRef.current > 0 && plates.length > 0) {
        gsap.fromTo(
          plates,
          { y: 36, opacity: 0, scale: 0.94 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.62,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'scale',
          }
        );
      }

      // 3) Hard Architectural Aperture Reveals + Counter-Zoom + Continuous Scrubbed Parallax
      plates.forEach((plate) => {
        const frame = plate.querySelector<HTMLElement>('[data-aperture-frame]');
        const mediaZoom = plate.querySelector<HTMLElement>('[data-cake-media-zoom]');
        const mediaParallax = plate.querySelector<HTMLElement>('[data-cake-media-parallax]');
        const ridgelineParallax = plate.querySelector<HTMLElement>('[data-ridgeline-parallax]');
        const ticks = plate.querySelectorAll<HTMLElement>('[data-aperture-tick]');
        const meta = plate.querySelector<HTMLElement>('[data-cake-meta]');
        const mobileFlower = plate.querySelector<HTMLElement>('[data-mobile-flower]');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: plate,
            start: isMobile ? 'top 90%' : 'top 88%',
            toggleActions: 'play none none none',
            invalidateOnRefresh: true,
          },
        });

        if (frame) {
          tl.fromTo(
            frame,
            {
              clipPath: isMobile ? 'inset(18% 8% 18% 8%)' : 'inset(24% 12% 24% 12%)',
              y: isMobile ? 36 : 64,
              opacity: 0.14,
            },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              y: 0,
              opacity: 1,
              duration: isMobile ? 0.88 : 1.0,
              ease: 'power4.out',
            },
            0
          );
        }

        if (mediaZoom) {
          tl.fromTo(
            mediaZoom,
            { scale: isMobile ? 1.18 : 1.26 },
            {
              scale: 1,
              duration: isMobile ? 0.9 : 1.0,
              ease: 'power4.out',
            },
            0
          );
        }

        if (ticks.length > 0) {
          tl.fromTo(
            ticks,
            { opacity: 0, scale: 0.65 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.55,
              stagger: 0.04,
              ease: 'power3.out',
            },
            0.16
          );
        }

        // Bold scroll-triggered blooming IcingFlowerMotif on mobile (0.4 -> 1.18 -> 1.0, -50 -> 0, 0.1 -> 0.55)
        if (isMobile && mobileFlower) {
          tl.fromTo(
            mobileFlower,
            { opacity: 0.1, scale: 0.4, rotation: -50 },
            {
              opacity: 0.55,
              scale: 1.18,
              rotation: 6,
              duration: 0.62,
              ease: 'power3.out',
            },
            0.12
          ).to(
            mobileFlower,
            {
              scale: 1.0,
              rotation: 0,
              opacity: 0.48,
              duration: 0.46,
              ease: 'back.out(1.6)',
            },
            0.72
          );
        }

        if (meta) {
          tl.fromTo(
            meta,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.52, ease: 'power3.out' },
            0.3
          );
        }

        // Continuous scrubbed parallax: yPercent -8 -> 8 on cake media, xPercent -6 -> 6 on ridgeline
        if (mediaParallax) {
          gsap.fromTo(
            mediaParallax,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: plate,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        if (ridgelineParallax) {
          gsap.fromTo(
            ridgelineParallax,
            { xPercent: -6 },
            {
              xPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: plate,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });

      // 4) Scroll-Velocity Elastic Skew (-3.5deg..+3.5deg via quickTo) + Variable Font Weight (320..760)
      if (isDesktop && sectionRef.current && gridEl) {
        const rootEl = sectionRef.current;
        const skewQuickTo = gsap.quickTo(gridEl, 'skewY', {
          duration: 0.52,
          ease: 'power3.out',
        });

        const weightState = { wght: 360 };
        let idleResetTimer: number | null = null;

        const applyWeight = (target: number) => {
          gsap.to(weightState, {
            wght: target,
            duration: 0.26,
            ease: 'power2.out',
            overwrite: true,
            onUpdate: () => {
              rootEl.style.setProperty('--cake-name-wght', String(Math.round(weightState.wght)));
            },
          });
        };

        ScrollTrigger.create({
          trigger: rootEl,
          start: 'top bottom',
          end: 'bottom top',
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const vel = self.getVelocity();
            const targetSkew = clamp(vel / -450, -3.5, 3.5);
            skewQuickTo(targetSkew);

            const nextWght = computeVelocityWeight(vel, 320, 760);
            applyWeight(nextWght);

            if (idleResetTimer !== null) window.clearTimeout(idleResetTimer);
            idleResetTimer = window.setTimeout(() => {
              skewQuickTo(0);
              applyWeight(360);
            }, 140);
          },
        });

        return () => {
          if (idleResetTimer !== null) window.clearTimeout(idleResetTimer);
          gsap.set(gridEl, { skewY: 0 });
          rootEl.style.setProperty('--cake-name-wght', '360');
        };
      }
    },
    [activeCategory]
  );

  return (
    <section
      id="collection"
      ref={sectionRef}
      aria-label="Cake Collection: The 21 Cakes of Mer-Nel’s"
      className="relative bg-white py-20 text-[#111111] lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Dramatic Split-Line Chapter Header */}
        <div className="grid grid-cols-1 gap-8 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#C4161C]">
              Chapter 03 · Complete Culinary Monograph · 21 Cakes
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.25rem,4.6vw,4.35rem)] font-normal leading-[1.03] tracking-[-0.03em] text-[#111111]">
              <span className="block overflow-hidden pb-1">
                <span data-collection-split-line className="block will-change-transform">
                  Every Celebration Has a Name
                </span>
              </span>
              <span className="block overflow-hidden pb-1 text-[#C4161C]">
                <span data-collection-split-line className="block will-change-transform">
                  The 21 Cakes of Mer-Nel’s
                </span>
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-5 lg:col-span-4 lg:items-end">
            <p className="max-w-md text-[15px] leading-[1.68] text-[#575754] lg:text-right">
              All twenty-one Mer-Nel’s cakes—from the flagship 8” Heart Choco Delight and
              Classic Floral rounds to the nine-flavor Yema-Filled series.
            </p>

            {/* Prominent Magnetic CTA to Dedicated Full 21-Cake Price List */}
            <button
              type="button"
              data-cursor="magnetic"
              onClick={onOpenPriceList}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[2px] bg-[#C4161C] px-6 py-3 text-xs font-medium tracking-[0.04em] uppercase text-white whitespace-nowrap transition-colors hover:bg-[#A51117] will-change-transform"
            >
              <span>View Full 21-Cake Price List</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Animated crimson hairline divider */}
        <div
          data-collection-rule
          className="relative h-1.5 w-full overflow-hidden bg-[#C4161C] will-change-transform"
        >
          <CardstockGrain opacity={0.04} />
        </div>

        {/* Google Drive Sync Bar: builder tool, local development only */}
        {import.meta.env.DEV && (
          <div className="mt-6">
            <GoogleDriveSyncBar
              syncState={driveSyncState}
              onSignInAndSync={onDriveSignInAndSync}
              onResync={onDriveResync}
              onSignOut={onDriveSignOut}
            />
          </div>
        )}

        {/* Architectural Category Filter Bar (functional tabs with accurate counts) */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-6">
          <div
            role="tablist"
            aria-label="Filter the 21 cakes by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CAKE_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              const count = categoryCounts[category] ?? 0;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectCategory(category)}
                  className={`min-h-[40px] rounded-[2px] border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isSelected
                      ? 'border-[#C4161C] bg-[#C4161C] text-white'
                      : 'border-black/14 bg-white text-[#111111] hover:border-[#C4161C] hover:text-[#C4161C]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`ml-2 font-mono text-[10px] tabular-nums ${
                      isSelected ? 'text-white/80' : 'text-[#575754]'
                    }`}
                  >
                    {String(count).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="font-mono text-xs tabular-nums text-[#575754]" aria-live="polite">
            Showing {filteredCakes.length} of {cakes.length} cakes
          </p>
        </div>

        {/* 12-Column Asymmetric Monograph Grid with Scroll-Velocity Elastic Skew */}
        <div
          ref={gridRef}
          data-testid="collection-editorial-grid"
          className="mt-12 grid grid-cols-1 gap-x-10 gap-y-16 will-change-transform md:grid-cols-2 lg:grid-cols-12 lg:items-start"
        >
          {filteredCakes.map((cake, idx) => (
            <CakePlateCard
              key={cake.id}
              cake={cake}
              priority={idx < 2}
              spanClass={getEditorialPlateSpanClass({
                featuredTier: cake.featuredTier,
                indexInList: idx,
                totalInList: filteredCakes.length,
                activeCategory,
              })}
              onInspect={onInspectCake}
              onSelectForDemoOrder={onSelectForDemoOrder}
            />
          ))}
        </div>

        {/* Closing Editorial Bridge Banner to Full 21-Cake Price List */}
        <div className="mt-20 flex flex-col items-start justify-between gap-6 border-y border-black/12 py-10 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4161C]">
              Complete Counter Reference
            </p>
            <h3 className="mt-2 font-display text-2xl font-normal tracking-[-0.02em] text-[#111111] sm:text-3xl">
              Compare all 21 formats &amp; sizes in one index.
            </h3>
          </div>
          <button
            type="button"
            data-cursor="magnetic"
            onClick={onOpenPriceList}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[2px] border border-[#111111] bg-[#111111] px-6 py-3 text-xs font-medium tracking-[0.04em] uppercase text-white whitespace-nowrap transition-colors hover:border-[#C4161C] hover:bg-[#C4161C] will-change-transform"
          >
            <span>View Full 21-Cake Price List</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
