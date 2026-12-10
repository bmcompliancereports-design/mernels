import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowDown, ArrowRight, Play, RotateCcw } from 'lucide-react';
import {
  OPENING_ATTRIBUTION,
  PERSISTENT_ATTRIBUTION,
  PROJECT_ASSETS,
  UNIFIED_THEME_STATEMENT,
} from '../data/assets';
import {
  computeTimeFliesPlayback,
  TIME_FLIES_SUBTITLES,
} from '../lib/choreography';
import {
  ensureMotionPlugins,
  scheduleScrollRefresh,
  scrollToTopImmediate,
  setScrollLocked,
} from '../lib/motion';
import { CardstockGrain } from './motifs/BoxAperture';
import { IcingFlowerMotif } from './motifs/IcingFlowerMotif';
import { MakilingRidgeline } from './motifs/MakilingRidgeline';

type OpeningCinemaStage = 'threshold' | 'playing' | 'story';

interface OpeningSectionProps {
  skipIntroInitially?: boolean;
  onFilmSettled?: () => void;
}

function getInitialCinemaStage(skipIntroInitially: boolean): OpeningCinemaStage {
  if (skipIntroInitially) return 'story';
  if (typeof window === 'undefined') return 'threshold';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'story';
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    return 'story';
  }
  const hash = window.location.hash;
  if (hash && hash !== '#opening') {
    return 'story';
  }
  return 'threshold';
}

export function OpeningSection({
  skipIntroInitially = false,
  onFilmSettled,
}: OpeningSectionProps) {
  const [cinemaStage, setCinemaStage] = useState<OpeningCinemaStage>(() =>
    getInitialCinemaStage(skipIntroInitially)
  );
  const [reducedVideoPlaying, setReducedVideoPlaying] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);

  // Stage 0 & 1 — Touch-Activated 20s Time-Flies Cinema Layer refs (shared Desktop & Mobile!)
  const cinemaOverlayRef = useRef<HTMLDivElement | null>(null);
  const filmVideoRef = useRef<HTMLVideoElement | null>(null);
  const triggerSealRef = useRef<HTMLDivElement | null>(null);
  const sealFlowerRingRef = useRef<HTMLDivElement | null>(null);
  const sealPulse1Ref = useRef<HTMLSpanElement | null>(null);
  const sealPulse2Ref = useRef<HTMLSpanElement | null>(null);
  const subtitleWrapRef = useRef<HTMLDivElement | null>(null);
  const subtitleTextRef = useRef<HTMLParagraphElement | null>(null);
  const yearReadoutRef = useRef<HTMLSpanElement | null>(null);
  const progressBarFillRef = useRef<HTMLDivElement | null>(null);
  const timeReadoutRef = useRef<HTMLSpanElement | null>(null);
  const tickerFnRef = useRef<((time: number, deltaTime: number) => void) | null>(null);
  const settledOnceRef = useRef(false);

  // Stage 2 — Desktop Pinned Scrollytelling (Closed Red Box -> Heart Cake)
  const act2BoxRef = useRef<HTMLImageElement | null>(null);
  const act2CopyRef = useRef<HTMLDivElement | null>(null);
  const act2ScrollCueRef = useRef<HTMLDivElement | null>(null);
  const act3LayerRef = useRef<HTMLDivElement | null>(null);
  const act3FlowerRef = useRef<HTMLDivElement | null>(null);
  const act3CakeRef = useRef<HTMLImageElement | null>(null);
  const act3CopyRef = useRef<HTMLDivElement | null>(null);
  const act3RidgelineWrapRef = useRef<HTMLDivElement | null>(null);
  const act3RidgelinePathRef = useRef<SVGPathElement | null>(null);
  const masterProgressFillRef = useRef<HTMLDivElement | null>(null);
  const stagePhaseLabelRef = useRef<HTMLDivElement | null>(null);

  // Reduced-motion static player ref
  const reducedVideoRef = useRef<HTMLVideoElement | null>(null);

  const notifyFilmSettled = useCallback(() => {
    if (!settledOnceRef.current) {
      settledOnceRef.current = true;
      onFilmSettled?.();
    }
  }, [onFilmSettled]);

  // Ensure webkit-playsinline / x5-playsinline attributes are always present on mobile iOS/Android
  useEffect(() => {
    const vid = filmVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', 'true');
    vid.setAttribute('x5-playsinline', 'true');
  }, [cinemaStage]);

  // Synchronize page scroll lock strictly with Stage 0 & Stage 1
  useEffect(() => {
    if (cinemaStage === 'story') {
      setScrollLocked(false);
      notifyFilmSettled();
      scheduleScrollRefresh(120);
      return;
    }

    setScrollLocked(true);
    return () => {
      setScrollLocked(false);
    };
  }, [cinemaStage, notifyFilmSettled]);

  // Guarantee scroll unlock & ticker cleanup on unmount
  useEffect(() => {
    return () => {
      if (tickerFnRef.current) {
        gsap.ticker.remove(tickerFnRef.current);
        tickerFnRef.current = null;
      }
      setScrollLocked(false);
    };
  }, []);

  // Stage 0 idle tactile seal animations (rotating Icing-Flower ring + concentric ripple pulse)
  useEffect(() => {
    if (cinemaStage !== 'threshold') return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (sealFlowerRingRef.current) {
        gsap.to(sealFlowerRingRef.current, {
          rotation: 360,
          duration: 28,
          repeat: -1,
          ease: 'none',
        });
      }
      if (sealPulse1Ref.current) {
        gsap.fromTo(
          sealPulse1Ref.current,
          { scale: 1, opacity: 0.55 },
          {
            scale: 1.52,
            opacity: 0,
            duration: 2.3,
            repeat: -1,
            ease: 'power2.out',
          }
        );
      }
      if (sealPulse2Ref.current) {
        gsap.fromTo(
          sealPulse2Ref.current,
          { scale: 1, opacity: 0.42 },
          {
            scale: 1.72,
            opacity: 0,
            duration: 2.3,
            delay: 0.95,
            repeat: -1,
            ease: 'power2.out',
          }
        );
      }
    }, cinemaOverlayRef);

    return () => {
      ctx.revert();
    };
  }, [cinemaStage]);

  const stopFilmTicker = useCallback(() => {
    if (tickerFnRef.current) {
      gsap.ticker.remove(tickerFnRef.current);
      tickerFnRef.current = null;
    }
  }, []);

  const transitionToStoryStage = useCallback(
    (instant = false) => {
      stopFilmTicker();
      const overlay = cinemaOverlayRef.current;
      const vid = filmVideoRef.current;
      if (vid && !vid.paused) {
        vid.pause();
      }

      if (instant || !overlay) {
        setCinemaStage('story');
        return;
      }

      gsap.to(overlay, {
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
        overwrite: 'auto',
        onComplete: () => {
          setCinemaStage('story');
        },
      });
    },
    [stopFilmTicker]
  );

  /**
   * Starts the 20-second TV "Time Flies" playback loop via gsap.ticker,
   * modulating video.playbackRate smoothly across 0 -> 20s and fading directly into Stage 2.
   */
  const startTimeFliesTicker = useCallback(() => {
    stopFilmTicker();
    const vid = filmVideoRef.current;
    const overlay = cinemaOverlayRef.current;

    let elapsedSec = 0;
    let lastBeatIdx = -1;
    let lastYear = '';
    let lastSecLabel = '';
    let lastCommittedRate = -1;

    if (subtitleWrapRef.current) {
      gsap.fromTo(
        subtitleWrapRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
      );
    }

    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(Math.max(deltaTime, 4), 50) / 1000;
      elapsedSec += dt;

      const state = computeTimeFliesPlayback(elapsedSec);

      // 1) Modulate HTMLVideoElement.playbackRate smoothly (safe across iOS Safari & Android Chrome)
      if (vid && !vid.ended && vid.readyState >= 2) {
        if (Math.abs(state.playbackRate - lastCommittedRate) >= 0.02) {
          try {
            vid.playbackRate = state.playbackRate;
            lastCommittedRate = state.playbackRate;
          } catch {
            // Keep playing at native speed if a browser restricts dynamic playbackRate
          }
        }
        // Keep mobile playback alive if a transient buffer pause happened while still playing
        if (vid.paused && state.stage === 'playing' && vid.currentTime < (vid.duration || 15) - 0.15) {
          vid.play().catch(() => {});
        }
      }

      // 2) Update 20s bottom hairline fill (zero React re-renders)
      if (progressBarFillRef.current) {
        progressBarFillRef.current.style.transform = `scaleX(${state.progress})`;
      }

      // 3) Update live rolling year readout (1996 -> 2006 -> 2016 -> PRESENT)
      if (state.yearLabel !== lastYear && yearReadoutRef.current) {
        lastYear = state.yearLabel;
        yearReadoutRef.current.textContent = state.yearLabel;
      }

      // 4) Update elapsed seconds readout (00s / 20s)
      const secRounded = `${String(Math.min(20, Math.floor(elapsedSec))).padStart(2, '0')}s / 20s`;
      if (secRounded !== lastSecLabel && timeReadoutRef.current) {
        lastSecLabel = secRounded;
        timeReadoutRef.current.textContent = secRounded;
      }

      // 5) Poetic narrator subtitle swap with gentle fade
      if (state.beatIndex !== lastBeatIdx && subtitleTextRef.current) {
        lastBeatIdx = state.beatIndex;
        const textNode = subtitleTextRef.current;
        gsap.fromTo(
          textNode,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
            overwrite: 'auto',
          }
        );
        textNode.textContent = state.subtitle;
      }

      // 6) 18.5s – 20.0s: Gradual cinematic night crossfade into Stage 2 (Closed Red Box)
      if (state.stage === 'fading' && overlay) {
        // Smooth power2.inOut curve on opacity 1 -> 0 across the 1.5s fade window
        const p = state.fadeProgress;
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        overlay.style.opacity = String(Math.max(0, 1 - eased));
      }

      // 7) 20.0s Complete: unlock scroll and settle into Stage 2 scrollytelling
      if (state.stage === 'complete') {
        stopFilmTicker();
        if (vid && !vid.paused) {
          vid.pause();
        }
        setCinemaStage('story');
      }
    };

    tickerFnRef.current = tick;
    gsap.ticker.add(tick);
  }, [stopFilmTicker]);

  /**
   * CRITICAL FOR MOBILE PLAYBACK (iOS Safari & Android Chrome):
   * Calls video.play() SYNCHRONOUSLY inside the user's tap/click gesture handler
   * on the already-mounted muted playsInline <video> element!
   */
  const handleActivateFilm = useCallback(() => {
    if (cinemaStage !== 'threshold') return;

    const vid = filmVideoRef.current;
    if (vid) {
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.defaultPlaybackRate = 0.95;
      try {
        vid.currentTime = 0;
      } catch {
        // Ignore if not yet seekable; video starts at 00:00
      }
      try {
        vid.playbackRate = 0.95;
      } catch {
        // Ignore if browser defers playbackRate until playing
      }

      const playAttempt = vid.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(() => {
          // Graceful mobile retry if media element needed an explicit load kick
          vid.load();
          vid.muted = true;
          vid.play().catch(() => {});
        });
      }
    }

    // Dissolve the circular crimson trigger seal outward (scale: 1 -> 1.45, opacity: 0, 0.55s)
    if (triggerSealRef.current) {
      gsap.to(triggerSealRef.current, {
        scale: 1.45,
        opacity: 0,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }

    setCinemaStage('playing');
    startTimeFliesTicker();
  }, [cinemaStage, startTimeFliesTicker]);

  const handleSkipToStory = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      transitionToStoryStage(false);
    },
    [transitionToStoryStage]
  );

  const handleReplayFilm = useCallback(() => {
    scrollToTopImmediate();
    setCinemaStage('playing');
    // Wait one micro-frame for the cinema overlay + <video> to mount, then start playback synchronously
    window.requestAnimationFrame(() => {
      if (cinemaOverlayRef.current) {
        cinemaOverlayRef.current.style.opacity = '1';
      }
      const vid = filmVideoRef.current;
      if (vid) {
        vid.muted = true;
        vid.defaultMuted = true;
        vid.playsInline = true;
        vid.setAttribute('playsinline', '');
        vid.setAttribute('webkit-playsinline', 'true');
        try {
          vid.currentTime = 0;
          vid.playbackRate = 0.95;
        } catch {
          // Ignore seek guard
        }
        vid.play().catch(() => {});
      }
      startTimeFliesTicker();
    });
  }, [startTimeFliesTicker]);

  // =========================================================================
  // STAGE 2 SCROLLYTELLING CHOREOGRAPHY (Closed Red Box -> 8" Heart Choco Delight)
  // Desktop (>= 1024px): Tight pinned 2-Act reveal (+=260%, scrub: 1.0)
  // Mobile (< 1024px): Bold GPU-composited reveals + live scrubbed Makiling ridgeline
  // =========================================================================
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

          if (isReduced) {
            gsap.set(
              '[data-mobile-heading], [data-mobile-copy], [data-mobile-aperture], [data-mobile-media]',
              {
                clearProps: 'clipPath,transform',
                y: 0,
                yPercent: 0,
                skewY: 0,
                scale: 1,
                opacity: 1,
              }
            );
            gsap.set('[data-opening-mobile-ridgeline] path', { strokeDashoffset: 0 });
            return;
          }

          // MOBILE STAGE 2 CHOREOGRAPHY (< 1024px): pinned + scrubbed, like desktop.
          // The screen holds while the reader scrolls: the closed red box pushes
          // in, an aperture opens from its centre into the red Heart Cake plate,
          // the icing flower turns and the Makiling ridgeline draws itself.
          if (isMobile) {
            const stage = sectionRef.current?.querySelector<HTMLElement>('[data-mobile-stage]');
            const act1 = stage?.querySelector<HTMLElement>('[data-mobile-act="closed-box"]');
            const act2 = stage?.querySelector<HTMLElement>('[data-mobile-act="heart-cake"]');
            if (!stage || !act1 || !act2) return;

            const h1 = act1.querySelectorAll<HTMLElement>('[data-mobile-heading]');
            const ap1 = act1.querySelector<HTMLElement>('[data-mobile-aperture]');
            const media1 = act1.querySelector<HTMLElement>('[data-mobile-media]');
            const copy1 = act1.querySelectorAll<HTMLElement>('[data-mobile-copy]');
            const h2 = act2.querySelectorAll<HTMLElement>('[data-mobile-heading]');
            const ap2 = act2.querySelector<HTMLElement>('[data-mobile-aperture]');
            const media2 = act2.querySelector<HTMLElement>('[data-mobile-media]');
            const copy2 = act2.querySelectorAll<HTMLElement>('[data-mobile-copy]');
            const flower = act2.querySelector<HTMLElement>('[data-mobile-act3-flower]');
            const ridgePath = act2.querySelector<SVGPathElement>(
              '[data-opening-mobile-ridgeline] [data-ridgeline-primary]'
            );

            // Act 1 builds in as the stage arrives
            gsap
              .timeline({
                scrollTrigger: { trigger: stage, start: 'top 80%', end: 'top top', scrub: 0.6 },
              })
              .fromTo(h1, { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.08, ease: 'power3.out' }, 0)
              .fromTo(ap1, { clipPath: 'inset(22% 14% 22% 14%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power3.out' }, 0.05)
              .fromTo(media1, { scale: 1.25 }, { scale: 1.05, ease: 'none' }, 0.05)
              .fromTo(copy1, { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease: 'power2.out' }, 0.25);

            gsap.set(act2, { clipPath: 'inset(50% 50% 50% 50%)' });
            gsap.set(h2, { yPercent: 105, opacity: 0 });
            gsap.set(copy2, { y: 24, opacity: 0 });
            gsap.set(ap2, { scale: 0.72, rotate: -7, opacity: 0 });
            if (flower) gsap.set(flower, { scale: 0.45, rotation: -48, opacity: 0.05 });
            let ridgeLen = 0;
            if (ridgePath && typeof ridgePath.getTotalLength === 'function') {
              ridgeLen = ridgePath.getTotalLength();
              gsap.set(ridgePath, { strokeDasharray: ridgeLen, strokeDashoffset: ridgeLen });
            }

            const tl = gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: stage,
                start: 'top top',
                end: '+=230%',
                pin: true,
                scrub: 0.8,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });

            // 0.00-0.40: push into the closed box
            tl.to(media1, { scale: 1.32, duration: 0.4 }, 0)
              .to(h1, { yPercent: -40, opacity: 0, stagger: 0.03, duration: 0.18, ease: 'power2.in' }, 0.24)
              .to(copy1, { y: -20, opacity: 0, duration: 0.14 }, 0.24)
              // 0.36-0.60: the aperture opens from the box centre into red
              .to(act2, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.26, ease: 'power3.inOut' }, 0.36)
              // 0.52-1.00: Heart Cake plate settles, words rise, flower turns, ridge draws
              .to(ap2, { scale: 1, rotate: 0, opacity: 1, duration: 0.24, ease: 'back.out(1.5)' }, 0.5)
              .fromTo(media2, { scale: 1.2 }, { scale: 1, duration: 0.4 }, 0.5)
              .to(h2, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.18, ease: 'power3.out' }, 0.56)
              .to(copy2, { y: 0, opacity: 1, stagger: 0.05, duration: 0.16, ease: 'power2.out' }, 0.66);
            if (flower) {
              tl.to(flower, { scale: 1.05, rotation: 12, opacity: 0.2, duration: 0.5 }, 0.5);
            }
            if (ridgePath && ridgeLen) {
              tl.to(ridgePath, { strokeDashoffset: 0, duration: 0.3 }, 0.7);
            }
            tl.to({}, { duration: 0.12 });

            return;
          }

          // DESKTOP STAGE 2 PINNED SCROLLYTELLING (>= 1024px, non-reduced)
          if (!isDesktop || !pinStageRef.current) return;

          const act3Path = act3RidgelinePathRef.current;
          let act3PathLen = 0;
          if (act3Path && typeof act3Path.getTotalLength === 'function') {
            act3PathLen = act3Path.getTotalLength();
            gsap.set(act3Path, {
              strokeDasharray: act3PathLen,
              strokeDashoffset: act3PathLen,
            });
          }

          gsap.set(act2BoxRef.current, { scale: 1.0, transformOrigin: 'center center' });
          gsap.set(act2CopyRef.current, { opacity: 1, y: 0 });
          gsap.set(act2ScrollCueRef.current, { opacity: 1, y: 0 });

          gsap.set(act3LayerRef.current, {
            clipPath: 'inset(34% 34% 34% 34%)',
            opacity: 0,
          });
          gsap.set(act3FlowerRef.current, {
            scale: 0.72,
            rotation: -28,
            transformOrigin: 'center center',
          });
          gsap.set(act3CakeRef.current, {
            scale: 1.28,
            yPercent: 4,
            transformOrigin: 'center center',
          });
          gsap.set(act3CopyRef.current, { opacity: 0, y: 42 });
          gsap.set(act3RidgelineWrapRef.current, { opacity: 0 });
          gsap.set(masterProgressFillRef.current, {
            scaleX: 0.002,
            transformOrigin: 'left center',
          });

          let lastTone: 'light' | 'red' = 'light';

          const masterTl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: pinStageRef.current,
              start: 'top top',
              end: '+=260%',
              pin: true,
              scrub: 1.0,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const nextTone: 'light' | 'red' = self.progress >= 0.42 ? 'red' : 'light';
                if (nextTone !== lastTone) {
                  lastTone = nextTone;
                  if (pinStageRef.current) {
                    pinStageRef.current.dataset.tone = nextTone;
                  }
                  if (stagePhaseLabelRef.current) {
                    stagePhaseLabelRef.current.textContent =
                      nextTone === 'red'
                        ? '02 · 8” Heart Choco Delight'
                        : '01 · Carried Home · The Red Box';
                  }
                }
              },
            },
          });

          masterTl.to(masterProgressFillRef.current, { scaleX: 1, duration: 1.0 }, 0);

          // 0.00 -> 0.42: Closed Red Box alive push-in + scroll cue drift away
          masterTl.to(act2ScrollCueRef.current, { opacity: 0, y: -16, duration: 0.14 }, 0);
          masterTl.to(act2BoxRef.current, { scale: 1.08, duration: 0.42 }, 0);
          masterTl.to(act2CopyRef.current, { y: -22, duration: 0.42 }, 0);

          // 0.42 -> 1.00: Dramatic Red-Box Aperture into 8" Heart Choco Delight on #BA0F18
          masterTl.to(act3LayerRef.current, { opacity: 1, duration: 0.04 }, 0.42);
          masterTl.to(
            act3LayerRef.current,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.22,
              ease: 'power3.inOut',
            },
            0.42
          );
          masterTl.to(
            act3FlowerRef.current,
            {
              scale: 1.14,
              rotation: 18,
              duration: 0.56,
              ease: 'none',
            },
            0.44
          );
          masterTl.to(
            act3CakeRef.current,
            {
              scale: 1.0,
              yPercent: 0,
              duration: 0.24,
              ease: 'power2.out',
            },
            0.42
          );
          masterTl.to(
            act3CakeRef.current,
            {
              scale: 1.05,
              yPercent: -2,
              duration: 0.34,
              ease: 'none',
            },
            0.66
          );
          masterTl.to(
            act3CopyRef.current,
            {
              opacity: 1,
              y: 0,
              duration: 0.2,
              ease: 'power2.out',
            },
            0.54
          );

          // 0.84 -> 1.00: Mount Makiling ridgeline handoff into Chapter 01
          masterTl.to(act3RidgelineWrapRef.current, { opacity: 1, duration: 0.04 }, 0.84);
          if (act3Path && act3PathLen > 0) {
            masterTl.to(
              act3Path,
              {
                strokeDashoffset: 0,
                duration: 0.14,
                ease: 'power1.inOut',
              },
              0.84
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

  const handleReducedVideoToggle = () => {
    const vid = reducedVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setReducedVideoPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setReducedVideoPlaying(false);
    }
  };

  return (
    <section
      id="opening"
      ref={sectionRef}
      aria-label="Opening: 1996 Time-Flies Cinema Film & The Red Box"
      className="relative overflow-x-clip bg-white"
    >
      {/* =================================================================== */}
      {/* STAGE 0 & STAGE 1: TOUCH-ACTIVATED 20-SECOND TV "TIME FLIES" FILM   */}
      {/* Works identically full-bleed (100svh) on Desktop AND Mobile!        */}
      {/* Natural true-to-life colors · object-[50%_40%] preserves red sign   */}
      {/* =================================================================== */}
      {cinemaStage !== 'story' && (
        <div
          ref={cinemaOverlayRef}
          data-testid="opening-cinema-stage"
          data-cinema-stage={cinemaStage}
          onClick={cinemaStage === 'threshold' ? handleActivateFilm : undefined}
          className={`fixed inset-0 z-[65] h-[100svh] w-full overflow-hidden bg-[#0E1014] text-white motion-reduce:hidden! ${
            cinemaStage === 'threshold' ? 'cursor-pointer' : ''
          }`}
        >
          {/* Real H.264 MP4 (primary for mobile Android/iOS + Desktop) + MOV fallback */}
          <video
            ref={filmVideoRef}
            data-testid="opening-timelapse-video"
            muted
            playsInline
            preload="auto"
            poster={PROJECT_ASSETS.opening.storefrontPoster1996}
            disablePictureInPicture
            aria-label="20-second long-exposure time-lapse of Mer-Nel’s Cake House storefront in Los Baños from 1996 daylight to the modern glowing night bakery"
            className="h-full w-full object-cover object-[50%_40%] lg:object-[50%_62%]"
          >
            <source src={PROJECT_ASSETS.opening.storefrontVideo} type="video/mp4" />
            <source src={PROJECT_ASSETS.opening.storefrontVideoMov} type="video/quicktime" />
          </video>

          {/* Measured top & bottom edge scrims ONLY for text legibility — zero tint over storefront */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/68 via-black/26 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/82 via-black/40 to-transparent"
          />

          {/* Top Architectural Masthead + Quiet Corner Skip Control */}
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-7 lg:px-12">
            <div className="pointer-events-none">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/95 sm:text-[11px]">
                MER-NEL’S · LOS BAÑOS, 1996
              </p>
              <p className="mt-0.5 hidden font-mono text-[10px] tracking-[0.12em] text-white/65 sm:block">
                14°10′N · 121°14′E · Documentary Prelude
              </p>
            </div>

            <button
              type="button"
              data-testid="opening-skip-btn"
              data-cursor="magnetic"
              onClick={handleSkipToStory}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-white/30 bg-black/35 px-3 py-2 font-mono text-[10px] tracking-[0.08em] uppercase text-white backdrop-blur-xs transition-colors hover:border-white hover:bg-black/65 sm:min-h-[40px] sm:px-3.5 sm:text-[11px]"
            >
              <span>Skip to Story</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* STAGE 0 LOWER-CENTER TACTILE TOUCH TRIGGER SEAL */}
          <div
            ref={triggerSealRef}
            className={`absolute inset-x-0 bottom-14 z-20 flex flex-col items-center justify-center px-6 text-center sm:bottom-16 will-change-transform ${
              cinemaStage === 'playing' ? 'pointer-events-none' : ''
            }`}
          >
            <button
              type="button"
              data-testid="opening-touch-seal"
              data-cursor="magnetic"
              onClick={(e) => {
                e.stopPropagation();
                handleActivateFilm();
              }}
              aria-label="Open 1996 — Touch to witness 30 years of Mer-Nel’s Cake House"
              className="group relative flex h-36 w-36 flex-col items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:h-40 sm:w-40"
            >
              {/* Concentric tactile ripple pulses */}
              <span
                ref={sealPulse1Ref}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border border-white/55 will-change-transform"
              />
              <span
                ref={sealPulse2Ref}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border border-[#C4161C]/75 will-change-transform"
              />

              {/* Gently rotating delicate white Icing-Flower contour ring */}
              <div
                ref={sealFlowerRingRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 flex items-center justify-center opacity-85 will-change-transform"
              >
                <IcingFlowerMotif size={168} strokeColor="#FFFFFF" strokeWidth={0.9} opacity={0.85} />
              </div>

              {/* Crimson #C4161C Tactile Core Emblem */}
              <span className="relative z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full border border-white/35 bg-[#C4161C] px-3 text-white shadow-2xl shadow-black/45 transition-transform duration-300 group-hover:scale-105 group-active:scale-95 sm:h-32 sm:w-32">
                <span className="font-mono text-[11px] font-medium tracking-[0.2em] uppercase">
                  OPEN 1996
                </span>
                <span className="mt-1.5 h-px w-8 bg-white/55" aria-hidden="true" />
                <span className="mt-1.5 font-mono text-[9px] tracking-[0.08em] text-white/90">
                  Play 20s Film
                </span>
              </span>
            </button>

            <p className="mt-6 font-display text-lg font-normal tracking-[-0.01em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-xl">
              Touch to witness 30 years
            </p>
            <p className="mt-1.5 font-mono text-[10px] tracking-[0.1em] text-white/75">
              {OPENING_ATTRIBUTION}
            </p>
          </div>

          {/* STAGE 1 BOTTOM NARRATOR SUBTITLES + 20S HAIRLINE + LIVE ROLLING YEAR */}
          <div
            ref={subtitleWrapRef}
            data-testid="opening-film-hud"
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-6 sm:px-8 sm:pb-8 lg:px-12 ${
              cinemaStage === 'playing' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="mx-auto max-w-[1440px]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                {/* Poetic Narrator Subtitle (bottom-left) */}
                <div className="max-w-2xl">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
                    Los Baños Documentary Prelude
                  </p>
                  <p
                    ref={subtitleTextRef}
                    data-testid="opening-film-subtitle"
                    className="mt-1.5 font-display text-xl font-normal leading-snug tracking-[-0.015em] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)] sm:text-2xl lg:text-[1.75rem]"
                  >
                    {TIME_FLIES_SUBTITLES[0]}
                  </p>
                </div>

                {/* Live Rolling Year (1996 -> 2006 -> 2016 -> PRESENT) */}
                <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
                  <span
                    ref={yearReadoutRef}
                    data-testid="opening-film-year"
                    className="font-mono text-2xl font-medium tracking-[-0.02em] tabular-nums text-white sm:text-3xl"
                  >
                    1996
                  </span>
                  <span
                    ref={timeReadoutRef}
                    className="font-mono text-[11px] tracking-[0.1em] uppercase tabular-nums text-white/70"
                  >
                    00s / 20s
                  </span>
                </div>
              </div>

              {/* Sleek 20s Bottom Hairline Progress Bar */}
              <div className="mt-4 h-[2px] w-full overflow-hidden bg-white/20">
                <div
                  ref={progressBarFillRef}
                  data-testid="opening-film-progress"
                  style={{ transform: 'scaleX(0)' }}
                  className="h-full w-full origin-left bg-[#C4161C] will-change-transform"
                />
              </div>

              <p className="mt-2.5 font-mono text-[10px] text-white/65">
                {OPENING_ATTRIBUTION}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* STAGE 2 DESKTOP PINNED SCROLLYTELLING (>= 1024px, non-reduced)      */}
      {/* Closed Red Box -> Red-Box Aperture -> 8" Heart Choco Delight        */}
      {/* =================================================================== */}
      <div
        ref={pinStageRef}
        data-tone="light"
        data-testid="opening-desktop-stage"
        className="group/stage relative hidden h-[100svh] min-h-[640px] w-full overflow-hidden bg-white lg:block motion-reduce:hidden!"
      >
        {/* ACT 01 OF SCROLLYTELLING: CARRIED HOME — CLOSED RED BOX */}
        <div
          data-testid="opening-act-2"
          className="absolute inset-0 z-10 flex flex-col justify-center overflow-hidden bg-white px-10 pt-20 pb-20 xl:px-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-16 bottom-20 border-y border-black/[0.06] xl:inset-x-14"
          />

          <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-12 items-center gap-10">
            <div ref={act2CopyRef} className="col-span-5 will-change-transform">
              <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#C4161C]">
                01 · Carried Home · Los Baños, 1996
              </p>
              <h1
                className="mt-4 font-display text-[clamp(2.75rem,4.8vw,4.75rem)] font-normal leading-[1.01] tracking-[-0.03em] text-[#111111]"
                style={{ textWrap: 'balance' }}
              >
                The Red Box
                <span className="block font-light italic text-[#111111]/85">of Los Baños</span>
              </h1>
              <p className="mt-6 max-w-sm text-[15px] leading-[1.68] text-[#575754]">
                Before the lid even lifts, Los Baños knows what is inside. Rigid red board. Keep
                refrigerated. Carried home from one generation to the next.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <div
                  ref={act2ScrollCueRef}
                  data-testid="opening-scroll-cue"
                  className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111] will-change-transform"
                >
                  <span>Scroll to begin the story</span>
                  <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#C4161C]" aria-hidden="true" />
                </div>

                <button
                  type="button"
                  data-testid="opening-replay-film-btn"
                  data-cursor="magnetic"
                  onClick={handleReplayFilm}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-black/16 bg-[#F9F9F7] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Replay 20s Film</span>
                </button>
              </div>
            </div>

            <div className="col-span-7 flex items-center justify-center">
              <div className="relative w-full max-w-[680px] overflow-hidden border border-black/8 bg-white">
                <img
                  ref={act2BoxRef}
                  src={PROJECT_ASSETS.opening.closedRedBox}
                  alt="Closed rigid red Mer-Nel’s Cake House box photographed on crisp white ground"
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover object-center will-change-transform"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ACT 02 OF SCROLLYTELLING: THE HEART OF MER-NEL'S — 8" HEART CHOCO DELIGHT */}
        <div
          ref={act3LayerRef}
          data-testid="opening-act-3"
          className="absolute inset-0 z-20 flex flex-col justify-center overflow-hidden bg-[#BA0F18] px-10 pt-20 pb-20 text-white xl:px-14 will-change-[clip-path,opacity]"
        >
          <CardstockGrain opacity={0.04} />

          {/* Rotating white Icing-Flower contour motif */}
          <div
            ref={act3FlowerRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 opacity-22 will-change-transform"
          >
            <IcingFlowerMotif size={760} strokeColor="#FFFFFF" strokeWidth={0.85} />
          </div>

          <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-12 items-center gap-10">
            <div ref={act3CopyRef} className="col-span-5 will-change-transform">
              <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/80">
                02 · The Heart of Mer-Nel’s
              </p>
              <h2
                className="mt-4 font-display text-[clamp(2.5rem,4.4vw,4.35rem)] font-normal leading-[1.02] tracking-[-0.03em] text-white"
                style={{ textWrap: 'balance' }}
              >
                Every Celebration
                <span className="block font-light italic text-white/95">Has a Name.</span>
              </h2>
              <p className="mt-6 max-w-sm text-[15px] leading-[1.68] text-white/88">
                8” Heart Choco Delight. Glossy chocolate ganache, piped icing rosettes, and nearly
                three decades of Los Baños family tables.
              </p>
              <div className="mt-7 flex items-center gap-4 border-t border-white/25 pt-4 font-mono text-[11px] text-white/85">
                <span>8” Heart Choco Delight</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">₱700 Counter Verified</span>
              </div>
            </div>

            <div className="col-span-7 flex items-center justify-center">
              <div className="relative w-full max-w-[660px] overflow-hidden border border-white/25 bg-[#BA0F18] shadow-2xl shadow-black/25">
                <img
                  ref={act3CakeRef}
                  src={PROJECT_ASSETS.opening.heartCake}
                  alt="Mer-Nel’s 8-inch Heart Choco Delight glossy chocolate cake framed on signature crimson"
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover object-center will-change-transform"
                />
              </div>
            </div>
          </div>

          {/* Lower-Horizon Makiling Ridgeline Bridge into Chapter 01 */}
          <div
            ref={act3RidgelineWrapRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-12 z-20 px-10 xl:px-14"
          >
            <div className="mx-auto max-w-[1440px]">
              <MakilingRidgeline
                pathRef={act3RidgelinePathRef}
                strokeColor="#FFFFFF"
                strokeWidth={1.15}
                opacity={0.78}
                showSecondaryContours={false}
              />
            </div>
          </div>
        </div>

        {/* Permanent Bottom Architectural Folio + Progress Hairline */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 border-t border-black/10 bg-white/90 px-10 py-3 text-[#111111] backdrop-blur-xs transition-colors duration-300 group-data-[tone=red]/stage:border-white/20 group-data-[tone=red]/stage:bg-[#BA0F18]/90 group-data-[tone=red]/stage:text-white xl:px-14">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 font-mono text-[10px] tracking-[0.12em] uppercase">
            <div ref={stagePhaseLabelRef}>01 · Carried Home · The Red Box</div>
            <p className="normal-case tracking-normal opacity-80">{PERSISTENT_ATTRIBUTION}</p>
            <span className="tabular-nums opacity-75">14°10′N · 121°14′E</span>
          </div>
          <div className="mt-2 h-[2px] w-full bg-black/10 group-data-[tone=red]/stage:bg-white/25">
            <div
              ref={masterProgressFillRef}
              className="h-full w-full origin-left bg-[#C4161C] group-data-[tone=red]/stage:bg-white will-change-transform"
            />
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* STAGE 2 MOBILE (< 1024px) & REDUCED-MOTION EDITORIAL STACK          */}
      {/* On mobile non-reduced: Stage 0/1 film plays full-bleed first, then  */}
      {/* cleanly reveals these GPU-animated Red Box & Heart Cake plates!     */}
      {/* =================================================================== */}
      <div
        data-testid="opening-mobile-stack"
        className="block lg:hidden motion-reduce:block!"
      >
        {/* Reduced-motion ONLY: Static glowing-night storefront poster + standard Play button */}
        <div className="hidden motion-reduce:block relative bg-[#0E1014] pt-14 text-white">
          <div className="relative aspect-[4/3] w-full max-h-[70svh] overflow-hidden bg-[#0E1014]">
            <video
              ref={reducedVideoRef}
              muted
              playsInline
              preload="metadata"
              poster={PROJECT_ASSETS.opening.storefrontPosterNight}
              onEnded={() => setReducedVideoPlaying(false)}
              className="h-full w-full object-cover object-[50%_40%] lg:object-[50%_62%]"
            >
              <source src={PROJECT_ASSETS.opening.storefrontVideo} type="video/mp4" />
              <source src={PROJECT_ASSETS.opening.storefrontVideoMov} type="video/quicktime" />
            </video>
            <div className="absolute right-4 bottom-4 z-20">
              <button
                type="button"
                onClick={handleReducedVideoToggle}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-white/40 bg-black/65 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-white"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{reducedVideoPlaying ? 'Pause Film' : 'Play 1996 Film'}</span>
              </button>
            </div>
          </div>
          <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">
              Mer-Nel’s · Los Baños, 1996 — Present
            </p>
            <p className="mt-2 font-display text-2xl text-white">{UNIFIED_THEME_STATEMENT}</p>
            <p className="mt-2 text-xs text-white/70">{PERSISTENT_ATTRIBUTION}</p>
          </div>
        </div>

        {/* Mobile Stage 2: pinned scrubbed stage (Closed Red Box -> Heart Cake) */}
        <div data-mobile-stage className="relative h-[100svh] overflow-hidden bg-[#BA0F18]">
        {/* Mobile Stage 2 Plate 01: Closed Red Box */}
        <div
          data-mobile-act="closed-box"
          className="absolute inset-0 flex flex-col justify-center bg-white px-5 pt-[72px] pb-6 text-[#111111] sm:px-8"
        >
          <div className="mx-auto max-w-[720px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="overflow-hidden">
                <p
                  data-mobile-heading
                  className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#C4161C] will-change-transform"
                >
                  01 · Carried Home · Los Baños, 1996
                </p>
              </div>
              <button
                type="button"
                data-testid="opening-mobile-replay-btn"
                onClick={handleReplayFilm}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-black/15 bg-[#F9F9F7] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.11em] text-[#111111] motion-reduce:hidden"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Replay 20s Film</span>
              </button>
            </div>

            <h1 className="mt-4 font-display text-[clamp(2.35rem,9vw,3.5rem)] font-normal leading-[1.03] tracking-[-0.03em] text-[#111111]">
              <span className="block overflow-hidden pb-1">
                <span data-mobile-heading className="block will-change-transform">
                  The Red Box
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span
                  data-mobile-heading
                  className="block font-light italic text-[#111111]/85 will-change-transform"
                >
                  of Los Baños
                </span>
              </span>
            </h1>

            <div
              data-mobile-aperture
              className="mt-5 overflow-hidden border border-black/10 bg-white will-change-[clip-path,opacity]"
            >
              <img
                data-mobile-media
                src={PROJECT_ASSETS.opening.closedRedBox}
                alt="Closed rigid red Mer-Nel’s Cake House box on crisp white studio ground"
                width={1200}
                height={900}
                className="aspect-[4/3] w-full object-cover object-center will-change-transform"
              />
            </div>

            <p
              data-mobile-copy
              className="mt-6 text-[15px] leading-[1.68] text-[#575754] will-change-transform"
            >
              Before the lid even lifts, Los Baños knows what is inside. Rigid red board. Keep
              refrigerated. Carried home from one generation to the next.
            </p>

            <div
              data-mobile-copy
              className="mt-5 flex items-center justify-between border-t border-black/10 pt-4 font-mono text-[11px] uppercase tracking-[0.11em] text-[#111111]"
            >
              <span>Scroll to begin the story</span>
              <ArrowDown className="h-3.5 w-3.5 text-[#C4161C]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Mobile Stage 2 Plate 02: 8" Heart Choco Delight */}
        <div
          data-mobile-act="heart-cake"
          className="absolute inset-0 flex flex-col justify-center overflow-hidden bg-[#BA0F18] px-5 pt-[72px] pb-6 text-white sm:px-8"
        >
          <CardstockGrain opacity={0.04} />
          <div
            data-mobile-act3-flower
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-18 will-change-transform"
          >
            <IcingFlowerMotif size={380} strokeColor="#FFFFFF" strokeWidth={0.9} />
          </div>

          <div className="relative z-10 mx-auto max-w-[720px]">
            <div className="overflow-hidden">
              <p
                data-mobile-heading
                className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/80 will-change-transform"
              >
                02 · The Heart of Mer-Nel’s
              </p>
            </div>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,8.5vw,3.25rem)] font-normal leading-[1.05] tracking-[-0.025em] text-white">
              <span className="block overflow-hidden pb-1">
                <span data-mobile-heading className="block will-change-transform">
                  Every Celebration
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span
                  data-mobile-heading
                  className="block font-light italic text-white/95 will-change-transform"
                >
                  Has a Name.
                </span>
              </span>
            </h2>

            <div
              data-mobile-aperture
              className="mt-5 overflow-hidden border border-white/25 bg-[#BA0F18] shadow-xl shadow-black/20 will-change-[clip-path,opacity]"
            >
              <img
                data-mobile-media
                src={PROJECT_ASSETS.opening.heartCake}
                alt="Mer-Nel’s 8-inch Heart Choco Delight glossy chocolate cake"
                width={1200}
                height={900}
                className="aspect-[4/3] w-full object-cover object-center will-change-transform"
              />
            </div>

            <p
              data-mobile-copy
              className="mt-6 text-[15px] leading-[1.68] text-white/90 will-change-transform"
            >
              8” Heart Choco Delight. Glossy chocolate ganache, piped icing rosettes, and nearly
              three decades of Los Baños family celebrations.
            </p>

            <div data-opening-mobile-ridgeline className="mt-5 opacity-85">
              <MakilingRidgeline
                strokeColor="#FFFFFF"
                strokeWidth={1.15}
                opacity={0.85}
                showSecondaryContours={false}
              />
            </div>

            <p className="mt-4 font-mono text-[10px] text-white/80">{PERSISTENT_ATTRIBUTION}</p>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
