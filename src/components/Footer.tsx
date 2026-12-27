import React, { useEffect, useState } from 'react';
import { Code2, Mail, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MarketplaceTab } from '../types';

interface FooterProps {
  onSelectTab: (tab: MarketplaceTab) => void;
}

type InfoModalType = 'privacy' | 'terms' | 'about' | 'architecture' | null;

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  const { t, setRole, resetDemoData } = useStore();
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const navigateMarketplace = (tab: MarketplaceTab) => {
    setRole('customer');
    onSelectTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="border-t border-white/10 bg-[#070e1c] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Brand column */}
            <div className="sm:col-span-2 lg:col-span-4 lg:pr-6">
              <div className="flex items-center gap-3">
                {/* Branded square SVG icon */}
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1d4ed8] shadow-sm ring-1 ring-white/15">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 text-white"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 18V7.5L8.5 12L12 8.5L15.5 12L20 7.5V18"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M4 18H20"
                      stroke="#93c5fd"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-xl font-bold leading-none tracking-tight text-white">
                    {t.brandName}
                  </p>
                  <p className="mt-1 text-xs font-medium text-blue-300">
                    {t.companyName}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm font-medium text-slate-200">{t.tagline}</p>
              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-slate-400">
                {t.footer.description}
              </p>
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate-500">
                {t.footer.demoNote}
              </p>
            </div>

            {/* Marketplace column */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-semibold tracking-wide text-white">
                {t.footer.explore}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateMarketplace('home')}
                    className="transition-colors hover:text-white whitespace-nowrap"
                  >
                    {t.nav.marketplace}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateMarketplace('stores')}
                    className="transition-colors hover:text-white whitespace-nowrap"
                  >
                    {t.nav.stores}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateMarketplace('orders')}
                    className="transition-colors hover:text-white whitespace-nowrap"
                  >
                    {t.nav.orders}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateMarketplace('wishlist')}
                    className="transition-colors hover:text-white whitespace-nowrap"
                  >
                    {t.nav.wishlist}
                  </button>
                </li>
              </ul>
            </div>

            {/* Demo Portals column */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-semibold tracking-wide text-white">
                {t.footer.portals}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className="transition-colors hover:text-white whitespace-nowrap"
                  >
                    {t.roles.customer}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className="transition-colors hover:text-white whitespace-nowrap"
                  >
                    {t.roles.seller}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className="transition-colors hover:text-white whitespace-nowrap"
                  >
                    {t.roles.admin}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-blue-300 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.resetDemo}</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Developer / NYM TECH column */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-semibold tracking-wide text-white">
                {t.footer.developer}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('about')}
                    className="transition-colors hover:text-white whitespace-nowrap"
                  >
                    {t.footer.aboutNym}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('architecture')}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-white whitespace-nowrap"
                  >
                    <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.footer.architecture}</span>
                  </button>
                </li>
                <li>
                  <a
                    href="mailto:contact@nymtech.demo"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-white whitespace-nowrap"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.footer.contact}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} {t.footer.rights}</p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setActiveModal('privacy')}
                className="transition-colors hover:text-white whitespace-nowrap"
              >
                {t.footer.privacyPolicy}
              </button>
              <span className="text-white/20" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveModal('terms')}
                className="transition-colors hover:text-white whitespace-nowrap"
              >
                {t.footer.termsOfService}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal & Info Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="animate-mf-fade flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#0b1528] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                {activeModal === 'privacy' || activeModal === 'terms' ? (
                  <ShieldCheck className="h-4 w-4 text-blue-300" aria-hidden="true" />
                ) : (
                  <Code2 className="h-4 w-4 text-blue-300" aria-hidden="true" />
                )}
                <h2 className="text-base font-bold">
                  {activeModal === 'privacy' && t.footer.privacyTitle}
                  {activeModal === 'terms' && t.footer.termsTitle}
                  {activeModal === 'about' && t.footer.aboutTitle}
                  {activeModal === 'architecture' && t.footer.archTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                aria-label={t.footer.closeModal}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-600">
              {activeModal === 'privacy' && (
                <>
                  <p className="text-slate-800 font-medium">{t.footer.privacyIntro}</p>
                  <ul className="mt-4 space-y-2.5 list-disc pl-5">
                    {t.footer.privacyPoints.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                </>
              )}

              {activeModal === 'terms' && (
                <>
                  <p className="text-slate-800 font-medium">{t.footer.termsIntro}</p>
                  <ul className="mt-4 space-y-2.5 list-disc pl-5">
                    {t.footer.termsPoints.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                </>
              )}

              {activeModal === 'about' && (
                <p className="text-slate-700">{t.footer.aboutBody}</p>
              )}

              {activeModal === 'architecture' && (
                <p className="text-slate-700">{t.footer.archBody}</p>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg bg-[#0b1528] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1d4ed8]"
              >
                {t.footer.closeModal}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
