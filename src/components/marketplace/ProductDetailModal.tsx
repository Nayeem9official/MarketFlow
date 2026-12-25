import React, { useEffect, useState } from 'react';
import { Check, Heart, Minus, Plus, Star, Store as StoreIcon, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';
import { formatBDT, formatDate, formatNumber } from '../../utils/format';
import { SmartImage, StarRating } from '../ui/Primitives';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onBuyNow: () => void;
  onOpenStore: (storeId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onBuyNow,
  onOpenStore,
}) => {
  const { lang, t, stores, categories, reviews, wishlist, toggleWishlist, addToCart, addReview } =
    useStore();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);

  // Review form state
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('Dhaka');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (product) {
      setActiveImage(0);
      setSelectedOption(product.variant?.options[0]);
      setQuantity(1);
      setReviewError('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, product]);

  if (!product) return null;

  const store = stores.find((s) => s.id === product.storeId);
  const category = categories.find((c) => c.id === product.categoryId);
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const isSaved = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) {
      setReviewError(t.checkout.fillRequired);
      return;
    }
    addReview(product.id, author, location, rating, comment);
    setAuthor('');
    setComment('');
    setRating(5);
    setReviewError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="animate-mf-fade relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
            <span className="truncate">{category?.name[lang]}</span>
            <span aria-hidden="true">/</span>
            <span className="font-mono">{product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label={t.productDetail.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-5 sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Gallery left */}
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100">
                <SmartImage
                  src={product.images[activeImage] ?? product.images[0]}
                  alt={product.name[lang]}
                  fallbackTitle={product.name[lang]}
                />
              </div>
              {product.images.length > 1 && (
                <div className="mt-3 flex gap-3">
                  {product.images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      className={`h-16 w-20 overflow-hidden rounded-lg border-2 transition-colors ${
                        activeImage === idx ? 'border-[#1d4ed8]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SmartImage src={img} alt={`${product.name[lang]} ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Purchase module right */}
            <div className="flex flex-col lg:col-span-6">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                {store && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStore(store.id);
                    }}
                    className="inline-flex items-center gap-1.5 font-medium text-[#1d4ed8] hover:underline"
                  >
                    <StoreIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {store.name[lang]}
                  </button>
                )}
                <StarRating rating={product.rating} count={product.reviewCount} size="md" />
              </div>

              <h2
                id="pdp-title"
                className="mt-2 text-2xl font-bold leading-tight text-[#0b1528] text-balance"
              >
                {product.name[lang]}
              </h2>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-bold text-[#0b1528] tabular-nums">
                  {formatBDT(product.price, lang)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                    {formatBDT(product.compareAtPrice, lang)}
                  </span>
                )}
                <span
                  className={`ml-auto text-xs font-semibold tabular-nums ${
                    outOfStock ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {outOfStock
                    ? t.catalog.outOfStock
                    : `${formatNumber(product.stock, lang)} ${t.catalog.stockLeft}`}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {product.description[lang]}
              </p>

              {/* Variant selector */}
              {product.variant && (
                <div className="mt-6">
                  <span className="block text-xs font-semibold text-slate-700">
                    {product.variant.label[lang]}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.variant.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOption(opt)}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                          selectedOption === opt
                            ? 'border-[#1d4ed8] bg-blue-50 text-[#1d4ed8]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-10 items-center justify-center text-slate-600 hover:text-[#0b1528]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-9 text-center font-mono text-sm font-semibold tabular-nums">
                    {formatNumber(quantity, lang)}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="flex h-11 w-10 items-center justify-center text-slate-600 hover:text-[#0b1528] disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    addToCart(product.id, quantity, selectedOption);
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] rounded-lg bg-[#0b1528] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap"
                >
                  {t.catalog.addToBag}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors ${
                    isSaved
                      ? 'border-rose-200 bg-rose-50 text-rose-600'
                      : 'border-slate-200 text-slate-600 hover:border-slate-400'
                  }`}
                  aria-label={isSaved ? t.catalog.removeFromWishlist : t.catalog.saveToWishlist}
                >
                  <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-600' : ''}`} />
                </button>
              </div>

              {!outOfStock && (
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product.id, quantity, selectedOption);
                    onClose();
                    onBuyNow();
                  }}
                  className="mt-3 min-h-[42px] w-full rounded-lg border border-[#1d4ed8] bg-blue-50/70 px-5 py-2.5 text-sm font-semibold text-[#1d4ed8] transition-colors hover:bg-blue-100/80"
                >
                  {t.productDetail.buyNow}
                </button>
              )}

              {/* Store info summary */}
              {store && (
                <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-5 text-xs text-slate-600">
                  <div>
                    <p className="font-semibold text-[#0b1528]">{store.name[lang]}</p>
                    <p className="mt-0.5 text-slate-500">
                      {store.address[lang]} · {store.deliveryEstimate[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStore(store.id);
                    }}
                    className="font-semibold text-[#1d4ed8] hover:underline whitespace-nowrap shrink-0"
                  >
                    {t.storesSection.visitStore}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Reviews Section */}
          <section className="mt-10 border-t border-slate-200 pt-8">
            <h3 className="text-lg font-bold text-[#0b1528]">
              {t.productDetail.reviewsTitle} ({formatNumber(productReviews.length, lang)})
            </h3>

            <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                {productReviews.length === 0 ? (
                  <p className="text-sm text-slate-500">{t.productDetail.noReviews}</p>
                ) : (
                  productReviews.map((review) => (
                    <div
                      key={review.id}
                      className="border-b border-slate-100 pb-4 last:border-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#0b1528]">{review.author}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500">{review.location}</span>
                          {review.verified && (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                              <Check className="h-3 w-3" aria-hidden="true" />
                              {t.productDetail.verifiedBuyer}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400 tabular-nums">
                          {formatDate(review.createdAt, lang)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < review.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Write Review Form */}
              <form
                onSubmit={handleSubmitReview}
                className="rounded-xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5"
              >
                <h4 className="text-sm font-semibold text-[#0b1528]">
                  {t.productDetail.writeReview}
                </h4>
                <div className="mt-3 space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.productDetail.yourName}
                    </label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                      placeholder="e.g., Nusrat Islam"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.productDetail.yourLocation}
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.productDetail.rating}
                    </label>
                    <div className="mt-1 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-0.5"
                          aria-label={`${star} stars`}
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={t.productDetail.commentPlaceholder}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                    />
                  </div>
                  {reviewError && (
                    <p className="text-xs font-medium text-rose-600">{reviewError}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#0b1528] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1d4ed8]"
                  >
                    {t.productDetail.submitReview}
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
