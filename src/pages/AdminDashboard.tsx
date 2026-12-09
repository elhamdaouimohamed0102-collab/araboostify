import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Gift,
  Headphones,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  RefreshCw,
  Search,
  Server,
  Settings,
  ShoppingBag,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateTransactionDescription } from '../i18n/translations';
import {
  calculateOrderProgressPct,
  filterOrdersByQuery,
  filterUsersByQuery,
  formatOrderTargetHref,
} from '../utils/pricing';
import { apiFetch, uploadImageFile } from '../lib/api';
import { AraboostifyMark } from '../components/icons/BrandAndPlatformIcons';
import { CurrencySelector, LanguageSelector, StatusText, ThemeSwitcher } from '../components/common/Controls';
import {
  AdminProvidersPanel,
  AdminServicesPanel,
} from '../components/admin/AdminProvidersAndServices';
import {
  AdminDepositsAndPaymentsPanel,
  AdminNotificationsAndTicketsPanel,
} from '../components/admin/AdminOperationsPanels';

type AdminSection =
  | 'overview'
  | 'users'
  | 'services'
  | 'providers'
  | 'orders'
  | 'deposits'
  | 'payments'
  | 'referrals'
  | 'notifications'
  | 'tickets'
  | 'transactions'
  | 'settings'
  | 'images'
  | 'activity-logs';

export function AdminDashboard() {
  const { user, route, navigate, t, lang, logout, formatPrice, refreshBootstrap } = useApp();
  const segments = route.replace(/^\/+|\/+$/g, '').split('/');
  const section = (segments[1] || 'overview') as AdminSection;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    pendingDeposits: 0,
    openTickets: 0,
    totalDepositVolume: 0,
    totalOrderVolume: 0,
    totalReferralCommissions: 0,
    activeProviders: 0,
    activeServices: 0,
  });

  const [usersList, setUsersList] = useState<
    Array<{
      id: number;
      username: string;
      email: string;
      role: 'user' | 'admin';
      balance: number;
      referral_earnings: number;
      status: 'active' | 'suspended';
      referral_code?: string | null;
      referral_flagged: number;
      created_at: string;
    }>
  >([]);
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [ordersList, setOrdersList] = useState<
    Array<{
      id: number;
      order_number: string;
      tracking_number: string | null;
      tracking_note: string | null;
      username: string;
      email: string;
      service_name: string;
      name_ar?: string;
      name_fr?: string;
      platform?: string;
      estimated_time?: string;
      provider_id: number | null;
      provider_name: string | null;
      external_order_id: string | null;
      link: string;
      quantity: number;
      start_count: number | null;
      remains: number | null;
      provider_error: string | null;
      charge: number;
      status: string;
      created_at: string;
      updated_at?: string;
    }>
  >([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [copiedOrderField, setCopiedOrderField] = useState<string | null>(null);
  const [inspectOrder, setInspectOrder] = useState<(typeof ordersList)[number] | null>(null);
  const [trackDraft, setTrackDraft] = useState({
    tracking_number: '',
    status: 'pending',
    start_count: '',
    remains: '',
    tracking_note: '',
  });
  const [savingTracking, setSavingTracking] = useState(false);
  const [refData, setRefData] = useState<{
    settings: { enabled: boolean; commissionPct: number; minDepositUsd: number };
    commissions: Array<{
      id: number;
      referrer_username: string;
      referred_username: string;
      deposit_code: string;
      deposit_amount: number;
      commission_amount: number;
      created_at: string;
    }>;
  } | null>(null);
  const [transactionsList, setTransactionsList] = useState<
    Array<{
      id: number;
      username: string;
      wallet_type: string;
      type: string;
      amount: number;
      balance_after: number;
      description: string;
      created_at: string;
    }>
  >([]);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [activityLogs, setActivityLogs] = useState<
    Array<{
      id: number;
      actor_username: string;
      action: string;
      target_type: string;
      details: string;
      created_at: string;
    }>
  >([]);
  const [balanceAdjustUser, setBalanceAdjustUser] = useState<number | null>(null);
  const [balanceDelta, setBalanceDelta] = useState('10');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    setActionMsg('');
    if (section === 'overview') {
      apiFetch<{ stats: typeof stats }>('/api/admin/overview')
        .then((d) => setStats(d.stats))
        .catch(() => {});
    } else if (section === 'users') {
      apiFetch<{ users: typeof usersList }>('/api/admin/users')
        .then((d) => setUsersList(d.users || []))
        .catch(() => {});
    } else if (section === 'orders') {
      apiFetch<{ orders: typeof ordersList }>('/api/admin/orders')
        .then((d) => setOrdersList(d.orders || []))
        .catch(() => {});
    } else if (section === 'referrals') {
      apiFetch<NonNullable<typeof refData>>('/api/admin/referrals')
        .then(setRefData)
        .catch(() => {});
    } else if (section === 'transactions') {
      apiFetch<{ transactions: typeof transactionsList }>('/api/admin/transactions')
        .then((d) => setTransactionsList(d.transactions || []))
        .catch(() => {});
    } else if (section === 'settings' || section === 'images') {
      apiFetch<{ settings: Record<string, string> }>('/api/admin/settings')
        .then((d) => setSiteSettings(d.settings || {}))
        .catch(() => {});
    } else if (section === 'activity-logs') {
      apiFetch<{ logs: typeof activityLogs }>('/api/admin/activity-logs')
        .then((d) => setActivityLogs(d.logs || []))
        .catch(() => {});
    }
  }, [section]);

  const menuItems: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: t.admin.generalStats, icon: BarChart3 },
    { id: 'users', label: t.admin.usersMgmt, icon: Users },
    { id: 'services', label: t.admin.servicesMgmt, icon: Layers },
    { id: 'providers', label: t.admin.providersMgmt, icon: Server },
    { id: 'orders', label: t.admin.ordersMgmt, icon: ShoppingBag },
    { id: 'deposits', label: t.admin.depositsMgmt, icon: Wallet },
    { id: 'payments', label: t.admin.paymentsMgmt, icon: CreditCard },
    { id: 'referrals', label: t.admin.referralsMgmt, icon: Gift },
    { id: 'notifications', label: t.admin.notificationsMgmt, icon: Bell },
    { id: 'tickets', label: t.admin.ticketsMgmt, icon: Headphones },
    { id: 'transactions', label: t.admin.transactionsMgmt, icon: Receipt },
    { id: 'settings', label: t.admin.settingsMgmt, icon: Settings },
    { id: 'images', label: t.admin.imagesMgmt, icon: ImageIcon },
    { id: 'activity-logs', label: t.admin.activityLogs, icon: Activity },
  ];

  const renderSidebar = (onPick?: () => void) => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
      {menuItems.map((m) => {
        const Icon = m.icon;
        const active = section === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              navigate(m.id === 'overview' ? '/admin' : `/admin/${m.id}`);
              onPick?.();
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              active
                ? 'bg-gradient-to-r from-violet-600/20 to-indigo-600/10 text-violet-700 dark:text-white border border-violet-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-violet-500' : 'opacity-70'}`} />
            <span className="truncate">{m.label}</span>
          </button>
        );
      })}
      <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>{t.admin.customerView}</span>
        </button>
      </div>
    </div>
  );

  const currentLabel = menuItems.find((m) => m.id === section)?.label || t.admin.consoleTitle;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070913] text-slate-900 dark:text-slate-100 flex">
      <aside className="hidden lg:flex lg:flex-col w-[260px] shrink-0 border-e border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B0F1D] sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-white cursor-pointer"
          >
            <AraboostifyMark className="w-8 h-8" />
            <span>{t.admin.brandTitle}</span>
          </button>
        </div>
        {renderSidebar()}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-72 bg-white dark:bg-[#0B0F1D] h-full flex flex-col border-e border-slate-200 dark:border-slate-800 z-10">
            <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-bold text-sm">{t.admin.brandTitle}</span>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label={t.common.close}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebar(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#090C18]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t.controls.openMenu}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-base sm:text-lg font-bold truncate">{currentLabel}</h1>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSelector compact />
            <CurrencySelector compact />
            <ThemeSwitcher />
            <span className="hidden sm:inline text-xs font-mono text-slate-500 ps-2">
              {user?.username}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {actionMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-500">
              {actionMsg}
            </div>
          )}

          {/* 1. OVERVIEW */}
          {section === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: t.admin.kpiTotalUsers, val: stats.totalUsers },
                { label: t.admin.kpiTotalOrders, val: stats.totalOrders },
                { label: t.admin.kpiPendingDeposits, val: stats.pendingDeposits },
                { label: t.admin.kpiOpenTickets, val: stats.openTickets },
                { label: t.admin.kpiApprovedDeposits, val: formatPrice(stats.totalDepositVolume) },
                { label: t.admin.kpiOrderVolume, val: formatPrice(stats.totalOrderVolume) },
                { label: t.admin.kpiReferralCommissions, val: formatPrice(stats.totalReferralCommissions) },
                { label: t.admin.kpiProvidersServices, val: `${stats.activeProviders} / ${stats.activeServices}` },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5"
                >
                  <p className="text-xs text-slate-500">{kpi.label}</p>
                  <p className="mt-2 text-2xl font-bold font-mono tabular-nums">{kpi.val}</p>
                </div>
              ))}
            </div>
          )}

          {/* 2. USERS */}
          {section === 'users' && (() => {
            const filteredUsers = filterUsersByQuery(usersList, userSearch, userStatusFilter);
            return (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-lg">
                  <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-user-search"
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={t.admin.searchUsersPlaceholder}
                    aria-label={t.admin.searchUsersPlaceholder}
                    className="w-full h-10 ps-9 pe-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] text-xs focus:outline-none focus:border-violet-500"
                  />
                  {userSearch && (
                    <button
                      type="button"
                      onClick={() => setUserSearch('')}
                      aria-label={t.common.close}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {[
                    { key: 'all', label: t.admin.allUsersFilter },
                    { key: 'active', label: t.common.active },
                    { key: 'suspended', label: t.common.suspended },
                  ].map((st) => {
                    const count =
                      st.key === 'all'
                        ? usersList.length
                        : usersList.filter((u) => u.status === st.key).length;
                    return (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => setUserStatusFilter(st.key)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          userStatusFilter === st.key
                            ? 'bg-violet-600 text-white'
                            : 'bg-white dark:bg-[#0C1020] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <span>{st.label}</span>
                        <span className="font-mono text-[11px] opacity-80">({count})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-3 px-4 text-start">{t.admin.colUser}</th>
                        <th className="py-3 px-4 text-start">{t.admin.colRole}</th>
                        <th className="py-3 px-4 text-end">{t.admin.colBalance}</th>
                        <th className="py-3 px-4 text-end">{t.admin.colReferralEarn}</th>
                        <th className="py-3 px-4 text-start">{t.common.status}</th>
                        <th className="py-3 px-4 text-end">{t.common.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            {t.admin.noUsersMatching}
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => {
                          const roleText =
                            lang === 'ar'
                              ? u.role === 'admin'
                                ? 'مدير'
                                : 'مستخدم'
                              : lang === 'fr'
                                ? u.role === 'admin'
                                  ? 'Admin'
                                  : 'Utilisateur'
                                : u.role === 'admin'
                                  ? 'Admin'
                                  : 'User';
                          return (
                          <tr key={u.id}>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <span dir="ltr" className="text-[10px] font-mono text-slate-400">
                                  #{u.id}
                                </span>
                                <p className="font-semibold">
                                  <span dir="ltr">{u.username}</span>
                                </p>
                              </div>
                              <p className="text-[11px] text-slate-400">
                                <span dir="ltr">{u.email}</span>
                              </p>
                            </td>
                            <td className="py-3 px-4 font-semibold">{roleText}</td>
                            <td className="py-3 px-4 text-end font-mono font-bold">
                              {formatPrice(u.balance)}
                            </td>
                            <td className="py-3 px-4 text-end font-mono text-emerald-500">
                              {formatPrice(u.referral_earnings)}
                            </td>
                            <td className="py-3 px-4">
                              <StatusText status={u.status} />
                            </td>
                            <td className="py-3 px-4 text-end">
                              <div className="inline-flex items-center justify-end gap-3">
                                <button
                                  type="button"
                                  onClick={() => setBalanceAdjustUser(u.id)}
                                  className="text-violet-500 hover:underline font-semibold cursor-pointer"
                                >
                                  {t.admin.adjustBalance}
                                </button>
                                {u.id !== user?.id && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await apiFetch(`/api/admin/users/${u.id}`, {
                                        method: 'PATCH',
                                        body: JSON.stringify({
                                          status: u.status === 'active' ? 'suspended' : 'active',
                                        }),
                                      });
                                      const d = await apiFetch<{ users: typeof usersList }>('/api/admin/users');
                                      setUsersList(d.users);
                                    }}
                                    className="text-amber-500 hover:underline font-semibold cursor-pointer"
                                  >
                                    {u.status === 'active' ? t.admin.suspend : t.admin.activate}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              {balanceAdjustUser !== null && (
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3 bg-slate-50 dark:bg-[#080B16]">
                  <span className="text-xs font-semibold">
                    {t.admin.adjustBalancePrompt.replace('{id}', String(balanceAdjustUser))}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    value={balanceDelta}
                    onChange={(e) => setBalanceDelta(e.target.value)}
                    className="h-9 w-32 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0C1020] text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/admin/users/${balanceAdjustUser}`, {
                        method: 'PATCH',
                        body: JSON.stringify({
                          balanceDelta: Number(balanceDelta),
                          reason: 'Admin manual adjustment',
                        }),
                      });
                      setBalanceAdjustUser(null);
                      const d = await apiFetch<{ users: typeof usersList }>('/api/admin/users');
                      setUsersList(d.users);
                      setActionMsg(t.admin.balanceUpdatedMsg);
                    }}
                    className="px-4 h-9 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    {t.admin.apply}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBalanceAdjustUser(null)}
                    className="px-3 h-9 rounded-lg border border-slate-300 dark:border-slate-700 text-xs cursor-pointer"
                  >
                    {t.admin.cancel}
                  </button>
                </div>
              )}
            </div>
            </div>
            );
          })()}

          {/* 3. SERVICES */}
          {section === 'services' && <AdminServicesPanel />}

          {/* 4. PROVIDERS */}
          {section === 'providers' && <AdminProvidersPanel />}

          {/* 5. ORDERS */}
          {section === 'orders' && (() => {
            const filteredAdminOrders = filterOrdersByQuery(
              ordersList,
              orderSearch,
              orderStatusFilter
            );
            const openTrackingInspector = (o: (typeof ordersList)[number]) => {
              setInspectOrder(o);
              setTrackDraft({
                tracking_number: o.tracking_number || o.external_order_id || o.order_number,
                status: o.status,
                start_count: o.start_count != null ? String(o.start_count) : '',
                remains: o.remains != null ? String(o.remains) : '',
                tracking_note: o.tracking_note || '',
              });
            };
            const copyOrderVal = (val: string, token: string) => {
              navigator.clipboard?.writeText(val).catch(() => {});
              setCopiedOrderField(token);
              setTimeout(() => setCopiedOrderField(null), 1500);
            };
            return (
            <div className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-xl">
                  <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder={t.admin.searchOrdersPlaceholder}
                    aria-label={t.admin.searchOrdersPlaceholder}
                    className="w-full h-10 ps-9 pe-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] text-xs focus:outline-none focus:border-violet-500"
                  />
                  {orderSearch && (
                    <button
                      type="button"
                      onClick={() => setOrderSearch('')}
                      aria-label={t.common.close}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const d = await apiFetch<{ orders: typeof ordersList }>('/api/admin/orders');
                      setOrdersList(d.orders || []);
                    }}
                    aria-label={t.common.loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] text-xs font-semibold hover:border-violet-500 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await apiFetch<{ checked: number; synced: number }>(
                        '/api/admin/orders/sync-all',
                        { method: 'POST' }
                      );
                      setActionMsg(
                        t.admin.ordersSyncedMsg
                          .replace('{checked}', String(r.checked))
                          .replace('{synced}', String(r.synced))
                      );
                      const d = await apiFetch<{ orders: typeof ordersList }>('/api/admin/orders');
                      setOrdersList(d.orders || []);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.admin.syncAllOrders}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { key: 'all', label: t.admin.allOrdersFilter },
                  { key: 'pending', label: t.common.pending },
                  { key: 'processing', label: t.common.processing },
                  { key: 'in_progress', label: t.common.inProgress },
                  { key: 'completed', label: t.common.completed },
                  { key: 'partial', label: t.common.partial },
                  { key: 'cancelled', label: t.common.cancelled },
                  { key: 'failed', label: t.common.failed },
                ].map((st) => {
                  const count =
                    st.key === 'all'
                      ? ordersList.length
                      : ordersList.filter((o) => o.status === st.key).length;
                  return (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setOrderStatusFilter(st.key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        orderStatusFilter === st.key
                          ? 'bg-violet-600 text-white'
                          : 'bg-white dark:bg-[#0C1020] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span>{st.label}</span>
                      <span className="font-mono text-[11px] opacity-80">({count})</span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-3 px-4 text-start">{t.admin.colOrder} / {t.admin.colTracking}</th>
                        <th className="py-3 px-4 text-start">{t.admin.colUser}</th>
                        <th className="py-3 px-4 text-start">{t.admin.colTargetLink}</th>
                        <th className="py-3 px-4 text-start">{t.admin.colServiceProvider}</th>
                        <th className="py-3 px-4 text-end">{t.admin.colCharge}</th>
                        <th className="py-3 px-4 text-start">{t.common.status}</th>
                        <th className="py-3 px-4 text-end">{t.common.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredAdminOrders.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-500">
                            {t.admin.noOrdersMatching}
                          </td>
                        </tr>
                      ) : (
                        filteredAdminOrders.map((o) => {
                          const svcTitle =
                            lang === 'ar'
                              ? o.name_ar || o.service_name
                              : lang === 'fr'
                                ? o.name_fr || o.service_name
                                : o.service_name;
                          const trackingVal = o.tracking_number || o.order_number;
                          const targetHref = formatOrderTargetHref(o.link);
                          const pct = calculateOrderProgressPct(o.quantity, o.remains, o.status);
                          return (
                            <tr key={o.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/20">
                              <td className="py-3 px-4 align-top">
                                <p dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap text-start">
                                  {o.order_number}
                                </p>
                                <div className="mt-1 flex items-center gap-1.5">
                                  <span
                                    dir="ltr"
                                    className="inline-block whitespace-nowrap px-1.5 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 font-mono text-[11px] font-semibold"
                                  >
                                    {trackingVal}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`${t.dash.copyTracking} ${trackingVal}`}
                                    onClick={() => copyOrderVal(trackingVal, `trk-${o.id}`)}
                                    className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-violet-500 cursor-pointer"
                                  >
                                    {copiedOrderField === `trk-${o.id}` ? (
                                      <Check className="w-3 h-3 text-emerald-500" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                                {o.external_order_id && (
                                  <p className="mt-0.5 text-[10px] font-mono text-slate-400">
                                    API #{o.external_order_id}
                                  </p>
                                )}
                              </td>
                              <td className="py-3 px-4 align-top">
                                <p className="font-semibold text-slate-900 dark:text-white">{o.username}</p>
                                <p className="text-[11px] text-slate-400">{o.email}</p>
                                <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                                  {o.created_at.slice(0, 16)}
                                </p>
                              </td>
                              <td className="py-3 px-4 align-top max-w-[230px]">
                                <div className="flex items-start gap-1.5">
                                  <span
                                    dir="ltr"
                                    title={o.link}
                                    className="font-mono text-[11px] text-slate-800 dark:text-slate-200 break-all line-clamp-2 text-start"
                                  >
                                    {o.link}
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      aria-label={`${t.dash.copyLink} ${o.order_number}`}
                                      onClick={() => copyOrderVal(o.link, `lnk-${o.id}`)}
                                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-violet-500 cursor-pointer"
                                    >
                                      {copiedOrderField === `lnk-${o.id}` ? (
                                        <Check className="w-3 h-3 text-emerald-500" />
                                      ) : (
                                        <Copy className="w-3 h-3" />
                                      )}
                                    </button>
                                    {targetHref && (
                                      <a
                                        href={targetHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`${t.admin.openTargetLink} ${o.order_number}`}
                                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-violet-500"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 align-top">
                                <p className="font-semibold">{svcTitle}</p>
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  {o.provider_name || t.admin.internalManual} · {t.dash.qtyShort}{' '}
                                  <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                                    {o.quantity.toLocaleString()}
                                  </span>
                                </p>
                                <div className="mt-1.5 flex items-center gap-2">
                                  <div className="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                                    <div
                                      className="h-full bg-violet-500 transition-all"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="font-mono text-[10px] text-slate-400">{pct}%</span>
                                </div>
                              </td>
                              <td className="py-3 px-4 align-top text-end font-mono font-bold">
                                {formatPrice(o.charge)}
                              </td>
                              <td className="py-3 px-4 align-top">
                                <select
                                  aria-label={`${t.common.status} ${o.order_number}`}
                                  value={o.status}
                                  onChange={async (e) => {
                                    await apiFetch(`/api/admin/orders/${o.id}`, {
                                      method: 'PATCH',
                                      body: JSON.stringify({ status: e.target.value }),
                                    });
                                    const d = await apiFetch<{ orders: typeof ordersList }>(
                                      '/api/admin/orders'
                                    );
                                    setOrdersList(d.orders || []);
                                  }}
                                  className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#080B16] text-xs"
                                >
                                  <option value="pending">{t.common.pending}</option>
                                  <option value="processing">{t.common.processing}</option>
                                  <option value="in_progress">{t.common.inProgress}</option>
                                  <option value="completed">{t.common.completed}</option>
                                  <option value="partial">{t.common.partial}</option>
                                  <option value="cancelled">{t.common.cancelled}</option>
                                  <option value="failed">{t.common.failed}</option>
                                </select>
                              </td>
                              <td className="py-3 px-4 align-top text-end">
                                <button
                                  type="button"
                                  onClick={() => openTrackingInspector(o)}
                                  className="px-2.5 py-1.5 rounded-lg border border-violet-500/40 text-violet-600 dark:text-violet-400 hover:bg-violet-500/10 font-semibold whitespace-nowrap cursor-pointer"
                                >
                                  {t.admin.trackOrder}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {inspectOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                  <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <p dir="ltr" className="text-xs font-mono text-violet-500 font-bold whitespace-nowrap text-start">
                          {inspectOrder.order_number}
                        </p>
                        <h3 className="text-base font-bold">{t.admin.trackingModalTitle}</h3>
                      </div>
                      <button
                        type="button"
                        aria-label={t.common.close}
                        onClick={() => setInspectOrder(null)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#080B16] border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">{t.admin.colUser}:</span>
                        <span className="font-semibold">
                          {inspectOrder.username} ({inspectOrder.email})
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">{t.dash.quantity}:</span>
                        <span className="font-mono font-bold">
                          {inspectOrder.quantity.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <p className="text-slate-500 mb-1">{t.admin.colTargetLink}:</p>
                        <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-[#0C1020] border border-slate-200 dark:border-slate-800">
                          <span dir="ltr" className="font-mono break-all text-slate-900 dark:text-white text-start">
                            {inspectOrder.link}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label={t.dash.copyLink}
                              onClick={() => copyOrderVal(inspectOrder.link, 'modal-link')}
                              className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold cursor-pointer"
                            >
                              {copiedOrderField === 'modal-link' ? t.dash.copied : t.dash.copyLink}
                            </button>
                            {formatOrderTargetHref(inspectOrder.link) && (
                              <a
                                href={formatOrderTargetHref(inspectOrder.link)!}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded bg-violet-600 text-white"
                                aria-label={t.admin.openTargetLink}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label
                          htmlFor="trk-num"
                          className="block font-semibold mb-1 text-slate-600 dark:text-slate-300"
                        >
                          {t.admin.trackingNumberField}
                        </label>
                        <input
                          id="trk-num"
                          type="text"
                          dir="ltr"
                          value={trackDraft.tracking_number}
                          onChange={(e) =>
                            setTrackDraft({ ...trackDraft, tracking_number: e.target.value })
                          }
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] font-mono text-start"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="trk-status"
                          className="block font-semibold mb-1 text-slate-600 dark:text-slate-300"
                        >
                          {t.common.status}
                        </label>
                        <select
                          id="trk-status"
                          value={trackDraft.status}
                          onChange={(e) => setTrackDraft({ ...trackDraft, status: e.target.value })}
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
                        >
                          <option value="pending">{t.common.pending}</option>
                          <option value="processing">{t.common.processing}</option>
                          <option value="in_progress">{t.common.inProgress}</option>
                          <option value="completed">{t.common.completed}</option>
                          <option value="partial">{t.common.partial}</option>
                          <option value="cancelled">{t.common.cancelled}</option>
                          <option value="failed">{t.common.failed}</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="trk-start"
                          className="block font-semibold mb-1 text-slate-600 dark:text-slate-300"
                        >
                          {t.dash.startCount}
                        </label>
                        <input
                          id="trk-start"
                          type="number"
                          min={0}
                          value={trackDraft.start_count}
                          onChange={(e) =>
                            setTrackDraft({ ...trackDraft, start_count: e.target.value })
                          }
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] font-mono"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="trk-rem"
                          className="block font-semibold mb-1 text-slate-600 dark:text-slate-300"
                        >
                          {t.dash.remains}
                        </label>
                        <input
                          id="trk-rem"
                          type="number"
                          min={0}
                          value={trackDraft.remains}
                          onChange={(e) => setTrackDraft({ ...trackDraft, remains: e.target.value })}
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] font-mono"
                        />
                      </div>
                    </div>

                    <div className="text-xs">
                      <label
                        htmlFor="trk-note"
                        className="block font-semibold mb-1 text-slate-600 dark:text-slate-300"
                      >
                        {t.admin.trackingNoteField}
                      </label>
                      <textarea
                        id="trk-note"
                        rows={2}
                        value={trackDraft.tracking_note}
                        onChange={(e) =>
                          setTrackDraft({ ...trackDraft, tracking_note: e.target.value })
                        }
                        placeholder={t.admin.trackingNotePlaceholder}
                        className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      {inspectOrder.external_order_id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await apiFetch<{ order: (typeof ordersList)[number] }>(
                                `/api/orders/${inspectOrder.id}/sync`,
                                { method: 'POST' }
                              );
                              if (res.order) {
                                setInspectOrder((prev) => (prev ? { ...prev, ...res.order } : prev));
                                setTrackDraft((d) => ({
                                  ...d,
                                  status: res.order.status,
                                  start_count:
                                    res.order.start_count != null
                                      ? String(res.order.start_count)
                                      : d.start_count,
                                  remains:
                                    res.order.remains != null ? String(res.order.remains) : d.remains,
                                }));
                              }
                              const list = await apiFetch<{ orders: typeof ordersList }>(
                                '/api/admin/orders'
                              );
                              setOrdersList(list.orders || []);
                            } catch {
                              // ignore
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{t.admin.syncProviderBtn}</span>
                        </button>
                      ) : (
                        <span />
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setInspectOrder(null)}
                          className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          {t.admin.cancel}
                        </button>
                        <button
                          type="button"
                          disabled={savingTracking}
                          onClick={async () => {
                            setSavingTracking(true);
                            try {
                              await apiFetch(`/api/admin/orders/${inspectOrder.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({
                                  status: trackDraft.status,
                                  tracking_number: trackDraft.tracking_number,
                                  tracking_note: trackDraft.tracking_note,
                                  start_count:
                                    trackDraft.start_count.trim() === ''
                                      ? null
                                      : Number(trackDraft.start_count),
                                  remains:
                                    trackDraft.remains.trim() === ''
                                      ? null
                                      : Number(trackDraft.remains),
                                }),
                              });
                              const d = await apiFetch<{ orders: typeof ordersList }>(
                                '/api/admin/orders'
                              );
                              setOrdersList(d.orders || []);
                              setActionMsg(
                                t.admin.trackingSavedMsg.replace('{code}', inspectOrder.order_number)
                              );
                              setInspectOrder(null);
                            } finally {
                              setSavingTracking(false);
                            }
                          }}
                          className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          {savingTracking ? t.common.loading : t.admin.saveTrackingBtn}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            );
          })()}

          {/* 6. DEPOSITS & 7. PAYMENT METHODS */}
          {section === 'deposits' && <AdminDepositsAndPaymentsPanel mode="deposits" />}
          {section === 'payments' && <AdminDepositsAndPaymentsPanel mode="payments" />}

          {/* 8. REFERRALS */}
          {section === 'referrals' && refData && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.admin.systemActive}</label>
                  <select
                    value={refData.settings.enabled ? 'true' : 'false'}
                    onChange={(e) =>
                      setRefData({
                        ...refData,
                        settings: {
                          ...refData.settings,
                          enabled: e.target.value === 'true',
                        },
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
                  >
                    <option value="true">{t.admin.activeOpt}</option>
                    <option value="false">{t.admin.disabledOpt}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.admin.commissionPct}</label>
                  <input
                    type="number"
                    value={refData.settings.commissionPct}
                    onChange={(e) =>
                      setRefData({
                        ...refData,
                        settings: {
                          ...refData.settings,
                          commissionPct: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.admin.minDepositUsd}</label>
                  <input
                    type="number"
                    value={refData.settings.minDepositUsd}
                    onChange={(e) =>
                      setRefData({
                        ...refData,
                        settings: {
                          ...refData.settings,
                          minDepositUsd: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch('/api/admin/referrals/settings', {
                      method: 'PATCH',
                      body: JSON.stringify(refData.settings),
                    });
                    setActionMsg(t.admin.referralSavedMsg);
                  }}
                  className="h-10 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                >
                  {t.admin.saveReferralRules}
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-3 px-4 text-start">{t.admin.colReferrer}</th>
                      <th className="py-3 px-4 text-start">{t.admin.colFriend}</th>
                      <th className="py-3 px-4 text-end">{t.admin.colDeposit}</th>
                      <th className="py-3 px-4 text-end">{t.admin.colCommission}</th>
                      <th className="py-3 px-4 text-end">{t.common.date}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {refData.commissions.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 px-4 font-semibold">{c.referrer_username}</td>
                        <td className="py-3 px-4">{c.referred_username}</td>
                        <td className="py-3 px-4 text-end font-mono">
                          {formatPrice(c.deposit_amount)}
                        </td>
                        <td className="py-3 px-4 text-end font-mono font-bold text-emerald-500">
                          +{formatPrice(c.commission_amount)}
                        </td>
                        <td className="py-3 px-4 text-end font-mono text-slate-400">
                          {c.created_at.slice(0, 16)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 9. NOTIFICATIONS & 10. TICKETS */}
          {section === 'notifications' && (
            <AdminNotificationsAndTicketsPanel mode="notifications" />
          )}
          {section === 'tickets' && <AdminNotificationsAndTicketsPanel mode="tickets" />}

          {/* 11. TRANSACTIONS */}
          {section === 'transactions' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-3 px-4 text-start">{t.admin.colUser}</th>
                      <th className="py-3 px-4 text-start">{t.admin.colWallet}</th>
                      <th className="py-3 px-4 text-start">{t.admin.colDescription}</th>
                      <th className="py-3 px-4 text-end">{t.common.amount}</th>
                      <th className="py-3 px-4 text-end">{t.admin.colAfter}</th>
                      <th className="py-3 px-4 text-end">{t.common.date}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {transactionsList.map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-3 px-4 font-semibold">{tx.username}</td>
                        <td className="py-3 px-4 font-medium">
                          {tx.wallet_type === 'referral_earnings'
                            ? t.dash.walletReferral
                            : t.dash.walletBalance}
                        </td>
                        <td className="py-3 px-4">
                          {translateTransactionDescription(tx.description, lang)}
                        </td>
                        <td
                          className={`py-3 px-4 text-end font-mono font-bold ${
                            tx.amount >= 0 ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          {tx.amount >= 0 ? '+' : ''}
                          {formatPrice(tx.amount)}
                        </td>
                        <td className="py-3 px-4 text-end font-mono">
                          {formatPrice(tx.balance_after)}
                        </td>
                        <td className="py-3 px-4 text-end font-mono text-slate-400">
                          {tx.created_at.slice(0, 16)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 12. WEBSITE SETTINGS */}
          {section === 'settings' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4">
              <h2 className="text-base font-bold">{t.admin.platformWebsiteControls}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {[
                  { key: 'brand_tagline', label: t.admin.brandTagline },
                  { key: 'support_email', label: t.admin.supportEmail },
                  { key: 'telegram_support', label: t.admin.telegramSupportUrl },
                  { key: 'whatsapp_support', label: t.admin.whatsappSupportUrl },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block font-semibold mb-1">{f.label}</label>
                    <input
                      type="text"
                      value={siteSettings[f.key] || ''}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, [f.key]: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
                    />
                  </div>
                ))}
                <div>
                  <label className="block font-semibold mb-1">{t.admin.userRegistration}</label>
                  <select
                    value={siteSettings.registration_enabled || 'true'}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        registration_enabled: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
                  >
                    <option value="true">{t.admin.regOpen}</option>
                    <option value="false">{t.admin.regPaused}</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch('/api/admin/settings', {
                    method: 'PATCH',
                    body: JSON.stringify(siteSettings),
                  });
                  await refreshBootstrap();
                  setActionMsg(t.admin.websiteSettingsSavedMsg);
                }}
                className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
              >
                {t.admin.saveWebsiteSettings}
              </button>
            </div>
          )}

          {/* 13. IMAGES & LOGOS */}
          {section === 'images' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { key: 'hero_image_url', label: t.admin.heroVisualLabel },
                { key: 'feature_image_url', label: t.admin.featureVisualLabel },
                { key: 'admin_avatar_url', label: t.admin.adminAvatarLabel },
                { key: 'member_avatar_url', label: t.admin.memberAvatarLabel },
              ].map((item) => (
                <div
                  key={item.key}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 space-y-3"
                >
                  <p className="text-sm font-bold">{item.label}</p>
                  {siteSettings[item.key] && (
                    <img
                      src={siteSettings[item.key]}
                      alt={item.label}
                      className="w-full h-40 object-cover rounded-xl border border-slate-200 dark:border-slate-800"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer">
                    <span>{t.admin.uploadReplacementImage}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImageFile(f);
                        await apiFetch('/api/admin/settings', {
                          method: 'PATCH',
                          body: JSON.stringify({ [item.key]: url }),
                        });
                        setSiteSettings({ ...siteSettings, [item.key]: url });
                        await refreshBootstrap();
                        setActionMsg(`${item.label} ${t.admin.updatedSuffix}`);
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          )}

          {/* 14. ACTIVITY LOGS */}
          {section === 'activity-logs' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-3 px-4 text-start">{t.admin.colActor}</th>
                      <th className="py-3 px-4 text-start">{t.admin.colAction}</th>
                      <th className="py-3 px-4 text-start">{t.admin.colDetails}</th>
                      <th className="py-3 px-4 text-end">{t.admin.colTime}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {activityLogs.map((l) => (
                      <tr key={l.id}>
                        <td className="py-3 px-4 font-semibold">{l.actor_username}</td>
                        <td className="py-3 px-4 font-mono">{l.action}</td>
                        <td className="py-3 px-4 text-slate-500">{l.details}</td>
                        <td className="py-3 px-4 text-end font-mono text-slate-400">
                          {l.created_at.slice(0, 16)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
