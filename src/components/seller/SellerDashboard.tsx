import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Boxes,
  Download,
  Edit3,
  LayoutDashboard,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Store as StoreIcon,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { STUDIO_IMAGE_LIBRARY } from '../../data/images';
import { OrderStatus, Product, SellerTab } from '../../types';
import { exportOrdersCSV, formatBDT, formatDateTime, formatNumber } from '../../utils/format';
import { EmptyState, OrderStatusLabel, SmartImage, StoreStatusLabel } from '../ui/Primitives';

interface ProductFormState {
  id?: string;
  nameEn: string;
  nameBn: string;
  descEn: string;
  descBn: string;
  sku: string;
  categoryId: string;
  price: number;
  compareAtPrice: string;
  stock: number;
  lowStockThreshold: number;
  image: string;
  customUrl: string;
  featured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  nameEn: '',
  nameBn: '',
  descEn: '',
  descBn: '',
  sku: '',
  categoryId: 'cat-fashion',
  price: 1500,
  compareAtPrice: '',
  stock: 15,
  lowStockThreshold: 5,
  image: STUDIO_IMAGE_LIBRARY[1].url,
  customUrl: '',
  featured: false,
};

export const SellerDashboard: React.FC = () => {
  const {
    lang,
    t,
    stores,
    categories,
    products,
    orders,
    activities,
    activeSellerStoreId,
    setActiveSellerStoreId,
    addProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    updateOrderStatus,
    updateStoreProfile,
  } = useStore();

  const [activeTab, setActiveTab] = useState<SellerTab>('overview');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const store = stores.find((s) => s.id === activeSellerStoreId) ?? stores[0];
  const storeProducts = useMemo(
    () => products.filter((p) => p.storeId === store.id),
    [products, store.id]
  );
  const storeOrders = useMemo(
    () => orders.filter((o) => o.storeId === store.id),
    [orders, store.id]
  );
  const storeActivities = useMemo(
    () => activities.filter((a) => !a.storeId || a.storeId === store.id).slice(0, 6),
    [activities, store.id]
  );

  // Store profile editable draft
  const [profileDraft, setProfileDraft] = useState({
    nameEn: store.name.en,
    nameBn: store.name.bn,
    taglineEn: store.tagline.en,
    taglineBn: store.tagline.bn,
    phone: store.phone,
    email: store.email,
    addressEn: store.address.en,
    addressBn: store.address.bn,
    deliveryEstEn: store.deliveryEstimate.en,
    deliveryEstBn: store.deliveryEstimate.bn,
    accentColor: store.accentColor,
  });

  useEffect(() => {
    setProfileDraft({
      nameEn: store.name.en,
      nameBn: store.name.bn,
      taglineEn: store.tagline.en,
      taglineBn: store.tagline.bn,
      phone: store.phone,
      email: store.email,
      addressEn: store.address.en,
      addressBn: store.address.bn,
      deliveryEstEn: store.deliveryEstimate.en,
      deliveryEstBn: store.deliveryEstimate.bn,
      accentColor: store.accentColor,
    });
  }, [store]);

  const handleSwitchStore = (storeId: string) => {
    setActiveSellerStoreId(storeId);
    const next = stores.find((s) => s.id === storeId);
    if (next) {
      setProfileDraft({
        nameEn: next.name.en,
        nameBn: next.name.bn,
        taglineEn: next.tagline.en,
        taglineBn: next.tagline.bn,
        phone: next.phone,
        email: next.email,
        addressEn: next.address.en,
        addressBn: next.address.bn,
        deliveryEstEn: next.deliveryEstimate.en,
        deliveryEstBn: next.deliveryEstimate.bn,
        accentColor: next.accentColor,
      });
    }
  };

  const grossSales = storeOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.subtotal, 0);
  const activeOrdersCount = storeOrders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;
  const lowStockCount = storeProducts.filter((p) => p.stock <= p.lowStockThreshold).length;

  // Deterministic 7-day bar chart anchored to store revenue
  const dailyRevenue = useMemo(() => {
    const base = Math.max(grossSales / 7, 1200);
    const multipliers = [0.72, 0.95, 0.68, 1.18, 1.34, 1.05, 1.12];
    const labels = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    return multipliers.map((m, i) => ({
      day: labels[i],
      amount: Math.round(base * m),
    }));
  }, [grossSales]);
  const maxDaily = Math.max(...dailyRevenue.map((d) => d.amount), 1);

  const openAddProduct = () => {
    setForm({
      ...EMPTY_FORM,
      categoryId: store.category || categories[0]?.id || 'cat-fashion',
      sku: `${store.slug.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
      image: store.heroImage || STUDIO_IMAGE_LIBRARY[0].url,
    });
    setFormError('');
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setForm({
      id: product.id,
      nameEn: product.name.en,
      nameBn: product.name.bn,
      descEn: product.description.en,
      descBn: product.description.bn,
      sku: product.sku,
      categoryId: product.categoryId,
      price: product.price,
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      stock: product.stock,
      lowStockThreshold: product.lowStockThreshold,
      image: product.images[0],
      customUrl: '',
      featured: product.featured,
    });
    setFormError('');
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameEn.trim() || form.price <= 0) {
      setFormError(t.checkout.fillRequired);
      return;
    }
    const chosenImage = form.customUrl.trim() || form.image || store.heroImage;
    const compareAt = form.compareAtPrice ? Number(form.compareAtPrice) : undefined;

    if (form.id) {
      updateProduct(form.id, {
        name: { en: form.nameEn.trim(), bn: form.nameBn.trim() || form.nameEn.trim() },
        description: {
          en: form.descEn.trim(),
          bn: form.descBn.trim() || form.descEn.trim(),
        },
        sku: form.sku.trim() || 'SKU-DEMO',
        categoryId: form.categoryId,
        price: Number(form.price),
        compareAtPrice: compareAt,
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
        images: [chosenImage],
        featured: form.featured,
      });
    } else {
      addProduct({
        storeId: store.id,
        categoryId: form.categoryId,
        sku: form.sku.trim() || `MF-${Date.now().toString().slice(-4)}`,
        name: { en: form.nameEn.trim(), bn: form.nameBn.trim() || form.nameEn.trim() },
        description: {
          en: form.descEn.trim() || 'Demo product listed via Seller Studio.',
          bn: form.descBn.trim() || form.descEn.trim() || 'সেলার স্টুডিও থেকে যুক্ত করা ডেমো পণ্য।',
        },
        price: Number(form.price),
        compareAtPrice: compareAt,
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
        images: [chosenImage],
        featured: form.featured,
      });
    }
    setProductModalOpen(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreProfile(store.id, {
      name: { en: profileDraft.nameEn, bn: profileDraft.nameBn },
      tagline: { en: profileDraft.taglineEn, bn: profileDraft.taglineBn },
      phone: profileDraft.phone,
      email: profileDraft.email,
      address: { en: profileDraft.addressEn, bn: profileDraft.addressBn },
      deliveryEstimate: { en: profileDraft.deliveryEstEn, bn: profileDraft.deliveryEstBn },
      accentColor: profileDraft.accentColor,
    });
  };

  const navItems: { id: SellerTab; label: string; Icon: React.ElementType }[] = [
    { id: 'overview', label: t.seller.tabs.overview, Icon: LayoutDashboard },
    { id: 'products', label: t.seller.tabs.products, Icon: Package },
    { id: 'inventory', label: t.seller.tabs.inventory, Icon: Boxes },
    { id: 'orders', label: t.seller.tabs.orders, Icon: ShoppingCart },
    { id: 'analytics', label: t.seller.tabs.analytics, Icon: BarChart3 },
    { id: 'profile', label: t.seller.tabs.profile, Icon: StoreIcon },
  ];

  const orderStatuses: OrderStatus[] = [
    'pending',
    'confirmed',
    'packed',
    'shipped',
    'delivered',
    'cancelled',
  ];

  const inventoryItems = lowStockOnly
    ? storeProducts.filter((p) => p.stock <= p.lowStockThreshold)
    : storeProducts;

  return (
    <div className="min-h-[calc(100vh-44px)] bg-slate-50">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 border-b border-slate-200 bg-white lg:min-h-[calc(100vh-44px)] lg:w-64 lg:border-r lg:border-b-0">
          <div className="p-5">
            <p className="text-lg font-bold tracking-tight text-[#0b1528]">
              {t.brandName} · {t.seller.dashboardTitle}
            </p>
            <div className="mt-4">
              <label className="block text-[11px] font-semibold text-slate-500">
                {t.seller.switchStore}
              </label>
              <select
                value={store.id}
                onChange={(e) => handleSwitchStore(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0b1528] focus:border-[#1d4ed8] focus:outline-none"
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name[lang]}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3">
              <StoreStatusLabel status={store.status} label={t.storeStatuses[store.status]} />
            </div>
          </div>

          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-6">
            {navItems.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0b1528] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b1528]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main workspace */}
        <main className="min-w-0 flex-1 p-5 sm:p-8">
          {/* Header row */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs text-slate-500">
                {store.name[lang]} / {t.seller.tabs[activeTab]}
              </p>
              <h1 className="text-2xl font-bold text-[#0b1528]">{t.seller.tabs[activeTab]}</h1>
            </div>
            <div className="flex items-center gap-2">
              {(activeTab === 'overview' || activeTab === 'products') && (
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af] whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t.seller.addProduct}
                </button>
              )}
              {(activeTab === 'orders' || activeTab === 'analytics') && (
                <button
                  type="button"
                  onClick={() => exportOrdersCSV(storeOrders, `${store.slug}-orders.csv`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {t.seller.exportCsv}
                </button>
              )}
            </div>
          </div>

          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="animate-mf-fade space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">{t.seller.kpis.grossSales}</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0b1528] tabular-nums">
                    {formatBDT(grossSales, lang)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">{t.seller.kpis.activeOrders}</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0b1528] tabular-nums">
                    {formatNumber(activeOrdersCount, lang)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {t.seller.kpis.productsListed}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0b1528] tabular-nums">
                    {formatNumber(storeProducts.length, lang)}
                    {lowStockCount > 0 && (
                      <span className="ml-2 font-sans text-xs font-medium text-amber-700">
                        ({formatNumber(lowStockCount, lang)} {t.catalog.lowStock})
                      </span>
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">{t.seller.kpis.avgRating}</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0b1528] tabular-nums">
                    {store.rating.toFixed(1)} / 5.0
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* 7-day SVG Revenue Chart */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-7">
                  <h2 className="text-sm font-bold text-[#0b1528]">
                    {t.seller.revenueChartTitle}
                  </h2>
                  <div className="mt-6 flex h-56 items-end justify-between gap-3">
                    {dailyRevenue.map((item) => {
                      const heightPct = Math.max(10, Math.round((item.amount / maxDaily) * 100));
                      return (
                        <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {formatNumber(Math.round(item.amount / 1000 * 10) / 10, lang)}k
                          </span>
                          <div className="flex h-40 w-full items-end rounded-t-md bg-slate-100">
                            <div
                              className="w-full rounded-t-md bg-[#1d4ed8] transition-all duration-300 hover:bg-[#0b1528]"
                              style={{ height: `${heightPct}%` }}
                              title={`${item.day}: ${formatBDT(item.amount, lang)}`}
                            />
                          </div>
                          <span className="text-xs font-medium text-slate-600">{item.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5">
                  <h2 className="text-sm font-bold text-[#0b1528]">{t.seller.recentActivity}</h2>
                  <div className="mt-4 divide-y divide-slate-100">
                    {storeActivities.map((act) => (
                      <div key={act.id} className="py-3 text-xs">
                        <p className="text-slate-700 leading-relaxed">{act.action[lang]}</p>
                        <p className="mt-1 text-slate-400 tabular-nums">
                          {act.actor} · {formatDateTime(act.timestamp, lang)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders Preview */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-3.5">
                  <h2 className="text-sm font-bold text-[#0b1528]">{t.seller.recentOrders}</h2>
                </div>
                {storeOrders.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500">{t.seller.noOrders}</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                        <tr>
                          <th className="px-5 py-3 font-semibold">{t.orders.orderId}</th>
                          <th className="px-5 py-3 font-semibold">Customer</th>
                          <th className="px-5 py-3 font-semibold text-right">{t.orders.total}</th>
                          <th className="px-5 py-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {storeOrders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="hover:bg-slate-50">
                            <td className="px-5 py-3 font-mono font-semibold text-[#0b1528]">
                              {order.id}
                            </td>
                            <td className="px-5 py-3 text-slate-600">{order.customerName}</td>
                            <td className="px-5 py-3 text-right font-mono font-semibold text-[#0b1528] tabular-nums">
                              {formatBDT(order.total, lang)}
                            </td>
                            <td className="px-5 py-3">
                              <OrderStatusLabel
                                status={order.status}
                                label={t.statuses[order.status]}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Products CRUD */}
          {activeTab === 'products' && (
            <div className="animate-mf-fade overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Product</th>
                      <th className="px-5 py-3 font-semibold">SKU</th>
                      <th className="px-5 py-3 font-semibold text-right">Price</th>
                      <th className="px-5 py-3 font-semibold text-right">Stock</th>
                      <th className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {storeProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-12 shrink-0 overflow-hidden rounded bg-slate-100">
                              <SmartImage src={product.images[0]} alt={product.name[lang]} />
                            </div>
                            <span className="font-semibold text-[#0b1528]">
                              {product.name[lang]}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3 font-mono text-slate-500">{product.sku}</td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-[#0b1528] tabular-nums">
                          {formatBDT(product.price, lang)}
                        </td>
                        <td
                          className={`px-5 py-3 text-right font-mono font-semibold tabular-nums ${
                            product.stock <= product.lowStockThreshold
                              ? 'text-amber-700'
                              : 'text-slate-700'
                          }`}
                        >
                          {formatNumber(product.stock, lang)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProduct(product)}
                              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-100"
                            >
                              <Edit3 className="h-3 w-3" />
                              {t.seller.editProduct}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(product.id)}
                              className="inline-flex items-center gap-1 rounded border border-rose-200 px-2.5 py-1 text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3 w-3" />
                              {t.seller.deleteProduct}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Inventory Management */}
          {activeTab === 'inventory' && (
            <div className="animate-mf-fade space-y-4">
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setLowStockOnly(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    !lowStockOnly ? 'bg-white text-[#0b1528] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {t.seller.allInventory}
                </button>
                <button
                  type="button"
                  onClick={() => setLowStockOnly(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    lowStockOnly ? 'bg-white text-[#0b1528] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {t.seller.lowStockOnly} ({formatNumber(lowStockCount, lang)})
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                {inventoryItems.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    All products are above their low-stock threshold.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                        <tr>
                          <th className="px-5 py-3 font-semibold">Product</th>
                          <th className="px-5 py-3 font-semibold">Status</th>
                          <th className="px-5 py-3 font-semibold text-right">Threshold</th>
                          <th className="px-5 py-3 font-semibold text-right">Adjust Stock</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {inventoryItems.map((product) => {
                          const statusText =
                            product.stock === 0
                              ? t.catalog.outOfStock
                              : product.stock <= product.lowStockThreshold
                              ? t.catalog.lowStock
                              : t.catalog.inStock;
                          const statusColor =
                            product.stock === 0
                              ? 'text-rose-700'
                              : product.stock <= product.lowStockThreshold
                              ? 'text-amber-700'
                              : 'text-emerald-700';

                          return (
                            <tr key={product.id}>
                              <td className="px-5 py-3 font-semibold text-[#0b1528]">
                                {product.name[lang]}{' '}
                                <span className="ml-1 font-mono font-normal text-slate-400">
                                  {product.sku}
                                </span>
                              </td>
                              <td className={`px-5 py-3 font-semibold ${statusColor}`}>
                                {statusText}
                              </td>
                              <td className="px-5 py-3 text-right font-mono text-slate-500 tabular-nums">
                                ≤ {formatNumber(product.lowStockThreshold, lang)}
                              </td>
                              <td className="px-5 py-3">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => updateStock(product.id, product.stock - 1)}
                                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 hover:bg-slate-100"
                                    aria-label="Decrease stock"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="w-10 text-center font-mono text-sm font-bold text-[#0b1528] tabular-nums">
                                    {formatNumber(product.stock, lang)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateStock(product.id, product.stock + 1)}
                                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 hover:bg-slate-100"
                                    aria-label="Increase stock"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateStock(product.id, product.stock + 10)}
                                    className="rounded border border-blue-200 bg-blue-50 px-2 py-1 font-mono text-[11px] font-semibold text-[#1d4ed8] hover:bg-blue-100"
                                  >
                                    +10
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Store Orders */}
          {activeTab === 'orders' && (
            <div className="animate-mf-fade overflow-hidden rounded-xl border border-slate-200 bg-white">
              {storeOrders.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={ShoppingCart}
                    title={t.seller.noOrders}
                    description={t.orders.emptyDesc}
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">{t.orders.orderId}</th>
                        <th className="px-5 py-3 font-semibold">Customer & Address</th>
                        <th className="px-5 py-3 font-semibold text-right">{t.orders.total}</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 font-semibold text-right">
                          {t.seller.updateStatus}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {storeOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3.5 font-mono font-semibold text-[#0b1528]">
                            {order.id}
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">
                            <p className="font-semibold text-[#0b1528]">{order.customerName}</p>
                            <p className="text-slate-500">
                              {order.deliveryAddress.area}, {order.deliveryAddress.division} ·{' '}
                              {order.customerPhone}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#0b1528] tabular-nums">
                            {formatBDT(order.subtotal, lang)}
                          </td>
                          <td className="px-5 py-3.5">
                            <OrderStatusLabel
                              status={order.status}
                              label={t.statuses[order.status]}
                            />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value as OrderStatus, 'seller')
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1d4ed8] focus:outline-none"
                            >
                              {orderStatuses.map((st) => (
                                <option key={st} value={st}>
                                  {t.statuses[st]}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Sales Analytics */}
          {activeTab === 'analytics' && (
            <div className="animate-mf-fade grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
                <h2 className="text-sm font-bold text-[#0b1528]">{t.seller.topProducts}</h2>
                <div className="mt-4 divide-y divide-slate-100 text-xs">
                  {storeProducts.slice(0, 5).map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-3">
                      <span className="font-semibold text-[#0b1528]">{p.name[lang]}</span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {formatBDT(p.price, lang)} · ★ {p.rating.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
                <h2 className="text-sm font-bold text-[#0b1528]">{t.seller.categoryBreakdown}</h2>
                <div className="mt-4 space-y-4">
                  {categories.map((cat) => {
                    const count = storeProducts.filter((p) => p.categoryId === cat.id).length;
                    const pct =
                      storeProducts.length > 0
                        ? Math.round((count / storeProducts.length) * 100)
                        : 0;
                    return (
                      <div key={cat.id} className="space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <span className="font-medium text-slate-700">{cat.name[lang]}</span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {formatNumber(count, lang)} ({formatNumber(pct, lang)}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100">
                          <div
                            className="h-2 rounded-full bg-[#1d4ed8]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Store Profile Customization */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="animate-mf-fade max-w-3xl rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.seller.storeNameEn}
                  </label>
                  <input
                    type="text"
                    value={profileDraft.nameEn}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, nameEn: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.seller.storeNameBn}
                  </label>
                  <input
                    type="text"
                    value={profileDraft.nameBn}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, nameBn: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.seller.taglineEn}
                  </label>
                  <input
                    type="text"
                    value={profileDraft.taglineEn}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, taglineEn: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.seller.taglineBn}
                  </label>
                  <input
                    type="text"
                    value={profileDraft.taglineBn}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, taglineBn: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">{t.seller.phone}</label>
                  <input
                    type="text"
                    value={profileDraft.phone}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, phone: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">{t.seller.email}</label>
                  <input
                    type="email"
                    value={profileDraft.email}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, email: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.seller.addressEn}
                  </label>
                  <input
                    type="text"
                    value={profileDraft.addressEn}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, addressEn: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.seller.addressBn}
                  </label>
                  <input
                    type="text"
                    value={profileDraft.addressBn}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, addressBn: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.seller.deliveryEstEn}
                  </label>
                  <input
                    type="text"
                    value={profileDraft.deliveryEstEn}
                    onChange={(e) =>
                      setProfileDraft((d) => ({ ...d, deliveryEstEn: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.seller.accentColor}
                  </label>
                  <input
                    type="color"
                    value={profileDraft.accentColor}
                    onChange={(e) =>
                      setProfileDraft((d) => ({ ...d, accentColor: e.target.value }))
                    }
                    className="mt-1 h-10 w-24 cursor-pointer rounded border border-slate-200 bg-white p-1"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-6 rounded-lg bg-[#0b1528] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
              >
                {t.seller.save}
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setProductModalOpen(false)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="animate-mf-fade max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-[#0b1528]">
                {form.id ? t.seller.editProduct : t.seller.addProduct}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.seller.productNameEn} *
                </label>
                <input
                  type="text"
                  value={form.nameEn}
                  onChange={(e) => setForm((f) => ({ ...f, nameEn: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.seller.productNameBn}
                </label>
                <input
                  type="text"
                  value={form.nameBn}
                  onChange={(e) => setForm((f) => ({ ...f, nameBn: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">SKU</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono focus:border-[#1d4ed8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.seller.category}
                </label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.seller.priceBDT} *
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono focus:border-[#1d4ed8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.seller.stockQty}
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono focus:border-[#1d4ed8] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600">
                  {t.seller.productDescEn}
                </label>
                <textarea
                  rows={2}
                  value={form.descEn}
                  onChange={(e) => setForm((f) => ({ ...f, descEn: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600">
                  {t.seller.imageSelect}
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {STUDIO_IMAGE_LIBRARY.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, image: img.url, customUrl: '' }))}
                      className={`aspect-square overflow-hidden rounded-lg border-2 ${
                        form.image === img.url && !form.customUrl
                          ? 'border-[#1d4ed8]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SmartImage src={img.url} alt={img.label} />
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  value={form.customUrl}
                  onChange={(e) => setForm((f) => ({ ...f, customUrl: e.target.value }))}
                  placeholder={t.seller.customImageUrl}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#1d4ed8] focus:outline-none"
                />
              </div>
            </div>

            {formError && <p className="mt-3 text-xs font-medium text-rose-600">{formError}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.seller.cancel}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#0b1528] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
              >
                {t.seller.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
