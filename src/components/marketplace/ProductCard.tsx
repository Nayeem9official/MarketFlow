import React from 'react';
import { Heart, Plus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product, Store } from '../../types';
import { formatBDT } from '../../utils/format';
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

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-xs transition-colors hover:bg-white ${
            isSaved ? 'text-rose-600' : 'hover:text-rose-600'
          }`}
          aria-label={isSaved ? t.catalog.removeFromWishlist : t.catalog.saveToWishlist}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-600' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Quiet unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex min-w-0 items-center gap-1.5">
            {store && (
              <button
                type="button"
                onClick={() => onOpenStore?.(store.id)}
                className="truncate font-medium text-slate-600 hover:text-[#1d4ed8] transition-colors"
              >
                {store.name[lang]}
              </button>
            )}
            <span aria-hidden="true">·</span>
            <span
              className={`whitespace-nowrap font-medium ${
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

        {/* Title */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="mt-2 line-clamp-2 text-left text-[15px] font-semibold leading-snug text-[#0b1528] transition-colors hover:text-[#1d4ed8]"
        >
          {product.name[lang]}
        </button>

        {/* Bottom baseline price + CTA */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="flex flex-col">
            <span className="font-mono text-base font-semibold text-[#0b1528] tabular-nums">
              {formatBDT(product.price, lang)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                {formatBDT(product.compareAtPrice, lang)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product.id, 1, product.variant?.options[0])}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              outOfStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-[#0b1528] text-white hover:bg-[#1d4ed8]'
            }`}
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.catalog.addToBag}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
