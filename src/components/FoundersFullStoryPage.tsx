import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PERSISTENT_ATTRIBUTION } from '../data/assets';
import { FoundersStoryMonograph } from './FoundersStoryMonograph';

interface FoundersFullStoryPageProps {
  onReturnToStory: () => void;
  onOpenPriceList: () => void;
}

/**
 * Dedicated SOLO PAGE 2 (#founders-story):
 * Full Documentary Article of Founders Merle Mendoza Balicao & Nelson Balicao,
 * Animated Black-Blazer Split-Shutter Diptych Hero, Scroll-Illuminated Essay,
 * and 4 Verified Published Sources — cleanly separated from the main scroll flow.
 */
export function FoundersFullStoryPage({
  onReturnToStory,
  onOpenPriceList,
}: FoundersFullStoryPageProps) {
  return (
    <div
      data-testid="founders-full-story-page"
      className="min-h-screen bg-white pt-14 text-[#111111]"
    >
      {/* Top Solo Page Return Bar */}
      <div className="border-b border-black/10 bg-[#F9F9F7]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
          <button
            type="button"
            data-testid="founders-solo-return-btn"
            data-cursor="magnetic"
            onClick={onReturnToStory}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-[2px] border border-black/16 bg-white px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C] will-change-transform"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to Story</span>
          </button>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754]">
              Solo Documentary Edition · 1971 — Present
            </span>
            <button
              type="button"
              data-cursor="magnetic"
              onClick={onOpenPriceList}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-black/14 bg-white px-3.5 py-1.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
            >
              <span>Full 21-Cake Price List</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Full Documentary Monograph Content */}
      <FoundersStoryMonograph />

      {/* Solo Page Bottom Return & Permanent Attribution Bar */}
      <footer className="border-t border-black/12 bg-[#F9F9F7]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <div>
            <p className="text-xs font-medium text-[#111111]">{PERSISTENT_ATTRIBUTION}</p>
            <p className="mt-1 text-xs text-[#575754]">
              Verified historical biography of founders Merle Mendoza Balicao and Nelson Balicao,
              Los Baños, Laguna.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-cursor="magnetic"
              onClick={onOpenPriceList}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-black/16 bg-white px-4 py-2.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
            >
              <span>21-Cake Price List</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-cursor="magnetic"
              onClick={onReturnToStory}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#111111] px-5 py-2.5 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#C4161C] will-change-transform"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Story</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
