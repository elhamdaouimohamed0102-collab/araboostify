import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Monitor, Moon, Sun } from 'lucide-react';
import { useApp, type ThemePref } from '../../context/AppContext';
import type { LangCode } from '../../i18n/translations';
import { SUPPORTED_CURRENCIES } from '../../utils/currency';

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const items: Array<{ code: LangCode; label: string; short: string }> = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'fr', label: 'Français', short: 'FR' },
    { code: 'ar', label: 'العربية', short: 'AR' },
  ];
  const current = items.find((i) => i.code === lang) || items[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t.controls.selectLanguage}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1120] text-slate-700 dark:text-slate-200 text-xs font-medium hover:border-violet-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-violet-500" />
        <span>{compact ? current.short : current.label}</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-60" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute end-0 mt-1.5 w-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1325] shadow-xl py-1 z-50"
        >
          {items.map((item) => (
            <button
              key={item.code}
              type="button"
              role="menuitem"
              onClick={() => {
                setLang(item.code);
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                lang === item.code
                  ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span>{item.label}</span>
              <span className="font-mono text-[11px] opacity-60">{item.short}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CurrencySelector({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency, lang, t } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const current =
    SUPPORTED_CURRENCIES.find((c) => c.code === currency) || SUPPORTED_CURRENCIES[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t.controls.selectCurrency}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1120] text-slate-700 dark:text-slate-200 text-xs font-medium hover:border-violet-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span className="text-sm leading-none" aria-hidden="true">
          {current.flag}
        </span>
        <span className="font-mono font-semibold">{current.code}</span>
        {!compact && (
          <span className="hidden sm:inline text-slate-400 text-[11px] truncate max-w-[90px]">
            {lang === 'ar' ? current.nameAr : lang === 'fr' ? current.nameFr : current.name}
          </span>
        )}
        <ChevronDown className="w-3.5 h-3.5 opacity-60" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute end-0 mt-1.5 w-60 max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1325] shadow-xl py-1.5 z-50"
        >
          {SUPPORTED_CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              role="menuitem"
              onClick={() => {
                setCurrency(c.code);
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs transition-colors cursor-pointer ${
                currency === c.code
                  ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="text-base leading-none" aria-hidden="true">
                  {c.flag}
                </span>
                <span className="truncate">
                  {lang === 'ar' ? c.nameAr : lang === 'fr' ? c.nameFr : c.name}
                </span>
              </span>
              <span className="font-mono text-[11px] font-semibold ms-2 shrink-0">
                {c.code}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ThemeSwitcher() {
  const { theme, setTheme, resolvedDark, t } = useApp();
  const nextMap: Record<ThemePref, ThemePref> = {
    system: 'dark',
    dark: 'light',
    light: 'system',
  };
  const labelMap: Record<ThemePref, string> = {
    system: t.controls.themeAutoShort,
    dark: t.controls.themeDarkShort,
    light: t.controls.themeLightShort,
  };

  return (
    <button
      type="button"
      onClick={() => setTheme(nextMap[theme])}
      aria-label={`${t.controls.themeTitlePrefix}: ${labelMap[theme]}`}
      title={`${t.controls.themeTitlePrefix}: ${labelMap[theme]}`}
      className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1120] text-slate-700 dark:text-slate-200 text-xs font-medium hover:border-violet-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      {theme === 'system' ? (
        <Monitor className="w-3.5 h-3.5 text-indigo-500" />
      ) : resolvedDark ? (
        <Moon className="w-3.5 h-3.5 text-violet-400" />
      ) : (
        <Sun className="w-3.5 h-3.5 text-amber-500" />
      )}
      <span className="hidden sm:inline">{labelMap[theme]}</span>
    </button>
  );
}

export function StatusText({ status }: { status: string }) {
  const { t } = useApp();
  const s = (status || '').toLowerCase();
  const colorMap: Record<string, string> = {
    completed: 'text-emerald-600 dark:text-emerald-400',
    approved: 'text-emerald-600 dark:text-emerald-400',
    credited: 'text-emerald-600 dark:text-emerald-400',
    active: 'text-emerald-600 dark:text-emerald-400',
    connected: 'text-emerald-600 dark:text-emerald-400',
    processing: 'text-indigo-600 dark:text-indigo-400',
    in_progress: 'text-indigo-600 dark:text-indigo-400',
    answered: 'text-indigo-600 dark:text-indigo-400',
    pending: 'text-amber-600 dark:text-amber-400',
    open: 'text-amber-600 dark:text-amber-400',
    partial: 'text-amber-600 dark:text-amber-400',
    rejected: 'text-rose-600 dark:text-rose-400',
    cancelled: 'text-rose-600 dark:text-rose-400',
    failed: 'text-rose-600 dark:text-rose-400',
    suspended: 'text-rose-600 dark:text-rose-400',
    error: 'text-rose-600 dark:text-rose-400',
    untested: 'text-slate-500 dark:text-slate-400',
    closed: 'text-slate-500 dark:text-slate-400',
  };

  const labelMap: Record<string, string> = {
    completed: t.common.completed,
    approved: t.common.approved,
    credited: t.common.credited,
    active: t.common.active,
    connected: t.common.connected,
    pending: t.common.pending,
    rejected: t.common.rejected,
    processing: t.common.processing,
    in_progress: t.common.inProgress,
    partial: t.common.partial,
    answered: t.common.answered,
    suspended: t.common.suspended,
    error: t.common.error,
    untested: t.common.untested,
    cancelled: t.common.cancelled,
    failed: t.common.failed,
    open: t.common.open,
    closed: t.common.closed,
  };

  return (
    <span className={`text-xs font-semibold ${colorMap[s] || 'text-slate-500'}`}>
      {labelMap[s] || s.replace(/_/g, ' ')}
    </span>
  );
}
