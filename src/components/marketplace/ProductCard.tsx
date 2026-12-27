import React from 'react';
import { Heart, Plus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product, Store } from '../../types';
import { formatBDT, toBengaliDigits } from '../../utils/format';
import { SmartImage, StarRating } from '../ui/Primitives';

interface ProductCardProps {
  product: Product;
  store?: Store;
  onOpenDetail: (product: Product) => void;
  onOpenStore?: (storeId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  store,
  onOpenDetail,
  onOpenStore,
}) => {
  const { lang, t, wishlist, toggleWishlist, addToCart } = useStore();
  const isSaved = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= product.lowStockThreshold;
  const hasDiscount =
    typeof product.compareAtPrice === 'number' && product.compareAtPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;
  const discountLabel = lang === 'bn' ? toBengaliDigits(String(discountPct)) : String(discountPct);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      {/* Image area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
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

        {/* Discount percentage badge */}
        {hasDiscount && (
          <span className="absolute top-2 left-2 rounded-md bg-[#1d4ed8] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs tabular-nums sm:top-3 sm:left-3 sm:px-2 sm:py-0.5 sm:text-[11px]">
            -{discountLabel}%
          </span>
        )}

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-xs transition-colors hover:bg-white sm:top-3 sm:right-3 sm:h-9 sm:w-9 ${
            isSaved ? 'text-rose-600' : 'hover:text-rose-600'
          }`}
          aria-label={isSaved ? t.catalog.removeFromWishlist : t.catalog.saveToWishlist}
        >
          <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isSaved ? 'fill-rose-600' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        {/* Quiet unboxed metadata line */}
        <div className="flex items-center justify-between gap-1.5 text-[11px] text-slate-500 sm:text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            {store && (
              <button
                type="button"
                onClick={() => onOpenStore?.(store.id)}
                className="truncate font-medium text-slate-600 transition-colors hover:text-[#1d4ed8]"
              >
                {store.name[lang]}
              </button>
            )}
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span
              className={`hidden whitespace-nowrap font-medium sm:inline ${
                outOfStock
                  ? 'text-rose-600'
                  : isLowStock
                  ? 'text-amber-700'
                  : 'text-slate-500'
              }`}
            >
              {outOfStock
                ? t.catalog.outOfStock
                : isLowStock
                ? t.catalog.lowStock
                : t.catalog.inStock}
            </span>
          </div>
          <StarRating rating={product.rating} />
        </div>

        {/* 2-line clamped title */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="mt-1.5 line-clamp-2 text-left text-[13px] font-semibold leading-snug text-[#0b1528] transition-colors hover:text-[#1d4ed8] sm:mt-2 sm:text-[15px]"
        >
          {product.name[lang]}
        </button>

        {/* Bottom baseline price + quick '+' button (full label on sm+) */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3 sm:gap-3 sm:pt-4">
          <div className="flex min-w-0 flex-col">
            <span className="font-mono text-sm font-bold text-[#0b1528] tabular-nums sm:text-base sm:font-semibold">
              {formatBDT(product.price, lang)}
            </span>
            {hasDiscount && (
              <span className="font-mono text-[10px] text-slate-400 line-through tabular-nums sm:text-xs">
                {formatBDT(product.compareAtPrice!, lang)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product.id, 1, product.variant?.options[0])}
            aria-label={t.catalog.addToBag}
            title={t.catalog.addToBag}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold transition-colors whitespace-nowrap sm:h-auto sm:min-h-[38px] sm:w-auto sm:gap-1.5 sm:px-3.5 sm:py-2 ${
              outOfStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-[#0b1528] text-white hover:bg-[#1d4ed8]'
            }`}
          >
            <Plus className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.catalog.addToBag}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
