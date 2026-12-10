import { useRef } from 'react';
import { PROJECT_ASSETS } from '../data/assets';
import { useScene } from '../lib/motion';
import { BoxAperture } from './motifs/BoxAperture';

/**
 * Reserved Promotional Video Slot — Gallery-Grade Editorial Film Plate
 * 16:9 precision Red-Box Aperture frame with archival ratio registration ticks
 * and crisp static studio poster, curated today and ready to accept video tomorrow.
 */
export function EditorialFilmPlate() {
  const scopeRef = useRef<HTMLElement | null>(null);

  useScene(scopeRef, ({ isMobile, isReduced }, gsap) => {
    if (isReduced) {
      gsap.set(['[data-film-heading-line]', '[data-film-aperture]', '[data-film-img]'], {
        clearProps: 'clipPath,transform',
        opacity: 1,
        yPercent: 0,
        skewY: 0,
        scale: 1,
      });
      return;
    }

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: scopeRef.current,
        start: isMobile ? 'top 90%' : 'top 84%',
        toggleActions: 'play none none none',
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(
      '[data-film-heading-line]',
      { yPercent: 100, skewY: 3, opacity: 0 },
      {
        yPercent: 0,
        skewY: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power4.out',
      },
      0
    )
      .fromTo(
        '[data-film-aperture]',
        { clipPath: 'inset(18% 8% 18% 8%)', opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.92,
          ease: 'power4.out',
        },
        0.08
      )
      .fromTo(
        '[data-film-img]',
        { scale: 1.2 },
        { scale: 1.0, duration: 1.0, ease: 'power3.out' },
        0.08
      );
  });

  return (
    <section
      ref={scopeRef}
      aria-label="Reserved Editorial Film Plate"
      className="relative border-t border-black/10 bg-[#F9F9F7] py-20 text-[#111111] lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8">
          <div>
            <div className="overflow-hidden">
              <p
                data-film-heading-line
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754] will-change-transform"
              >
                Editorial Film Plate · Reserved Feature Slot
              </p>
            </div>
            <h2
              className="mt-2 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-normal leading-[1.1] tracking-[-0.02em] text-[#111111]"
              style={{ textWrap: 'balance' }}
            >
              <span className="block overflow-hidden pb-1">
                <span data-film-heading-line className="block will-change-transform">
                  The Mer-Nel’s Film Monograph
                </span>
              </span>
            </h2>
          </div>
          <p className="font-mono text-xs tabular-nums text-[#575754]">
            Aspect 16:9 · Reserved for Upcoming Promotional Film
          </p>
        </div>

        <BoxAperture tickTone="red" tickSize={16} showGrainOnBorder>
          <div
            data-film-aperture
            className="group relative aspect-video w-full overflow-hidden bg-white will-change-[clip-path,opacity]"
          >
            <img
              data-film-img
              src={PROJECT_ASSETS.opening.openRedBox}
              alt="Static studio poster of an open Mer-Nel’s red cake box reserving the 16:9 editorial film slot"
              width={1600}
              height={900}
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035] will-change-transform"
            />

            {/* Subtle archival 16:9 optical registration ticks + hover aperture bloom */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 border border-black/10 transition-all duration-500 ease-out group-hover:inset-6 group-hover:border-[#C4161C]/55 sm:inset-8 sm:group-hover:inset-10"
            >
              <span className="absolute top-2.5 left-3 font-mono text-[10px] tracking-[0.14em] uppercase text-[#575754] bg-white/88 px-2 py-0.5">
                16:9 · Studio Plate
              </span>
              <span className="absolute top-2.5 right-3 font-mono text-[10px] tracking-[0.14em] uppercase text-[#C4161C] bg-white/88 px-2 py-0.5">
                Film Slot Reserved
              </span>
              <span className="absolute bottom-2.5 left-3 font-mono text-[10px] tracking-[0.12em] text-[#575754] bg-white/88 px-2 py-0.5">
                Los Baños, Laguna
              </span>
              <span className="absolute bottom-2.5 right-3 font-mono text-[10px] tracking-[0.12em] tabular-nums text-[#575754] bg-white/88 px-2 py-0.5">
                00:00:00
              </span>
            </div>
          </div>
        </BoxAperture>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#575754]">
          <p className="max-w-xl">
            This 16:9 Red-Box Aperture plate is intentionally reserved for the upcoming
            Mer-Nel’s promotional film without disrupting the monograph layout.
          </p>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#111111]">
            Ready for Feature Reel
          </span>
        </div>
      </div>
    </section>
  );
}
