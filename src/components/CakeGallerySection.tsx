import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import type { CakePlateItem } from '../data/catalog';
import { ensureMotionPlugins, scheduleScrollRefresh } from '../lib/motion';

/**
 * THE 21 CAKES — a pinned horizontal gallery.
 * The page holds while the reader scrolls; the cake plates travel sideways,
 * each cake turning gently on its plate as it crosses the centre.
 * Shows nine signature cakes, then hands off to the full 21-cake price list.
 */

const FEATURED_IDS = [
  'heart-choco-delight-8-inch',
  'medium-classic-floral-heart-6-inch',
  'classic-floral-round-8-inch',
  'rectangle-classic-9x13-inch',
  'round-black-forest-8-inch',
  'round-choco-rhumballs-8-inch',
  'lavender-ube-cake',
  'chocolate-roll-with-yema',
  'round-mango-yema-8-inch',
];

interface Props {
  cakes: CakePlateItem[];
  onInspectCake: (cake: CakePlateItem) => void;
  onSelectForDemoOrder: (cake: CakePlateItem, variant?: string) => void;
  onOpenPriceList: () => void;
}

export function CakeGallerySection({ cakes, onInspectCake, onSelectForDemoOrder, onOpenPriceList }: Props) {
  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);

  const featured = FEATURED_IDS.map((id) => cakes.find((c) => c.id === id)).filter(
    (c): c is CakePlateItem => Boolean(c),
  );

  useGSAP(
    () => {
      ensureMotionPlugins();
      const stage = stageRef.current;
      const track = trackRef.current;
      if (!stage || !track) return;

      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const move = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (countRef.current) {
              const n = Math.min(featured.length, Math.max(1, Math.round(self.progress * (featured.length - 1)) + 1));
              countRef.current.textContent = String(n).padStart(2, '0');
            }
          },
        },
      });

      gsap.utils.toArray<HTMLElement>('[data-cake-card]', track).forEach((card) => {
        const img = card.querySelector('[data-cake-img]');
        const meta = card.querySelectorAll('[data-cake-meta]');
        if (img) {
          gsap.fromTo(
            img,
            { rotate: -14, scale: 0.78, yPercent: 8 },
            {
              rotate: 10,
              scale: 1,
              yPercent: -4,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: move,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          );
        }
        gsap.fromTo(
          meta,
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              containerAnimation: move,
              start: 'left 85%',
              end: 'left 45%',
              scrub: true,
            },
          },
        );
      });

      track.querySelectorAll('img').forEach((im) => {
        if (!im.complete) im.addEventListener('load', () => scheduleScrollRefresh(160), { once: true });
      });
    },
    { scope: rootRef, dependencies: [featured.length] },
  );

  return (
    <section ref={rootRef} id="collection" aria-label="The 21 cakes of Mer-Nel’s" className="relative bg-[#F9F9F7]">
      <div ref={stageRef} className="relative h-[100svh] overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-[56px] z-20 flex items-center justify-between border-b border-black/12 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#4A4A47] sm:px-8 lg:px-12">
          <span>Chapter 08 · The Collection</span>
          <span>
            <span ref={countRef} className="tabular-nums text-[#111111]">01</span> / {String(featured.length).padStart(2, '0')} signatures
          </span>
        </div>

        <div ref={trackRef} className="flex h-full w-max items-stretch gap-4 pt-[100px] pb-8 pl-5 sm:gap-6 sm:pl-8 lg:gap-8 lg:pt-[112px] lg:pb-12 lg:pl-12">
          {/* intro panel */}
          <div className="flex w-[82vw] max-w-[560px] shrink-0 flex-col justify-end pr-4 pb-4 sm:w-[60vw] lg:w-[34vw]">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#B3141A]">Since 1980 · Los Baños</p>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,9vw,6.2rem)] leading-[0.92] font-normal tracking-[-0.045em] text-[#111111]">
              Every celebration has a <em className="text-[#C4161C]">cake</em>.
            </h2>
            <p className="mt-5 max-w-[28rem] text-[15px] leading-[1.6] text-[#4A4A47]">
              Twenty-one cakes, from the heart that started it all to the nine-flavour Yema series. Keep scrolling — they come to you.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#111111]">
              Scroll <ArrowRight size={14} aria-hidden="true" />
            </span>
          </div>

          {featured.map((cake, i) => (
            <article
              key={cake.id}
              data-cake-card
              className="group relative flex w-[74vw] max-w-[440px] shrink-0 flex-col border border-black/10 bg-white sm:w-[46vw] lg:w-[28vw]"
            >
              <div className="flex items-center justify-between border-b border-black/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#4A4A47]">
                <span>Plate {String(i + 1).padStart(2, '0')}</span>
                <span className="truncate pl-3">{cake.category}</span>
              </div>
              <button
                type="button"
                onClick={() => onInspectCake(cake)}
                aria-label={`Inspect ${cake.name}`}
                className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,#FFFFFF_0%,#F3F1EC_70%)] p-6"
              >
                {cake.photoSrc ? (
                  <img
                    data-cake-img
                    src={cake.photoSrc}
                    alt={cake.photoAlt ?? cake.name}
                    className="max-h-full w-full object-contain drop-shadow-[0_28px_30px_rgba(0,0,0,0.22)] will-change-transform"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="font-display text-2xl text-[#111111]">{cake.name}</span>
                )}
              </button>
              <div className="flex flex-col gap-2 border-t border-black/10 px-4 py-4">
                <h3 data-cake-meta className="font-display text-[22px] leading-tight tracking-[-0.02em] text-[#111111] [overflow-wrap:anywhere]">
                  {cake.name}
                </h3>
                <p data-cake-meta className="line-clamp-2 text-[13px] leading-[1.5] text-[#4A4A47]">
                  {cake.editorialNote}
                </p>
                <div data-cake-meta className="mt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectCake(cake)}
                    className="min-h-[44px] flex-1 rounded-[2px] border border-black/18 px-3 text-[12px] font-medium text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectForDemoOrder(cake, cake.availableSizes[0])}
                    className="min-h-[44px] flex-1 rounded-[2px] bg-[#C4161C] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#A51117]"
                  >
                    Demo order
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* outro panel */}
          <div className="flex w-[74vw] max-w-[440px] shrink-0 flex-col justify-center bg-[#C4161C] p-8 text-white sm:w-[46vw] lg:w-[28vw]">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/90">The complete counter</p>
            <p className="mt-4 font-display text-[clamp(2.4rem,6vw,4rem)] leading-[0.95] tracking-[-0.04em]">
              All 21 cakes, every size.
            </p>
            <button
              type="button"
              onClick={onOpenPriceList}
              className="mt-8 inline-flex min-h-[48px] w-fit items-center gap-2 rounded-[2px] bg-white px-5 text-[13px] font-medium text-[#A51117] transition-transform hover:-translate-y-0.5"
            >
              Open the price list <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="w-5 shrink-0 sm:w-8 lg:w-12" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
