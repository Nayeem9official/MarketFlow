import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MarketplaceTab } from '../../types';
import { formatNumber } from '../../utils/format';

interface HeaderProps {
  activeTab: MarketplaceTab;
  onSelectTab: (tab: MarketplaceTab) => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onSelectTab, onOpenCart }) => {
  const { lang, t, cartCount, wishlist } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: MarketplaceTab; label: string }[] = [
    { id: 'home', label: t.nav.marketplace },
    { id: 'stores', label: t.nav.stores },
    { id: 'orders', label: t.nav.orders },
    {
      id: 'wishlist',
      label:
        wishlist.length > 0
          ? `${t.nav.wishlist} (${formatNumber(wishlist.length, lang)})`
          : t.nav.wishlist,
    },
  ];

  const handleNavClick = (tab: MarketplaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="text-xl font-bold tracking-tight text-[#0b1528] whitespace-nowrap shrink-0"
        >
          {t.brandName}
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#1d4ed8]'
                    : 'text-slate-600 hover:text-[#0b1528]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute right-0 -bottom-[21px] left-0 h-0.5 bg-[#1d4ed8]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0b1528] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] whitespace-nowrap shrink-0"
            aria-label={`${t.nav.bag} (${cartCount})`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.nav.bag}</span>
            <span className="tabular-nums text-blue-200">
              ({formatNumber(cartCount, lang)})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-blue-50 text-[#1d4ed8]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
