import React from 'react';
import { Globe, RotateCcw } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { UserRole } from '../../types';

export const UtilityBar: React.FC = () => {
  const { lang, setLang, role, setRole, t, resetDemoData } = useStore();
  const roles: UserRole[] = ['customer', 'seller', 'admin'];

  return (
    <div className="bg-[#0b1528] text-slate-200 border-b border-white/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
        <span className="hidden text-slate-300 lg:inline whitespace-nowrap">
          {t.demoBanner}
        </span>

        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
          {/* Role Switcher */}
          <div
            className="inline-flex items-center rounded-md bg-white/10 p-0.5"
            role="group"
            aria-label="Demo role switcher"
          >
            {roles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  role === r
                    ? 'bg-white text-[#0b1528] shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.roles[r]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
              aria-label="Toggle language"
            >
              <Globe className="h-3 w-3" aria-hidden="true" />
              <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={resetDemoData}
              className="hidden items-center gap-1 rounded-md px-2 py-1 text-[11px] text-slate-300 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex whitespace-nowrap shrink-0"
              title={t.resetDemo}
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{t.resetDemo}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
