import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { ensureMotionPlugins, scrollToSection } from '../lib/motion';
import { liveMode } from '../lib/shopApi';

export type HeaderAppView = 'story' | 'price-list' | 'founders-story';

interface HeaderProps {
  activeView: HeaderAppView;
  onJumpToConfigurator: () => void;
  onOpenPriceList: () => void;
  onReturnToStory: (targetHash?: string) => void;
}

const NAV_ITEMS = [
  { href: '#opening', label: 'Opening' },
  { href: '#founders', label: 'Our Story' },
  { href: '#collection', label: 'Collection' },
  { href: '#dedication-studio', label: 'Dedication' },
  { href: '#membership', label: 'Red Box Club' },
  { href: '#configurator', label: 'Branches' },
] as const;

export function Header({
  activeView,
  onJumpToConfigurator,
  onOpenPriceList,
  onReturnToStory,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Real orders on: say "Order", not "Demo Order".
  const [shopLive, setShopLive] = useState(false);
  useEffect(() => {
    let alive = true;
    liveMode().then((mode) => alive && setShopLive(mode !== 'off'));
    return () => {
      alive = false;
    };
  }, []);
  const hairlineRef = useRef<HTMLDivElement | null>(null);

  // Living Top Reading Hairline: razor-thin 2px #C4161C bar scaling 0 -> 1 across document scroll
  useEffect(() => {
    if (typeof window === 'undefined' || !hairlineRef.current) return;
    ensureMotionPlugins();

    const bar = hairlineRef.current;
    gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        bar.style.transform = `scaleX(${Math.min(1, Math.max(0, self.progress))})`;
      },
    });

    return () => {
      st.kill();
    };
  }, [activeView]);

  const isSoloPage = activeView !== 'story';

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    if (isSoloPage) {
      onReturnToStory(href);
      return;
    }
    // Wait for the menu to close (and any scroll lock to lift) before measuring,
    // so pinned sections above the target are counted and the link lands on
    // the right section.
    window.setTimeout(() => {
      scrollToSection(href, href === '#opening' ? 0 : -56);
    }, 80);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur-xs">
      {/* Living Top Reading Hairline (2px #C4161C, zero React re-renders) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-black/5"
      >
        <div
          ref={hairlineRef}
          data-testid="living-reading-hairline"
          className="h-full w-full origin-left bg-[#C4161C] will-change-transform"
        />
      </div>

      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-8 lg:px-12">
        {/* Zone 1: Single-line display wordmark */}
        <a
          href="#opening"
          onClick={(e) => handleNavClick(e, '#opening')}
          className="font-display text-xl font-medium tracking-[-0.02em] text-[#111111] whitespace-nowrap shrink-0 transition-colors hover:text-[#C4161C]"
        >
          Mer-Nel’s
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Monograph chapters"
          className="hidden lg:flex items-center gap-5 text-[13px] font-medium tracking-[0.01em] text-[#575754]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#111111] hover:underline underline-offset-4 decoration-[#C4161C]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Magnetic Solo Page CTA / Return to Story + Demo Order + Mobile Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isSoloPage ? (
            <button
              type="button"
              data-cursor="magnetic"
              onClick={() => onReturnToStory()}
              className="hidden sm:inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[2px] border border-black/18 bg-white px-3.5 py-2 text-xs font-medium tracking-[0.02em] text-[#111111] whitespace-nowrap shrink-0 transition-colors hover:border-[#C4161C] hover:text-[#C4161C] will-change-transform"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Story</span>
            </button>
          ) : (
            <button
              type="button"
              data-cursor="magnetic"
              onClick={onOpenPriceList}
              className="hidden sm:inline-flex min-h-[38px] items-center justify-center rounded-[2px] border border-black/18 bg-white px-3.5 py-2 text-xs font-medium tracking-[0.02em] text-[#111111] whitespace-nowrap shrink-0 transition-colors hover:border-[#C4161C] hover:text-[#C4161C] will-change-transform"
            >
              21-Cake Price List
            </button>
          )}

          <button
            type="button"
            data-cursor="magnetic"
            onClick={onJumpToConfigurator}
            data-testid="header-order-cta"
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center rounded-[2px] bg-[#C4161C] px-4 py-2 text-xs font-medium tracking-[0.02em] text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#A51117] will-change-transform"
          >
            {shopLive ? 'Order' : (
              <>
                <span className="sm:hidden">Order</span>
                <span className="hidden sm:inline">Demo Order</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-black/12 text-[#111111] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation disclosure */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile chapters"
          className="border-t border-black/10 bg-white px-4 py-4 lg:hidden"
        >
          <ul className="flex flex-col divide-y divide-black/8">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="flex min-h-[44px] items-center justify-between text-sm font-medium text-[#111111]"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] text-[#575754]">↗</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-3 grid grid-cols-1 gap-2">
            {isSoloPage ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onReturnToStory();
                }}
                className="flex min-h-[44px] w-full items-center justify-center rounded-[2px] border border-black/18 bg-white px-4 py-2.5 text-sm font-medium text-[#111111]"
              >
                ← Return to Story
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPriceList();
                }}
                className="flex min-h-[44px] w-full items-center justify-center rounded-[2px] border border-black/18 bg-white px-4 py-2.5 text-sm font-medium text-[#111111]"
              >
                View Full 21-Cake Price List →
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onJumpToConfigurator();
              }}
              className="flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[#C4161C] px-4 py-2.5 text-sm font-medium text-white"
            >
              {shopLive ? 'Order' : 'Demo Order'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
