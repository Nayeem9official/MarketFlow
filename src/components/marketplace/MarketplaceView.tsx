import React, { useMemo, useRef, useState } from 'react';
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Droplets,
  Heart,
  LayoutGrid,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  Shirt,
  ShoppingBag,
  Store as StoreIcon,
  Tag,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MarketplaceTab, OrderStatus, Product } from '../../types';
import { formatBDT, formatDate, formatNumber } from '../../utils/format';
import {
  EmptyState,
  OrderStatusLabel,
  SkeletonGrid,
  SmartImage,
  StarRating,
  StoreStatusLabel,
} from '../ui/Primitives';
import { FlashDealsSection } from './FlashDealsSection';
import { ProductCard } from './ProductCard';

interface MarketplaceViewProps {
  activeTab: MarketplaceTab;
  selectedStoreId: string | null;
  onSelectStore: (storeId: string | null) => void;
  onSelectTab: (tab: MarketplaceTab) => void;
  onOpenProduct: (product: Product) => void;
}

const TRACKING_STEPS: OrderStatus[] = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  activeTab,
  selectedStoreId,
  onSelectStore,
  onSelectTab,
  onOpenProduct,
}) => {
  const {
    lang,
    t,
    stores,
    categories,
    products,
    banners,
    orders,
    wishlist,
    toggleWishlist,
    addToCart,
  } = useStore();

  const [bannerIndex, setBannerIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating'>('featured');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');

  const catalogRef = useRef<HTMLElement>(null);

  const activeBanners = useMemo(() => banners.filter((b) => b.active), [banners]);
  const safeBannerIndex = activeBanners.length > 0 ? bannerIndex % activeBanners.length : 0;
  const currentBanner = activeBanners[safeBannerIndex];

  const activeStores = useMemo(() => stores.filter((s) => s.status === 'active'), [stores]);
  const activeStoreIds = useMemo(() => new Set(activeStores.map((s) => s.id)), [activeStores]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      if (!activeStoreIds.has(product.storeId)) return false;
      if (categoryFilter !== 'all' && product.categoryId !== categoryFilter) return false;
      if (storeFilter !== 'all' && product.storeId !== storeFilter) return false;
      if (product.price > maxPrice) return false;
      if (q) {
        const store = stores.find((s) => s.id === product.storeId);
        const haystack = [
          product.name.en,
          product.name.bn,
          product.sku,
          store?.name.en ?? '',
          store?.name.bn ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return Number(b.featured) - Number(a.featured);
    });
  }, [activeStoreIds, categoryFilter, maxPrice, products, searchQuery, sortBy, storeFilter, stores]);

  const handleSimulateRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 380);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setStoreFilter('all');
    setMaxPrice(20000);
    setSortBy('featured');
  };

  const scrollToCatalog = (targetCategory?: string) => {
    if (targetCategory) {
      setCategoryFilter(targetCategory);
    }
    catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Dedicated Tenant Storefront View
  if (selectedStoreId) {
    const store = stores.find((s) => s.id === selectedStoreId);
    if (store) {
      const storeProducts = products.filter((p) => p.storeId === store.id);
      return (
        <div className="animate-mf-fade mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <button
            type="button"
            onClick={() => onSelectStore(null)}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-[#1d4ed8]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t.storesSection.backToMarketplace}
          </button>

          {store.status !== 'active' && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {t.storesSection.suspendedNotice}
            </div>
          )}

          {/* Branded Store Header */}
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-12 items-stretch">
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <StoreStatusLabel
                  status={store.status}
                  label={t.storeStatuses[store.status]}
                />
                <span aria-hidden="true">·</span>
                <StarRating rating={store.rating} />
                <span aria-hidden="true">·</span>
                <span>
                  {formatNumber(storeProducts.length, lang)} {t.storesSection.productsCount}
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0b1528] text-balance sm:text-4xl">
                {store.name[lang]}
              </h1>
              <p className="mt-1.5 text-base font-medium text-[#1d4ed8]">
                {store.tagline[lang]}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600">
                {store.description[lang]}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 text-xs text-slate-600 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{store.address[lang]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{store.deliveryEstimate[lang]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="font-mono">{store.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{store.email}</span>
                </div>
              </div>
            </div>

            <div className="aspect-[4/3] lg:col-span-5 lg:aspect-auto">
              <SmartImage
                src={store.heroImage}
                alt={store.name[lang]}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <section className="mt-12">
            <h2 className="mb-6 text-xl font-bold text-[#0b1528]">
              {t.storesSection.storefrontProducts} ({formatNumber(storeProducts.length, lang)})
            </h2>
            {storeProducts.length === 0 ? (
              <EmptyState
                icon={Package}
                title={t.catalog.noResultsTitle}
                description={t.catalog.noResultsDesc}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
                {storeProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    store={store}
                    onOpenDetail={onOpenProduct}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      );
    }
  }

  // Stores Directory Tab
  if (activeTab === 'stores') {
    return (
      <div className="animate-mf-fade mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#0b1528]">
            {t.storesSection.allStoresTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{t.storesSection.allStoresSubtitle}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {stores.map((store) => {
            const count = products.filter((p) => p.storeId === store.id).length;
            return (
              <article
                key={store.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md sm:flex-row"
              >
                <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-slate-100 sm:aspect-auto sm:w-48">
                  <SmartImage
                    src={store.heroImage}
                    alt={store.name[lang]}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <StoreStatusLabel
                      status={store.status}
                      label={t.storeStatuses[store.status]}
                    />
                    <StarRating rating={store.rating} />
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-[#0b1528]">{store.name[lang]}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {store.tagline[lang]}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span className="tabular-nums">
                      {formatNumber(count, lang)} {t.storesSection.productsCount} · {store.city}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectStore(store.id)}
                      className="inline-flex items-center gap-1 font-semibold text-[#1d4ed8] hover:underline whitespace-nowrap"
                    >
                      {t.storesSection.visitStore}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // Orders & Tracking Timeline Tab
  if (activeTab === 'orders') {
    const visibleOrders =
      orderStatusFilter === 'all'
        ? orders
        : orders.filter((order) => order.status === orderStatusFilter);

    const filterOptions: (OrderStatus | 'all')[] = [
      'all',
      'pending',
      'confirmed',
      'packed',
      'shipped',
      'delivered',
      'cancelled',
    ];

    return (
      <div className="animate-mf-fade mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0b1528]">
              {t.orders.title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">{t.orders.subtitle}</p>
          </div>
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
            {filterOptions.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setOrderStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  orderStatusFilter === st
                    ? 'bg-white text-[#0b1528] shadow-xs'
                    : 'text-slate-600 hover:text-[#0b1528]'
                }`}
              >
                {st === 'all' ? t.orders.allStatuses : t.statuses[st]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {visibleOrders.length === 0 ? (
            <EmptyState
              icon={Package}
              title={t.orders.emptyTitle}
              description={t.orders.emptyDesc}
              actionLabel={t.hero.exploreCta}
              onAction={() => onSelectTab('home')}
            />
          ) : (
            visibleOrders.map((order) => {
              const store = stores.find((s) => s.id === order.storeId);
              const currentStepIndex = TRACKING_STEPS.indexOf(order.status);

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  {/* Order meta header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="font-mono font-bold text-[#0b1528]">{order.id}</span>
                      <span className="text-slate-500">
                        {t.orders.group}:{' '}
                        <span className="font-mono text-slate-700">{order.parentOrderGroupId}</span>
                      </span>
                      <span className="text-slate-500">{formatDate(order.createdAt, lang)}</span>
                      {store && (
                        <button
                          type="button"
                          onClick={() => onSelectStore(store.id)}
                          className="font-semibold text-[#1d4ed8] hover:underline"
                        >
                          {store.name[lang]}
                        </button>
                      )}
                    </div>
                    <OrderStatusLabel status={order.status} label={t.statuses[order.status]} />
                  </div>

                  {/* Tracking timeline */}
                  <div className="border-b border-slate-100 px-5 py-5">
                    {order.status === 'cancelled' ? (
                      <p className="text-sm font-medium text-rose-600">{t.orders.cancelledNote}</p>
                    ) : (
                      <div className="grid grid-cols-5 gap-2">
                        {TRACKING_STEPS.map((step, idx) => {
                          const completed = idx <= currentStepIndex;
                          const isCurrent = idx === currentStepIndex;
                          return (
                            <div key={step} className="flex flex-col items-center text-center">
                              <div className="relative flex w-full items-center justify-center">
                                {idx > 0 && (
                                  <span
                                    className={`absolute right-1/2 left-0 h-0.5 -translate-y-1/2 ${
                                      idx <= currentStepIndex ? 'bg-[#1d4ed8]' : 'bg-slate-200'
                                    }`}
                                    aria-hidden="true"
                                  />
                                )}
                                {idx < TRACKING_STEPS.length - 1 && (
                                  <span
                                    className={`absolute right-0 left-1/2 h-0.5 -translate-y-1/2 ${
                                      idx < currentStepIndex ? 'bg-[#1d4ed8]' : 'bg-slate-200'
                                    }`}
                                    aria-hidden="true"
                                  />
                                )}
                                <span
                                  className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                                    isCurrent
                                      ? 'bg-[#1d4ed8] text-white ring-4 ring-blue-100'
                                      : completed
                                      ? 'bg-[#0b1528] text-white'
                                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                                  }`}
                                >
                                  {formatNumber(idx + 1, lang)}
                                </span>
                              </div>
                              <span
                                className={`mt-2 text-[11px] leading-tight ${
                                  completed ? 'font-semibold text-[#0b1528]' : 'text-slate-400'
                                }`}
                              >
                                {t.orders.trackingSteps[step]}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Items & receipt footer */}
                  <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-12">
                    <div className="space-y-3 md:col-span-7">
                      {order.items.map((item) => (
                        <div key={`${item.productId}-${item.sku}`} className="flex items-center gap-3">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            <SmartImage src={item.image} alt={item.productName[lang]} />
                          </div>
                          <div className="min-w-0 flex-1 text-xs">
                            <p className="truncate font-semibold text-[#0b1528]">
                              {item.productName[lang]}
                            </p>
                            <p className="text-slate-500 tabular-nums">
                              {formatNumber(item.quantity, lang)} × {formatBDT(item.price, lang)}
                              {item.selectedOption ? ` · ${item.selectedOption}` : ''}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                      <div>
                        <p className="font-semibold text-[#0b1528]">
                          {t.orders.deliveryTo}: {order.customerName}
                        </p>
                        <p className="mt-0.5 text-slate-500">
                          {order.deliveryAddress.street}, {order.deliveryAddress.area},{' '}
                          {order.deliveryAddress.division}
                        </p>
                        <p className="mt-0.5 font-mono text-slate-500">{order.customerPhone}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-slate-500">
                          {t.paymentMethods[order.paymentMethod].label}
                        </span>
                        <span className="font-mono text-base font-bold text-[#0b1528] tabular-nums">
                          {formatBDT(order.total, lang)}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // Wishlist Tab
  if (activeTab === 'wishlist') {
    const savedProducts = products.filter((p) => wishlist.includes(p.id));
    return (
      <div className="animate-mf-fade mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#0b1528]">{t.wishlist.title}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{t.wishlist.subtitle}</p>

        <div className="mt-8">
          {savedProducts.length === 0 ? (
            <EmptyState
              icon={Heart}
              title={t.wishlist.emptyTitle}
              description={t.wishlist.emptyDesc}
              actionLabel={t.hero.exploreCta}
              onAction={() => onSelectTab('home')}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
              {savedProducts.map((product) => {
                const store = stores.find((s) => s.id === product.storeId);
                return (
                  <div
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="aspect-[4/3] w-full overflow-hidden bg-slate-100"
                    >
                      <SmartImage src={product.images[0]} alt={product.name[lang]} />
                    </button>
                    <div className="flex flex-1 flex-col p-4">
                      <span className="text-xs text-slate-500">{store?.name[lang]}</span>
                      <h3 className="mt-1 text-sm font-semibold text-[#0b1528]">
                        {product.name[lang]}
                      </h3>
                      <span className="mt-2 font-mono text-base font-bold text-[#0b1528] tabular-nums">
                        {formatBDT(product.price, lang)}
                      </span>
                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product.id, 1, product.variant?.options[0]);
                            toggleWishlist(product.id);
                          }}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0b1528] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {t.wishlist.moveToBag}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                        >
                          {t.cart.remove}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Homepage Marketplace View (Hero -> Independent Stores -> Featured Collection)
  return (
    <div className="animate-mf-fade">
      {/* 1. Promotional Hero Banner */}
      {currentBanner && (
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
          <div className="relative grid grid-cols-1 items-stretch overflow-hidden rounded-2xl bg-[#0b1528] text-white lg:grid-cols-12">
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12">
              <p className="text-xs font-medium text-blue-300">{t.hero.eyebrow}</p>
              <h1 className="mt-3 text-3xl font-bold leading-[1.15] tracking-tight text-white text-balance sm:text-4xl lg:text-[2.65rem]">
                {currentBanner.title[lang]}
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                {currentBanner.subtitle[lang]}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToCatalog(currentBanner.targetCategoryId)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600 whitespace-nowrap"
                >
                  <span>{currentBanner.ctaLabel[lang]}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('stores')}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                >
                  {t.hero.viewStores}
                </button>
              </div>

              {activeBanners.length > 1 && (
                <div className="mt-8 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setBannerIndex((i) => (i - 1 + activeBanners.length) % activeBanners.length)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
                    aria-label={t.hero.prevBanner}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {activeBanners.map((b, idx) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBannerIndex(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === safeBannerIndex ? 'w-6 bg-blue-400' : 'w-2 bg-white/30'
                        }`}
                        aria-label={`Banner ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setBannerIndex((i) => (i + 1) % activeBanners.length)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
                    aria-label={t.hero.nextBanner}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="relative aspect-[16/10] w-full lg:col-span-6 lg:aspect-auto">
              <SmartImage
                src={currentBanner.image}
                alt={currentBanner.title[lang]}
                className="h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1528]/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#0b1528]/60 lg:via-transparent"
                aria-hidden="true"
              />
            </div>
          </div>
        </section>
      )}

      {/* 1.5 Quick Icon-Based Category Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="no-scrollbar flex items-stretch gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          <button
            type="button"
            onClick={() => scrollToCatalog('all')}
            className={`group flex min-w-[94px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border px-3 py-3 text-center transition-all sm:min-w-0 sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:py-3.5 sm:text-left ${
              categoryFilter === 'all'
                ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#0b1528]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                categoryFilter === 'all'
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-slate-100 text-[#0b1528] group-hover:bg-[#0b1528] group-hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="truncate text-[11px] font-semibold sm:text-xs">
              {t.quickCategories.all}
            </span>
          </button>

          {categories.map((cat) => {
            const Icon =
              cat.slug === 'fashion'
                ? Shirt
                : cat.slug === 'electronics'
                ? Cpu
                : cat.slug === 'home-lifestyle'
                ? Armchair
                : cat.slug === 'beauty-care'
                ? Droplets
                : cat.slug === 'books-accessories'
                ? BookOpen
                : Tag;
            const isActive = categoryFilter === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => scrollToCatalog(cat.id)}
                className={`group flex min-w-[94px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border px-3 py-3 text-center transition-all sm:min-w-0 sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:py-3.5 sm:text-left ${
                  isActive
                    ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#0b1528]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-slate-100 text-[#0b1528] group-hover:bg-[#0b1528] group-hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate text-[11px] font-semibold sm:text-xs">
                  {cat.name[lang]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1.6 Horizontal Scrollable Flash Deals Shelf with Live Countdown */}
      <FlashDealsSection onOpenProduct={onOpenProduct} />

      {/* 2. Independent Multi-Tenant Stores Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0b1528] sm:text-2xl">
              {t.storesSection.heading}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{t.storesSection.subheading}</p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('stores')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1d4ed8] hover:underline whitespace-nowrap"
          >
            {t.hero.viewStores}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {activeStores.map((store) => {
            const count = products.filter((p) => p.storeId === store.id).length;
            return (
              <button
                key={store.id}
                type="button"
                onClick={() => onSelectStore(store.id)}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <SmartImage
                    src={store.heroImage}
                    alt={store.name[lang]}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 truncate">
                      <StoreIcon className="h-3.5 w-3.5 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
                      {store.city}
                    </span>
                    <StarRating rating={store.rating} />
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#0b1528] group-hover:text-[#1d4ed8] transition-colors">
                    {store.name[lang]}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {formatNumber(count, lang)} {t.storesSection.productsCount} ·{' '}
                    {store.deliveryEstimate[lang]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Collection & Filter Engine */}
      <section ref={catalogRef} className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#0b1528]">
              {t.catalog.heading}
            </h2>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {formatNumber(filteredProducts.length, lang)} {t.catalog.results}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSimulateRefresh}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            {t.catalog.simulateLoad}
          </button>
        </div>

        {/* Category Tabs + Search / Price / Sort Controls */}
        <div className="mt-6 space-y-4">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 w-fit max-w-full">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === 'all'
                  ? 'bg-white text-[#0b1528] shadow-xs'
                  : 'text-slate-600 hover:text-[#0b1528]'
              }`}
            >
              {t.catalog.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat.id
                    ? 'bg-white text-[#0b1528] shadow-xs'
                    : 'text-slate-600 hover:text-[#0b1528]'
                }`}
              >
                {cat.name[lang]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            {/* Search */}
            <div className="relative md:col-span-5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>

            {/* Store Filter */}
            <div className="md:col-span-2">
              <select
                value={storeFilter}
                onChange={(e) => setStoreFilter(e.target.value)}
                aria-label={t.catalog.allStores}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-[#1d4ed8] focus:outline-none"
              >
                <option value="all">{t.catalog.allStores}</option>
                {activeStores.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name[lang]}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label={t.catalog.sortBy}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-[#1d4ed8] focus:outline-none"
              >
                <option value="featured">{t.catalog.sortFeatured}</option>
                <option value="price_asc">{t.catalog.sortPriceLow}</option>
                <option value="price_desc">{t.catalog.sortPriceHigh}</option>
                <option value="rating">{t.catalog.sortRating}</option>
              </select>
            </div>

            {/* Price Range */}
            <div className="flex flex-col justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 md:col-span-3">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{t.catalog.priceRange}</span>
                <span className="font-mono font-semibold text-[#0b1528] tabular-nums">
                  {formatBDT(maxPrice, lang)}
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={20000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-1 h-1.5 w-full cursor-pointer accent-[#1d4ed8]"
              />
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-8">
          {isRefreshing ? (
            <SkeletonGrid count={6} />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={Search}
              title={t.catalog.noResultsTitle}
              description={t.catalog.noResultsDesc}
              actionLabel={t.catalog.clearFilters}
              onAction={resetFilters}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  store={stores.find((s) => s.id === product.storeId)}
                  onOpenDetail={onOpenProduct}
                  onOpenStore={(id) => onSelectStore(id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
