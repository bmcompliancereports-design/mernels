import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import {
  PERSISTENT_ATTRIBUTION,
  PROJECT_ASSETS,
  UNIFIED_THEME_STATEMENT,
} from '../data/assets';
import { computePortraitTilt } from '../lib/choreography';
import {
  DEDICATION_LINE1_MAX,
  DEDICATION_LINE2_MAX,
  ICING_SWATCHES,
  OCCASION_CHIPS,
  clampDedicationInput,
  getIcingSwatchById,
  resolveDedicationMeaning,
  type CarriedDedication,
  type DedicationMeaning,
  type IcingColorId,
} from '../lib/dedicationLogic';
import { useScene } from '../lib/motion';
import { BoxAperture } from './motifs/BoxAperture';
import { IcingFlowerMotif } from './motifs/IcingFlowerMotif';

interface DedicationStudioSectionProps {
  onCarryDedicationToOrder: (dedication: CarriedDedication) => void;
}

interface ActivePipedRender {
  line1: string;
  line2: string;
  icingColorId: IcingColorId;
  meaning: DedicationMeaning;
  pipingNonce: number;
}

export function DedicationStudioSection({
  onCarryDedicationToOrder,
}: DedicationStudioSectionProps) {
  const scopeRef = useRef<HTMLElement | null>(null);

  // 3D tilt + glossy ganache reflection refs
  const cakeOuterRef = useRef<HTMLDivElement | null>(null);
  const cakeTiltRef = useRef<HTMLDivElement | null>(null);
  const cakePulseRef = useRef<HTMLDivElement | null>(null);
  const hoverSheenRef = useRef<HTMLDivElement | null>(null);
  const sweepSheenRef = useRef<HTMLDivElement | null>(null);

  // Progressive stroke-by-stroke piping animation refs
  const line1MaskRef = useRef<HTMLSpanElement | null>(null);
  const line2MaskRef = useRef<HTMLSpanElement | null>(null);
  const line1TipRef = useRef<HTMLSpanElement | null>(null);
  const line2TipRef = useRef<HTMLSpanElement | null>(null);
  const cornerFlowerTopRef = useRef<HTMLDivElement | null>(null);
  const cornerFlowerBottomRef = useRef<HTMLDivElement | null>(null);
  const meaningFolioRef = useRef<HTMLDivElement | null>(null);
  const pipingTlRef = useRef<gsap.core.Timeline | null>(null);

  // Composer form state (typing never mutates the cake until "Pipe Message on Cake ->" is clicked!)
  const [draftLine1, setDraftLine1] = useState('Happy Graduation!');
  const [draftLine2, setDraftLine2] = useState('Iskolar ng Bayan, Miguel');
  const [draftLine2Placeholder, setDraftLine2Placeholder] = useState(
    'e.g., Iskolar ng Bayan, Miguel'
  );
  const [selectedColorId, setSelectedColorId] = useState<IcingColorId>('classic-white');
  const [formError, setFormError] = useState<string | null>(null);
  const [pipedState, setPipedState] = useState<ActivePipedRender | null>(null);

  // Scroll-triggered chapter entrance + Red-Box Aperture cake unveil
  useScene(scopeRef, ({ isMobile, isReduced }, gsapInstance) => {
    if (isReduced) {
      gsapInstance.set(
        [
          '[data-dedication-heading-line]',
          '[data-dedication-lead-rule]',
          '[data-dedication-cake-aperture]',
          '[data-dedication-cake-img]',
          '[data-dedication-console]',
        ],
        {
          clearProps: 'clipPath,transform',
          opacity: 1,
          yPercent: 0,
          y: 0,
          skewY: 0,
          scale: 1,
          scaleX: 1,
        }
      );
      return;
    }

    // 1) Bold masked split-line heading sweep (yPercent: 100/115, skewY: 3/4 -> 0)
    const leadTl = gsapInstance.timeline({
      scrollTrigger: {
        trigger: '[data-dedication-header]',
        start: isMobile ? 'top 90%' : 'top 84%',
        toggleActions: 'play none none none',
        invalidateOnRefresh: true,
      },
    });
    leadTl
      .fromTo(
        '[data-dedication-heading-line]',
        { yPercent: isMobile ? 100 : 115, skewY: isMobile ? 3 : 4, opacity: 0 },
        {
          yPercent: 0,
          skewY: 0,
          opacity: 1,
          duration: isMobile ? 0.85 : 0.95,
          stagger: 0.09,
          ease: 'power4.out',
        },
        0
      )
      .fromTo(
        '[data-dedication-lead-rule]',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.0,
          ease: 'power3.out',
          transformOrigin: 'left center',
        },
        0.18
      );

    // 2) Dramatic Red-Box Aperture reveal on the 9x13 chocolate cake stage
    const cakeTl = gsapInstance.timeline({
      scrollTrigger: {
        trigger: '[data-dedication-cake-aperture]',
        start: isMobile ? 'top 90%' : 'top 82%',
        toggleActions: 'play none none none',
        invalidateOnRefresh: true,
      },
    });
    cakeTl
      .fromTo(
        '[data-dedication-cake-aperture]',
        {
          clipPath: isMobile ? 'inset(18% 8% 18% 8%)' : 'inset(22% 14% 22% 14%)',
          opacity: 0.25,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: isMobile ? 0.9 : 1.0,
          ease: 'power4.out',
        },
        0
      )
      .fromTo(
        '[data-dedication-cake-img]',
        { scale: isMobile ? 1.2 : 1.24 },
        {
          scale: 1.0,
          duration: 1.0,
          ease: 'power4.out',
        },
        0
      );

    // 3) Crisp Swiss console entrance
    gsapInstance.fromTo(
      '[data-dedication-console]',
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-dedication-console]',
          start: isMobile ? 'top 90%' : 'top 84%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      }
    );
  });

  // Desktop 3D Perspective Cursor Tilt (±6deg) + Glossy Ganache Light Reflection Sweep
  useEffect(() => {
    const outer = cakeOuterRef.current;
    const tiltEl = cakeTiltRef.current;
    const sheenEl = hoverSheenRef.current;
    if (!outer || !tiltEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) {
      gsap.set(tiltEl, { clearProps: 'transform' });
      if (sheenEl) gsap.set(sheenEl, { opacity: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(tiltEl, { transformPerspective: 1100, transformStyle: 'preserve-3d' });

      const quickRotX = gsap.quickTo(tiltEl, 'rotationX', {
        duration: 0.45,
        ease: 'power3.out',
      });
      const quickRotY = gsap.quickTo(tiltEl, 'rotationY', {
        duration: 0.45,
        ease: 'power3.out',
      });
      const quickSheenX = sheenEl
        ? gsap.quickTo(sheenEl, 'xPercent', { duration: 0.45, ease: 'power3.out' })
        : null;
      const quickSheenY = sheenEl
        ? gsap.quickTo(sheenEl, 'yPercent', { duration: 0.45, ease: 'power3.out' })
        : null;
      const quickSheenOpacity = sheenEl
        ? gsap.quickTo(sheenEl, 'opacity', { duration: 0.35, ease: 'power2.out' })
        : null;

      const handlePointerMove = (e: PointerEvent) => {
        const rect = outer.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const relX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const relY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        const tilt = computePortraitTilt(relX, relY, 6);

        quickRotX(tilt.rotateX);
        quickRotY(tilt.rotateY);
        quickSheenX?.(tilt.sheenXPercent);
        quickSheenY?.(tilt.sheenYPercent);
        quickSheenOpacity?.(1);
      };

      const handlePointerLeave = () => {
        quickRotX(0);
        quickRotY(0);
        quickSheenX?.(0);
        quickSheenY?.(0);
        quickSheenOpacity?.(0);
      };

      outer.addEventListener('pointermove', handlePointerMove, { passive: true });
      outer.addEventListener('pointerleave', handlePointerLeave);

      return () => {
        outer.removeEventListener('pointermove', handlePointerMove);
        outer.removeEventListener('pointerleave', handlePointerLeave);
      };
    }, outer);

    return () => {
      ctx.revert();
    };
  }, []);

  // Celebratory GSAP Icing-Piping Choreography triggered strictly when pipedState updates
  useEffect(() => {
    if (!pipedState) return;

    pipingTlRef.current?.kill();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const pulseEl = cakePulseRef.current;
    const sweepEl = sweepSheenRef.current;
    const l1Mask = line1MaskRef.current;
    const l2Mask = line2MaskRef.current;
    const l1Tip = line1TipRef.current;
    const l2Tip = line2TipRef.current;
    const flowerTop = cornerFlowerTopRef.current;
    const flowerBottom = cornerFlowerBottomRef.current;
    const meaningEl = meaningFolioRef.current;

    if (reducedMotion) {
      gsap.set([l1Mask, l2Mask, meaningEl].filter(Boolean), {
        clearProps: 'clipPath,transform',
        opacity: 1,
        y: 0,
      });
      gsap.set([l1Tip, l2Tip, sweepEl].filter(Boolean), { opacity: 0 });
      gsap.set([flowerTop, flowerBottom].filter(Boolean), {
        scale: 1,
        rotation: 0,
        opacity: 0.9,
      });
      if (pulseEl) gsap.set(pulseEl, { scale: 1 });
      return;
    }

    const tl = gsap.timeline();
    pipingTlRef.current = tl;

    // Reset start positions cleanly before running choreography
    if (l1Mask) gsap.set(l1Mask, { clipPath: 'inset(0% 100% 0% 0%)', opacity: 1 });
    if (l2Mask) gsap.set(l2Mask, { clipPath: 'inset(0% 100% 0% 0%)', opacity: 1 });
    if (l1Tip) gsap.set(l1Tip, { xPercent: 0, opacity: 0, scale: 0.6 });
    if (l2Tip) gsap.set(l2Tip, { xPercent: 0, opacity: 0, scale: 0.6 });
    if (meaningEl) {
      gsap.set(meaningEl, {
        clipPath: 'inset(0% 0% 100% 0%)',
        y: 20,
        opacity: 0,
      });
    }
    if (flowerTop) gsap.set(flowerTop, { scale: 0.5, rotation: -35, opacity: 0.25 });
    if (flowerBottom) gsap.set(flowerBottom, { scale: 0.5, rotation: 35, opacity: 0.25 });

    // 1) Stage Focus Pulse + Diagonal Glossy Ganache Shine Sweep
    if (pulseEl) {
      tl.to(pulseEl, { scale: 1.045, duration: 0.32, ease: 'power2.inOut' }, 0).to(
        pulseEl,
        { scale: 1.0, duration: 0.33, ease: 'power2.inOut' },
        0.32
      );
    }

    if (sweepEl) {
      tl.fromTo(
        sweepEl,
        { xPercent: -135, opacity: 0 },
        {
          xPercent: 135,
          opacity: 0.72,
          duration: 0.95,
          ease: 'power2.inOut',
        },
        0.05
      ).to(sweepEl, { opacity: 0, duration: 0.25 }, 0.85);
    }

    // 2) Progressive Stroke-by-Stroke Piping Reveal: Line 1
    let cursorTime = 0.26;
    if (pipedState.line1 && l1Mask) {
      tl.to(
        l1Mask,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.85,
          ease: 'power2.inOut',
        },
        cursorTime
      );
      if (l1Tip) {
        tl.fromTo(
          l1Tip,
          { left: '0%', opacity: 0, scale: 0.7 },
          { opacity: 1, scale: 1.25, duration: 0.12, ease: 'power2.out' },
          cursorTime
        )
          .to(
            l1Tip,
            { left: '100%', duration: 0.82, ease: 'power2.inOut' },
            cursorTime + 0.02
          )
          .to(l1Tip, { opacity: 0, scale: 0.4, duration: 0.16 }, cursorTime + 0.8);
      }
      cursorTime += 0.78;
    }

    // 3) Progressive Stroke-by-Stroke Piping Reveal: Line 2
    if (pipedState.line2 && l2Mask) {
      tl.to(
        l2Mask,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.95,
          ease: 'power2.inOut',
        },
        cursorTime
      );
      if (l2Tip) {
        tl.fromTo(
          l2Tip,
          { left: '0%', opacity: 0, scale: 0.7 },
          { opacity: 1, scale: 1.25, duration: 0.12, ease: 'power2.out' },
          cursorTime
        )
          .to(
            l2Tip,
            { left: '100%', duration: 0.92, ease: 'power2.inOut' },
            cursorTime + 0.02
          )
          .to(l2Tip, { opacity: 0, scale: 0.4, duration: 0.16 }, cursorTime + 0.9);
      }
      cursorTime += 0.86;
    }

    // 4) Corner Icing-Flower Accents Bloom (scale: 0.5 -> 1.2 -> 1.0, rotation: -35 -> 0)
    const flowerTargets = [flowerTop, flowerBottom].filter(Boolean);
    if (flowerTargets.length > 0) {
      tl.to(
        flowerTargets,
        {
          scale: 1.2,
          rotation: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.08,
          ease: 'power2.out',
        },
        Math.max(0.45, cursorTime - 0.35)
      ).to(
        flowerTargets,
        {
          scale: 1.0,
          duration: 0.42,
          stagger: 0.08,
          ease: 'back.out(1.6)',
        },
        Math.max(0.81, cursorTime + 0.02)
      );
    }

    // 5) Red-Box Aperture Story Meaning Folio Reveal immediately after piping completes
    if (meaningEl) {
      tl.to(
        meaningEl,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
        },
        cursorTime + 0.08
      );
    }

    return () => {
      tl.kill();
    };
  }, [pipedState]);

  const handleChipClick = (chip: (typeof OCCASION_CHIPS)[number]) => {
    setDraftLine1(chip.defaultLine1);
    setDraftLine2Placeholder(`e.g., ${chip.placeholderLine2}`);
    setFormError(null);
  };

  const handlePipeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean1 = draftLine1.trim();
    const clean2 = draftLine2.trim();

    if (!clean1 && !clean2) {
      setFormError('Write a greeting or personal name to pipe onto the chocolate ganache.');
      return;
    }

    setFormError(null);
    const meaning = resolveDedicationMeaning(clean1, clean2);
    setPipedState((prev) => ({
      line1: clean1,
      line2: clean2,
      icingColorId: selectedColorId,
      meaning,
      pipingNonce: (prev?.pipingNonce ?? 0) + 1,
    }));
  };

  const handleClearCake = () => {
    pipingTlRef.current?.kill();
    setPipedState(null);
    setDraftLine1('');
    setDraftLine2('');
    setFormError(null);
  };

  const handleCarryToConfigurator = () => {
    if (!pipedState) return;
    const swatch = getIcingSwatchById(pipedState.icingColorId);
    onCarryDedicationToOrder({
      line1: pipedState.line1,
      line2: pipedState.line2,
      icingColorId: swatch.id,
      icingColorHex: swatch.hex,
      icingColorLabel: swatch.label,
      meaningKey: pipedState.meaning.key,
      meaningTitle: pipedState.meaning.title,
      meaningEra: pipedState.meaning.eraTag,
    });
  };

  const activePipedSwatch = pipedState
    ? getIcingSwatchById(pipedState.icingColorId)
    : getIcingSwatchById(selectedColorId);

  const buttercreamTextShadow = `0px -1px 0px ${activePipedSwatch.highlightHex}, 0px 2px 2px ${activePipedSwatch.depthShadow}, 0px 4px 10px rgba(10, 4, 2, 0.55)`;

  return (
    <section
      ref={scopeRef}
      id="dedication-studio"
      aria-label="Chapter 05: The Dedication Studio — Write It in Icing"
      className="relative overflow-x-clip bg-[#F9F9F7] py-20 text-[#111111] lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Chapter 05 Editorial Header */}
        <div data-dedication-header className="pb-10">
          <div className="overflow-hidden">
            <p
              data-dedication-heading-line
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C4161C] will-change-transform"
            >
              Chapter 05 · The Dedication Studio
            </p>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h2 className="font-display text-[clamp(2.35rem,4.5vw,4.2rem)] font-normal leading-[1.1] tracking-[-0.025em] text-[#111111]">
                <span className="block overflow-hidden pb-2 -mb-2">
                  <span
                    data-dedication-heading-line
                    className="block will-change-transform"
                  >
                    Every Celebration Has a Name
                  </span>
                </span>
                <span className="block overflow-hidden pb-2 -mb-2">
                  <span
                    data-dedication-heading-line
                    className="block italic text-[#C4161C] will-change-transform"
                  >
                    Write It in Icing
                  </span>
                </span>
              </h2>
            </div>

            <div className="lg:col-span-4 lg:pb-1">
              <div className="overflow-hidden">
                <p
                  data-dedication-heading-line
                  className="text-[14px] leading-[1.7] text-[#575754] will-change-transform"
                >
                  {UNIFIED_THEME_STATEMENT} Compose any greeting below and watch it hand-piped
                  onto our signature 9×13 rectangular chocolate ganache.
                </p>
              </div>
            </div>
          </div>

          <div
            data-dedication-lead-rule
            aria-hidden="true"
            className="mt-8 h-[1px] w-full bg-black/12"
          />
        </div>

        {/* 12-Column Architectural Studio Split: Left 7-col 9x13 Cake Stage, Right 5-col Composer */}
        <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* LEFT COLUMN (7/12): Top-Down 9×13 Glossy Chocolate Cake Stage + Story Meaning Folio */}
          <div className="lg:col-span-7">
            <div
              data-dedication-cake-aperture
              className="will-change-[clip-path]"
            >
              <BoxAperture
                tickTone="red"
                tickSize={14}
                innerClassName="border border-black/10 bg-white"
              >
                {/* Studio Plate Top Readout Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#F9F9F7] px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
                  <span>9×13” Rectangle Choco Classic · Top-Down Plate</span>
                  <span
                    data-testid="dedication-stage-status"
                    className="tabular-nums text-[#111111]"
                  >
                    {pipedState
                      ? `Piped · ${activePipedSwatch.label}`
                      : 'Blank Ganache · Ready'}
                  </span>
                </div>

                {/* Interactive 3D Tilt + Glossy Ganache Reflection Stage */}
                <div
                  ref={cakeOuterRef}
                  data-testid="dedication-cake-stage"
                  className="relative bg-white p-4 sm:p-7"
                >
                  {/* Blooming Corner Icing-Flower Accents */}
                  <div
                    ref={cornerFlowerTopRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 left-3 z-20 opacity-30 will-change-transform"
                  >
                    <IcingFlowerMotif size={30} strokeColor="#C4161C" strokeWidth={1.15} />
                  </div>
                  <div
                    ref={cornerFlowerBottomRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 bottom-3 z-20 opacity-30 will-change-transform"
                  >
                    <IcingFlowerMotif size={30} strokeColor="#C4161C" strokeWidth={1.15} />
                  </div>

                  <div
                    ref={cakeTiltRef}
                    className="relative mx-auto aspect-[4/3] w-full overflow-hidden bg-white will-change-transform"
                  >
                    <div
                      ref={cakePulseRef}
                      className="relative h-full w-full will-change-transform"
                    >
                      {/* Photorealistic 90° Overhead 9x13 Glossy Chocolate Cake */}
                      <img
                        data-dedication-cake-img
                        src={PROJECT_ASSETS.dedication.rectangleTopDown}
                        alt="Top-down studio view of Mer-Nel’s 9×13-inch rectangular glossy dark chocolate cake with piped scalloped cream, pink, and lilac borders and corner buttercream roses on a scalloped white cake board"
                        width={1400}
                        height={1050}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain will-change-transform"
                      />

                      {/* Glossy Ganache Surface Layer (confined accurately inside chocolate center) */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[20%_17%_21%_17%] z-10 overflow-hidden rounded-[6px]"
                      >
                        {/* Cursor-reactive glossy ganache light reflection */}
                        <div
                          ref={hoverSheenRef}
                          className="absolute -inset-[45%] opacity-0 will-change-transform"
                          style={{
                            background:
                              'radial-gradient(ellipse 46% 32% at 50% 45%, rgba(255,255,255,0.22) 0%, rgba(255,244,230,0.08) 42%, rgba(255,255,255,0) 72%)',
                          }}
                        />

                        {/* Celebratory diagonal specular sweep during piping pulse */}
                        <div
                          ref={sweepSheenRef}
                          className="absolute -inset-y-8 -left-1/2 w-[75%] -skew-x-18 opacity-0 will-change-transform"
                          style={{
                            background:
                              'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,252,245,0.28) 48%, rgba(255,255,255,0) 100%)',
                          }}
                        />
                      </div>

                      {/* Hand-Piped Buttercream Script Overlay centered on Dark Chocolate Ganache */}
                      <div
                        aria-live="polite"
                        className="pointer-events-none absolute inset-[21%_20%_30%_23%] z-20 flex flex-col items-center justify-center text-center"
                      >
                        {pipedState ? (
                          <div
                            data-testid="piped-cake-message"
                            className="flex w-full flex-col items-center justify-center gap-0.5 sm:gap-1.5"
                          >
                            {pipedState.line1 && (
                              <div className="relative inline-block max-w-full px-1">
                                <span
                                  ref={line1MaskRef}
                                  data-testid="piped-line-1"
                                  className="block break-words px-1 leading-[1.15] will-change-[clip-path]"
                                  style={{
                                    fontFamily: 'var(--font-icing)',
                                    fontSize:
                                      pipedState.line1.length > 22
                                        ? 'clamp(1.15rem, 2.55vw, 2.2rem)'
                                        : 'clamp(1.38rem, 3.15vw, 2.75rem)',
                                    color: activePipedSwatch.hex,
                                    textShadow: buttercreamTextShadow,
                                  }}
                                >
                                  {pipedState.line1}
                                </span>
                                {/* Glowing piping-tip sparkle dot tracing Line 1 */}
                                <span
                                  ref={line1TipRef}
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-1/2 left-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 will-change-transform"
                                  style={{
                                    backgroundColor: activePipedSwatch.highlightHex,
                                    boxShadow: `0 0 10px 3px ${activePipedSwatch.hex}, 0 0 2px 1px #FFFFFF`,
                                  }}
                                />
                              </div>
                            )}

                            {pipedState.line2 && (
                              <div className="relative inline-block max-w-full px-1">
                                <span
                                  ref={line2MaskRef}
                                  data-testid="piped-line-2"
                                  className="block break-words px-1 leading-[1.18] will-change-[clip-path]"
                                  style={{
                                    fontFamily: 'var(--font-icing)',
                                    fontSize:
                                      pipedState.line2.length > 28
                                        ? 'clamp(0.92rem, 1.9vw, 1.65rem)'
                                        : 'clamp(1.0rem, 2.2vw, 1.95rem)',
                                    color: activePipedSwatch.hex,
                                    textShadow: buttercreamTextShadow,
                                  }}
                                >
                                  {pipedState.line2}
                                </span>
                                {/* Glowing piping-tip sparkle dot tracing Line 2 */}
                                <span
                                  ref={line2TipRef}
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-1/2 left-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 will-change-transform"
                                  style={{
                                    backgroundColor: activePipedSwatch.highlightHex,
                                    boxShadow: `0 0 10px 3px ${activePipedSwatch.hex}, 0 0 2px 1px #FFFFFF`,
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="px-4 text-center opacity-60">
                            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFFDF8]/75">
                              Glossy Chocolate Canvas
                            </p>
                            <p className="mt-1.5 text-[12px] text-[#FFFDF8]/60">
                              Click “Pipe Message on Cake” to write in buttercream
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Plate Footer Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 bg-[#F9F9F7] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.13em] text-[#575754]">
                  <span>Glossy Chocolate Ganache · Hand-Piped Buttercream</span>
                  <span>Keep Refrigerated</span>
                </div>
              </BoxAperture>
            </div>

            {/* DYNAMIC MEANING FOLIO CONNECTED TO MER-NEL'S REAL STORY */}
            {pipedState && (
              <div
                ref={meaningFolioRef}
                data-testid="dedication-meaning-folio"
                className="mt-8 will-change-[clip-path,transform]"
              >
                <BoxAperture
                  tickTone="red"
                  tickSize={12}
                  innerClassName="border border-[#C4161C]/25 bg-white p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C4161C]">
                      Heritage Connection · {pipedState.meaning.eraTag}
                    </p>
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.13em] text-[#575754]">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 rounded-full border border-black/25"
                        style={{ backgroundColor: activePipedSwatch.hex }}
                      />
                      <span>{activePipedSwatch.label}</span>
                    </span>
                  </div>

                  <h3
                    data-testid="dedication-meaning-title"
                    className="mt-5 font-display text-[clamp(1.45rem,2.3vw,2rem)] font-normal leading-[1.2] tracking-[-0.018em] text-[#111111]"
                    style={{ textWrap: 'balance' }}
                  >
                    {pipedState.meaning.title}
                  </h3>

                  <p
                    data-testid="dedication-meaning-body"
                    className="mt-3 max-w-2xl text-[15px] leading-[1.75] text-[#2B2B29]"
                  >
                    {pipedState.meaning.meaning}
                  </p>

                  {/* Seamless Web-App Flow Handoff to Chapter 06 Configurator */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#575754]">
                      Auto-selects 9×13” Rectangle Classic in Demo Pickup
                    </p>
                    <button
                      type="button"
                      data-cursor="magnetic"
                      data-testid="carry-dedication-cta"
                      onClick={handleCarryToConfigurator}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-[2px] bg-[#111111] px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:bg-[#C4161C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4161C]"
                    >
                      <span>Carry This Dedication to Order &amp; Pickup →</span>
                    </button>
                  </div>
                </BoxAperture>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (5/12): Swiss Editorial Free-Form Dedication Composer */}
          <div data-dedication-console className="lg:col-span-5">
            <form
              onSubmit={handlePipeSubmit}
              noValidate
              className="border-t border-black/15 pt-6"
            >
              {/* 01 · Quick Occasion Inspiration Shortcuts */}
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754]">
                  01 · Quick Occasion Inspiration
                </p>
                <p className="mt-1 text-[13px] text-[#575754]">
                  Choose a starting line or overwrite freely with any custom words.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {OCCASION_CHIPS.map((chip) => {
                    const isMatching =
                      draftLine1.trim().toLowerCase() === chip.defaultLine1.toLowerCase();
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => handleChipClick(chip)}
                        aria-pressed={isMatching}
                        className={`min-h-[38px] rounded-[2px] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isMatching
                            ? 'border-[#C4161C] bg-[#C4161C] text-white'
                            : 'border-black/15 bg-white text-[#111111] hover:border-[#C4161C] hover:text-[#C4161C]'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 02 · Line 1 — Greeting / Occasion */}
              <div className="mt-7">
                <div className="flex items-baseline justify-between gap-3">
                  <label
                    htmlFor="dedication-line-1"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754]"
                  >
                    02 · Line 1 — Greeting / Occasion
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[#575754]">
                    {draftLine1.length}/{DEDICATION_LINE1_MAX}
                  </span>
                </div>
                <input
                  id="dedication-line-1"
                  type="text"
                  maxLength={DEDICATION_LINE1_MAX}
                  value={draftLine1}
                  onChange={(e) => {
                    setDraftLine1(clampDedicationInput(e.target.value, DEDICATION_LINE1_MAX));
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g., Happy Graduation! or Happy 60th Birthday"
                  className="mt-2 block min-h-[48px] w-full rounded-[2px] border border-black/18 bg-white px-4 py-2.5 text-[15px] text-[#111111] placeholder:text-black/35 transition-colors focus:border-[#C4161C]"
                />
              </div>

              {/* 03 · Line 2 — Name / Personal Dedication */}
              <div className="mt-6">
                <div className="flex items-baseline justify-between gap-3">
                  <label
                    htmlFor="dedication-line-2"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754]"
                  >
                    03 · Line 2 — Name / Personal Dedication
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[#575754]">
                    {draftLine2.length}/{DEDICATION_LINE2_MAX}
                  </span>
                </div>
                <input
                  id="dedication-line-2"
                  type="text"
                  maxLength={DEDICATION_LINE2_MAX}
                  value={draftLine2}
                  onChange={(e) => {
                    setDraftLine2(clampDedicationInput(e.target.value, DEDICATION_LINE2_MAX));
                    if (formError) setFormError(null);
                  }}
                  placeholder={draftLine2Placeholder}
                  className="mt-2 block min-h-[48px] w-full rounded-[2px] border border-black/18 bg-white px-4 py-2.5 text-[15px] text-[#111111] placeholder:text-black/35 transition-colors focus:border-[#C4161C]"
                />
              </div>

              {/* 04 · Authentic Mer-Nel's Piped Icing Color Selector */}
              <fieldset className="mt-7">
                <legend className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754]">
                  04 · Piped Buttercream Color
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {ICING_SWATCHES.map((swatch) => {
                    const active = selectedColorId === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setSelectedColorId(swatch.id)}
                        aria-pressed={active}
                        className={`flex min-h-[46px] items-center gap-3 rounded-[2px] border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#C4161C] bg-white ring-1 ring-[#C4161C]'
                            : 'border-black/14 bg-white hover:border-black/35'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 rounded-full shadow-inner"
                          style={{
                            backgroundColor: swatch.hex,
                            border: `1.5px solid ${swatch.swatchBorder}`,
                          }}
                        />
                        <span className="truncate text-xs font-medium text-[#111111]">
                          {swatch.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {formError && (
                <p
                  role="alert"
                  className="mt-5 border border-[#C4161C]/35 bg-[#C4161C]/5 px-4 py-3 text-xs text-[#C4161C]"
                >
                  {formError}
                </p>
              )}

              {/* Primary Bold Magnetic CTA + Clear Cake Reset */}
              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-black/12 pt-6">
                <button
                  type="submit"
                  data-cursor="magnetic"
                  data-testid="pipe-message-cta"
                  className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-[2px] bg-[#C4161C] px-6 py-3 font-mono text-[11px] uppercase tracking-[0.15em] text-white transition-colors duration-300 hover:bg-[#A51117] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4161C]"
                >
                  <span>Pipe Message on Cake →</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearCake}
                  className="inline-flex min-h-[46px] items-center justify-center px-3 py-2 font-mono text-[11px] uppercase tracking-[0.13em] text-[#575754] underline-offset-4 transition-colors hover:text-[#111111] hover:underline whitespace-nowrap shrink-0"
                >
                  Clear Cake
                </button>
              </div>

              {/* Subtle Archival Note */}
              <p className="mt-6 text-[12px] leading-relaxed text-[#575754]">
                Piped lettering is rendered on demand to preview how your custom dedication rests
                on Mer-Nel’s classic 9×13 glossy chocolate ganache. {PERSISTENT_ATTRIBUTION}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
