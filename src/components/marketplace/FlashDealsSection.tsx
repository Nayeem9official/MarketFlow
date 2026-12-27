import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Zap } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';
import { formatBDT, toBengaliDigits } from '../../utils/format';
import { SmartImage, StarRating } from '../ui/Primitives';

interface FlashDealsSectionProps {
  onOpenProduct: (product: Product) => void;
}

// 5h 42m 18s initial demo countdown (resets cleanly if it hits 0)
const INITIAL_COUNTDOWN_SECONDS = 5 * 3600 + 42 * 60 + 18;

export const FlashDealsSection: React.FC<FlashDealsSectionProps> = ({ onOpenProduct }) => {
  const { lang, t, products, stores, addToCart } = useStore();
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_COUNTDOWN_SECONDS);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : INITIAL_COUNTDOWN_SECONDS));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const fmtUnit = (u: string) => (lang === 'bn' ? toBengaliDigits(u) : u);

  const activeStoreIds = useMemo(
    () => new Set(stores.filter((s) => s.status === 'active').map((s) => s.id)),
    [stores]
  );

  const dealProducts = useMemo(() => {
    const available = products.filter((p) => activeStoreIds.has(p.storeId) && p.stock > 0);
    const discounted = available.filter(
      (p) => p.compareAtPrice && p.compareAtPrice > p.price
    );
    const filler = available.filter(
      (p) => !(p.compareAtPrice && p.compareAtPrice > p.price)
    );
    return [...discounted, ...filler].slice(0, 8);
  }, [activeStoreIds, products]);

  if (dealProducts.length === 0) return null;

  const scrollShelf = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = direction === 'right' ? 320 : -320;
    el.scrollBy({ left: distance, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
        {/* Header bar with live countdown */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b1528] text-blue-300">
                <Zap className="h-4 w-4 fill-blue-300" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold leading-tight tracking-tight text-[#0b1528] sm:text-xl">
                  {t.flashDeals.heading}
                </h2>
                <p className="hidden text-xs text-slate-500 sm:block">
                  {t.flashDeals.subheading}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2" aria-live="off">
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                {t.flashDeals.endsIn}
              </span>
              <div className="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums">
                <span className="rounded-md bg-[#0b1528] px-2 py-1 text-white">
                  {fmtUnit(hours)}
                </span>
                <span className="text-slate-400">:</span>
                <span className="rounded-md bg-[#0b1528] px-2 py-1 text-white">
                  {fmtUnit(minutes)}
                </span>
                <span className="text-slate-400">:</span>
                <span className="rounded-md bg-[#1d4ed8] px-2 py-1 text-white">
                  {fmtUnit(seconds)}
                </span>
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollShelf('left')}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-[#0b1528]"
              aria-label={t.hero.prevBanner}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollShelf('right')}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-[#0b1528]"
              aria-label={t.hero.nextBanner}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Horizontal scrollable product shelf */}
        <div
          ref={scrollerRef}
          className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 sm:mt-5 sm:gap-4"
        >
          {dealProducts.map((product) => {
            const hasDiscount =
              typeof product.compareAtPrice === 'number' &&
              product.compareAtPrice > product.price;
            const discountPct = hasDiscount
              ? Math.round(
                  ((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100
                )
              : 0;
            const store = stores.find((s) => s.id === product.storeId);

            return (
              <article
                key={product.id}
                className="group flex w-[168px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:border-slate-300 hover:shadow-md sm:w-[228px]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                    aria-label={product.name[lang]}
                  >
                    <SmartImage
                      src={product.images[0]}
                      alt={product.name[lang]}
                      fallbackTitle={product.name[lang]}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                  {hasDiscount && (
                    <span className="absolute top-2 left-2 rounded-md bg-[#1d4ed8] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs tabular-nums">
                      -{fmtUnit(String(discountPct))}%
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
                  <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500">
                    <span className="truncate">{store?.name[lang]}</span>
                    <StarRating rating={product.rating} />
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="mt-1 line-clamp-2 text-left text-xs font-semibold leading-snug text-[#0b1528] transition-colors hover:text-[#1d4ed8] sm:text-sm"
                  >
                    {product.name[lang]}
                  </button>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
                    <div className="flex min-w-0 flex-col">
                      <span className="font-mono text-sm font-bold text-[#0b1528] tabular-nums sm:text-[15px]">
                        {formatBDT(product.price, lang)}
                      </span>
                      {hasDiscount && (
                        <span className="font-mono text-[11px] text-slate-400 line-through tabular-nums">
                          {formatBDT(product.compareAtPrice!, lang)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(product.id, 1, product.variant?.options[0])}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0b1528] text-white transition-colors hover:bg-[#1d4ed8]"
                      aria-label={`${t.catalog.addToBag}: ${product.name[lang]}`}
                      title={t.catalog.addToBag}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
