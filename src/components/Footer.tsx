import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Mail,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MarketplaceTab } from '../types';

interface FooterProps {
  onSelectTab: (tab: MarketplaceTab) => void;
}

type InfoModalType = 'privacy' | 'terms' | 'about' | 'architecture' | 'contact' | null;

const CONTACT_EMAIL = 'nymtech.official@gmail.com';

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  const { t, setRole, resetDemoData, notify } = useStore();
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);
  const [copied, setCopied] = useState(false);

  // Quick demo inquiry form state
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqError, setInqError] = useState('');
  const [inqSubmitted, setInqSubmitted] = useState(false);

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

  const openContactModal = () => {
    setCopied(false);
    setInqError('');
    setInqSubmitted(false);
    setActiveModal('contact');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CONTACT_EMAIL;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    notify(t.footer.copied, 'success');
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inqName.trim() || !inqEmail.trim() || !inqMessage.trim()) {
      setInqError(t.footer.inquiryError);
      return;
    }
    setInqError('');
    setInqSubmitted(true);
    setInqName('');
    setInqEmail('');
    setInqMessage('');
    notify(t.footer.inquirySentTitle, 'success');
  };

  return (
    <>
      <footer className="border-t border-white/10 bg-[#070e1c] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          {/* Custom Marketplace CTA Banner */}
          <div className="mb-12 flex flex-col items-start justify-between gap-5 rounded-2xl border border-blue-400/20 bg-gradient-to-r from-[#0b1528] via-[#102244] to-[#0b1528] px-6 py-6 shadow-lg sm:px-8 sm:py-7 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                {t.footer.customCtaTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t.footer.customCtaBody}
              </p>
            </div>
            <button
              type="button"
              onClick={openContactModal}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 whitespace-nowrap"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{t.footer.customCtaButton}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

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
                  <button
                    type="button"
                    onClick={openContactModal}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-blue-300 whitespace-nowrap"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.footer.contact}</span>
                  </button>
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

      {/* Legal, Info & Contact Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="animate-mf-fade flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#0b1528] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                {activeModal === 'contact' ? (
                  <Mail className="h-4 w-4 text-blue-300" aria-hidden="true" />
                ) : activeModal === 'privacy' || activeModal === 'terms' ? (
                  <ShieldCheck className="h-4 w-4 text-blue-300" aria-hidden="true" />
                ) : (
                  <Code2 className="h-4 w-4 text-blue-300" aria-hidden="true" />
                )}
                <h2 className="text-base font-bold">
                  {activeModal === 'contact' && t.footer.contactModalTitle}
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
              {activeModal === 'contact' && (
                <div className="space-y-5">
                  <p className="text-slate-700">{t.footer.contactModalIntro}</p>

                  {/* Email display + Copy + mailto */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="font-mono text-sm font-semibold text-[#1d4ed8] hover:underline break-all"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            copied
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copied ? t.footer.copied : t.footer.copyEmail}</span>
                        </button>
                        <a
                          href={`mailto:${CONTACT_EMAIL}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b1528] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1d4ed8] whitespace-nowrap"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.footer.openMailClient}</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Quick Demo Inquiry Form */}
                  <div className="border-t border-slate-200 pt-5">
                    <h3 className="text-sm font-bold text-[#0b1528]">
                      {t.footer.inquiryHeading}
                    </h3>

                    {inqSubmitted ? (
                      <div className="mt-3 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <div>
                          <p className="font-semibold">{t.footer.inquirySentTitle}</p>
                          <p className="mt-1 leading-relaxed text-emerald-800">
                            {t.footer.inquirySentDesc}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitInquiry} className="mt-3 space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-slate-600">
                              {t.footer.inquiryName}
                            </label>
                            <input
                              type="text"
                              value={inqName}
                              onChange={(e) => setInqName(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#1d4ed8] focus:outline-none"
                              placeholder="Tanvir Ahmed"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-600">
                              {t.footer.inquiryEmail}
                            </label>
                            <input
                              type="email"
                              value={inqEmail}
                              onChange={(e) => setInqEmail(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#1d4ed8] focus:outline-none"
                              placeholder="you@company.com"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-600">
                            {t.footer.inquiryMessage}
                          </label>
                          <textarea
                            rows={3}
                            value={inqMessage}
                            onChange={(e) => setInqMessage(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#1d4ed8] focus:outline-none"
                          />
                        </div>
                        {inqError && (
                          <p className="text-xs font-medium text-rose-600">{inqError}</p>
                        )}
                        <button
                          type="submit"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
                        >
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.footer.inquirySend}</span>
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {activeModal === 'privacy' && (
                <>
                  <p className="font-medium text-slate-800">{t.footer.privacyIntro}</p>
                  <ul className="mt-4 list-disc space-y-2.5 pl-5">
                    {t.footer.privacyPoints.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                </>
              )}

              {activeModal === 'terms' && (
                <>
                  <p className="font-medium text-slate-800">{t.footer.termsIntro}</p>
                  <ul className="mt-4 list-disc space-y-2.5 pl-5">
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
