import { useRef } from 'react';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { PERSISTENT_ATTRIBUTION, UNIFIED_THEME_STATEMENT } from '../data/assets';
import { useScene } from '../lib/motion';
import { CardstockGrain } from './motifs/BoxAperture';
import { IcingFlowerMotif } from './motifs/IcingFlowerMotif';
import { MakilingRidgeline } from './motifs/MakilingRidgeline';

interface PickupClosingSectionProps {
  onOpenPriceList: () => void;
  onOpenFoundersStory: () => void;
}

/**
 * Minimalist Archival Closing Folio (#closing):
 * Eliminates duplicate pickup section — closes the monograph cleanly with
 * "Every Celebration Has a Name · Los Baños, Laguna · Est. 1996",
 * animated full-width Mount Makiling ridgeline sign-off, direct magnetic links
 * to both Solo Pages (#price-list and #founders-story), and permanent G. Studio attribution.
 */
export function PickupClosingSection({
  onOpenPriceList,
  onOpenFoundersStory,
}: PickupClosingSectionProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const footerRidgePathRef = useRef<SVGPathElement | null>(null);

  useScene(scopeRef, ({ isMobile, isReduced }, gsap) => {
    const ridgePath = footerRidgePathRef.current;

    if (isReduced) {
      gsap.set('[data-closing-heading-line]', {
        clearProps: 'transform',
        yPercent: 0,
        skewY: 0,
        opacity: 1,
      });
      if (ridgePath) {
        ridgePath.style.strokeDasharray = 'none';
        ridgePath.style.strokeDashoffset = '0';
      }
      return;
    }

    gsap.fromTo(
      '[data-closing-heading-line]',
      { yPercent: 100, skewY: 3, opacity: 0 },
      {
        yPercent: 0,
        skewY: 0,
        opacity: 1,
        duration: 0.88,
        stagger: 0.08,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: '#closing',
          start: isMobile ? 'top 90%' : 'top 84%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      }
    );

    if (ridgePath && typeof ridgePath.getTotalLength === 'function') {
      const len = ridgePath.getTotalLength();
      gsap.set(ridgePath, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(ridgePath, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '[data-closing-ridgeline]',
          start: 'top 94%',
          end: 'bottom 70%',
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
    }
  });

  return (
    <div ref={scopeRef}>
      <footer
        id="closing"
        data-testid="closing-monograph-footer"
        className="relative overflow-hidden bg-[#1E1310] text-white"
      >
        <CardstockGrain opacity={0.032} />

        {/* Razor-thin signature crimson top hairline */}
        <div aria-hidden="true" className="h-[3px] w-full bg-[#C4161C]" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 pt-20 pb-12 sm:px-8 lg:px-12 lg:pt-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="mb-6 flex items-center gap-4">
                <IcingFlowerMotif size={52} strokeColor="#C4161C" strokeWidth={1.1} />
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/70">
                  Los Baños, Laguna · Est. 1996
                </p>
              </div>

              <h2
                className="font-display text-[clamp(2.35rem,4.8vw,4.35rem)] font-normal leading-[1.04] tracking-[-0.025em] text-white"
                style={{ textWrap: 'balance' }}
              >
                <span className="block overflow-hidden pb-1">
                  <span data-closing-heading-line className="block will-change-transform">
                    Mer-Nel’s Cake House
                  </span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span
                    data-closing-heading-line
                    className="block font-normal italic text-white/85 will-change-transform"
                  >
                    Home of the Chocolate Cakes
                  </span>
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-[1.7] text-white/70">
                {UNIFIED_THEME_STATEMENT}
              </p>
            </div>

            {/* Direct Magnetic Solo-Page Portals + Return to Opening */}
            <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/55">
                Standalone Monograph Editions
              </p>

              <button
                type="button"
                data-testid="closing-open-price-list-btn"
                data-cursor="magnetic"
                onClick={onOpenPriceList}
                className="inline-flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[2px] border border-white/25 bg-white/5 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#C4161C] hover:bg-[#C4161C] sm:w-auto will-change-transform"
              >
                <span>Full 21-Cake Price List</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="closing-open-founders-story-btn"
                data-cursor="magnetic"
                onClick={onOpenFoundersStory}
                className="inline-flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[2px] border border-white/25 bg-white/5 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#C4161C] hover:bg-[#C4161C] sm:w-auto will-change-transform"
              >
                <span>Founders Full Documentary &amp; Sources</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <a
                href="#opening"
                data-cursor="magnetic"
                className="mt-2 inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-white/18 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-white/80 transition-colors hover:border-white hover:text-white"
              >
                <span>Return to Opening</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Animated Full-Width Mount Makiling Ridgeline Sign-Off */}
          <div data-closing-ridgeline className="mt-16 opacity-90">
            <MakilingRidgeline
              pathRef={footerRidgePathRef}
              strokeColor="#C4161C"
              strokeWidth={1.35}
              opacity={0.9}
              showSecondaryContours={true}
            />
          </div>

          {/* Required Persistent Attribution */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/80">
            <p className="font-medium text-white">{PERSISTENT_ATTRIBUTION}</p>
            <p className="font-mono text-[11px] tabular-nums text-white/60">
              KEEP REFRIGERATED · 14°10′N · 121°14′E · Los Baños, Laguna
            </p>
          </div>
          <p data-testid="opening-visual-disclosure" className="mt-3 text-[10px] leading-snug text-white/45">
            Opening visual: AI-generated concept, to be replaced with original footage.
          </p>
        </div>
      </footer>
    </div>
  );
}
