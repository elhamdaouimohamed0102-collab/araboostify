import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type LangCode, type TranslationDict } from '../i18n/translations';
import { apiFetch, setAuthToken } from '../lib/api';
import { signOutGoogle } from '../lib/googleAuth';
import { detectCurrencyFromCountry, formatCurrency } from '../utils/currency';

export type ThemePref = 'system' | 'dark' | 'light';

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'admin';
  avatar_url: string | null;
  balance: number;
  referral_earnings: number;
  referral_code: string;
  referred_by: number | null;
  status: 'active' | 'suspended';
  preferred_lang: string;
  preferred_currency: string;
  created_at: string;
}

export interface PaymentMethodPublic {
  method_key: string;
  name: string;
  name_ar: string;
  name_fr: string;
  beneficiary_name: string;
  account_number: string;
  network_or_bank: string;
  instructions: string;
  instructions_ar: string;
  instructions_fr: string;
  logo_url?: string | null;
  requires_txid?: number;
  show_qr?: number;
  is_active: number;
}

export interface BootstrapData {
  stats: { users: number; orders: number; services: number };
  adminClaimed: boolean;
  envAdminPasscodeConfigured: boolean;
  paymentMethods: PaymentMethodPublic[];
  settings: Record<string, string>;
  suggestedCurrency: string;
}

interface AppContextValue {
  user: UserProfile | null;
  authReady: boolean;
  bootstrap: BootstrapData | null;
  route: string;
  navigate: (path: string) => void;
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: TranslationDict;
  isRtl: boolean;
  theme: ThemePref;
  resolvedDark: boolean;
  setTheme: (pref: ThemePref) => void;
  currency: string;
  setCurrency: (code: string) => void;
  formatPrice: (amountUsd: number, maxDecimals?: number) => string;
  refreshMe: () => Promise<void>;
  refreshBootstrap: () => Promise<void>;
  setSession: (user: UserProfile, token?: string) => void;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');

  const [lang, setLangState] = useState<LangCode>(() => {
    const saved = localStorage.getItem('araboostify_lang');
    if (saved === 'ar' || saved === 'fr' || saved === 'en') return saved;
    const nav = (navigator.language || 'en').toLowerCase();
    if (nav.startsWith('ar')) return 'ar';
    if (nav.startsWith('fr')) return 'fr';
    return 'en';
  });

  const [theme, setThemeState] = useState<ThemePref>(() => {
    const saved = localStorage.getItem('araboostify_theme');
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
    return 'system';
  });

  const [systemDark, setSystemDark] = useState<boolean>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  const [currency, setCurrencyState] = useState<string>(() => {
    const saved = localStorage.getItem('araboostify_currency');
    if (saved) return saved;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return detectCurrencyFromCountry(null, tz, navigator.language);
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedDark = theme === 'dark' || (theme === 'system' && systemDark);

  useEffect(() => {
    if (resolvedDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [resolvedDark]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (lang === 'ar') {
      document.title = 'Araboostify — منصة التسويق الإلكتروني الاحترافية';
    } else if (lang === 'fr') {
      document.title = 'Araboostify — Plateforme Professionnelle de Marketing Social';
    } else {
      document.title = 'Araboostify — Professional Social Media Marketing Platform';
    }
  }, [lang]);

  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setTheme = useCallback((pref: ThemePref) => {
    localStorage.setItem('araboostify_theme', pref);
    setThemeState(pref);
  }, []);

  const setLang = useCallback(
    (next: LangCode) => {
      localStorage.setItem('araboostify_lang', next);
      setLangState(next);
      if (user) {
        apiFetch('/api/auth/profile', {
          method: 'PATCH',
          body: JSON.stringify({ preferredLang: next }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const setCurrency = useCallback(
    (code: string) => {
      localStorage.setItem('araboostify_currency', code);
      setCurrencyState(code);
      if (user) {
        apiFetch('/api/auth/profile', {
          method: 'PATCH',
          body: JSON.stringify({ preferredCurrency: code }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await apiFetch<BootstrapData>('/api/public/bootstrap');
      setBootstrap(data);
      if (!localStorage.getItem('araboostify_currency') && data.suggestedCurrency) {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const detected =
          data.suggestedCurrency !== 'USD'
            ? data.suggestedCurrency
            : detectCurrencyFromCountry(null, tz, navigator.language);
        setCurrencyState(detected);
      }
    } catch {
      // ignore initial failure
    }
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserProfile }>('/api/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
    refreshMe();
  }, [refreshBootstrap, refreshMe]);

  const setSession = useCallback((nextUser: UserProfile, token?: string) => {
    if (token) setAuthToken(token);
    setUser(nextUser);
    setAuthReady(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    await signOutGoogle();
    setAuthToken(null);
    setUser(null);
    navigate('/');
  }, [navigate]);

  const formatPrice = useCallback(
    (amountUsd: number, maxDecimals?: number) => {
      return formatCurrency(amountUsd, currency, { maxDecimals });
    },
    [currency]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        bootstrap,
        route,
        navigate,
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        isRtl: lang === 'ar',
        theme,
        resolvedDark,
        setTheme,
        currency,
        setCurrency,
        formatPrice,
        refreshMe,
        refreshBootstrap,
        setSession,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
