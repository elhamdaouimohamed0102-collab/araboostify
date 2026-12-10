import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  RefreshCw,
  Search,
  ShoppingBag,
  Upload,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  translateServerError,
  translateTransactionDescription,
} from '../i18n/translations';
import { apiFetch, uploadImageFile } from '../lib/api';
import {
  calculateOrderProgressPct,
  calculateOrderTotalUsd,
  filterOrdersByQuery,
  formatOrderTargetHref,
  getPlatformName,
  PLATFORM_CATALOG,
  translateCategory,
  translateEstimatedTime,
  type PlatformId,
} from '../utils/pricing';
import { PlatformLogo } from '../components/icons/BrandAndPlatformIcons';
import {
  CurrencySelector,
  LanguageSelector,
  StatusText,
  ThemeSwitcher,
} from '../components/common/Controls';
import { UserShell } from '../components/dashboard/UserShell';
import { AddBalanceView } from '../components/dashboard/AddBalanceView';
import { ReferralView, TicketsView } from '../components/dashboard/ReferralAndTicketsView';

interface ServiceItem {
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
  image_url: string | null;
  provider_available: number;
}

interface OrderItem {
  id: number;
  order_number: string;
  tracking_number?: string | null;
  tracking_note?: string | null;
  service_id: number;
  service_name: string;
  name_ar?: string;
  name_fr?: string;
  platform: PlatformId;
  category?: string;
  external_order_id: string | null;
  link: string;
  quantity: number;
  charge: number;
  status: string;
  start_count: number | null;
  remains: number | null;
  provider_error: string | null;
  estimated_time?: string;
  created_at: string;
}

interface TransactionRow {
  id: number;
  wallet_type: string;
  type: string;
  amount: number;
  balance_after: number;
  reference_id: string | null;
  description: string;
  created_at: string;
}

export function UserDashboard() {
  const { user, route, navigate, t, lang, formatPrice, refreshMe, theme, setTheme } =
    useApp();

  const segments = route.replace(/^\/+|\/+$/g, '').split('/');
  const sub = segments[1] || 'dashboard';
  const paramId = segments[2] ? Number(segments[2]) : undefined;

  const activeTab =
    sub === 'new-order'
      ? 'new-order'
      : sub === 'add-balance'
        ? 'add-balance'
        : sub === 'services'
          ? 'services'
          : sub === 'orders'
            ? 'orders'
            : sub === 'referrals'
              ? 'referrals'
              : sub === 'tickets'
                ? 'tickets'
                : sub === 'profile'
                  ? 'profile'
                  : sub === 'settings'
                    ? 'settings'
                    : 'dashboard';

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [summary, setSummary] = useState({
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    totalSpent: 0,
    invitedFriends: 0,
  });

  // New order form state
  const [selectedPlatform, setSelectedPlatform] = useState<string>('instagram');
  const [selectedServiceId, setSelectedServiceId] = useState<number>(0);
  const [orderLink, setOrderLink] = useState('');
  const [orderQty, setOrderQty] = useState<string>('1000');
  const [orderMsg, setOrderMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Orders filter & detail
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<OrderItem | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Services explorer search
  const [svcSearch, setSvcSearch] = useState('');

  // Profile & Settings
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [profileUsername, setProfileUsername] = useState(user?.username || '');
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsError, setSettingsError] = useState('');

  const loadDashboard = () => {
    apiFetch<{ summary: typeof summary; recentOrders: OrderItem[] }>('/api/user/dashboard')
      .then((d) => setSummary(d.summary))
      .catch(() => {});
  };

  const loadServices = () => {
    apiFetch<{ services: ServiceItem[] }>('/api/services')
      .then((d) => setServices(d.services || []))
      .catch(() => {});
  };

  const loadOrders = () => {
    apiFetch<{ orders: OrderItem[] }>('/api/orders')
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadDashboard();
    loadServices();
    loadOrders();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'orders' && paramId) {
      apiFetch<{ order: OrderItem }>(`/api/orders/${paramId}`)
        .then((d) => setSelectedOrderDetail(d.order))
        .catch(() => setSelectedOrderDetail(null));
    } else {
      setSelectedOrderDetail(null);
    }
  }, [activeTab, paramId]);

  useEffect(() => {
    if (activeTab === 'profile') {
      apiFetch<{ transactions: TransactionRow[] }>('/api/transactions')
        .then((d) => setTransactions(d.transactions || []))
        .catch(() => {});
    }
  }, [activeTab]);

  const platformServices = useMemo(
    () => services.filter((s) => s.platform === selectedPlatform),
    [services, selectedPlatform]
  );

  useEffect(() => {
    if (
      platformServices.length > 0 &&
      !platformServices.some((s) => s.id === selectedServiceId)
    ) {
      setSelectedServiceId(platformServices[0].id);
      setOrderQty(String(Math.max(platformServices[0].min_qty, 100)));
    }
  }, [platformServices, selectedServiceId]);

  const currentService =
    services.find((s) => s.id === selectedServiceId) || platformServices[0];

  const totalOrderUsd = currentService
    ? calculateOrderTotalUsd(Number(orderQty) || 0, currentService.price_per_1000)
    : 0;

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentService) return;
    setOrderMsg(null);
    setPlacingOrder(true);
    try {
      const res = await apiFetch<{ order: OrderItem }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          serviceId: currentService.id,
          link: orderLink,
          quantity: Number(orderQty),
          idempotencyKey: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        }),
      });
      setOrderMsg({
        type: 'ok',
        text: t.dash.orderPlacedWithTracking
          .replace('{code}', res.order.order_number)
          .replace('{tracking}', res.order.tracking_number || res.order.order_number),
      });
      setOrderLink('');
      await refreshMe();
      loadDashboard();
      loadOrders();
    } catch (err) {
      setOrderMsg({
        type: 'err',
        text:
          err instanceof Error
            ? translateServerError(err.message, lang)
            : t.dash.orderPlacedError,
      });
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleSyncOrder = async (id: number) => {
    try {
      const res = await apiFetch<{ order: OrderItem }>(`/api/orders/${id}/sync`, {
        method: 'POST',
      });
      setSelectedOrderDetail(res.order);
      loadOrders();
      await refreshMe();
    } catch {
      // ignore
    }
  };

  const pageTitleMap: Record<string, string> = {
    dashboard: t.dash.dashboard,
    'new-order': t.dash.newOrder,
    'add-balance': t.dash.addBalance,
    services: t.dash.services,
    orders: t.dash.orderHistory,
    referrals: t.dash.referralProgram,
    tickets: t.dash.supportTickets,
    profile: t.dash.profile,
    settings: t.dash.settings,
  };

  const orderServiceTitle = (o: OrderItem) =>
    lang === 'ar'
      ? o.name_ar || o.service_name
      : lang === 'fr'
        ? o.name_fr || o.service_name
        : o.service_name;

  const filteredOrders = useMemo(
    () => filterOrdersByQuery(orders, orderSearch, orderStatusFilter),
    [orders, orderStatusFilter, orderSearch]
  );

  const copyText = (val: string, key: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <UserShell activeTab={activeTab} pageTitle={pageTitleMap[activeTab] || t.dash.dashboard}>
      {/* OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{t.dash.availableBalance}</span>
                <Wallet className="w-4 h-4 text-violet-500" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {formatPrice(user?.balance ?? 0)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{t.dash.referralEarnings}</span>
                <Users className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatPrice(user?.referral_earnings ?? 0)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{t.dash.totalOrders}</span>
                <ShoppingBag className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {summary.totalOrders}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{t.dash.completedOrders}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {summary.completedOrders}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-bold">{t.dash.recentOrders}</h2>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/orders')}
                  className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  {t.dash.orderHistory}
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {orders.slice(0, 5).length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-xs text-slate-500 mb-3">{t.dash.noOrdersYet}</p>
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard/new-order')}
                      className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      {t.dash.newOrder}
                    </button>
                  </div>
                ) : (
                  orders.slice(0, 5).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/orders/${o.id}`)}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 text-start cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <PlatformLogo platform={o.platform} className="w-6 h-6 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {orderServiceTitle(o)}
                          </p>
                          <p dir="ltr" className="text-[11px] font-mono text-slate-500 truncate max-w-[240px] text-start">
                            {o.order_number}
                            {o.tracking_number ? ` · ${o.tracking_number}` : ''} · {t.dash.qtyShort}{' '}
                            {o.quantity.toLocaleString()}
                          </p>
                          <p dir="ltr" className="text-[11px] font-mono text-slate-400 truncate max-w-[240px] text-start">
                            {o.link}
                          </p>
                        </div>
                      </div>
                      <div className="text-end shrink-0">
                        <p className="text-xs font-bold font-mono tabular-nums">
                          {formatPrice(o.charge)}
                        </p>
                        <StatusText status={o.status} />
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4">
              <h2 className="text-sm font-bold">{t.dash.selectPlatform}</h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {PLATFORM_CATALOG.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={getPlatformName(p, lang)}
                    title={getPlatformName(p, lang)}
                    onClick={() => {
                      setSelectedPlatform(p.id);
                      navigate('/dashboard/new-order');
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-violet-500/60 flex flex-col items-center gap-1.5 text-center transition-colors cursor-pointer"
                  >
                    <PlatformLogo platform={p.id} className="w-6 h-6" />
                    <span className="text-[11px] font-medium truncate w-full">
                      {getPlatformName(p, lang, true)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NEW ORDER */}
      {activeTab === 'new-order' && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2.5">
              {t.dash.selectPlatform}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-2.5">
              {PLATFORM_CATALOG.map((p) => {
                const active = selectedPlatform === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlatform(p.id)}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'border-violet-500 bg-violet-500/10 text-violet-700 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] hover:border-violet-500/50'
                    }`}
                  >
                    <PlatformLogo platform={p.id} className="w-6 h-6" />
                    <span className="text-[11px] font-semibold truncate w-full text-center">
                      {getPlatformName(p, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateOrder}
              className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-5"
            >
              {orderMsg && (
                <div
                  className={`p-3 rounded-lg border text-xs font-medium ${
                    orderMsg.type === 'ok'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {orderMsg.text}
                </div>
              )}

              <div>
                <label htmlFor="ord-svc" className="block text-xs font-semibold mb-1.5">
                  {t.dash.selectService}
                </label>
                <select
                  id="ord-svc"
                  value={currentService?.id || ''}
                  onChange={(e) => setSelectedServiceId(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm"
                >
                  {platformServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {lang === 'ar' ? s.name_ar : lang === 'fr' ? s.name_fr : s.name} —{' '}
                      {formatPrice(s.price_per_1000)} {t.landing.per1kShort}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ord-link" className="block text-xs font-semibold mb-1.5">
                  {t.dash.targetLink}
                </label>
                <input
                  id="ord-link"
                  type="text"
                  dir="ltr"
                  required
                  value={orderLink}
                  onChange={(e) => setOrderLink(e.target.value)}
                  placeholder={t.dash.targetLinkPlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm text-start focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label htmlFor="ord-qty" className="block text-xs font-semibold mb-1.5">
                  {t.dash.quantity}
                </label>
                <input
                  id="ord-qty"
                  type="number"
                  required
                  min={currentService?.min_qty || 1}
                  max={currentService?.max_qty || 1000000}
                  value={orderQty}
                  onChange={(e) => setOrderQty(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm font-mono tabular-nums focus:outline-none focus:border-violet-500"
                />
                {currentService && (
                  <p className="mt-1.5 text-xs text-slate-500 font-mono tabular-nums">
                    {t.dash.minMax}: {currentService.min_qty.toLocaleString()} –{' '}
                    {currentService.max_qty.toLocaleString()}
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t.dash.totalPrice}
                </span>
                <span className="text-xl font-bold font-mono tabular-nums text-violet-600 dark:text-violet-400">
                  {formatPrice(totalOrderUsd, 4)}
                </span>
              </div>

              {currentService && currentService.provider_available === 0 && (
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                  {t.dash.providerPaused}
                </p>
              )}

              <button
                type="submit"
                disabled={
                  placingOrder ||
                  !currentService ||
                  currentService.provider_available === 0
                }
                className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {placingOrder ? t.common.loading : t.dash.createOrder}
              </button>
            </form>

            {/* Service Details Card */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4 self-start">
              {currentService ? (
                <>
                  <div className="flex items-center gap-3">
                    {currentService.image_url ? (
                      <img
                        src={currentService.image_url}
                        alt={currentService.name}
                        className="w-11 h-11 rounded-xl object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <PlatformLogo platform={currentService.platform} className="w-10 h-10" />
                    )}
                    <div>
                      <p className="text-xs text-slate-500">
                        {translateCategory(currentService.category, lang)}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {lang === 'ar'
                          ? currentService.name_ar
                          : lang === 'fr'
                            ? currentService.name_fr
                            : currentService.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'ar'
                      ? currentService.description_ar
                      : lang === 'fr'
                        ? currentService.description_fr
                        : currentService.description}
                  </p>
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t.dash.ratePer1000}</span>
                      <span className="font-mono font-bold">
                        {formatPrice(currentService.price_per_1000)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t.dash.estimatedTime}</span>
                      <span className="font-mono">
                        {translateEstimatedTime(currentService.estimated_time, lang)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t.dash.minMax}</span>
                      <span className="font-mono tabular-nums">
                        {currentService.min_qty.toLocaleString()} /{' '}
                        {currentService.max_qty.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500">{t.dash.noServicesInCategory}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SERVICES CATALOG */}
      {activeTab === 'services' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {PLATFORM_CATALOG.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedPlatform === p.id
                      ? 'bg-violet-600 text-white'
                      : 'bg-white dark:bg-[#0C1020] border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <PlatformLogo platform={p.id} className="w-4 h-4" />
                  <span>{getPlatformName(p, lang)}</span>
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={svcSearch}
                onChange={(e) => setSvcSearch(e.target.value)}
                placeholder={t.common.search}
                aria-label={t.common.search}
                className="w-full h-10 ps-9 pe-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {platformServices
              .filter((s) => {
                if (!svcSearch.trim()) return true;
                const q = svcSearch.toLowerCase();
                return (
                  s.name.toLowerCase().includes(q) ||
                  s.name_ar.toLowerCase().includes(q) ||
                  s.name_fr.toLowerCase().includes(q) ||
                  s.category.toLowerCase().includes(q) ||
                  translateCategory(s.category, lang).toLowerCase().includes(q)
                );
              })
              .map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <PlatformLogo platform={s.platform} className="w-5 h-5" />
                        <span className="text-xs text-slate-500">
                          {translateCategory(s.category, lang)}
                        </span>
                      </div>
                      <span className="text-xs font-bold font-mono text-violet-600 dark:text-violet-400">
                        {formatPrice(s.price_per_1000)} {t.landing.per1kShort}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'ar' ? s.name_ar : lang === 'fr' ? s.name_fr : s.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                      {lang === 'ar'
                        ? s.description_ar
                        : lang === 'fr'
                          ? s.description_fr
                          : s.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>
                      {s.min_qty.toLocaleString()}–{s.max_qty.toLocaleString()} ·{' '}
                      {translateEstimatedTime(s.estimated_time, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedServiceId(s.id);
                        navigate('/dashboard/new-order');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-violet-600 text-white font-sans font-semibold text-xs cursor-pointer"
                    >
                      {t.dash.orderNowBtn}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ADD BALANCE */}
      {activeTab === 'add-balance' && <AddBalanceView />}

      {/* ORDER HISTORY & DETAIL */}
      {activeTab === 'orders' &&
        (selectedOrderDetail ? (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => navigate('/dashboard/orders')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{t.dash.orderHistory}</span>
            </button>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <PlatformLogo platform={selectedOrderDetail.platform} className="w-8 h-8" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
                      <span dir="ltr" className="whitespace-nowrap">{selectedOrderDetail.order_number}</span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 font-semibold">
                        <span>{t.dash.trackingNumberCol}:</span>
                        <span dir="ltr" className="whitespace-nowrap">
                          {selectedOrderDetail.tracking_number || selectedOrderDetail.order_number}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            selectedOrderDetail.tracking_number || selectedOrderDetail.order_number,
                            'detail-trk'
                          )
                        }
                        aria-label={t.dash.copyTracking}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[11px] hover:border-violet-500 cursor-pointer"
                      >
                        {copiedKey === 'detail-trk' ? (
                          <Check className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedKey === 'detail-trk' ? t.dash.copied : t.dash.copyTracking}</span>
                      </button>
                      {selectedOrderDetail.external_order_id && (
                        <span>
                          · {t.dash.providerOrderPrefix}
                          {selectedOrderDetail.external_order_id}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 text-lg font-bold">{orderServiceTitle(selectedOrderDetail)}</h2>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusText status={selectedOrderDetail.status} />
                  {selectedOrderDetail.external_order_id && (
                    <button
                      type="button"
                      onClick={() => handleSyncOrder(selectedOrderDetail.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-violet-500 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{t.dash.syncStatus}</span>
                    </button>
                  )}
                </div>
              </div>

              {(() => {
                const pct = calculateOrderProgressPct(
                  selectedOrderDetail.quantity,
                  selectedOrderDetail.remains,
                  selectedOrderDetail.status
                );
                return (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-semibold">{t.dash.trackingProgress}</span>
                      <span className="font-mono font-bold text-violet-600 dark:text-violet-400">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <p className="text-slate-500">{t.dash.quantity}</p>
                  <p className="mt-1 font-mono font-bold text-sm">
                    {selectedOrderDetail.quantity.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">{t.common.amount}</p>
                  <p className="mt-1 font-mono font-bold text-sm">
                    {formatPrice(selectedOrderDetail.charge, 4)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">{t.dash.startCount}</p>
                  <p className="mt-1 font-mono font-bold text-sm">
                    {selectedOrderDetail.start_count ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">{t.dash.remains}</p>
                  <p className="mt-1 font-mono font-bold text-sm">
                    {selectedOrderDetail.remains ?? '—'}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <p className="text-slate-500">{t.dash.targetLink}</p>
                <div className="mt-1 flex items-center justify-between gap-2 flex-wrap">
                  <p dir="ltr" className="font-mono break-all text-slate-800 dark:text-slate-200 text-start">
                    {selectedOrderDetail.link}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyText(selectedOrderDetail.link, 'detail-link')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
                    >
                      {copiedKey === 'detail-link' ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedKey === 'detail-link' ? t.dash.copied : t.dash.copyLink}</span>
                    </button>
                    {formatOrderTargetHref(selectedOrderDetail.link) && (
                      <a
                        href={formatOrderTargetHref(selectedOrderDetail.link)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-semibold"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
              {selectedOrderDetail.tracking_note && (
                <div className="p-3 rounded-lg bg-violet-500/10 border border-violet-500/20 text-xs">
                  <p className="font-semibold text-violet-600 dark:text-violet-400 mb-0.5">
                    {t.dash.trackingNote}
                  </p>
                  <p className="text-slate-700 dark:text-slate-200">
                    {selectedOrderDetail.tracking_note}
                  </p>
                </div>
              )}
              {selectedOrderDetail.provider_error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">
                  {selectedOrderDetail.provider_error}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {[
                  { key: 'all', label: t.dash.allStatuses },
                  { key: 'pending', label: t.common.pending },
                  { key: 'processing', label: t.common.processing },
                  { key: 'in_progress', label: t.common.inProgress },
                  { key: 'completed', label: t.common.completed },
                  { key: 'cancelled', label: t.common.cancelled },
                ].map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setOrderStatusFilter(st.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      orderStatusFilter === st.key
                        ? 'bg-violet-600 text-white'
                        : 'bg-white dark:bg-[#0C1020] border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder={t.dash.searchOrdersPlaceholder}
                aria-label={t.dash.searchOrdersPlaceholder}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] text-xs w-full sm:w-80"
              />
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-3 px-4 text-start font-semibold">{t.dash.orderCol} / {t.dash.trackingNumberCol}</th>
                      <th className="py-3 px-4 text-start font-semibold">{t.dash.serviceCol}</th>
                      <th className="py-3 px-4 text-start font-semibold">{t.dash.targetLinkCol}</th>
                      <th className="py-3 px-4 text-end font-semibold">{t.dash.quantity}</th>
                      <th className="py-3 px-4 text-end font-semibold">{t.common.amount}</th>
                      <th className="py-3 px-4 text-start font-semibold">{t.common.status}</th>
                      <th className="py-3 px-4 text-end font-semibold">{t.common.date}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-500">
                          {t.dash.noMatchingOrders}
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr
                          key={o.id}
                          onClick={() => navigate(`/dashboard/orders/${o.id}`)}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer"
                        >
                          <td className="py-3 px-4 font-mono">
                            <button
                              type="button"
                              dir="ltr"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/dashboard/orders/${o.id}`);
                              }}
                              className="font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer block whitespace-nowrap"
                            >
                              {o.order_number}
                            </button>
                            <span dir="ltr" className="inline-block whitespace-nowrap text-[11px] text-slate-500">
                              {o.tracking_number || o.order_number}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <PlatformLogo platform={o.platform} className="w-4 h-4 shrink-0" />
                              <span className="font-medium truncate max-w-[200px]">
                                {orderServiceTitle(o)}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                            <span dir="ltr" className="block truncate max-w-[180px] text-start" title={o.link}>
                              {o.link}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-end font-mono tabular-nums">
                            {o.quantity.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-end font-mono tabular-nums font-semibold">
                            {formatPrice(o.charge, 4)}
                          </td>
                          <td className="py-3 px-4">
                            <StatusText status={o.status} />
                          </td>
                          <td className="py-3 px-4 text-end font-mono text-slate-500">
                            {o.created_at.slice(0, 16)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}

      {/* REFERRALS */}
      {activeTab === 'referrals' && <ReferralView />}

      {/* SUPPORT TICKETS */}
      {activeTab === 'tickets' && <TicketsView selectedTicketId={paramId} />}

      {/* PROFILE */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={
                  user?.avatar_url ||
                  '/src/assets/images/avatar_member_portrait_1796834157800.jpg'
                }
                alt={user?.username}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                referrerPolicy="no-referrer"
              />
              <div>
                <h2 className="text-lg font-bold">{user?.username}</h2>
                <p className="text-xs text-slate-500">{user?.email}</p>
                <label className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.dash.changeAvatar}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadImageFile(f);
                      await apiFetch('/api/auth/profile', {
                        method: 'PATCH',
                        body: JSON.stringify({ avatarUrl: url }),
                      });
                      await refreshMe();
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-slate-500">{t.dash.availableBalance}</p>
                <p className="text-xl font-bold font-mono tabular-nums">
                  {formatPrice(user?.balance ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.dash.referralEarnings}</p>
                <p className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatPrice(user?.referral_earnings ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.dash.invitedFriends}</p>
                <p className="text-xl font-bold font-mono tabular-nums">
                  {summary.invitedFriends}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold">{t.dash.walletHistory}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-3 px-4 text-start font-semibold">{t.dash.walletCol}</th>
                    <th className="py-3 px-4 text-start font-semibold">{t.dash.descriptionCol}</th>
                    <th className="py-3 px-4 text-end font-semibold">{t.common.amount}</th>
                    <th className="py-3 px-4 text-end font-semibold">{t.dash.balanceAfterCol}</th>
                    <th className="py-3 px-4 text-end font-semibold">{t.common.date}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        {t.dash.noTransactionsYet}
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-3 px-4 font-mono">
                          {tx.wallet_type === 'referral_earnings'
                            ? t.dash.walletReferral
                            : t.dash.walletBalance}
                        </td>
                        <td className="py-3 px-4">
                          {translateTransactionDescription(tx.description, lang)}
                        </td>
                        <td
                          className={`py-3 px-4 text-end font-mono tabular-nums font-bold ${
                            tx.amount >= 0 ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          {tx.amount >= 0 ? '+' : ''}
                          {formatPrice(tx.amount)}
                        </td>
                        <td className="py-3 px-4 text-end font-mono tabular-nums">
                          {formatPrice(tx.balance_after)}
                        </td>
                        <td className="py-3 px-4 text-end font-mono text-slate-500">
                          {tx.created_at.slice(0, 16)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-5">
            <h2 className="text-base font-bold">{t.dash.preferencesTitle}</h2>
            <div>
              <p className="text-xs font-semibold mb-2">{t.dash.themeLabel}</p>
              <div className="flex items-center gap-2">
                {(['system', 'dark', 'light'] as const).map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => setTheme(pref)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      theme === pref
                        ? 'bg-violet-600 text-white'
                        : 'border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {pref === 'system'
                      ? t.dash.themeAuto
                      : pref === 'dark'
                        ? t.dash.themeDark
                        : t.dash.themeLight}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <div>
                <p className="text-xs font-semibold mb-1.5">{t.dash.languageLabel}</p>
                <LanguageSelector />
              </div>
              <div>
                <p className="text-xs font-semibold mb-1.5">{t.dash.currencyLabel}</p>
                <CurrencySelector />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4">
            <h2 className="text-base font-bold">{t.dash.accountSecurityTitle}</h2>
            {settingsMsg && (
              <p className="text-xs font-medium text-emerald-500">{settingsMsg}</p>
            )}
            {settingsError && (
              <p role="alert" className="text-xs font-medium text-rose-500">{settingsError}</p>
            )}
            <div className="space-y-3">
              <div>
                <label htmlFor="set-user" className="block text-xs font-semibold mb-1">
                  {t.auth.username}
                </label>
                <div className="flex gap-2">
                  <input
                    id="set-user"
                    type="text"
                    value={profileUsername}
                    onChange={(e) => setProfileUsername(e.target.value)}
                    className="flex-1 h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      setSettingsMsg('');
                      setSettingsError('');
                      try {
                        await apiFetch('/api/auth/profile', {
                          method: 'PATCH',
                          body: JSON.stringify({ username: profileUsername }),
                        });
                        await refreshMe();
                        setSettingsMsg(t.dash.profileUpdatedMsg);
                      } catch (err) {
                        setSettingsError(err instanceof Error ? translateServerError(err.message, lang) : String(err));
                      }
                    }}
                    className="px-4 h-10 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    {t.common.save}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <label className="block text-xs font-semibold">{t.dash.changePassword}</label>
                <input
                  type="password"
                  placeholder={t.dash.currentPasswordPlaceholder}
                  value={pwCurrent}
                  onChange={(e) => setPwCurrent(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm"
                />
                <input
                  type="password"
                  placeholder={t.dash.newPasswordPlaceholder}
                  value={pwNew}
                  onChange={(e) => setPwNew(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm"
                />
                <button
                  type="button"
                  onClick={async () => {
                    setSettingsMsg('');
                    setSettingsError('');
                    try {
                      await apiFetch('/api/auth/password', {
                        method: 'PATCH',
                        body: JSON.stringify({
                          currentPassword: pwCurrent,
                          newPassword: pwNew,
                        }),
                      });
                      setPwCurrent('');
                      setPwNew('');
                      setSettingsMsg(t.dash.passwordUpdatedMsg);
                    } catch (err) {
                      setSettingsError(err instanceof Error ? translateServerError(err.message, lang) : String(err));
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                >
                  {t.dash.updatePasswordBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserShell>
  );
}
