import { useEffect, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  shouldBindNativeScrollBridge,
  shouldEnableLenis,
} from './motionConfig';

let pluginRegistered = false;
let refreshTimer: number | null = null;
let activeLenis: Lenis | null = null;
let isScrollLocked = false;

/**
 * Gently locks/unlocks page scroll for the Opening Stage 0/1 film threshold
 * across both desktop Lenis and mobile native scroll, always releasing cleanly.
 */
export function setScrollLocked(locked: boolean): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  isScrollLocked = locked;
  const html = document.documentElement;
  const body = document.body;

  if (locked) {
    html.style.overflowY = 'hidden';
    body.style.overflowY = 'hidden';
    activeLenis?.stop();
  } else {
    html.style.overflowY = '';
    body.style.overflowY = '';
    activeLenis?.start();
  }
}

export function ensureMotionPlugins(): void {
  if (typeof window === 'undefined' || pluginRegistered) return;
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
  pluginRegistered = true;
}

/**
 * Debounced global ScrollTrigger.refresh() so fonts, images, filters,
 * and video metadata settle without layout thrash.
 */
export function scheduleScrollRefresh(delayMs = 140): void {
  if (typeof window === 'undefined') return;
  ensureMotionPlugins();
  if (refreshTimer !== null) {
    window.clearTimeout(refreshTimer);
  }
  refreshTimer = window.setTimeout(() => {
    refreshTimer = null;
    try {
      ScrollTrigger.refresh();
    } catch {
      // Ignore transient refresh race while matchMedia transitions breakpoints
    }
  }, delayMs);
}

/**
 * Waits for webfonts (document.fonts.ready), window load, and all rendered images to finish
 * loading before triggering a clean ScrollTrigger.refresh().
 */
export function waitForFontsAndImagesThenRefresh(): () => void {
  if (typeof window === 'undefined') return () => {};
  let cancelled = false;

  const fontsPromise =
    typeof document !== 'undefined' && document.fonts?.ready
      ? document.fonts.ready.catch(() => undefined)
      : Promise.resolve();

  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('img'));
  const imagePromises = imgs.map((img) => {
    if (img.complete && img.naturalWidth > 0) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      const done = () => resolve();
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  });

  Promise.all([fontsPromise, Promise.all(imagePromises)]).then(() => {
    if (!cancelled) {
      scheduleScrollRefresh(80);
    }
  });

  const onWindowLoad = () => {
    if (!cancelled) {
      scheduleScrollRefresh(100);
    }
  };
  if (document.readyState !== 'complete') {
    window.addEventListener('load', onWindowLoad, { once: true });
  }

  return () => {
    cancelled = true;
    window.removeEventListener('load', onWindowLoad);
  };
}

/**
 * Scrolls smoothly to an element or CSS selector using Lenis when active,
 * or native window.scrollTo with header offset when Lenis is disabled (mobile / reduced motion).
 */
export function scrollToSection(target: string | HTMLElement, offset = 0): void {
  if (typeof window === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el =
    typeof target === 'string'
      ? document.querySelector<HTMLElement>(target)
      : target;
  if (!el) return;

  if (activeLenis && !reduced) {
    activeLenis.scrollTo(el, { offset, duration: 1.05 });
    return;
  }

  const targetTop = Math.max(0, window.scrollY + el.getBoundingClientRect().top + offset);
  window.scrollTo({
    top: targetTop,
    behavior: reduced ? 'auto' : 'smooth',
  });
}

/**
 * Resets scroll position to y=0 immediately, synchronizing Lenis's internal scroll state
 * so full-view curtain transitions always land cleanly at the top of the new view.
 */
export function scrollToTopImmediate(): void {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate: true, force: true });
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}

/**
 * Mounts Lenis smooth scrolling ONLY on desktop fine-pointer devices (>= 1024px, non-reduced).
 * On touch/mobile devices (pointer: coarse OR viewport < 1024px), Lenis is strictly disabled
 * so native iOS Safari / Android Chrome momentum scrolling drives ScrollTrigger.update directly
 * at 60fps via a clean passive scroll listener with zero touch conflict.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    ensureMotionPlugins();

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;
    let nativeScrollBound = false;
    let resizeDebounce: number | null = null;

    const onNativeScroll = () => {
      ScrollTrigger.update();
    };

    const bindNativeScrollBridge = () => {
      if (nativeScrollBound) return;
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      nativeScrollBound = true;
    };

    const unbindNativeScrollBridge = () => {
      if (!nativeScrollBound) return;
      window.removeEventListener('scroll', onNativeScroll);
      nativeScrollBound = false;
    };

    const teardownLenis = () => {
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
        tickerCallback = null;
      }
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update);
        lenis.destroy();
        lenis = null;
      }
      activeLenis = null;
    };

    const syncScrollEngine = () => {
      const eligibility = {
        isReducedMotion: reducedQuery.matches,
        isCoarsePointer: coarseQuery.matches,
        viewportWidth: window.innerWidth,
      };

      if (shouldEnableLenis(eligibility)) {
        unbindNativeScrollBridge();
        if (!lenis) {
          lenis = new Lenis({
            lerp: 0.085,
            smoothWheel: true,
            wheelMultiplier: 0.95,
          });
          activeLenis = lenis;
          if (isScrollLocked) {
            lenis.stop();
          }

          lenis.on('scroll', ScrollTrigger.update);

          tickerCallback = (time: number) => {
            lenis?.raf(time * 1000);
          };
          gsap.ticker.add(tickerCallback);
          gsap.ticker.lagSmoothing(0);
        }
      } else {
        teardownLenis();
        if (shouldBindNativeScrollBridge(eligibility)) {
          bindNativeScrollBridge();
        } else {
          unbindNativeScrollBridge();
        }
      }
    };

    syncScrollEngine();

    const onMediaChange = () => {
      syncScrollEngine();
      scheduleScrollRefresh(100);
    };

    const onViewportResize = () => {
      if (resizeDebounce !== null) {
        window.clearTimeout(resizeDebounce);
      }
      resizeDebounce = window.setTimeout(() => {
        resizeDebounce = null;
        syncScrollEngine();
        scheduleScrollRefresh(120);
      }, 150);
    };

    const onOrientationChange = () => {
      syncScrollEngine();
      scheduleScrollRefresh(220);
    };

    reducedQuery.addEventListener('change', onMediaChange);
    coarseQuery.addEventListener('change', onMediaChange);
    window.addEventListener('resize', onViewportResize, { passive: true });
    window.addEventListener('orientationchange', onOrientationChange, { passive: true });

    // Intercept same-page hash anchor clicks so desktop Lenis & mobile native scroll respect header offset
    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash.length < 2) return;
      const targetEl = document.querySelector<HTMLElement>(hash);
      if (!targetEl) return;
      event.preventDefault();
      scrollToSection(targetEl, hash === '#opening' ? 0 : -56);
    };

    document.addEventListener('click', onAnchorClick);

    return () => {
      if (resizeDebounce !== null) {
        window.clearTimeout(resizeDebounce);
      }
      document.removeEventListener('click', onAnchorClick);
      reducedQuery.removeEventListener('change', onMediaChange);
      coarseQuery.removeEventListener('change', onMediaChange);
      window.removeEventListener('resize', onViewportResize);
      window.removeEventListener('orientationchange', onOrientationChange);
      unbindNativeScrollBridge();
      teardownLenis();
    };
  }, []);
}

export interface SceneMediaContext {
  isDesktop: boolean;
  isMobile: boolean;
  isReduced: boolean;
}

export type SceneSetupCallback = (
  ctx: SceneMediaContext,
  gsapInstance: typeof gsap,
  scrollTrigger: typeof ScrollTrigger
) => void | (() => void);

/**
 * Unified GSAP 3 + @gsap/react useGSAP + ScrollTrigger scene lifecycle hook.
 * Cleanly splits (min-width: 1024px), (max-width: 1023px), and (prefers-reduced-motion: reduce)
 * via gsap.matchMedia(), with automatic React StrictMode teardown.
 */
export function useScene(
  scopeRef: RefObject<HTMLElement | null>,
  setup: SceneSetupCallback,
  deps: unknown[] = []
): void {
  useGSAP(
    () => {
      if (typeof window === 'undefined' || !scopeRef.current) return;
      ensureMotionPlugins();

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          isMobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
          isReduced: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const conditions = context.conditions as Partial<SceneMediaContext> | undefined;
          const cleanup = setup(
            {
              isDesktop: Boolean(conditions?.isDesktop),
              isMobile: Boolean(conditions?.isMobile),
              isReduced: Boolean(conditions?.isReduced),
            },
            gsap,
            ScrollTrigger
          );

          return () => {
            if (typeof cleanup === 'function') {
              cleanup();
            }
          };
        }
      );

      scheduleScrollRefresh(120);

      return () => {
        mm.revert();
      };
    },
    { scope: scopeRef, dependencies: deps }
  );
}
