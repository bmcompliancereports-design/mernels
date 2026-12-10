import { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { PERSISTENT_ATTRIBUTION } from '../data/assets';
import type { CakePlateItem } from '../data/catalog';
import { formatPhpPrice } from '../lib/catalogLogic';
import { CakeStudyPlate } from './CakeStudyPlate';
import { BoxAperture } from './motifs/BoxAperture';
import { MakilingRidgeline } from './motifs/MakilingRidgeline';

interface CakeQuickViewModalProps {
  cake: CakePlateItem | null;
  onClose: () => void;
  onSelectForDemoOrder: (cake: CakePlateItem, sizeOrVariant?: string) => void;
}

export function CakeQuickViewModal({
  cake,
  onClose,
  onSelectForDemoOrder,
}: CakeQuickViewModalProps) {
  useEffect(() => {
    if (!cake) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cake, onClose]);

  if (!cake) return null;

  const formattedPrice = formatPhpPrice(cake.pricePhp, cake.priceLabel);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-cake-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2px] border border-black/15 bg-white text-[#111111]">
        {/* Header bar */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]">
            <span className="tabular-nums">Plate {cake.index} / 21</span>
            <span aria-hidden="true">·</span>
            <span>{cake.category}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${cake.name} details`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-black/12 text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <BoxAperture tickTone="red" tickSize={12}>
              <div className="relative aspect-square w-full bg-white flex items-center justify-center overflow-hidden">
                <MakilingRidgeline
                  className="absolute inset-x-0 bottom-2 w-full"
                  opacity={0.12}
                  showSecondaryContours={false}
                />
                <CakeStudyPlate cake={cake} priority />
              </div>
            </BoxAperture>
          </div>

          <div className="flex flex-col justify-between md:col-span-6">
            <div>
              <h3
                id="quick-view-cake-title"
                className="font-display text-3xl font-normal leading-[1.12] tracking-[-0.02em] text-[#111111]"
                style={{ textWrap: 'balance' }}
              >
                {cake.name}
              </h3>

              <p className="mt-4 text-[15px] leading-[1.68] text-[#575754]">
                {cake.editorialNote}
              </p>

              {/* Specifications definition list */}
              <dl className="mt-6 divide-y divide-black/10 border-y border-black/10 text-sm">
                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-xs font-mono uppercase tracking-[0.08em] text-[#575754]">
                    Format
                  </dt>
                  <dd className="font-medium tabular-nums text-[#111111]">
                    {cake.sizeLabel}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-xs font-mono uppercase tracking-[0.08em] text-[#575754]">
                    Counter Price
                  </dt>
                  <dd
                    className={`font-mono text-xs tabular-nums ${
                      formattedPrice ? 'font-medium text-[#C4161C]' : 'text-[#575754]'
                    }`}
                  >
                    {formattedPrice ?? 'Inquire / Seasonal'}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-xs font-mono uppercase tracking-[0.08em] text-[#575754]">
                    Storage Note
                  </dt>
                  <dd className="font-mono text-xs text-[#111111]">KEEP REFRIGERATED</dd>
                </div>
              </dl>

              {cake.variants && cake.variants.length > 0 && (
                <div className="mt-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#575754]">
                    Documented Variants
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#111111]">
                    {cake.variants.join(' · ')}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8">
              <button
                type="button"
                data-cursor="magnetic"
                onClick={() => {
                  onSelectForDemoOrder(cake, cake.availableSizes[0]);
                  onClose();
                }}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#C4161C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#A51117] will-change-transform"
              >
                <span>Configure Demo Pickup</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-3 text-[11px] text-[#575754]">
                Demonstration preview only · {PERSISTENT_ATTRIBUTION}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
