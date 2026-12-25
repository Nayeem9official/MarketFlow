import React, { useState } from 'react';
import { CheckCircle2, Info, Store as StoreIcon, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DeliveryMethodId, Order, PaymentMethodId } from '../../types';
import { BD_DIVISIONS, DELIVERY_FEES, formatBDT, formatNumber, isValidBDPhone } from '../../utils/format';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  onViewOrders: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ open, onClose, onViewOrders }) => {
  const { lang, t, cart, products, stores, placeMultiVendorOrder } = useStore();
  const [fullName, setFullName] = useState('Tanvir Ahmed');
  const [phone, setPhone] = useState('+880 1712-334455');
  const [division, setDivision] = useState('Dhaka');
  const [area, setArea] = useState('Banani, Block F');
  const [street, setStreet] = useState('House 24, Flat 4B, Road 11');
  const [note, setNote] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('dhaka_standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cod');
  const [error, setError] = useState('');
  const [confirmedOrders, setConfirmedOrders] = useState<Order[] | null>(null);

  if (!open) return null;

  // Compute vendor split preview
  const vendorGroups = Array.from(
    cart.reduce((map, item) => {
      const list = map.get(item.storeId) ?? [];
      list.push(item);
      map.set(item.storeId, list);
      return map;
    }, new Map<string, typeof cart>())
  ).map(([storeId, items]) => {
    const store = stores.find((s) => s.id === storeId);
    const subtotal = items.reduce((sum, ci) => {
      const p = products.find((prod) => prod.id === ci.productId);
      return sum + (p?.price ?? 0) * ci.quantity;
    }, 0);
    const itemCount = items.reduce((sum, ci) => sum + ci.quantity, 0);
    const shipping = DELIVERY_FEES[deliveryMethod];
    return { storeId, store, itemCount, subtotal, shipping, total: subtotal + shipping };
  });

  const grandTotal = vendorGroups.reduce((sum, g) => sum + g.total, 0);

  const handleClose = () => {
    setConfirmedOrders(null);
    setError('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !area.trim() || !street.trim()) {
      setError(t.checkout.fillRequired);
      return;
    }
    if (!isValidBDPhone(phone)) {
      setError(t.checkout.phoneError);
      return;
    }
    const created = placeMultiVendorOrder(
      { fullName, phone, division, area, street, note },
      deliveryMethod,
      paymentMethod
    );
    if (created.length > 0) {
      setConfirmedOrders(created);
      setError('');
    }
  };

  const deliveryOptions: DeliveryMethodId[] = [
    'dhaka_standard',
    'dhaka_express',
    'outside_dhaka',
    'store_pickup',
  ];
  const paymentOptions: PaymentMethodId[] = ['cod', 'bkash', 'nagad', 'card'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.checkout.title}
      onClick={handleClose}
    >
      <div
        className="animate-mf-fade flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-bold text-[#0b1528]">{t.checkout.title}</h2>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close checkout"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6">
          {confirmedOrders ? (
            <div className="mx-auto max-w-xl py-4 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold text-[#0b1528]">
                {t.checkout.confirmedTitle}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{t.checkout.confirmedSubtitle}</p>
              <p className="mt-2 font-mono text-xs text-slate-500">
                {t.checkout.orderGroup}: {confirmedOrders[0].parentOrderGroupId}
              </p>

              <div className="mt-6 space-y-3 text-left">
                {confirmedOrders.map((order) => {
                  const store = stores.find((s) => s.id === order.storeId);
                  return (
                    <div
                      key={order.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#0b1528]">{order.id}</p>
                        <p className="text-xs text-slate-500">
                          {store?.name[lang] ?? order.storeId} · {t.statuses[order.status]}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#0b1528] tabular-nums">
                        {formatBDT(order.total, lang)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onViewOrders();
                  }}
                  className="rounded-lg bg-[#0b1528] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
                >
                  {t.checkout.viewOrders}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.checkout.keepShopping}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left column: Form */}
              <div className="space-y-6 lg:col-span-7">
                <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
                  <span>{t.checkout.demoWarning}</span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#0b1528]">
                    {t.checkout.deliveryDetails}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">
                        {t.checkout.fullName} *
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t.checkout.fullNamePlaceholder}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">
                        {t.checkout.phone} *
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.checkout.phonePlaceholder}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono focus:border-[#1d4ed8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">
                        {t.checkout.division} *
                      </label>
                      <select
                        value={division}
                        onChange={(e) => setDivision(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                      >
                        {BD_DIVISIONS.map((div) => (
                          <option key={div} value={div}>
                            {div}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">
                        {t.checkout.area} *
                      </label>
                      <input
                        type="text"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder={t.checkout.areaPlaceholder}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-600">
                        {t.checkout.street} *
                      </label>
                      <input
                        type="text"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder={t.checkout.streetPlaceholder}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Delivery method */}
                <div>
                  <h3 className="text-sm font-bold text-[#0b1528]">
                    {t.checkout.deliveryMethod}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {deliveryOptions.map((id) => {
                      const fee = DELIVERY_FEES[id];
                      const selected = deliveryMethod === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setDeliveryMethod(id)}
                          className={`rounded-xl border p-3 text-left transition-colors ${
                            selected
                              ? 'border-[#1d4ed8] bg-blue-50/70'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0b1528]">
                            <span>{t.deliveryMethods[id].label}</span>
                            <span className="font-mono tabular-nums text-[#1d4ed8]">
                              {fee === 0 ? t.checkout.free : formatBDT(fee, lang)}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {t.deliveryMethods[id].eta}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Payment method */}
                <div>
                  <h3 className="text-sm font-bold text-[#0b1528]">
                    {t.checkout.paymentMethod}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {paymentOptions.map((id) => {
                      const selected = paymentMethod === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setPaymentMethod(id)}
                          className={`rounded-xl border p-3 text-left transition-colors ${
                            selected
                              ? 'border-[#1d4ed8] bg-blue-50/70'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#0b1528]">
                            {t.paymentMethods[id].label}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {t.paymentMethods[id].note}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right column: Split preview */}
              <div className="lg:col-span-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="text-sm font-bold text-[#0b1528]">
                    {t.checkout.splitSummary}
                  </h3>
                  <div className="mt-4 space-y-4">
                    {vendorGroups.map((group) => (
                      <div
                        key={group.storeId}
                        className="border-b border-slate-200 pb-3.5 last:border-0 last:pb-0 text-xs"
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-[#0b1528]">
                          <StoreIcon className="h-3.5 w-3.5 text-[#1d4ed8]" />
                          {group.store?.name[lang] ?? group.storeId}
                        </div>
                        <div className="mt-2 space-y-1 text-slate-600">
                          <div className="flex justify-between">
                            <span>
                              {formatNumber(group.itemCount, lang)} {t.checkout.items}
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatBDT(group.subtotal, lang)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>{t.checkout.shipping}</span>
                            <span className="font-mono tabular-nums">
                              {group.shipping === 0
                                ? t.checkout.free
                                : formatBDT(group.shipping, lang)}
                            </span>
                          </div>
                          <div className="flex justify-between pt-1 font-semibold text-[#0b1528]">
                            <span>{t.checkout.storeTotal}</span>
                            <span className="font-mono tabular-nums">
                              {formatBDT(group.total, lang)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 border-t border-slate-300 pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-semibold text-[#0b1528]">
                        {t.checkout.grandTotal}
                      </span>
                      <span className="font-mono text-xl font-bold text-[#0b1528] tabular-nums">
                        {formatBDT(grandTotal, lang)}
                      </span>
                    </div>
                  </div>

                  {error && (
                    <p className="mt-3 text-xs font-medium text-rose-600">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={vendorGroups.length === 0}
                    className="mt-5 min-h-[44px] w-full rounded-lg bg-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af] disabled:opacity-50"
                  >
                    {t.checkout.placeOrder}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
