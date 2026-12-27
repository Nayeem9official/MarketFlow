import React from 'react';
import { Home, Package, ShoppingBag, Store } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MarketplaceTab } from '../../types';
import { formatNumber } from '../../utils/format';

interface MobileBottomNavProps {
  activeTab: MarketplaceTab;
  selectedStoreId: string | null;
  cartOpen: boolean;
  onSelectTab: (tab: MarketplaceTab) => void;
  onOpenCart: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  selectedStoreId,
  cartOpen,
  onSelectTab,
  onOpenCart,
}) => {
  const { lang, t, cartCount } = useStore();

  const isHomeActive = !cartOpen && !selectedStoreId && activeTab === 'home';
  const isStoresActive = !cartOpen && (activeTab === 'stores' || Boolean(selectedStoreId));
  const isOrdersActive = !cartOpen && !selectedStoreId && activeTab === 'orders';

  const navButtonClass = (active: boolean) =>
    `relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
      active ? 'text-[#1d4ed8]' : 'text-slate-500 hover:text-[#0b1528]'
    }`;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
    >
      <div className="mx-auto flex h-14 max-w-lg items-stretch">
        <button
          type="button"
          onClick={() => {
            onSelectTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={navButtonClass(isHomeActive)}
          aria-current={isHomeActive ? 'page' : undefined}
        >
          {isHomeActive && (
            <span
              className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-b bg-[#1d4ed8]"
              aria-hidden="true"
            />
          )}
          <Home className="h-[19px] w-[19px]" strokeWidth={isHomeActive ? 2.2 : 1.8} aria-hidden="true" />
          <span>{t.bottomNav.home}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTab('stores');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={navButtonClass(isStoresActive)}
          aria-current={isStoresActive ? 'page' : undefined}
        >
          {isStoresActive && (
            <span
              className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-b bg-[#1d4ed8]"
              aria-hidden="true"
            />
          )}
          <Store className="h-[19px] w-[19px]" strokeWidth={isStoresActive ? 2.2 : 1.8} aria-hidden="true" />
          <span>{t.bottomNav.stores}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className={navButtonClass(cartOpen)}
          aria-label={`${t.bottomNav.bag} (${cartCount})`}
        >
          {cartOpen && (
            <span
              className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-b bg-[#1d4ed8]"
              aria-hidden="true"
            />
          )}
          <span className="relative inline-flex">
            <ShoppingBag
              className="h-[19px] w-[19px]"
              strokeWidth={cartOpen ? 2.2 : 1.8}
              aria-hidden="true"
            />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#1d4ed8] px-1 font-mono text-[10px] font-bold leading-none text-white tabular-nums">
                {formatNumber(cartCount, lang)}
              </span>
            )}
          </span>
          <span>{t.bottomNav.bag}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTab('orders');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={navButtonClass(isOrdersActive)}
          aria-current={isOrdersActive ? 'page' : undefined}
        >
          {isOrdersActive && (
            <span
              className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-b bg-[#1d4ed8]"
              aria-hidden="true"
            />
          )}
          <Package
            className="h-[19px] w-[19px]"
            strokeWidth={isOrdersActive ? 2.2 : 1.8}
            aria-hidden="true"
          />
          <span>{t.bottomNav.orders}</span>
        </button>
      </div>
    </nav>
  );
};
