import { useRef } from 'react';
import {
  FOUNDERS_VERIFIED_BEATS,
  PROJECT_ASSETS,
  UNIFIED_THEME_STATEMENT,
} from '../data/assets';
import {
  formatOdometerValue,
  resolveFoundersStageState,
  type FoundersStage,
} from '../lib/choreography';
import { useScene } from '../lib/motion';
import { LivingPortraitStage } from './LivingPortraitFrame';
import { BoxAperture } from './motifs/BoxAperture';
import { IcingFlowerMotif } from './motifs/IcingFlowerMotif';

interface FoundersSectionProps {
  onOpenFoundersStory: () => void;
}

export function FoundersSection({ onOpenFoundersStory }: FoundersSectionProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const watermarkWrapRef = useRef<HTMLDivElement | null>(null);
  const watermarkTextRef = useRef<HTMLSpanElement | null>(null);

  // Desktop 3-stage sticky black-blazer portrait refs (ZERO scroll-driven React setState)
  const plateCounterRef = useRef<HTMLSpanElement | null>(null);
  const plateCaptionRef = useRef<HTMLParagraphElement | null>(null);
  const plateRoleRef = useRef<HTMLParagraphElement | null>(null);
  const stageMerleRef = useRef<HTMLDivElement | null>(null);
  const stageMerleImgRef = useRef<HTMLImageElement | null>(null);
  const stageNelsonRef = useRef<HTMLDivElement | null>(null);
  const stageNelsonImgRef = useRef<HTMLImageElement | null>(null);
  const stageDiptychRef = useRef<HTMLDivElement | null>(null);
  const stageDiptychImgsRef = useRef<HTMLDivElement | null>(null);
  const diptychDividerRef = useRef<HTMLSpanElement | null>(null);
  const pipRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Live GSAP-animated odometer refs for Era 05 (ZERO React setState)
  const cakesDailyCounterRef = useRef<HTMLSpanElement | null>(null);
  const employeesCounterRef = useRef<HTMLSpanElement | null>(null);

  // Continuous thick 2px vertical timeline spine + seamless Makiling morph path refs
  const verticalSpineRef = useRef<SVGPathElement | null>(null);
  const desktopMorphWestRef = useRef<SVGPathElement | null>(null);
  const desktopMorphEastRef = useRef<SVGPathElement | null>(null);
  const mobileMorphPathRef = useRef<SVGPathElement | null>(null);

  useScene(scopeRef, ({ isDesktop, isMobile, isReduced }, gsap, ScrollTrigger) => {
    const spine = verticalSpineRef.current;
    const morphWest = desktopMorphWestRef.current;
    const morphEast = desktopMorphEastRef.current;
    const mobileMorph = mobileMorphPathRef.current;

    const primeSvgDraw = (path: SVGPathElement | null): number => {
      if (!path) return 0;
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      return len;
    };

    const showSvgStatic = (path: SVGPathElement | null) => {
      if (!path) return;
      path.style.strokeDasharray = 'none';
      path.style.strokeDashoffset = '0';
    };

    // Full reduced-motion immediate static editorial presentation
    if (isReduced) {
      showSvgStatic(spine);
      showSvgStatic(morphWest);
      showSvgStatic(morphEast);
      showSvgStatic(mobileMorph);

      gsap.set(
        [
          '[data-founders-lead-line]',
          '[data-founders-lead-rule]',
          '[data-founders-aperture-mobile] [data-aperture-frame]',
          '[data-founder-beat]',
          '[data-founder-node]',
          '[data-era-shutter-frame]',
          '[data-era-shutter-img]',
          '[data-era-tilt-plate]',
          '[data-era-tilt-img]',
          '[data-era-portal-frame]',
          '[data-era-portal-flower]',
          '[data-era-parallax-img]',
          '[data-era-kinetic-bg]',
          '[data-era-spread-card]',
        ],
        {
          clearProps: 'clipPath,transform',
          opacity: 1,
          x: 0,
          y: 0,
          xPercent: 0,
          yPercent: 0,
          skewY: 0,
          scale: 1,
          scaleX: 1,
          rotation: 0,
        }
      );

      if (stageMerleRef.current) {
        gsap.set(stageMerleRef.current, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
      }
      if (stageNelsonRef.current) {
        gsap.set(stageNelsonRef.current, { clipPath: 'inset(0% 0% 0% 100%)' });
      }
      if (stageDiptychRef.current) {
        gsap.set(stageDiptychRef.current, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
      }
      if (diptychDividerRef.current) {
        gsap.set(diptychDividerRef.current, { scaleY: 1, opacity: 1 });
      }
      if (watermarkTextRef.current) watermarkTextRef.current.textContent = '1996';
      if (plateCounterRef.current) plateCounterRef.current.textContent = '01 — 06';
      if (plateCaptionRef.current) plateCaptionRef.current.textContent = 'Merle + Nelson · Mer-Nel’s';
      if (plateRoleRef.current) {
        plateRoleRef.current.textContent = 'Co-Founders · Los Baños, Laguna · Est. 1996';
      }
      if (cakesDailyCounterRef.current) cakesDailyCounterRef.current.textContent = '500+';
      if (employeesCounterRef.current) employeesCounterRef.current.textContent = '100+';
      pipRefs.current.forEach((pip) => {
        if (pip) gsap.set(pip, { scaleX: 1, opacity: 1 });
      });
      return;
    }

    // 1) Monumental Giant Parallax Year Watermark (yPercent: 20 -> -20, opacity: 0.045)
    if (watermarkWrapRef.current) {
      gsap.fromTo(
        watermarkWrapRef.current,
        { yPercent: 20 },
        {
          yPercent: -20,
          ease: 'none',
          scrollTrigger: {
            trigger: '#founders',
            start: 'top bottom',
            end: 'bottom top',
            scrub: isDesktop ? 0.85 : 0.5,
            invalidateOnRefresh: true,
          },
        }
      );
    }

    // 2) Chapter 04 masked editorial lead-in + left-to-right hairline draw
    const leadTl = gsap.timeline({
      scrollTrigger: {
        trigger: '[data-founders-lead]',
        start: isMobile ? 'top 90%' : 'top 84%',
        toggleActions: 'play none none none',
        invalidateOnRefresh: true,
      },
    });
    leadTl.fromTo(
      '[data-founders-lead-line]',
      { yPercent: 100, skewY: 3, opacity: 0 },
      {
        yPercent: 0,
        skewY: 0,
        opacity: 1,
        duration: isMobile ? 0.85 : 0.95,
        stagger: 0.08,
        ease: 'power4.out',
      },
      0
    );
    leadTl.fromTo(
      '[data-founders-lead-rule]',
      { scaleX: 0 },
      { scaleX: 1, duration: 1.0, ease: 'power3.out', transformOrigin: 'left center' },
      0.16
    );

    // 3) Desktop 3-Stage Synchronized Black-Blazer Portrait Stage + Dynamic Watermark Year Ref
    let currentStage: FoundersStage = 'merle';
    let lastWatermarkYear = '1971';

    const updateReadoutRefs = (beatIndex: number) => {
      const state = resolveFoundersStageState(beatIndex);
      if (plateCounterRef.current) {
        plateCounterRef.current.textContent = state.counterLabel;
      }
      if (plateCaptionRef.current) {
        plateCaptionRef.current.textContent = state.caption;
      }
      if (plateRoleRef.current) {
        plateRoleRef.current.textContent = state.roleLine;
      }
      if (watermarkTextRef.current && state.watermarkLabel !== lastWatermarkYear) {
        lastWatermarkYear = state.watermarkLabel;
        const wmEl = watermarkTextRef.current;
        gsap.to(wmEl, {
          opacity: 0.015,
          y: -14,
          duration: 0.22,
          ease: 'power2.in',
          overwrite: 'auto',
          onComplete: () => {
            wmEl.textContent = state.watermarkLabel;
            gsap.fromTo(
              wmEl,
              { opacity: 0.015, y: 14 },
              { opacity: 0.045, y: 0, duration: 0.42, ease: 'power3.out', overwrite: 'auto' }
            );
          },
        });
      }
      pipRefs.current.forEach((pip, idx) => {
        if (!pip) return;
        gsap.to(pip, {
          scaleX: idx <= state.beatIndex ? 1 : 0.22,
          opacity: idx === state.beatIndex ? 1 : idx < state.beatIndex ? 0.55 : 0.18,
          duration: 0.45,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    };

    const transitionDesktopStage = (nextStage: FoundersStage) => {
      if (!isDesktop || nextStage === currentStage) return;
      currentStage = nextStage;

      const nelsonLayer = stageNelsonRef.current;
      const nelsonImg = stageNelsonImgRef.current;
      const diptychLayer = stageDiptychRef.current;
      const diptychImgs = stageDiptychImgsRef.current;
      const divider = diptychDividerRef.current;

      if (nextStage === 'merle') {
        if (diptychLayer) {
          gsap.to(diptychLayer, {
            clipPath: 'inset(0% 50% 0% 50%)',
            duration: 0.65,
            ease: 'power3.inOut',
            overwrite: 'auto',
          });
        }
        if (divider) {
          gsap.to(divider, { scaleY: 0, duration: 0.35, ease: 'power2.in', overwrite: 'auto' });
        }
        if (nelsonLayer) {
          gsap.to(nelsonLayer, {
            clipPath: 'inset(0% 0% 0% 100%)',
            duration: 0.78,
            ease: 'power3.inOut',
            overwrite: 'auto',
          });
        }
        return;
      }

      if (nextStage === 'nelson') {
        if (diptychLayer) {
          gsap.to(diptychLayer, {
            clipPath: 'inset(0% 50% 0% 50%)',
            duration: 0.65,
            ease: 'power3.inOut',
            overwrite: 'auto',
          });
        }
        if (divider) {
          gsap.to(divider, { scaleY: 0, duration: 0.35, ease: 'power2.in', overwrite: 'auto' });
        }
        if (nelsonLayer) {
          gsap.to(nelsonLayer, {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.85,
            ease: 'power4.inOut',
            overwrite: 'auto',
          });
        }
        if (nelsonImg) {
          gsap.fromTo(
            nelsonImg,
            { scale: 1.2 },
            { scale: 1, duration: 1.0, ease: 'power3.out', overwrite: 'auto' }
          );
        }
        return;
      }

      // Stage C — Diptych Union (Merle left + Nelson right)
      if (diptychLayer) {
        gsap.to(diptychLayer, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.88,
          ease: 'power4.inOut',
          overwrite: 'auto',
        });
      }
      if (diptychImgs) {
        gsap.fromTo(
          diptychImgs.querySelectorAll('img'),
          { scale: 1.16 },
          { scale: 1, duration: 0.95, ease: 'power3.out', overwrite: 'auto' }
        );
      }
      if (divider) {
        gsap.fromTo(
          divider,
          { scaleY: 0, opacity: 0.5 },
          {
            scaleY: 1,
            opacity: 1,
            duration: 0.78,
            delay: 0.14,
            ease: 'power3.out',
            transformOrigin: 'top center',
            overwrite: 'auto',
          }
        );
      }
    };

    if (isDesktop) {
      if (stageMerleRef.current && stageMerleImgRef.current) {
        gsap.set(stageMerleRef.current, { clipPath: 'inset(18% 12% 18% 12%)', opacity: 0.3 });
        gsap.set(stageMerleImgRef.current, { scale: 1.24 });

        const stageATl = gsap.timeline({
          scrollTrigger: {
            trigger: '[data-founders-stage-desktop]',
            start: 'top 80%',
            toggleActions: 'play none none none',
            invalidateOnRefresh: true,
          },
        });
        stageATl.to(
          stageMerleRef.current,
          { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.05, ease: 'power4.out' },
          0
        );
        stageATl.to(
          stageMerleImgRef.current,
          { scale: 1, duration: 1.15, ease: 'power4.out' },
          0
        );
      }

      if (stageNelsonRef.current) {
        gsap.set(stageNelsonRef.current, { clipPath: 'inset(0% 0% 0% 100%)' });
      }
      if (stageDiptychRef.current) {
        gsap.set(stageDiptychRef.current, { clipPath: 'inset(0% 50% 0% 50%)' });
      }
      if (diptychDividerRef.current) {
        gsap.set(diptychDividerRef.current, { scaleY: 0, transformOrigin: 'top center' });
      }
      updateReadoutRefs(0);
    } else {
      // Mobile Black-Blazer Diptych aperture reveal (LivingPortraitStage handles Ken Burns breath inside)
      gsap.fromTo(
        '[data-founders-aperture-mobile] [data-aperture-frame]',
        { clipPath: 'inset(18% 8% 18% 8%)', opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.92,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: '[data-founders-aperture-mobile]',
            start: 'top 90%',
            toggleActions: 'play none none none',
            invalidateOnRefresh: true,
          },
        }
      );
    }

    // 4) Continuous Thick 2px #C4161C SVG Timeline Spine (live scrub on BOTH desktop and mobile!)
    if (spine) {
      primeSvgDraw(spine);
      gsap.to(spine, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '[data-founders-timeline]',
          start: isMobile ? 'top 84%' : 'top 74%',
          end: isMobile ? 'bottom 78%' : 'bottom 74%',
          scrub: isDesktop ? 0.75 : 0.5,
          invalidateOnRefresh: true,
        },
      });
    }

    // 5) Right Column — Active-Focus 6-Era Spotlight + Elastic Icing-Flower Pop
    const beatEls = gsap.utils.toArray<HTMLElement>('[data-founder-beat]');
    beatEls.forEach((beatEl, idx) => {
      const node = beatEl.querySelector<HTMLElement>('[data-founder-node]');
      const stageTarget = resolveFoundersStageState(idx).stage;

      if (isDesktop) {
        gsap.set(beatEl, { opacity: 0.18, y: 26 });
        if (node) {
          gsap.set(node, { opacity: 0.2, scale: 0.3, rotation: -75 });
        }

        const focusTl = gsap.timeline({ paused: true });
        focusTl.to(
          beatEl,
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          0
        );
        if (node) {
          focusTl.to(
            node,
            {
              opacity: 1,
              scale: 1.24,
              rotation: 10,
              duration: 0.42,
              ease: 'power3.out',
            },
            0.03
          );
          focusTl.to(
            node,
            {
              scale: 1.0,
              rotation: 0,
              duration: 0.45,
              ease: 'back.out(1.7)',
            },
            0.44
          );
        }

        ScrollTrigger.create({
          trigger: beatEl,
          start: 'top 68%',
          end: 'bottom 32%',
          invalidateOnRefresh: true,
          onEnter: () => {
            focusTl.play();
            updateReadoutRefs(idx);
            transitionDesktopStage(stageTarget);
          },
          onEnterBack: () => {
            focusTl.play();
            updateReadoutRefs(idx);
            transitionDesktopStage(stageTarget);
          },
          onLeave: () => {
            if (idx < beatEls.length - 1) {
              focusTl.reverse();
            }
          },
          onLeaveBack: () => {
            focusTl.reverse();
            if (idx > 0) {
              const prevState = resolveFoundersStageState(idx - 1);
              updateReadoutRefs(idx - 1);
              transitionDesktopStage(prevState.stage);
            }
          },
        });
      } else {
        const mobileTl = gsap.timeline({
          scrollTrigger: {
            trigger: beatEl,
            start: 'top 90%',
            toggleActions: 'play none none none',
            invalidateOnRefresh: true,
            onEnter: () => updateReadoutRefs(idx),
          },
        });
        mobileTl.fromTo(
          beatEl,
          { opacity: 0.18, y: 28 },
          { opacity: 1, y: 0, duration: 0.72, ease: 'power3.out' },
          0
        );
        if (node) {
          mobileTl
            .fromTo(
              node,
              { opacity: 0.18, scale: 0.3, rotation: -75 },
              { opacity: 1, scale: 1.24, rotation: 10, duration: 0.42, ease: 'power3.out' },
              0.04
            )
            .to(
              node,
              { scale: 1.0, rotation: 0, duration: 0.46, ease: 'back.out(1.6)' },
              0.44
            );
        }
      }
    });

    // 6) DISTINCT BOLD AWWWARDS MOTION PER ERA PHOTO CARD
    // Era 01 (1971): Architectural horizontal film-shutter sweep + inner counter-zoom (1.32 -> 1.0)
    const shutterFrame = scopeRef.current?.querySelector<HTMLElement>('[data-era-shutter-frame]');
    const shutterImg = scopeRef.current?.querySelector<HTMLElement>('[data-era-shutter-img]');
    if (shutterFrame && shutterImg) {
      const tl1 = gsap.timeline({
        scrollTrigger: {
          trigger: shutterFrame,
          start: isMobile ? 'top 90%' : 'top 80%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      });
      tl1
        .fromTo(
          shutterFrame,
          { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.2 },
          { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.95, ease: 'power4.out' },
          0
        )
        .fromTo(
          shutterImg,
          { scale: isMobile ? 1.22 : 1.32 },
          { scale: 1.0, duration: 1.15, ease: 'power4.out' },
          0
        );
    }

    // Era 02 (1977): Tactile tilted archival plate entrance (-5 -> 0, 0.86 -> 1.0, clipPath) + scrubbed parallax
    const tiltPlate = scopeRef.current?.querySelector<HTMLElement>('[data-era-tilt-plate]');
    const tiltImg = scopeRef.current?.querySelector<HTMLElement>('[data-era-tilt-img]');
    if (tiltPlate) {
      gsap.fromTo(
        tiltPlate,
        {
          rotation: -5,
          scale: 0.88,
          clipPath: 'inset(18% 8% 18% 8%)',
          opacity: 0.25,
        },
        {
          rotation: 0,
          scale: 1.0,
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.95,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: tiltPlate,
            start: isMobile ? 'top 90%' : 'top 82%',
            toggleActions: 'play none none none',
            invalidateOnRefresh: true,
          },
        }
      );
      if (tiltImg) {
        gsap.fromTo(
          tiltImg,
          { yPercent: isDesktop ? -8 : -6, scale: 1.12 },
          {
            yPercent: isDesktop ? 8 : 6,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: {
              trigger: tiltPlate,
              start: 'top bottom',
              end: 'bottom top',
              scrub: isDesktop ? 0.85 : 0.5,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    }

    // Era 03 (1980): Center-out crimson Red-Box Portal Expansion + oversized rotating Icing-Flower behind frame
    const portalFrame = scopeRef.current?.querySelector<HTMLElement>('[data-era-portal-frame]');
    const portalFlower = scopeRef.current?.querySelector<HTMLElement>('[data-era-portal-flower]');
    if (portalFrame) {
      const tl3 = gsap.timeline({
        scrollTrigger: {
          trigger: portalFrame,
          start: isMobile ? 'top 90%' : 'top 82%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      });
      tl3.fromTo(
        portalFrame,
        { clipPath: 'inset(28% 18% 28% 18%)', scale: 0.94, opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1.0,
          opacity: 1,
          duration: 0.95,
          ease: 'power4.out',
        },
        0
      );
      if (portalFlower) {
        tl3.fromTo(
          portalFlower,
          { scale: 0.45, rotation: -90, opacity: 0 },
          {
            scale: 1.08,
            rotation: 18,
            opacity: 0.16,
            duration: 1.1,
            ease: 'power3.out',
          },
          0.1
        );
        gsap.to(portalFlower, {
          rotation: 64,
          ease: 'none',
          scrollTrigger: {
            trigger: portalFrame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: isDesktop ? 1.1 : 0.5,
            invalidateOnRefresh: true,
          },
        });
      }
    }

    // Era 04 (1996): Wide editorial parallax frame (scale 1.2 -> 1.0, yPercent -10 -> 10) + kinetic bg type
    const parallaxWrap = scopeRef.current?.querySelector<HTMLElement>('[data-era-parallax-wrap]');
    const parallaxImg = scopeRef.current?.querySelector<HTMLElement>('[data-era-parallax-img]');
    const kineticBg = scopeRef.current?.querySelector<HTMLElement>('[data-era-kinetic-bg]');
    if (parallaxWrap && parallaxImg) {
      gsap.fromTo(
        parallaxImg,
        { scale: 1.2, yPercent: isDesktop ? -10 : -7 },
        {
          scale: 1.0,
          yPercent: isDesktop ? 10 : 7,
          ease: 'none',
          scrollTrigger: {
            trigger: parallaxWrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: isDesktop ? 0.9 : 0.5,
            invalidateOnRefresh: true,
          },
        }
      );
    }
    if (parallaxWrap && kineticBg) {
      gsap.fromTo(
        kineticBg,
        { xPercent: 16 },
        {
          xPercent: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: parallaxWrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: isDesktop ? 0.85 : 0.5,
            invalidateOnRefresh: true,
          },
        }
      );
    }

    // Era 05 (Growth · 500+): Staggered dual-plate spread (y: 60 -> 0, stagger: 0.14) + Live DOM-ref Odometers
    const spreadWrap = scopeRef.current?.querySelector<HTMLElement>('[data-era-spread-wrap]');
    if (spreadWrap) {
      const spreadCards = spreadWrap.querySelectorAll<HTMLElement>('[data-era-spread-card]');
      gsap.fromTo(
        spreadCards,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.14,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: spreadWrap,
            start: isMobile ? 'top 90%' : 'top 82%',
            toggleActions: 'play none none none',
            invalidateOnRefresh: true,
          },
        }
      );

      // Live GSAP-animated numeric odometers via DOM ref (ZERO React setState!)
      const odometerProxy = { cakes: 3, staff: 0 };
      if (cakesDailyCounterRef.current) cakesDailyCounterRef.current.textContent = '3';
      if (employeesCounterRef.current) employeesCounterRef.current.textContent = '0+';

      const odoTl = gsap.timeline({
        scrollTrigger: {
          trigger: spreadWrap,
          start: isMobile ? 'top 90%' : 'top 78%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      });
      odoTl.to(
        odometerProxy,
        {
          cakes: 500,
          duration: 1.65,
          ease: 'power3.out',
          onUpdate: () => {
            if (cakesDailyCounterRef.current) {
              const suffix = odometerProxy.cakes >= 498 ? '+' : '';
              cakesDailyCounterRef.current.textContent = formatOdometerValue(
                odometerProxy.cakes,
                suffix
              );
            }
          },
        },
        0.15
      );
      odoTl.to(
        odometerProxy,
        {
          staff: 100,
          duration: 1.45,
          ease: 'power3.out',
          onUpdate: () => {
            if (employeesCounterRef.current) {
              employeesCounterRef.current.textContent = formatOdometerValue(
                odometerProxy.staff,
                '+'
              );
            }
          },
        },
        0.28
      );
    }

    // 7) Seamless Continuous Spine -> Mount Makiling Ridgeline Morph (live scrub on desktop & mobile)
    if (isDesktop) {
      if (morphWest && morphEast) {
        primeSvgDraw(morphWest);
        primeSvgDraw(morphEast);

        const morphTl = gsap.timeline({
          scrollTrigger: {
            trigger: '[data-founders-morph]',
            start: 'top 78%',
            end: 'bottom 44%',
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        morphTl.to(morphWest, { strokeDashoffset: 0, ease: 'none' }, 0);
        morphTl.to(morphEast, { strokeDashoffset: 0, ease: 'none' }, 0);
      }
    } else if (mobileMorph) {
      primeSvgDraw(mobileMorph);
      gsap.to(mobileMorph, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '[data-founders-morph]',
          start: 'top 92%',
          end: 'bottom 58%',
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
    }
  });

  const timelinePhotos = PROJECT_ASSETS.founders.timelinePhotos;

  return (
    <div ref={scopeRef}>
      {/* =====================================================================
          CHAPTER 04 · FOUNDERS 6-ERA DOCUMENTARY SCROLLYTELLING STAGE
         ===================================================================== */}
      <section
        id="founders"
        aria-label="Founders: Merle Mendoza Balicao and Nelson Balicao"
        className="relative overflow-x-clip bg-[#F9F9F7] pt-20 pb-8 text-[#111111] lg:pt-32 lg:pb-12"
      >
        {/* Monumental Parallax Era Watermark (1971 -> 1977 -> 1980 -> 1996 -> 500+) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-clip select-none"
        >
          <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
            <div
              ref={watermarkWrapRef}
              className="will-change-transform"
            >
              <span
                ref={watermarkTextRef}
                data-testid="founders-watermark-year"
                className="block font-display text-[clamp(12rem,30vw,33rem)] font-normal leading-none tracking-[-0.045em] text-[#111111] opacity-[0.045] tabular-nums will-change-transform"
              >
                1971
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          {/* Chapter 04 Editorial Lead-In */}
          <div data-founders-lead className="pb-10">
            <div className="overflow-hidden">
              <p
                data-founders-lead-line
                className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#C4161C]"
              >
                Chapter 04 · Archival Documentary · 1971 — Present
              </p>
            </div>
            <div className="mt-3 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div className="overflow-hidden">
                <h2
                  data-founders-lead-line
                  className="font-display text-[clamp(2.35rem,4.4vw,4.15rem)] font-normal leading-[1.03] tracking-[-0.025em] text-[#111111]"
                  style={{ textWrap: 'balance' }}
                >
                  Merle &amp; Nelson Balicao
                </h2>
              </div>
              <div className="max-w-md overflow-hidden lg:text-right">
                <p
                  data-founders-lead-line
                  className="text-[14px] leading-relaxed text-[#575754]"
                >
                  {UNIFIED_THEME_STATEMENT}
                </p>
              </div>
            </div>
            <div
              data-founders-lead-rule
              aria-hidden="true"
              className="mt-8 h-[1px] w-full bg-black/12"
            />
          </div>

          {/* 12-Column Split Documentary Layout (5/12 Sticky Left + 7/12 6-Era Spine Right) */}
          <div className="mt-8 grid grid-cols-1 gap-12 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-16">
            {/* LEFT STICKY COLUMN: Animated Black-Blazer Studio Portraits Stage */}
            <div className="lg:sticky lg:top-20 lg:col-span-5">
              {/* DESKTOP 3-STAGE LIVING PORTRAIT STAGE (>= 1024px) */}
              <div className="hidden lg:block" data-founders-stage-desktop>
                <BoxAperture
                  tickTone="red"
                  tickSize={14}
                  innerClassName="border border-black/10 bg-[#F9F9F7]"
                >
                  {/* Top Archival Plate Index Bar */}
                  <div className="flex items-center justify-between border-b border-black/10 bg-[#F9F9F7] px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
                    <span>Archival Portrait Stage</span>
                    <span
                      ref={plateCounterRef}
                      data-testid="founders-plate-counter"
                      className="tabular-nums text-[#111111]"
                    >
                      01 / 06
                    </span>
                  </div>

                  {/* Interactive 3D Tilt + Living Ken Burns Breath + Specular Sheen Viewport */}
                  <LivingPortraitStage
                    className="aspect-[5/4] w-full bg-[#D5D5D3]"
                    maxTiltDeg={6}
                    testId="founders-sticky-living-portrait"
                  >
                    {/* Stage A (1971 & 1977): Merle Mendoza Balicao */}
                    <div
                      ref={stageMerleRef}
                      data-stage-layer="merle"
                      className="absolute inset-0 z-10 overflow-hidden bg-[#D5D5D3]"
                    >
                      <img
                        ref={stageMerleImgRef}
                        src={PROJECT_ASSETS.founders.merlePortrait}
                        alt="Studio portrait of Mer-Nel’s Cake House co-founder Merle Mendoza Balicao"
                        width={1024}
                        height={1024}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top will-change-transform"
                      />
                    </div>

                    {/* Stage B (1980 & 1996): Nelson Balicao — Architectural Horizontal Shutter Wipe */}
                    <div
                      ref={stageNelsonRef}
                      data-stage-layer="nelson"
                      className="absolute inset-0 z-20 overflow-hidden bg-[#D5D5D3]"
                    >
                      <img
                        ref={stageNelsonImgRef}
                        src={PROJECT_ASSETS.founders.nelsonPortrait}
                        alt="Studio portrait of Mer-Nel’s Cake House co-founder Nelson Balicao"
                        width={1024}
                        height={1024}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top will-change-transform"
                      />
                    </div>

                    {/* Stage C (500+ & Living Legacy): Diptych Union — Merle (L) + Nelson (R) */}
                    <div
                      ref={stageDiptychRef}
                      data-stage-layer="diptych"
                      className="absolute inset-0 z-30 overflow-hidden bg-[#D5D5D3]"
                    >
                      <div
                        ref={stageDiptychImgsRef}
                        className="grid h-full w-full grid-cols-2"
                      >
                        <div className="h-full w-full overflow-hidden">
                          <img
                            src={PROJECT_ASSETS.founders.merlePortrait}
                            alt="Merle Mendoza Balicao in the unified founders diptych"
                            width={1024}
                            height={1024}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-[50%_12%] will-change-transform"
                          />
                        </div>
                        <div className="h-full w-full overflow-hidden">
                          <img
                            src={PROJECT_ASSETS.founders.nelsonPortrait}
                            alt="Nelson Balicao in the unified founders diptych"
                            width={1024}
                            height={1024}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-[50%_12%] will-change-transform"
                          />
                        </div>
                      </div>
                      <span
                        ref={diptychDividerRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-10 w-[1.5px] -translate-x-1/2 bg-[#C4161C]"
                      />
                    </div>
                  </LivingPortraitStage>

                  {/* Clean Editorial Plate Footer on #F9F9F7 */}
                  <div className="border-t border-black/10 bg-[#F9F9F7] px-5 py-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <p
                        ref={plateCaptionRef}
                        data-testid="founders-plate-caption"
                        className="font-display text-[1.35rem] font-normal leading-tight tracking-[-0.01em] text-[#111111]"
                      >
                        Merle Mendoza Balicao
                      </p>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C4161C] tabular-nums">
                        Est. 1996
                      </span>
                    </div>
                    <p
                      ref={plateRoleRef}
                      className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#575754]"
                    >
                      Co-Founder · 1971 UPLB Cafeteria Beginnings
                    </p>
                    {/* 6-Era Architectural Progress Ticks */}
                    <div
                      aria-hidden="true"
                      className="mt-4 grid grid-cols-6 gap-1.5"
                    >
                      {FOUNDERS_VERIFIED_BEATS.map((beat, idx) => (
                        <div
                          key={`pip-${beat.id}`}
                          className="h-[2px] w-full overflow-hidden bg-black/10"
                        >
                          <span
                            ref={(el) => {
                              pipRefs.current[idx] = el;
                            }}
                            className="block h-full w-full origin-left bg-[#C4161C]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </BoxAperture>
              </div>

              {/* MOBILE & TABLET (< 1024px): Side-by-Side Diptych inside Red-Box Aperture */}
              <div className="lg:hidden" data-founders-aperture-mobile>
                <BoxAperture
                  tickTone="red"
                  tickSize={12}
                  innerClassName="border border-black/10 bg-[#F9F9F7]"
                >
                  <div className="flex items-center justify-between border-b border-black/10 bg-[#F9F9F7] px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
                    <span>Archival Diptych</span>
                    <span className="tabular-nums text-[#111111]">1971 — Present</span>
                  </div>

                  <LivingPortraitStage
                    className="aspect-[5/4] w-full bg-[#D5D5D3]"
                    enableKenBurns={true}
                  >
                    <div className="relative grid h-full w-full grid-cols-2 overflow-hidden bg-[#D5D5D3]">
                      <div className="h-full w-full overflow-hidden">
                        <img
                          src={PROJECT_ASSETS.founders.merlePortrait}
                          alt="Studio portrait of co-founder Merle Mendoza Balicao"
                          width={1024}
                          height={1024}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="h-full w-full overflow-hidden">
                        <img
                          src={PROJECT_ASSETS.founders.nelsonPortrait}
                          alt="Studio portrait of co-founder Nelson Balicao"
                          width={1024}
                          height={1024}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-[#C4161C]"
                      />
                    </div>
                  </LivingPortraitStage>

                  <div className="border-t border-black/10 bg-[#F9F9F7] px-4 py-3.5">
                    <p className="font-display text-lg font-normal leading-tight text-[#111111]">
                      Merle + Nelson · Mer-Nel’s
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#575754]">
                      Merle Mendoza Balicao &amp; Nelson Balicao · Los Baños, Laguna
                    </p>
                  </div>
                </BoxAperture>
              </div>
            </div>

            {/* RIGHT COLUMN (7/12): 6-Era Active-Focus Documentary Spine & Distinct Photo Motion */}
            <div
              data-founders-timeline
              className="relative pb-12 pl-16 sm:pl-20 lg:col-span-7 lg:pl-24 lg:pb-28"
            >
              {/* Continuous Thick 2px #C4161C Vertical Spine centered at x = 22px */}
              <svg
                aria-hidden="true"
                viewBox="0 0 2 1000"
                preserveAspectRatio="none"
                className="pointer-events-none absolute top-8 bottom-0 left-[21px] h-[calc(100%-32px)] w-[2px]"
              >
                <line
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="1000"
                  stroke="#111111"
                  strokeOpacity="0.1"
                  strokeWidth="1"
                />
                <path
                  ref={verticalSpineRef}
                  d="M 1 0 L 1 1000"
                  stroke="#C4161C"
                  strokeWidth="2"
                />
              </svg>

              <ol className="space-y-32 py-8 lg:space-y-48 lg:py-14">
                {FOUNDERS_VERIFIED_BEATS.map((beat, idx) => {
                  const photo =
                    beat.photoIndex !== null ? timelinePhotos[beat.photoIndex] : null;

                  return (
                    <li
                      key={beat.id}
                      data-founder-beat
                      data-beat-index={idx}
                      className="relative will-change-transform"
                    >
                      {/* Blooming Icing-Flower Milestone Node centered at x = 22px */}
                      <div
                        data-founder-node
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-16 top-0 flex h-11 w-11 items-center justify-center rounded-full bg-[#F9F9F7] sm:-left-20 lg:-left-24 will-change-transform"
                      >
                        <IcingFlowerMotif
                          size={40}
                          strokeColor="#C4161C"
                          strokeWidth={1.2}
                        />
                      </div>

                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754] tabular-nums">
                        <span className="text-[#C4161C]">{beat.index}</span> · {beat.label}
                      </p>

                      <p
                        className="mt-4 max-w-2xl font-display text-[clamp(1.45rem,2.35vw,2.25rem)] font-normal leading-[1.32] tracking-[-0.018em] text-[#111111]"
                        style={{ textWrap: 'balance' }}
                      >
                        {beat.statement}
                      </p>

                      {/* ERA 01 (1971): Horizontal Film-Shutter Sweep + Inner Counter-Zoom (1.32 -> 1.0) */}
                      {beat.motionStyle === 'shutter' && photo && (
                        <figure className="mt-8">
                          <BoxAperture
                            tickTone="red"
                            tickSize={10}
                            innerClassName="border border-black/10 bg-white"
                          >
                            <div
                              data-era-shutter-frame
                              className="aspect-[4/3] w-full overflow-hidden bg-[#ECECE8] will-change-[clip-path]"
                            >
                              <img
                                data-era-shutter-img
                                src={photo.src}
                                alt={photo.alt}
                                width={1400}
                                height={1050}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover will-change-transform"
                              />
                            </div>
                          </BoxAperture>
                          <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 font-mono text-[10px] tracking-[0.08em] text-[#575754]">
                            <span className="uppercase text-[#C4161C]">
                              {photo.plateCode} · {photo.era}
                            </span>
                            <span className="max-w-lg text-right sm:text-left">
                              {photo.caption}
                            </span>
                          </figcaption>
                        </figure>
                      )}

                      {/* ERA 02 (1977): Tactile Tilted Archival Plate Entrance + Scrubbed Parallax */}
                      {beat.motionStyle === 'tilt-plate' && photo && (
                        <figure className="mt-9">
                          <div
                            data-era-tilt-plate
                            className="overflow-hidden border border-black/12 bg-white p-2.5 shadow-[0_18px_40px_-24px_rgba(17,17,17,0.22)] sm:p-3 will-change-[clip-path,transform]"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECECE8]">
                              <img
                                data-era-tilt-img
                                src={photo.src}
                                alt={photo.alt}
                                width={1400}
                                height={1050}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover will-change-transform"
                              />
                            </div>
                            <div className="flex items-center justify-between pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#575754]">
                              <span className="text-[#C4161C]">{photo.plateCode} · 1977</span>
                              <span>Home Kitchen · 3 Orders / Day</span>
                            </div>
                          </div>
                          <figcaption className="mt-3 text-[13px] leading-relaxed text-[#575754]">
                            {photo.caption}
                          </figcaption>
                        </figure>
                      )}

                      {/* ERA 03 (1980): Center-Out Crimson Red-Box Portal + Oversized Rotating Icing-Flower */}
                      {beat.motionStyle === 'red-box-portal' && photo && (
                        <figure className="relative mt-10">
                          {/* Oversized Rotating Icing-Flower Watermark blooming behind the frame */}
                          <div
                            data-era-portal-flower
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-12 -right-8 z-0 opacity-[0.14] sm:-right-12 will-change-transform"
                          >
                            <IcingFlowerMotif
                              size={240}
                              strokeColor="#C4161C"
                              strokeWidth={1.0}
                            />
                          </div>

                          <div className="relative z-10">
                            <BoxAperture
                              tickTone="red"
                              tickSize={14}
                              innerClassName="border border-[#C4161C]/35 bg-white"
                            >
                              <div
                                data-era-portal-frame
                                className="aspect-[4/3] w-full overflow-hidden bg-[#ECECE8] will-change-[clip-path,transform]"
                              >
                                <img
                                  src={photo.src}
                                  alt={photo.alt}
                                  width={1400}
                                  height={1050}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover object-[50%_20%]"
                                />
                              </div>
                            </BoxAperture>
                          </div>
                          <figcaption className="relative z-10 mt-3 flex flex-wrap items-baseline justify-between gap-2 font-mono text-[10px] tracking-[0.08em] text-[#575754]">
                            <span className="uppercase text-[#C4161C]">
                              {photo.plateCode} · Valentine’s Day 1980
                            </span>
                            <span>{photo.caption}</span>
                          </figcaption>
                        </figure>
                      )}

                      {/* ERA 04 (1996): Wide Editorial Parallax Frame + Horizontal Kinetic Typography */}
                      {beat.motionStyle === 'editorial-parallax' && photo && (
                        <figure data-era-parallax-wrap className="relative mt-10">
                          {/* Horizontal Kinetic Background Typography (MER-NEL'S · 1996) */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none mb-2 overflow-hidden select-none"
                          >
                            <p
                              data-era-kinetic-bg
                              className="whitespace-nowrap font-display text-[clamp(2.4rem,5.5vw,4.75rem)] font-normal leading-none tracking-[-0.03em] text-[#111111] opacity-[0.075] will-change-transform"
                            >
                              MER-NEL’S · 1996 · LOPEZ AVENUE · LOS BAÑOS
                            </p>
                          </div>

                          <BoxAperture
                            tickTone="red"
                            tickSize={12}
                            innerClassName="border border-black/10 bg-white"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECECE8]">
                              <img
                                data-era-parallax-img
                                src={photo.src}
                                alt={photo.alt}
                                width={1400}
                                height={1050}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover object-[50%_18%] will-change-transform"
                              />
                            </div>
                          </BoxAperture>
                          <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 font-mono text-[10px] tracking-[0.08em] text-[#575754]">
                            <span className="uppercase text-[#C4161C]">
                              {photo.plateCode} · January 1996
                            </span>
                            <span>{photo.caption}</span>
                          </figcaption>
                        </figure>
                      )}

                      {/* ERA 05 (Growth · 500+): Staggered Dual-Plate Spread + Live GSAP Odometer Stats */}
                      {beat.motionStyle === 'dual-odometer' && photo && (
                        <div
                          data-era-spread-wrap
                          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-stretch"
                        >
                          {/* Plate A: Documentary Bakery Production Photograph */}
                          <figure
                            data-era-spread-card
                            className="sm:col-span-7 will-change-transform"
                          >
                            <BoxAperture
                              tickTone="red"
                              tickSize={10}
                              innerClassName="h-full border border-black/10 bg-white"
                            >
                              <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECECE8]">
                                <img
                                  src={photo.src}
                                  alt={photo.alt}
                                  width={1400}
                                  height={1050}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover object-[50%_18%]"
                                />
                              </div>
                              <figcaption className="border-t border-black/8 px-4 py-3 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#575754]">
                                <span className="uppercase text-[#C4161C]">
                                  {photo.plateCode}
                                </span>
                                {' · '}
                                {photo.caption}
                              </figcaption>
                            </BoxAperture>
                          </figure>

                          {/* Plate B: Live GSAP-Animated Numeric Odometer Plate (3 -> 500+, 100+) */}
                          <div
                            data-era-spread-card
                            data-testid="founders-odometer-plate"
                            className="flex flex-col justify-between border border-black/12 bg-white p-6 sm:col-span-5 sm:mt-8 will-change-transform"
                          >
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#C4161C]">
                                Published Growth Milestones
                              </p>

                              {/* Odometer 1: 3 -> 500+ Cakes Daily */}
                              <div className="mt-6 border-b border-black/10 pb-5">
                                <div className="flex items-baseline gap-2.5 font-display leading-none tracking-[-0.03em] tabular-nums">
                                  <span className="text-[1.45rem] text-[#575754]">3</span>
                                  <span
                                    aria-hidden="true"
                                    className="font-mono text-sm text-[#C4161C]"
                                  >
                                    →
                                  </span>
                                  <span
                                    ref={cakesDailyCounterRef}
                                    data-testid="odometer-cakes-daily"
                                    className="text-[clamp(2.5rem,4vw,3.35rem)] text-[#111111]"
                                  >
                                    500+
                                  </span>
                                </div>
                                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
                                  Cakes Baked Daily
                                </p>
                              </div>

                              {/* Odometer 2: 100+ Los Baños Employees */}
                              <div className="mt-5">
                                <span
                                  ref={employeesCounterRef}
                                  data-testid="odometer-employees"
                                  className="block font-display text-[clamp(2.5rem,4vw,3.35rem)] leading-none tracking-[-0.03em] text-[#C4161C] tabular-nums"
                                >
                                  100+
                                </span>
                                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
                                  Los Baños Employees
                                </p>
                              </div>
                            </div>

                            <p className="mt-6 border-t border-black/8 pt-4 text-[12px] leading-relaxed text-[#575754]">
                              Including Mer-Nel’s Place—a three-story restaurant and events venue in
                              Brgy. Maahas, Los Baños.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* ERA 06 (Living Legacy): Unified Theme Finale + Jump to Full Story Monograph */}
                      {beat.motionStyle === 'legacy-union' && (
                        <div className="mt-10 border-t border-black/12 pt-8">
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C4161C]">
                            The Red Box of Los Baños
                          </p>
                          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#575754]">
                            {UNIFIED_THEME_STATEMENT}
                          </p>
                          <div className="mt-7">
                            <button
                              type="button"
                              data-cursor="magnetic"
                              onClick={onOpenFoundersStory}
                              className="group inline-flex items-center gap-3.5 border border-[#111111] bg-[#111111] px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.15em] text-white transition-colors duration-300 hover:border-[#C4161C] hover:bg-[#C4161C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4161C]"
                            >
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 bg-[#C4161C] transition-colors duration-300 group-hover:bg-white"
                              />
                              <span>Read the Full Documentary &amp; Published Sources</span>
                              <span
                                aria-hidden="true"
                                className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                              >
                                →
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* SEAMLESS CONTINUOUS SPINE -> MOUNT MAKILING RIDGELINE MORPH (zero border break) */}
          <div data-founders-morph className="relative -mt-1 pt-0">
            {/* Desktop Continuous Junction: vertical crimson spine at x=553 branches seamlessly left & right */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 205"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none hidden h-[155px] w-full select-none lg:block xl:h-[185px]"
            >
              <path
                d="M 553 0 C 553 56, 526 88, 474 74 C 446 66, 424 44, 392 50 C 344 60, 294 102, 224 134 C 150 166, 76 176, 0 182"
                stroke="#111111"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
              <path
                d="M 553 0 C 553 56, 578 82, 622 72 C 656 64, 686 80, 732 108 C 804 150, 950 174, 1200 184"
                stroke="#111111"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
              <path
                d="M 48 192 C 164 186, 266 154, 366 116 C 436 90, 496 96, 553 108 C 618 122, 678 106, 756 138 C 864 180, 1018 190, 1162 194"
                stroke="#C4161C"
                strokeOpacity="0.24"
                strokeWidth="0.85"
                strokeDasharray="3 6"
              />

              <path
                ref={desktopMorphWestRef}
                d="M 553 0 C 553 56, 526 88, 474 74 C 446 66, 424 44, 392 50 C 344 60, 294 102, 224 134 C 150 166, 76 176, 0 182"
                stroke="#C4161C"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                ref={desktopMorphEastRef}
                d="M 553 0 C 553 56, 578 82, 622 72 C 656 64, 686 80, 732 108 C 804 150, 950 174, 1200 184"
                stroke="#C4161C"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            {/* Mobile Continuous Junction */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 132"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none block h-[112px] w-full select-none lg:hidden"
            >
              <path
                d="M 22 0 C 22 68, 48 108, 102 96 C 142 87, 166 50, 198 44 C 222 40, 240 62, 266 56 C 296 49, 326 86, 360 102 C 376 110, 388 114, 400 116"
                stroke="#111111"
                strokeOpacity="0.09"
                strokeWidth="1"
              />
              <path
                ref={mobileMorphPathRef}
                d="M 22 0 C 22 68, 48 108, 102 96 C 142 87, 166 50, 198 44 C 222 40, 240 62, 266 56 C 296 49, 326 86, 360 102 C 376 110, 388 114, 400 116"
                stroke="#C4161C"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
              <span>Mount Makiling Elevation Contour · Los Baños, Laguna</span>
              <span className="tabular-nums">1971 — 1996 — Present</span>
            </div>

            {/* Bold Magnetic Portal to Dedicated Solo Founders Documentary Page (#founders-story) */}
            <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-black/12 pt-10 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C4161C]">
                  Solo Archival Edition · 4 Verified Published Sources
                </p>
                <p className="mt-2 font-display text-2xl font-normal leading-snug tracking-[-0.02em] text-[#111111] sm:text-[1.75rem]">
                  Read the complete documentary monograph of Merle &amp; Nelson Balicao.
                </p>
              </div>
              <button
                type="button"
                data-testid="open-founders-solo-btn"
                data-cursor="magnetic"
                onClick={onOpenFoundersStory}
                className="group inline-flex min-h-[50px] shrink-0 items-center gap-3.5 rounded-[2px] border border-[#111111] bg-[#111111] px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:border-[#C4161C] hover:bg-[#C4161C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4161C] will-change-transform"
              >
                <span>Read the Full Documentary &amp; Published Sources</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
