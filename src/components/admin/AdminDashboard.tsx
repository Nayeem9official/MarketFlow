import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Download,
  Image as ImageIcon,
  LayoutDashboard,
  Package,
  Percent,
  ShoppingCart,
  Store as StoreIcon,
  Trash2,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { STUDIO_IMAGE_LIBRARY } from '../../data/images';
import { AdminTab, OrderStatus } from '../../types';
import { exportOrdersCSV, formatBDT, formatDateTime, formatNumber } from '../../utils/format';
import { OrderStatusLabel, SmartImage, StoreStatusLabel } from '../ui/Primitives';

export const AdminDashboard: React.FC = () => {
  const {
    lang,
    t,
    stores,
    categories,
    products,
    users,
    orders,
    banners,
    activities,
    commissionRate,
    setCommissionRate,
    updateStoreStatus,
    updateOrderStatus,
    updateProduct,
    deleteProduct,
    toggleUserStatus,
    addCategory,
    deleteCategory,
    addBanner,
    toggleBannerActive,
    deleteBanner,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [rateInput, setRateInput] = useState(String(commissionRate));
  useEffect(() => {
    setRateInput(String(commissionRate));
  }, [commissionRate]);
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatBn, setNewCatBn] = useState('');
  const [bannerTitleEn, setBannerTitleEn] = useState('');
  const [bannerTitleBn, setBannerTitleBn] = useState('');
  const [bannerSubEn, setBannerSubEn] = useState('');
  const [bannerImage, setBannerImage] = useState<string>(STUDIO_IMAGE_LIBRARY[0].url);

  const activeStoresCount = stores.filter((s) => s.status === 'active').length;
  const pendingStoresCount = stores.filter((s) => s.status === 'pending').length;
  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const platformGmv = validOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const totalCommission = validOrders.reduce((sum, o) => sum + o.commissionAmount, 0);

  const revenueByStore = useMemo(() => {
    const map = stores.map((store) => {
      const revenue = validOrders
        .filter((o) => o.storeId === store.id)
        .reduce((sum, o) => sum + o.subtotal, 0);
      return { store, revenue };
    });
    const max = Math.max(...map.map((m) => m.revenue), 1);
    return { items: map.sort((a, b) => b.revenue - a.revenue), max };
  }, [stores, validOrders]);

  const handleCommissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(rateInput);
    if (!Number.isNaN(numeric)) {
      setCommissionRate(numeric);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatEn.trim()) return;
    addCategory(newCatEn, newCatBn);
    setNewCatEn('');
    setNewCatBn('');
  };

  const handleAddBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitleEn.trim()) return;
    addBanner({
      title: { en: bannerTitleEn.trim(), bn: bannerTitleBn.trim() || bannerTitleEn.trim() },
      subtitle: {
        en: bannerSubEn.trim() || 'Featured seasonal showcase powered by MarketFlow.',
        bn: bannerSubEn.trim() || 'মার্কেটফ্লো পরিচালিত বিশেষ মৌসুমী সংগ্রহ।',
      },
      ctaLabel: { en: 'Explore Now', bn: 'এখনই দেখুন' },
      image: bannerImage,
      active: true,
    });
    setBannerTitleEn('');
    setBannerTitleBn('');
    setBannerSubEn('');
  };

  const navItems: { id: AdminTab; label: string; Icon: React.ElementType }[] = [
    { id: 'overview', label: t.admin.tabs.overview, Icon: LayoutDashboard },
    { id: 'stores', label: t.admin.tabs.stores, Icon: StoreIcon },
    { id: 'orders', label: t.admin.tabs.orders, Icon: ShoppingCart },
    { id: 'products', label: t.admin.tabs.products, Icon: Package },
    { id: 'users', label: t.admin.tabs.users, Icon: Users },
    { id: 'cms', label: t.admin.tabs.cms, Icon: ImageIcon },
    { id: 'commissions', label: t.admin.tabs.commissions, Icon: Percent },
    { id: 'activity', label: t.admin.tabs.activity, Icon: Activity },
  ];

  const orderStatuses: OrderStatus[] = [
    'pending',
    'confirmed',
    'packed',
    'shipped',
    'delivered',
    'cancelled',
  ];

  return (
    <div className="min-h-[calc(100vh-44px)] bg-slate-50">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 border-b border-slate-200 bg-[#0b1528] text-slate-200 lg:min-h-[calc(100vh-44px)] lg:w-64 lg:border-r lg:border-b-0">
          <div className="p-5">
            <p className="text-lg font-bold tracking-tight text-white">{t.brandName}</p>
            <p className="mt-0.5 text-xs text-blue-300">{t.admin.dashboardTitle}</p>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-6">
            {navItems.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1d4ed8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <main className="min-w-0 flex-1 p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs text-slate-500">
                {t.companyName} / {t.admin.tabs[activeTab]}
              </p>
              <h1 className="text-2xl font-bold text-[#0b1528]">{t.admin.tabs[activeTab]}</h1>
            </div>
            {(activeTab === 'orders' || activeTab === 'commissions') && (
              <button
                type="button"
                onClick={() => exportOrdersCSV(orders, 'marketflow-platform-orders.csv')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                {t.admin.exportPlatformCsv}
              </button>
            )}
          </div>

          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="animate-mf-fade space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">{t.admin.kpis.platformGmv}</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0b1528] tabular-nums">
                    {formatBDT(platformGmv, lang)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {t.admin.kpis.commissionEarned} ({commissionRate}%)
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#1d4ed8] tabular-nums">
                    {formatBDT(totalCommission, lang)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">{t.admin.kpis.activeStores}</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0b1528] tabular-nums">
                    {formatNumber(activeStoresCount, lang)}
                    {pendingStoresCount > 0 && (
                      <span className="ml-2 font-sans text-xs font-medium text-amber-700">
                        ({formatNumber(pendingStoresCount, lang)} {t.admin.kpis.pendingApprovals})
                      </span>
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">{t.admin.kpis.totalOrders}</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0b1528] tabular-nums">
                    {formatNumber(orders.length, lang)} ·{' '}
                    <span className="text-sm font-medium text-slate-500">
                      {formatNumber(users.length, lang)} {t.admin.kpis.customers}
                    </span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7">
                  <h2 className="text-sm font-bold text-[#0b1528]">{t.admin.revenueByStore}</h2>
                  <div className="mt-5 space-y-4">
                    {revenueByStore.items.map(({ store, revenue }) => {
                      const pct = Math.round((revenue / revenueByStore.max) * 100);
                      return (
                        <div key={store.id} className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#0b1528]">
                              {store.name[lang]}
                            </span>
                            <span className="font-mono font-semibold text-slate-700 tabular-nums">
                              {formatBDT(revenue, lang)}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-slate-100">
                            <div
                              className="h-2.5 rounded-full bg-[#1d4ed8] transition-all duration-300"
                              style={{ width: `${Math.max(revenue > 0 ? 4 : 0, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-5">
                  <h2 className="text-sm font-bold text-[#0b1528]">{t.admin.tabs.activity}</h2>
                  <div className="mt-4 divide-y divide-slate-100">
                    {activities.slice(0, 6).map((act) => (
                      <div key={act.id} className="py-2.5 text-xs">
                        <p className="text-slate-700">{act.action[lang]}</p>
                        <p className="mt-0.5 text-slate-400 tabular-nums">
                          {act.actor} · {formatDateTime(act.timestamp, lang)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Store Management */}
          {activeTab === 'stores' && (
            <div className="animate-mf-fade overflow-hidden rounded-xl border border-slate-200 bg-white">
              {/* Mobile stacked card layout so Status & Actions never clip */}
              <div className="divide-y divide-slate-100 md:hidden">
                {stores.map((store) => (
                  <div key={store.id} className="space-y-3 p-4 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0b1528]">
                          {store.name[lang]}
                        </p>
                        <p className="mt-0.5 text-slate-500">
                          {store.city} · <span className="font-mono">{store.phone}</span>
                        </p>
                      </div>
                      <div className="shrink-0">
                        <StoreStatusLabel
                          status={store.status}
                          label={t.storeStatuses[store.status]}
                        />
                      </div>
                    </div>

                    <div className="text-slate-600">
                      <span className="font-medium text-slate-500">{t.admin.owner}:</span>{' '}
                      {store.ownerName}{' '}
                      <span className="text-slate-400">· {store.email}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {store.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStoreStatus(store.id, 'active')}
                            className="rounded-md bg-emerald-600 px-3 py-2 font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                          >
                            {t.admin.approve}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStoreStatus(store.id, 'rejected')}
                            className="rounded-md border border-slate-200 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                          >
                            {t.admin.reject}
                          </button>
                        </>
                      )}
                      {store.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => updateStoreStatus(store.id, 'suspended')}
                          className="rounded-md border border-rose-200 px-3 py-2 font-semibold text-rose-700 hover:bg-rose-50 whitespace-nowrap"
                        >
                          {t.admin.suspend}
                        </button>
                      )}
                      {(store.status === 'suspended' || store.status === 'rejected') && (
                        <button
                          type="button"
                          onClick={() => updateStoreStatus(store.id, 'active')}
                          className="rounded-md bg-[#0b1528] px-3 py-2 font-semibold text-white hover:bg-[#1d4ed8] whitespace-nowrap"
                        >
                          {t.admin.reactivate}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop / Tablet horizontal table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[660px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold whitespace-nowrap">Store</th>
                      <th className="px-5 py-3 font-semibold whitespace-nowrap">{t.admin.owner}</th>
                      <th className="px-5 py-3 font-semibold whitespace-nowrap">Status</th>
                      <th className="px-5 py-3 font-semibold text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {stores.map((store) => (
                      <tr key={store.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0b1528]">{store.name[lang]}</p>
                          <p className="text-slate-500 whitespace-nowrap">
                            {store.city} · <span className="font-mono">{store.phone}</span>
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {store.ownerName}
                          <p className="text-slate-400">{store.email}</p>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <StoreStatusLabel
                            status={store.status}
                            label={t.storeStatuses[store.status]}
                          />
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex flex-wrap justify-end gap-2">
                            {store.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => updateStoreStatus(store.id, 'active')}
                                  className="rounded-md bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                                >
                                  {t.admin.approve}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateStoreStatus(store.id, 'rejected')}
                                  className="rounded-md border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                                >
                                  {t.admin.reject}
                                </button>
                              </>
                            )}
                            {store.status === 'active' && (
                              <button
                                type="button"
                                onClick={() => updateStoreStatus(store.id, 'suspended')}
                                className="rounded-md border border-rose-200 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-50 whitespace-nowrap"
                              >
                                {t.admin.suspend}
                              </button>
                            )}
                            {(store.status === 'suspended' || store.status === 'rejected') && (
                              <button
                                type="button"
                                onClick={() => updateStoreStatus(store.id, 'active')}
                                className="rounded-md bg-[#0b1528] px-3 py-1.5 font-semibold text-white hover:bg-[#1d4ed8] whitespace-nowrap"
                              >
                                {t.admin.reactivate}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Platform Orders */}
          {activeTab === 'orders' && (
            <div className="animate-mf-fade overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">{t.orders.orderId}</th>
                      <th className="px-5 py-3 font-semibold">Tenant Store</th>
                      <th className="px-5 py-3 font-semibold">Customer</th>
                      <th className="px-5 py-3 font-semibold text-right">Subtotal</th>
                      <th className="px-5 py-3 font-semibold text-right">{t.admin.platformFee}</th>
                      <th className="px-5 py-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {orders.map((order) => {
                      const store = stores.find((s) => s.id === order.storeId);
                      return (
                        <tr key={order.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono font-semibold text-[#0b1528]">
                            {order.id}
                          </td>
                          <td className="px-5 py-3 text-slate-700">{store?.name[lang]}</td>
                          <td className="px-5 py-3 text-slate-600">{order.customerName}</td>
                          <td className="px-5 py-3 text-right font-mono text-[#0b1528] tabular-nums">
                            {formatBDT(order.subtotal, lang)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono font-semibold text-[#1d4ed8] tabular-nums">
                            {formatBDT(order.commissionAmount, lang)}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value as OrderStatus, 'admin')
                              }
                              className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                            >
                              {orderStatuses.map((st) => (
                                <option key={st} value={st}>
                                  {t.statuses[st]}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Product Moderation */}
          {activeTab === 'products' && (
            <div className="animate-mf-fade overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Product</th>
                      <th className="px-5 py-3 font-semibold">Store</th>
                      <th className="px-5 py-3 font-semibold text-right">Price</th>
                      <th className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {products.map((product) => {
                      const store = stores.find((s) => s.id === product.storeId);
                      return (
                        <tr key={product.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-12 shrink-0 overflow-hidden rounded bg-slate-100">
                                <SmartImage src={product.images[0]} alt={product.name[lang]} />
                              </div>
                              <span className="font-semibold text-[#0b1528]">
                                {product.name[lang]}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-slate-600">{store?.name[lang]}</td>
                          <td className="px-5 py-3 text-right font-mono tabular-nums">
                            {formatBDT(product.price, lang)}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  updateProduct(product.id, { featured: !product.featured })
                                }
                                className={`rounded border px-2.5 py-1 font-medium ${
                                  product.featured
                                    ? 'border-[#1d4ed8] bg-blue-50 text-[#1d4ed8]'
                                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                {product.featured ? t.admin.unfeature : t.admin.feature}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(product.id)}
                                className="rounded border border-rose-200 px-2 py-1 text-rose-700 hover:bg-rose-50"
                                aria-label="Delete product"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users Directory */}
          {activeTab === 'users' && (
            <div className="animate-mf-fade overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Name</th>
                      <th className="px-5 py-3 font-semibold">Role</th>
                      <th className="px-5 py-3 font-semibold">Phone</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-[#0b1528]">{user.name}</p>
                          <p className="text-slate-400">
                            {user.email} · {user.city}
                          </p>
                        </td>
                        <td className="px-5 py-3 capitalize text-slate-600">
                          {t.roles[user.role]}
                        </td>
                        <td className="px-5 py-3 font-mono text-slate-600">{user.phone}</td>
                        <td
                          className={`px-5 py-3 font-semibold ${
                            user.status === 'active' ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {user.status === 'active' ? t.storeStatuses.active : t.storeStatuses.suspended}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => toggleUserStatus(user.id)}
                            className="rounded border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
                          >
                            {user.status === 'active' ? t.admin.suspend : t.admin.reactivate}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Categories & Banners CMS */}
          {activeTab === 'cms' && (
            <div className="animate-mf-fade grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Categories */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-5">
                <h2 className="text-sm font-bold text-[#0b1528]">{t.admin.addCategory}</h2>
                <form onSubmit={handleAddCategory} className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    placeholder={t.admin.categoryNameEn}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#1d4ed8] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newCatBn}
                    onChange={(e) => setNewCatBn(e.target.value)}
                    placeholder={t.admin.categoryNameBn}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#1d4ed8] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0b1528] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
                  >
                    {t.admin.addCategory}
                  </button>
                </form>

                <div className="mt-6 divide-y divide-slate-100">
                  {categories.map((cat) => (
                    <div key={cat.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-[#0b1528]">{cat.name.en}</p>
                        <p className="text-slate-500">{cat.name.bn}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat.id)}
                        className="text-slate-400 hover:text-rose-600"
                        aria-label="Delete category"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Banners */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7">
                <h2 className="text-sm font-bold text-[#0b1528]">{t.admin.addBanner}</h2>
                <form onSubmit={handleAddBanner} className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={bannerTitleEn}
                    onChange={(e) => setBannerTitleEn(e.target.value)}
                    placeholder={t.admin.bannerTitleEn}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#1d4ed8] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={bannerTitleBn}
                    onChange={(e) => setBannerTitleBn(e.target.value)}
                    placeholder={t.admin.bannerTitleBn}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#1d4ed8] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={bannerSubEn}
                    onChange={(e) => setBannerSubEn(e.target.value)}
                    placeholder={t.admin.bannerSubEn}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs sm:col-span-2 focus:border-[#1d4ed8] focus:outline-none"
                  />
                  <select
                    value={bannerImage}
                    onChange={(e) => setBannerImage(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    {STUDIO_IMAGE_LIBRARY.map((img) => (
                      <option key={img.id} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af]"
                  >
                    {t.admin.addBanner}
                  </button>
                </form>

                <div className="mt-6 space-y-3">
                  {banners.map((banner) => (
                    <div
                      key={banner.id}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"
                    >
                      <div className="h-12 w-20 shrink-0 overflow-hidden rounded bg-slate-100">
                        <SmartImage src={banner.image} alt={banner.title[lang]} />
                      </div>
                      <div className="min-w-0 flex-1 text-xs">
                        <p className="truncate font-semibold text-[#0b1528]">
                          {banner.title[lang]}
                        </p>
                        <p className="truncate text-slate-500">{banner.subtitle[lang]}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBannerActive(banner.id)}
                        className={`rounded border px-2.5 py-1 text-[11px] font-semibold ${
                          banner.active
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-500'
                        }`}
                      >
                        {banner.active ? t.admin.toggleActive : t.admin.toggleHidden}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBanner(banner.id)}
                        className="text-slate-400 hover:text-rose-600"
                        aria-label="Delete banner"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Commissions */}
          {activeTab === 'commissions' && (
            <div className="animate-mf-fade space-y-6">
              <form
                onSubmit={handleCommissionSubmit}
                className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    {t.admin.commissionRate}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    step={0.5}
                    value={rateInput}
                    onChange={(e) => setRateInput(e.target.value)}
                    className="mt-1.5 w-36 rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm font-bold text-[#0b1528] focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0b1528] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
                >
                  {t.admin.saveRate}
                </button>
                <div className="ml-auto text-right">
                  <p className="text-xs text-slate-500">{t.admin.kpis.commissionEarned}</p>
                  <p className="font-mono text-2xl font-bold text-[#1d4ed8] tabular-nums">
                    {formatBDT(totalCommission, lang)}
                  </p>
                </div>
              </form>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">{t.orders.orderId}</th>
                        <th className="px-5 py-3 font-semibold">Store</th>
                        <th className="px-5 py-3 font-semibold text-right">Order Subtotal</th>
                        <th className="px-5 py-3 font-semibold text-right">
                          {t.admin.platformFee} ({commissionRate}%)
                        </th>
                        <th className="px-5 py-3 font-semibold text-right">
                          {t.admin.sellerPayout}
                        </th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {orders.map((order) => {
                        const store = stores.find((s) => s.id === order.storeId);
                        const payout = order.subtotal - order.commissionAmount;
                        return (
                          <tr key={order.id}>
                            <td className="px-5 py-3 font-mono font-semibold text-[#0b1528]">
                              {order.id}
                            </td>
                            <td className="px-5 py-3 text-slate-600">{store?.name[lang]}</td>
                            <td className="px-5 py-3 text-right font-mono tabular-nums">
                              {formatBDT(order.subtotal, lang)}
                            </td>
                            <td className="px-5 py-3 text-right font-mono font-semibold text-[#1d4ed8] tabular-nums">
                              {formatBDT(order.commissionAmount, lang)}
                            </td>
                            <td className="px-5 py-3 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                              {formatBDT(payout, lang)}
                            </td>
                            <td className="px-5 py-3">
                              <OrderStatusLabel
                                status={order.status}
                                label={t.statuses[order.status]}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Activity Audit Log */}
          {activeTab === 'activity' && (
            <div className="animate-mf-fade rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
              {activities.map((act) => (
                <div key={act.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs">
                  <div>
                    <p className="font-medium text-[#0b1528]">{act.action[lang]}</p>
                    <p className="mt-0.5 text-slate-500">
                      {act.actor} · {t.roles[act.role]}
                    </p>
                  </div>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {formatDateTime(act.timestamp, lang)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
