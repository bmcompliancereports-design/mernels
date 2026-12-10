import { useEffect, useRef } from 'react';
import gsap from 'gsap';

type CursorMode = 'default' | 'inspect' | 'magnetic';

/**
 * Global Awwwards-grade Custom Magnetic Kinetic Cursor.
 * - Desktop only: activates strictly under (pointer: fine) and (prefers-reduced-motion: no-preference).
 * - Zero React re-renders on pointer movement: driven 100% by gsap.quickTo & refs.
 * - Morphs into an 84px solid #C4161C "INSPECT" circle over [data-cursor="inspect"].
 * - Applies true magnetic attraction + elastic.out(1, 0.45) snap-back over [data-cursor="magnetic"].
 */
export function KineticCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const ringShapeRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    const ringShapeEl = ringShapeRef.current;
    const labelEl = labelRef.current;
    if (!dotEl || !ringEl || !ringShapeEl || !labelEl) return;

    // Initial off-screen hidden state until first pointer movement
    gsap.set([dotEl, ringEl], {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
    });
    gsap.set(ringShapeEl, { scale: 1 });
    gsap.set(labelEl, { opacity: 0, scale: 0.7 });

    // Dedicated quickTo channels: crisp 0.22s dot, fluid 0.45s trailing outer ring
    const dotX = gsap.quickTo(dotEl, 'x', { duration: 0.22, ease: 'power3.out' });
    const dotY = gsap.quickTo(dotEl, 'y', { duration: 0.22, ease: 'power3.out' });
    const ringX = gsap.quickTo(ringEl, 'x', { duration: 0.45, ease: 'power3.out' });
    const ringY = gsap.quickTo(ringEl, 'y', { duration: 0.45, ease: 'power3.out' });

    let visible = false;
    let currentMode: CursorMode = 'default';
    let activeMagneticEl: HTMLElement | null = null;
    let magXQuick: ((val: number) => gsap.core.Tween) | null = null;
    let magYQuick: ((val: number) => gsap.core.Tween) | null = null;

    const releaseMagnetic = () => {
      if (!activeMagneticEl) return;
      const el = activeMagneticEl;
      activeMagneticEl = null;
      magXQuick = null;
      magYQuick = null;
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.72,
        ease: 'elastic.out(1, 0.45)',
        overwrite: true,
      });
    };

    const setCursorMode = (nextMode: CursorMode) => {
      if (currentMode === nextMode) return;
      currentMode = nextMode;

      if (nextMode === 'inspect') {
        // 84px solid #C4161C circle (34px * 2.47 ≈ 84px) with crisp white monospace "INSPECT"
        gsap.to(ringShapeEl, {
          scale: 2.47,
          backgroundColor: '#C4161C',
          borderColor: '#C4161C',
          duration: 0.34,
          ease: 'power3.out',
          overwrite: true,
        });
        gsap.to(labelEl, {
          opacity: 1,
          scale: 1,
          duration: 0.26,
          delay: 0.04,
          ease: 'power3.out',
          overwrite: true,
        });
        gsap.to(dotEl, {
          scale: 0.15,
          opacity: 0,
          duration: 0.2,
          ease: 'power2.out',
          overwrite: true,
        });
      } else if (nextMode === 'magnetic') {
        gsap.to(ringShapeEl, {
          scale: 1.65,
          backgroundColor: 'rgba(196, 22, 28, 0.08)',
          borderColor: 'rgba(196, 22, 28, 0.82)',
          duration: 0.3,
          ease: 'power3.out',
          overwrite: true,
        });
        gsap.to(labelEl, {
          opacity: 0,
          scale: 0.7,
          duration: 0.16,
          ease: 'power2.out',
          overwrite: true,
        });
        gsap.to(dotEl, {
          scale: 1.25,
          opacity: visible ? 1 : 0,
          duration: 0.22,
          ease: 'power2.out',
          overwrite: true,
        });
      } else {
        gsap.to(ringShapeEl, {
          scale: 1,
          backgroundColor: 'rgba(196, 22, 28, 0)',
          borderColor: 'rgba(196, 22, 28, 0.48)',
          duration: 0.3,
          ease: 'power3.out',
          overwrite: true,
        });
        gsap.to(labelEl, {
          opacity: 0,
          scale: 0.7,
          duration: 0.15,
          ease: 'power2.out',
          overwrite: true,
        });
        gsap.to(dotEl, {
          scale: 1,
          opacity: visible ? 1 : 0,
          duration: 0.22,
          ease: 'power2.out',
          overwrite: true,
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      if (!visible) {
        visible = true;
        gsap.set([dotEl, ringEl], { x: e.clientX, y: e.clientY });
        gsap.to([dotEl, ringEl], {
          opacity: 1,
          duration: 0.25,
          ease: 'power2.out',
        });
      }

      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);

      // Update magnetic pull if currently locked onto a [data-cursor="magnetic"] button
      if (activeMagneticEl && magXQuick && magYQuick) {
        const rect = activeMagneticEl.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        const clampedX = Math.max(-1, Math.min(1, relX));
        const clampedY = Math.max(-1, Math.min(1, relY));
        magXQuick(clampedX * 11);
        magYQuick(clampedY * 7);
      }
    };

    const onPointerOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const inspectEl = target.closest<HTMLElement>('[data-cursor="inspect"]');
      if (inspectEl) {
        releaseMagnetic();
        setCursorMode('inspect');
        return;
      }

      const magneticEl = target.closest<HTMLElement>('[data-cursor="magnetic"]');
      if (magneticEl) {
        if (activeMagneticEl !== magneticEl) {
          releaseMagnetic();
          activeMagneticEl = magneticEl;
          magXQuick = gsap.quickTo(magneticEl, 'x', { duration: 0.28, ease: 'power3.out' });
          magYQuick = gsap.quickTo(magneticEl, 'y', { duration: 0.28, ease: 'power3.out' });
        }
        setCursorMode('magnetic');
        return;
      }

      releaseMagnetic();
      setCursorMode('default');
    };

    const onPointerLeaveWindow = () => {
      visible = false;
      releaseMagnetic();
      setCursorMode('default');
      gsap.to([dotEl, ringEl], { opacity: 0, duration: 0.2, ease: 'power2.out' });
    };

    const onPointerDown = () => {
      if (currentMode === 'inspect') {
        gsap.to(ringShapeEl, { scale: 2.25, duration: 0.14, ease: 'power2.out' });
      } else {
        gsap.to(ringShapeEl, { scale: 0.85, duration: 0.14, ease: 'power2.out' });
      }
    };

    const onPointerUp = () => {
      const targetScale =
        currentMode === 'inspect' ? 2.47 : currentMode === 'magnetic' ? 1.65 : 1;
      gsap.to(ringShapeEl, { scale: targetScale, duration: 0.28, ease: 'power3.out' });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveWindow);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerleave', onPointerLeaveWindow);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      releaseMagnetic();
      gsap.killTweensOf([dotEl, ringEl, ringShapeEl, labelEl]);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="kinetic-cursor-layer"
      className="pointer-events-none fixed inset-0 z-[120] hidden lg:block motion-reduce:hidden!"
    >
      {/* Trailing 34px outer ring — morphs to 84px solid #C4161C "INSPECT" circle */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 flex h-[84px] w-[84px] items-center justify-center will-change-transform"
      >
        <div
          ref={ringShapeRef}
          className="h-[34px] w-[34px] rounded-full border border-[#C4161C]/50 will-change-transform"
        />
        <span
          ref={labelRef}
          className="pointer-events-none absolute font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-white will-change-transform"
        >
          INSPECT
        </span>
      </div>

      {/* Crisp 8px #C4161C core dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-2 w-2 rounded-full bg-[#C4161C] will-change-transform"
      />
    </div>
  );
}
