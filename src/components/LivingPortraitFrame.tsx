import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { computePortraitTilt } from '../lib/choreography';

interface LivingPortraitStageProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
  enableKenBurns?: boolean;
  /** Selector or direct children receive the organic Ken Burns breathing layer */
  testId?: string;
}

/**
 * Interactive Awwwards Living Portrait Container for the black-blazer studio portraits.
 * Provides:
 * - GPU-only 3D perspective cursor tilt via gsap.quickTo (up to ±6deg, zero React setState)
 * - Diagonal studio specular light sheen gliding smoothly across the portrait on pointer move
 * - Continuous organic Ken Burns breath (scale 1 -> 1.045, y 0 -> -5, 6.5s sine.inOut)
 * Strictly static and zero-overhead under prefers-reduced-motion: reduce and touch devices.
 */
export function LivingPortraitStage({
  children,
  className = '',
  maxTiltDeg = 6,
  enableKenBurns = true,
  testId,
}: LivingPortraitStageProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const breathRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const tiltEl = tiltRef.current;
    const breathEl = breathRef.current;
    const sheenEl = sheenRef.current;
    if (!outer || !tiltEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.set([tiltEl, breathEl], { clearProps: 'transform' });
      if (sheenEl) gsap.set(sheenEl, { opacity: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      // 1) Organic continuous living Ken Burns breath
      if (enableKenBurns && breathEl) {
        gsap.fromTo(
          breathEl,
          { scale: 1.0, y: 0 },
          {
            scale: 1.045,
            y: -5,
            duration: 6.5,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
            force3D: true,
          }
        );
      }

      // 2) Desktop fine-pointer 3D perspective tilt + diagonal studio specular sheen
      const finePointer = window.matchMedia('(pointer: fine)').matches;
      if (!finePointer) return;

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
        ? gsap.quickTo(sheenEl, 'xPercent', { duration: 0.5, ease: 'power3.out' })
        : null;
      const quickSheenY = sheenEl
        ? gsap.quickTo(sheenEl, 'yPercent', { duration: 0.5, ease: 'power3.out' })
        : null;
      const quickSheenOpacity = sheenEl
        ? gsap.quickTo(sheenEl, 'opacity', { duration: 0.35, ease: 'power2.out' })
        : null;

      const handlePointerMove = (e: PointerEvent) => {
        const rect = outer.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const relX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const relY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        const tilt = computePortraitTilt(relX, relY, maxTiltDeg);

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
  }, [enableKenBurns, maxTiltDeg]);

  return (
    <div ref={outerRef} data-testid={testId} className={`relative ${className}`}>
      <div
        ref={tiltRef}
        className="relative h-full w-full overflow-hidden will-change-transform"
      >
        <div
          ref={breathRef}
          className="relative h-full w-full will-change-transform"
        >
          {children}
        </div>

        {/* Subtle Diagonal GPU-Composited Studio Specular Light Sheen */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[35%] z-40 opacity-0 will-change-transform"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,255,255,0) 32%, rgba(255,255,255,0.22) 49%, rgba(255,255,255,0.06) 58%, rgba(255,255,255,0) 72%)',
          }}
        />
      </div>
    </div>
  );
}
