import React from 'react';
import { Minus, Plus, ShoppingBag, Store as StoreIcon, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatBDT, formatNumber } from '../../utils/format';
import { EmptyState, SmartImage } from '../ui/Primitives';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose, onCheckout }) => {
  const { lang, t, cart, products, stores, updateCartQuantity, removeFromCart } = useStore();

  if (!open) return null;

  // Group cart items by tenant store
  const grouped = new Map<string, typeof cart>();
  cart.forEach((item) => {
    const list = grouped.get(item.storeId) ?? [];
    list.push(item);
    grouped.set(item.storeId, list);
  });

  const grandSubtotal = cart.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId);
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
      onClick={onClose}
    >
      <aside
        className="animate-mf-drawer flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#0b1528]">{t.cart.title}</h2>
            <p className="text-xs text-slate-500">{t.cart.multiVendorHint}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title={t.cart.emptyTitle}
              description={t.cart.emptyDesc}
              actionLabel={t.cart.continueShopping}
              onAction={onClose}
            />
          ) : (
            <div className="space-y-6">
              {Array.from(grouped.entries()).map(([storeId, items]) => {
                const store = stores.find((s) => s.id === storeId);
                const storeSubtotal = items.reduce((sum, ci) => {
                  const p = products.find((prod) => prod.id === ci.productId);
                  return sum + (p?.price ?? 0) * ci.quantity;
                }, 0);

                return (
                  <div key={storeId} className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0b1528]">
                        <StoreIcon className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
                        {store?.name[lang] ?? storeId}
                      </span>
                      <span className="font-mono font-medium text-slate-600 tabular-nums">
                        {formatBDT(storeSubtotal, lang)}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {items.map((item) => {
                        const product = products.find((p) => p.id === item.productId);
                        if (!product) return null;
                        return (
                          <div
                            key={`${item.productId}-${item.selectedOption ?? 'default'}`}
                            className="flex gap-3"
                          >
                            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                              <SmartImage src={product.images[0]} alt={product.name[lang]} />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col">
                              <div className="flex items-start justify-between gap-2">
                                <p className="truncate text-sm font-medium text-[#0b1528]">
                                  {product.name[lang]}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(item.productId, item.selectedOption)}
                                  className="text-slate-400 hover:text-rose-600"
                                  aria-label={t.cart.remove}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              {item.selectedOption && (
                                <span className="text-xs text-slate-500">{item.selectedOption}</span>
                              )}
                              <div className="mt-auto flex items-center justify-between pt-2">
                                <div className="inline-flex items-center rounded-md border border-slate-200">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQuantity(item.productId, item.selectedOption, -1)
                                    }
                                    className="flex h-7 w-7 items-center justify-center text-slate-600 hover:text-[#0b1528]"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                                    {formatNumber(item.quantity, lang)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQuantity(item.productId, item.selectedOption, 1)
                                    }
                                    className="flex h-7 w-7 items-center justify-center text-slate-600 hover:text-[#0b1528]"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                                <span className="font-mono text-sm font-semibold text-[#0b1528] tabular-nums">
                                  {formatBDT(product.price * item.quantity, lang)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">{t.cart.subtotal}</span>
              <span className="font-mono text-lg font-bold text-[#0b1528] tabular-nums">
                {formatBDT(grandSubtotal, lang)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">{t.cart.shippingNotice}</p>
            <button
              type="button"
              onClick={onCheckout}
              className="mt-4 min-h-[44px] w-full rounded-lg bg-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af]"
            >
              {t.cart.checkoutBtn}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
