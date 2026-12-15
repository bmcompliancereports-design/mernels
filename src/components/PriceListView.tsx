import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import { PERSISTENT_ATTRIBUTION } from '../data/assets';
import {
  CAKE_CATEGORIES,
  QUICK_SIZE_LEGEND,
  type CakeCategory,
  type CakePlateItem,
} from '../data/catalog';
import { filterCatalog, formatPhpPrice, formatPriceListCell } from '../lib/catalogLogic';
import { clamp } from '../lib/choreography';
import { CakeStudyPlate } from './CakeStudyPlate';
import { GoogleDriveSyncBar, type DriveSyncState } from './GoogleDriveSyncBar';
import { BoxAperture, CardstockGrain } from './motifs/BoxAperture';

interface PriceListViewProps {
  cakes: readonly CakePlateItem[];
  driveSyncState: DriveSyncState;
  onDriveSignInAndSync: () => void;
  onDriveResync: () => void;
  onDriveSignOut: () => void;
  onReturnToStory: () => void;
  onCustomizeCake: (cake: CakePlateItem, variant?: string) => void;
}

/**
 * Dedicated Swiss Editorial "Full 21-Cake Price List" view (#price-list).
 * Features live search, category tabs, quick size legend, tabular pricing,
 * desktop cursor-following framed preview with velocity rotation, and permanent attribution.
 */
export function PriceListView({
  cakes,
  driveSyncState,
  onDriveSignInAndSync,
  onDriveResync,
  onDriveSignOut,
  onReturnToStory,
  onCustomizeCake,
}: PriceListViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | CakeCategory>('All');
  const [hoveredCake, setHoveredCake] = useState<CakePlateItem | null>(null);

  const previewRef = useRef<HTMLDivElement | null>(null);
  const previewXQuick = useRef<((val: number) => gsap.core.Tween) | null>(null);
  const previewYQuick = useRef<((val: number) => gsap.core.Tween) | null>(null);
  const previewRotQuick = useRef<((val: number) => gsap.core.Tween) | null>(null);
  const lastPointerX = useRef<number | null>(null);
  const rotResetTimer = useRef<number | null>(null);
  const supportsHoverPreview = useRef(false);

  const filteredCakes = useMemo(
    () => filterCatalog(cakes, activeCategory, searchQuery),
    [cakes, activeCategory, searchQuery]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !previewRef.current) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    supportsHoverPreview.current = fine && !reduced;

    if (!supportsHoverPreview.current) return;

    const el = previewRef.current;
    gsap.set(el, { opacity: 0, scale: 0.9, rotation: 0 });
    previewXQuick.current = gsap.quickTo(el, 'x', { duration: 0.34, ease: 'power3.out' });
    previewYQuick.current = gsap.quickTo(el, 'y', { duration: 0.34, ease: 'power3.out' });
    previewRotQuick.current = gsap.quickTo(el, 'rotation', {
      duration: 0.45,
      ease: 'power3.out',
    });

    return () => {
      if (rotResetTimer.current !== null) window.clearTimeout(rotResetTimer.current);
      gsap.killTweensOf(el);
    };
  }, []);

  useEffect(() => {
    const el = previewRef.current;
    if (!el || !supportsHoverPreview.current) return;

    if (hoveredCake) {
      gsap.to(el, {
        opacity: 1,
        scale: 1,
        duration: 0.28,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    } else {
      gsap.to(el, {
        opacity: 0,
        scale: 0.9,
        rotation: 0,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }, [hoveredCake]);

  const handleTablePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!supportsHoverPreview.current) return;

    const previewW = 264;
    const previewH = 290;
    const pad = 28;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Keep the card clear of the cake names on the left: while the pointer is
    // over the left part of a row, dock the card on the right side of the
    // screen; over the right part, show it just left of the pointer.
    const dockX = vw - previewW - 32;
    let targetX = e.clientX < vw * 0.62 ? Math.max(e.clientX + pad, Math.min(dockX, vw * 0.62)) : e.clientX - previewW - pad;
    targetX = clamp(targetX, 16, dockX);
    const targetY = clamp(e.clientY - previewH / 2, 72, Math.max(72, vh - previewH - 20));

    previewXQuick.current?.(targetX);
    previewYQuick.current?.(targetY);

    if (lastPointerX.current !== null) {
      const dx = e.clientX - lastPointerX.current;
      const velocityRot = clamp(dx * 0.22, -6.5, 6.5);
      previewRotQuick.current?.(velocityRot);
      if (rotResetTimer.current !== null) window.clearTimeout(rotResetTimer.current);
      rotResetTimer.current = window.setTimeout(() => {
        previewRotQuick.current?.(0);
      }, 110);
    }
    lastPointerX.current = e.clientX;
  }, []);

  return (
    <div
      data-testid="price-list-view"
      className="min-h-screen bg-white pt-14 text-[#111111]"
    >
      {/* Top Swiss Editorial Index Header */}
      <section className="border-b border-black/10 bg-[#F9F9F7] py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              data-cursor="magnetic"
              onClick={onReturnToStory}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[2px] border border-black/16 bg-white px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C] will-change-transform"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Story</span>
            </button>

            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754]">
              Los Baños, Laguna · 21 Documented Cakes
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4161C]">
                Complete Counter Index · Swiss Editorial Menu
              </p>
              <h1 className="mt-3 font-display text-[clamp(2.35rem,5vw,4.5rem)] font-normal leading-[1.03] tracking-[-0.03em] text-[#111111]">
                Full 21-Cake Price List
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm leading-[1.68] text-[#575754]">
                Structured counter directory covering all twenty-one Mer-Nel’s Cake House formats.
                Verified Philippine Peso figures appear strictly where documented; unverified
                items are marked <span className="font-medium text-[#111111]">Inquire / Seasonal</span>.
              </p>
            </div>
          </div>

          {/* Quick Size Reference Legend */}
          <div className="mt-10 border-t border-black/10 pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
              Quick Size Reference Legend
            </p>
            <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {QUICK_SIZE_LEGEND.map((item) => (
                <div
                  key={item.format}
                  className="border border-black/10 bg-white px-3.5 py-2.5"
                >
                  <dt className="font-mono text-xs font-medium tabular-nums text-[#111111]">
                    {item.format}
                  </dt>
                  <dd className="mt-0.5 text-[11px] leading-snug text-[#575754]">{item.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Main Directory Controls + Tabular Index */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          {/* Google Drive Sync Bar: builder tool, local development only */}
          {import.meta.env.DEV && (
            <GoogleDriveSyncBar
              syncState={driveSyncState}
              onSignInAndSync={onDriveSignInAndSync}
              onResync={onDriveResync}
              onSignOut={onDriveSignOut}
              compact
            />
          )}

          {/* Search + Category Filter Bar */}
          <div className="mt-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <label htmlFor="price-list-search" className="sr-only">
                Search all 21 Mer-Nel’s cakes
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#575754]"
                aria-hidden="true"
              />
              <input
                id="price-list-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by cake name, flavor, or size…"
                className="min-h-[44px] w-full rounded-[2px] border border-black/18 bg-white py-2.5 pr-9 pl-10 text-sm text-[#111111] placeholder:text-[#575754]/70 focus:border-[#C4161C]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear cake search"
                  className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#575754] hover:text-[#111111]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Filter price list by category"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CAKE_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-[38px] rounded-[2px] border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'border-[#C4161C] bg-[#C4161C] text-white'
                        : 'border-black/14 bg-white text-[#111111] hover:border-[#C4161C] hover:text-[#C4161C]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Red cardstock hairline */}
          <div className="relative mt-6 h-1 w-full overflow-hidden bg-[#C4161C]">
            <CardstockGrain opacity={0.04} />
          </div>

          <div className="mt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.1em] text-[#575754]">
            <span aria-live="polite" className="tabular-nums">
              {filteredCakes.length} of {cakes.length} Cakes Listed
            </span>
            <span className="hidden lg:inline">Hover any row to preview plate</span>
          </div>

          {/* Swiss Editorial Tabular Index */}
          <div
            onPointerMove={handleTablePointerMove}
            onPointerLeave={() => setHoveredCake(null)}
            className="mt-4 border-t border-black/15"
          >
            {/* Desktop column headers */}
            <div className="hidden grid-cols-12 items-center gap-4 border-b border-black/15 bg-[#F9F9F7] px-3 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754] lg:grid">
              <div className="col-span-1">No.</div>
              <div className="col-span-5">Cake &amp; Notes</div>
              <div className="col-span-2">Verified Sizes</div>
              <div className="col-span-2 text-right">Counter Price</div>
              <div className="col-span-2 text-right">Demo Order</div>
            </div>

            {filteredCakes.length === 0 ? (
              <div className="border-b border-black/10 py-16 text-center">
                <p className="font-display text-xl text-[#111111]">
                  No cakes match “{searchQuery}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('All');
                  }}
                  className="mt-4 inline-flex min-h-[40px] items-center rounded-[2px] border border-black/15 px-4 py-2 text-xs font-medium text-[#111111] hover:border-[#C4161C] hover:text-[#C4161C]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-black/10">
                {filteredCakes.map((cake) => {
                  const hasVerifiedPrice = Boolean(formatPhpPrice(cake.pricePhp, cake.priceLabel));
                  const priceCell = formatPriceListCell(cake.pricePhp, cake.priceLabel);

                  return (
                    <li
                      key={cake.id}
                      data-testid="price-list-row"
                      onPointerEnter={() => setHoveredCake(cake)}
                      className="group grid grid-cols-1 items-center gap-4 px-2 py-5 transition-colors hover:bg-[#F9F9F7] sm:px-3 lg:grid-cols-12"
                    >
                      {/* Index */}
                      <div className="hidden font-mono text-xs tabular-nums text-[#575754] lg:col-span-1 lg:block">
                        {cake.index}
                      </div>

                      {/* Thumbnail + Full Name + Description */}
                      <div className="flex items-start gap-4 lg:col-span-5 lg:items-center">
                        <div className="h-14 w-14 shrink-0 overflow-hidden border border-black/10 bg-white">
                          <CakeStudyPlate cake={cake} compact />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] tabular-nums text-[#575754] lg:hidden">
                              {cake.index} ·
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#C4161C]">
                              {cake.category}
                            </span>
                          </div>
                          <h2 className="mt-0.5 font-display text-lg font-normal leading-snug text-[#111111] transition-colors group-hover:text-[#C4161C] sm:text-xl">
                            {cake.name}
                          </h2>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#575754]">
                            {cake.editorialNote}
                          </p>
                        </div>
                      </div>

                      {/* Verified Sizes */}
                      <div className="flex items-center justify-between gap-2 lg:col-span-2 lg:block">
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#575754] lg:hidden">
                          Sizes
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[#111111]">
                          {cake.sizeLabel}
                        </span>
                      </div>

                      {/* Price in tabular-nums */}
                      <div className="flex items-center justify-between gap-2 lg:col-span-2 lg:justify-end">
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#575754] lg:hidden">
                          Price
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            hasVerifiedPrice
                              ? 'font-medium text-[#C4161C]'
                              : 'text-[#575754]'
                          }`}
                        >
                          {priceCell}
                        </span>
                      </div>

                      {/* Action button */}
                      <div className="lg:col-span-2 lg:flex lg:justify-end">
                        <button
                          type="button"
                          data-cursor="magnetic"
                          onClick={() => onCustomizeCake(cake, cake.availableSizes[0])}
                          className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-[2px] border border-black/18 bg-white px-3.5 py-2 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:border-[#C4161C] hover:bg-[#C4161C] hover:text-white lg:w-auto will-change-transform"
                        >
                          <span>Customize / Order Demo</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Footer attribution & return bar */}
          <footer className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-black/12 pt-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium text-[#111111]">{PERSISTENT_ATTRIBUTION}</p>
              <p className="mt-1 text-xs text-[#575754]">
                Counter availability and daily pricing are confirmed directly at Mer-Nel’s Cake
                House, Los Baños, Laguna.
              </p>
            </div>
            <button
              type="button"
              data-cursor="magnetic"
              onClick={onReturnToStory}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#111111] px-5 py-2.5 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#C4161C] will-change-transform"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Story</span>
            </button>
          </footer>
        </div>
      </section>

      {/* Desktop Hover-Image Reveal: Floating framed preview gliding beside cursor with velocity rotation */}
      <div
        ref={previewRef}
        aria-hidden="true"
        data-testid="price-list-hover-preview"
        className="pointer-events-none fixed top-0 left-0 z-[95] hidden w-[264px] bg-white shadow-2xl shadow-black/15 lg:block motion-reduce:hidden! will-change-transform"
      >
        {hoveredCake && (
          <BoxAperture tickTone="red" tickSize={11} showGrainOnBorder>
            <div className="bg-white">
              <div className="aspect-square w-full overflow-hidden bg-white">
                <CakeStudyPlate cake={hoveredCake} priority />
              </div>
              <div className="border-t border-black/10 bg-[#F9F9F7] px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4161C] tabular-nums">
                  Plate {hoveredCake.index} · {hoveredCake.sizeLabel}
                </p>
                <p className="mt-0.5 truncate font-display text-sm text-[#111111]">
                  {hoveredCake.name}
                </p>
              </div>
            </div>
          </BoxAperture>
        )}
      </div>
    </div>
  );
}
