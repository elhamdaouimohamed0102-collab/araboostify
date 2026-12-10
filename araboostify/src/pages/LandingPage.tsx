import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  Headphones,
  Layers,
  Lock,
  Menu,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import {
  getPlatformName,
  PLATFORM_CATALOG,
  translateCategory,
  translateEstimatedTime,
  translateNetworkOrBank,
  type PlatformId,
} from '../utils/pricing';
import {
  AraboostifyMark,
  PaymentMethodLogo,
  PlatformLogo,
} from '../components/icons/BrandAndPlatformIcons';
import {
  CurrencySelector,
  LanguageSelector,
  ThemeSwitcher,
} from '../components/common/Controls';

interface PublicService {
  id: number;
  platform: PlatformId;
  category: string;
  name: string;
  name_ar: string;
  name_fr: string;
  description: string;
  description_ar: string;
  description_fr: string;
  price_per_1000: number;
  min_qty: number;
  max_qty: number;
  estimated_time: string;
}

export function LandingPage() {
  const { t, lang, bootstrap, navigate, formatPrice, user } = useApp();
  const [services, setServices] = useState<PublicService[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  useEffect(() => {
    apiFetch<{ services: PublicService[] }>('/api/public/services')
      .then((d) => setServices(d.services || []))
      .catch(() => {});
  }, []);

  const filteredServices = useMemo(() => {
    return services
      .filter((s) => selectedPlatform === 'all' || s.platform === selectedPlatform)
      .filter((s) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.name_ar.toLowerCase().includes(q) ||
          s.name_fr.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.platform.toLowerCase().includes(q)
        );
      })
      .slice(0, 12);
  }, [services, selectedPlatform, searchQuery]);

  const sectionsEnabled = useMemo(() => {
    try {
      return JSON.parse(bootstrap?.settings?.sections_enabled || '{}');
    } catch {
      return {};
    }
  }, [bootstrap?.settings?.sections_enabled]);

  const heroImage =
    bootstrap?.settings?.hero_image_url ||
    '/src/assets/images/hero_smm_showcase_1796834156253.jpg';
  const featureImage =
    bootstrap?.settings?.feature_image_url ||
    '/src/assets/images/feature_analytics_visual_1796834157509.jpg';

  const faqs = useMemo(() => {
    if (lang === 'ar') {
      return [
        {
          q: 'كيف يتم شحن الرصيد في منصة Araboostify؟',
          a: 'نوفر ثلاث طرق دفع موثوقة: كاش بلوس (Cash Plus) والتحويل البنكي المغربي (RIB) وعملة USDT على شبكة TRON (TRC20). يتم تفعيل الرصيد بعد مراجعة الإيصال من الإدارة لضمان الأمان.',
        },
        {
          q: 'كيف يعمل نظام الإحالة بنسبة 20%؟',
          a: 'انسخ رابط الإحالة الخاص بك وشاركه مع أصدقائك. عندما يسجل صديقك ويقوم بأول إيداع مؤهل بقيمة 10 دولار أو أكثر ويتم تأكيده، تحصل فوراً على عمولة 20% في رصيد أرباح الإحالة.',
        },
        {
          q: 'هل تتصل الخدمات بمزودي API حقيقيين؟',
          a: 'نعم، يدعم النظام ربط مزودي SMM عبر API، مع إمكانية متابعة حالة الطلب ومزامنتها، وحماية رصيدك في حال تعذر تنفيذ الطلب.',
        },
        {
          q: 'هل يتغير رصيدي الفعلي عند تغيير عملة العرض؟',
          a: 'لا، يتم حفظ رصيدك الأساسي بدقة في قاعدة البيانات، ويتم تحويل الأسعار للعرض فقط بالدرهم المغربي أو الدولار أو اليورو أو الريال وغيرها.',
        },
      ];
    }
    if (lang === 'fr') {
      return [
        {
          q: 'Comment recharger mon solde sur Araboostify ?',
          a: 'Vous pouvez déposer via Cash Plus, Virement Bancaire (RIB) ou USDT sur le réseau TRON (TRC20). Votre solde est crédité dès validation du justificatif par l’administrateur.',
        },
        {
          q: 'Comment fonctionne la commission de parrainage de 20% ?',
          a: 'Partagez votre lien personnel. Lorsqu’un ami s’inscrit via votre lien et effectue un dépôt vérifié d’au moins 10 USD, vous recevez 20% dans votre portefeuille de gains parrainage.',
        },
        {
          q: 'Les commandes sont-elles reliées à de vrais fournisseurs API ?',
          a: 'Oui. Araboostify transmet les commandes aux fournisseurs API actifs configurés côté serveur et synchronise leur statut en temps réel.',
        },
        {
          q: 'Le changement de devise modifie-t-il mon solde ?',
          a: 'Non. Votre solde est toujours conservé avec précision dans la base de données ; le sélecteur convertit uniquement l’affichage selon le taux de change.',
        },
      ];
    }
    return [
      {
        q: 'How do I deposit balance into Araboostify?',
        a: 'Araboostify supports three verified payment channels: Cash Plus, Bank Transfer (RIB), and USDT on TRON (TRC20). Submit your receipt or TXID and an administrator verifies and credits your wallet securely.',
      },
      {
        q: 'How does the 20% referral commission program work?',
        a: 'Share your personal referral link. When an invited friend registers through your link and completes a verified deposit of at least $10 USD, you earn 20% (e.g., $2 on a $10 deposit) in your separate Referral Earnings wallet.',
      },
      {
        q: 'Are orders routed to real SMM API providers?',
        a: 'Yes. Araboostify stores provider API keys exclusively on the server, dispatches orders to active providers, tracks external order IDs, and automatically protects your balance if a provider rejects a request.',
      },
      {
        q: 'Does changing display currency alter my stored wallet balance?',
        a: 'No. Your stored wallet balance remains anchored in the database base currency while all displayed prices convert accurately into MAD, EUR, EGP, AED, SAR, and more.',
      },
    ];
  }, [lang]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactMsg.trim()) return;
    setContactSent(true);
    setContactEmail('');
    setContactMsg('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070913] dark:text-slate-100 transition-colors">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#070913]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <AraboostifyMark className="w-8 h-8" />
            <span>Araboostify</span>
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#platforms" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.platforms}
            </a>
            <a href="#how-it-works" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.howItWorks}
            </a>
            <a href="#services" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.services}
            </a>
            <a href="#payments" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.payments}
            </a>
            <a href="#faq" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => navigate(user.role === 'admin' ? '/admin' : '/dashboard')}
                className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {user.role === 'admin' ? t.nav.adminPanel : t.nav.dashboard}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="hidden sm:inline-flex px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-violet-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.nav.login}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.nav.createAccount}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={t.controls.toggleMenu}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F1E] px-4 py-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
              <LanguageSelector compact />
              <CurrencySelector compact />
              <ThemeSwitcher />
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <a href="#platforms" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-700 dark:text-slate-200">{t.nav.platforms}</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-700 dark:text-slate-200">{t.nav.howItWorks}</a>
              <a href="#services" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-700 dark:text-slate-200">{t.nav.services}</a>
              <a href="#payments" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-700 dark:text-slate-200">{t.nav.payments}</a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-700 dark:text-slate-200">{t.nav.faq}</a>
              <a href="#support" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-700 dark:text-slate-200">{t.nav.support}</a>
            </div>
            {!user && (
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="flex-1 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  {t.nav.login}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="flex-1 py-2.5 rounded-lg bg-violet-600 text-white text-xs font-semibold"
                >
                  {t.nav.createAccount}
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 start-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-gradient-to-tr from-indigo-600/20 via-violet-600/15 to-transparent blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-16 lg:pt-14 lg:pb-20">
          {/* Preferences Utility Toolbar below header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Araboostify</span>
              <span aria-hidden="true">·</span>
              <span>{t.hero.topTagline}</span>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSelector />
              <CurrencySelector />
              <ThemeSwitcher />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <h1
                className="font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              >
                {t.hero.headline}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {t.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigate(user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/register')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold shadow-lg shadow-violet-600/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.hero.getStarted}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1120] hover:border-violet-500 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.hero.exploreServices}</span>
                </a>
              </div>

              {/* Authentic Platform Icon Strip */}
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                {PLATFORM_CATALOG.slice(0, 8).map((p) => (
                  <a
                    key={p.id}
                    href="#services"
                    onClick={() => setSelectedPlatform(p.id)}
                    title={getPlatformName(p, lang)}
                    aria-label={getPlatformName(p, lang)}
                    className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1120] flex items-center justify-center hover:border-violet-500/60 transition-transform hover:-translate-y-0.5"
                  >
                    <PlatformLogo platform={p.id} className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0A0E1C] min-h-[300px] lg:h-full shadow-2xl">
                <img
                  src={heroImage}
                  alt={t.hero.visualAlt}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070913]/90 via-[#070913]/20 to-transparent" />
                <div className="absolute bottom-5 start-5 end-5 flex flex-wrap items-center justify-between gap-4 text-white">
                  <div>
                    <p className="text-xs text-slate-300">{t.hero.cardSubtitle}</p>
                    <p className="text-base font-semibold">{t.hero.cardNetworks}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-200">
                    <span>{t.hero.cardReferral}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.hero.cardTickets}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Platform Stats Row below Hero Split */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.hero.statUsers}
                </p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {(bootstrap?.stats.users ?? 0).toLocaleString()}
                </p>
              </div>
              <Users className="w-5 h-5 text-violet-500" />
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.hero.statOrders}
                </p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {(bootstrap?.stats.orders ?? 0).toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-5 h-5 text-indigo-500" />
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.hero.statServices}
                </p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {(bootstrap?.stats.services ?? services.length).toLocaleString()}
                </p>
              </div>
              <Layers className="w-5 h-5 text-emerald-500" />
            </div>
          </div>
        </div>
      </section>

      {/* Supported 13 Platforms */}
      <section id="platforms" className="py-16 border-b border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.landing.platformsTitle}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {t.landing.platformsSubtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {PLATFORM_CATALOG.map((p) => (
              <a
                key={p.id}
                href="#services"
                onClick={() => setSelectedPlatform(p.id)}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-4 flex items-center gap-3 hover:border-violet-500/70 transition-all"
              >
                <PlatformLogo platform={p.id} className="w-8 h-8 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-violet-600 dark:group-hover:text-violet-400">
                    {getPlatformName(p, lang)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {p.categories.slice(0, 2).map((c) => translateCategory(c, lang)).join(' · ')}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      {sectionsEnabled.howItWorks !== false && (
        <section id="how-it-works" className="py-16 border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.landing.howTitle}
            </h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: t.landing.step1Title, desc: t.landing.step1Desc },
                { title: t.landing.step2Title, desc: t.landing.step2Desc },
                { title: t.landing.step3Title, desc: t.landing.step3Desc },
              ].map((step) => (
                <div
                  key={step.title}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6"
                >
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services & Pricing Live Explorer */}
      {sectionsEnabled.pricing !== false && (
        <section id="services" className="py-16 border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {t.landing.servicesTitle}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                  {t.landing.servicesSubtitle}
                </p>
              </div>
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.common.search}
                  aria-label={t.common.search}
                  className="w-full h-10 ps-9 pe-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] text-sm focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setSelectedPlatform('all')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedPlatform === 'all'
                    ? 'bg-violet-600 text-white'
                    : 'bg-white dark:bg-[#0C1020] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-500/50'
                }`}
              >
                {t.landing.allPlatforms}
              </button>
              {PLATFORM_CATALOG.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedPlatform === p.id
                      ? 'bg-violet-600 text-white'
                      : 'bg-white dark:bg-[#0C1020] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-500/50'
                  }`}
                >
                  <PlatformLogo platform={p.id} className="w-4 h-4" />
                  <span>{getPlatformName(p, lang)}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredServices.map((svc) => {
                const title =
                  lang === 'ar' ? svc.name_ar : lang === 'fr' ? svc.name_fr : svc.name;
                const desc =
                  lang === 'ar'
                    ? svc.description_ar
                    : lang === 'fr'
                      ? svc.description_fr
                      : svc.description;
                return (
                  <div
                    key={svc.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 flex flex-col justify-between gap-4 hover:border-violet-500/60 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PlatformLogo platform={svc.platform} className="w-6 h-6 shrink-0" />
                          <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {translateCategory(svc.category, lang)}
                          </span>
                        </div>
                        <span className="text-sm font-bold font-mono tabular-nums text-violet-600 dark:text-violet-400 shrink-0">
                          {formatPrice(svc.price_per_1000)}
                          <span className="text-[11px] font-normal text-slate-500 ms-1">
                            {t.landing.per1kShort}
                          </span>
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white leading-snug">
                        {title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {desc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
                      <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {svc.min_qty.toLocaleString()} – {svc.max_qty.toLocaleString()} ·{' '}
                        {translateEstimatedTime(svc.estimated_time, lang)}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(user ? '/dashboard/new-order' : '/register')
                        }
                        className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-violet-600 hover:bg-violet-600 dark:hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t.dash.createOrder}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Platform Features Bento */}
      {sectionsEnabled.features !== false && (
        <section className="py-16 border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B0F1E]">
                <img
                  src={featureImage}
                  alt={t.landing.featuresTitle}
                  className="w-full h-full object-cover min-h-[260px]"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {t.landing.featuresTitle}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                    {t.landing.featuresSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5">
                    <Zap className="w-5 h-5 text-violet-500" />
                    <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                      {t.landing.feature1Title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {t.landing.feature1Desc}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                      {t.landing.feature2Title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {t.landing.feature2Desc}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5">
                    <CreditCard className="w-5 h-5 text-indigo-500" />
                    <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                      {t.landing.feature3Title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {t.landing.feature3Desc}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5">
                    <Lock className="w-5 h-5 text-amber-500" />
                    <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                      {t.landing.feature4Title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {t.landing.feature4Desc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Payment Methods (Cash Plus, Bank Transfer, USDT TRC20 ONLY) */}
      {sectionsEnabled.payments !== false && (
        <section id="payments" className="py-16 border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.landing.paymentsTitle}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                {t.landing.paymentsSubtitle}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {(bootstrap?.paymentMethods || []).map((pm) => (
                <div
                  key={pm.method_key}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <PaymentMethodLogo methodKey={pm.method_key} logoUrl={pm.logo_url} className="w-11 h-11" />
                      <div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                          {lang === 'ar' ? pm.name_ar : lang === 'fr' ? pm.name_fr : pm.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {translateNetworkOrBank(pm.network_or_bank, lang)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {lang === 'ar'
                        ? pm.instructions_ar
                        : lang === 'fr'
                          ? pm.instructions_fr
                          : pm.instructions}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(user ? '/dashboard/add-balance' : '/register')}
                    className="w-full py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-500 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
                  >
                    {t.dash.addBalance}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {sectionsEnabled.faq !== false && (
        <section id="faq" className="py-16 border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.landing.faqTitle}
            </h2>
            <div className="mt-8 space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-start text-sm font-semibold text-slate-900 dark:text-white cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-violet-500' : 'opacity-60'
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Contact & Technical Support */}
      {sectionsEnabled.contact !== false && (
        <section id="support" className="py-16 border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.landing.contactTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.landing.contactSubtitle}
              </p>
              <div className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-2.5">
                  <Headphones className="w-4 h-4 text-violet-500" />
                  <span>{bootstrap?.settings?.support_email || 'support@araboostify.com'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  <span>{t.landing.supportDesk247}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4"
              >
                {contactSent ? (
                  <div className="flex items-center gap-3 text-sm text-emerald-600 dark:text-emerald-400 font-medium py-4">
                    <Check className="w-5 h-5 shrink-0" />
                    <span>{t.landing.contactSentMsg}</span>
                  </div>
                ) : (
                  <>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold mb-1.5">
                        {t.auth.email}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder={t.landing.contactEmailPlaceholder}
                        className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-msg" className="block text-xs font-semibold mb-1.5">
                        {t.dash.message}
                      </label>
                      <textarea
                        id="contact-msg"
                        required
                        rows={3}
                        value={contactMsg}
                        onChange={(e) => setContactMsg(e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {t.dash.sendTicket}
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 bg-white dark:bg-[#060811]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-white">
              <AraboostifyMark className="w-7 h-7" />
              <span>Araboostify</span>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              {t.landing.footerTagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a href="#platforms" className="hover:text-violet-500">{t.nav.platforms}</a>
            <a href="#services" className="hover:text-violet-500">{t.nav.services}</a>
            <a href="#payments" className="hover:text-violet-500">{t.nav.payments}</a>
            <button type="button" onClick={() => navigate('/login')} className="hover:text-violet-500 cursor-pointer">
              {t.nav.login}
            </button>
            <button type="button" onClick={() => navigate('/register')} className="hover:text-violet-500 cursor-pointer">
              {t.nav.createAccount}
            </button>
            <button type="button" onClick={() => navigate('/admin-login')} className="hover:text-violet-500 cursor-pointer">
              {t.auth.adminAccessLink}
            </button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Araboostify. {t.landing.allRights}</span>
          <div className="flex items-center gap-2">
            <LanguageSelector compact />
            <CurrencySelector compact />
            <ThemeSwitcher />
          </div>
        </div>
      </footer>
    </div>
  );
}
