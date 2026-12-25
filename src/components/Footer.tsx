import React from 'react';
import { useStore } from '../context/StoreContext';
import { MarketplaceTab } from '../types';

interface FooterProps {
  onSelectTab: (tab: MarketplaceTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  const { t, setRole } = useStore();

  return (
    <footer className="border-t border-slate-200 bg-[#0b1528] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="text-xl font-bold tracking-tight text-white">{t.brandName}</p>
            <p className="mt-1 text-xs font-medium text-blue-300">
              {t.companyName} · {t.tagline}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {t.footer.description}
            </p>
            <p className="mt-3 max-w-md text-xs text-slate-500">{t.footer.demoNote}</p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-white">{t.footer.explore}</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setRole('customer');
                    onSelectTab('home');
                  }}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.marketplace}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setRole('customer');
                    onSelectTab('stores');
                  }}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.stores}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setRole('customer');
                    onSelectTab('orders');
                  }}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.orders}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-white">{t.footer.portals}</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className="hover:text-white transition-colors"
                >
                  {t.roles.customer}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className="hover:text-white transition-colors"
                >
                  {t.roles.seller}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className="hover:text-white transition-colors"
                >
                  {t.roles.admin}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-slate-500">
          © {new Date().getFullYear()} {t.footer.rights}
        </div>
      </div>
    </footer>
  );
};
