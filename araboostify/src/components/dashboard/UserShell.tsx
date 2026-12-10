import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  CreditCard,
  Gift,
  Headphones,
  History,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  Shield,
  ShoppingBag,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { translateNotification } from '../../i18n/translations';
import { apiFetch } from '../../lib/api';
import { AraboostifyMark } from '../icons/BrandAndPlatformIcons';
import { CurrencySelector, LanguageSelector, ThemeSwitcher } from '../common/Controls';

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  content: string;
  image_url: string | null;
  is_read: number;
  created_at: string;
}

export function UserShell({
  activeTab,
  pageTitle,
  children,
}: {
  activeTab: string;
  pageTitle: string;
  children: React.ReactNode;
}) {
  const { user, t, lang, navigate, logout, formatPrice } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  const loadNotifications = () => {
    apiFetch<{ notifications: NotificationItem[] }>('/api/notifications')
      .then((d) => setNotifications(d.notifications || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadNotifications();
  }, [activeTab]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const unreadCount = notifications.filter((n) => n.is_read === 0).length;

  const markRead = async (id: number) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'POST' }).catch(() => {});
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n))
    );
  };

  const markAllRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'POST' }).catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  };

  const navGroups = [
    {
      heading: t.dash.overview,
      items: [
        { id: 'dashboard', path: '/dashboard', label: t.dash.dashboard, icon: LayoutDashboard },
      ],
    },
    {
      heading: t.dash.servicesOrders,
      items: [
        { id: 'new-order', path: '/dashboard/new-order', label: t.dash.newOrder, icon: ShoppingBag },
        { id: 'services', path: '/dashboard/services', label: t.dash.services, icon: Layers },
        { id: 'orders', path: '/dashboard/orders', label: t.dash.orderHistory, icon: History },
      ],
    },
    {
      heading: t.dash.finance,
      items: [
        { id: 'add-balance', path: '/dashboard/add-balance', label: t.dash.addBalance, icon: Wallet },
        { id: 'referrals', path: '/dashboard/referrals', label: t.dash.referralProgram, icon: Gift },
      ],
    },
    {
      heading: t.dash.account,
      items: [
        { id: 'tickets', path: '/dashboard/tickets', label: t.dash.supportTickets, icon: Headphones },
        { id: 'profile', path: '/dashboard/profile', label: t.dash.profile, icon: User },
        { id: 'settings', path: '/dashboard/settings', label: t.dash.settings, icon: Settings },
      ],
    },
  ];

  const renderSidebarLinks = (onSelect?: () => void) => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {navGroups.map((group) => (
        <div key={group.heading}>
          <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500">
            {group.heading}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    navigate(item.path);
                    onSelect?.();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-600/20 to-indigo-600/10 text-violet-700 dark:text-white border border-violet-500/30 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-violet-600 dark:text-violet-400' : 'opacity-75'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {user?.role === 'admin' && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              navigate('/admin');
              onSelect?.();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-indigo-600 dark:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors cursor-pointer"
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.nav.adminPanel}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070913] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[260px] shrink-0 border-e border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B0F1D] sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800/80 flex items-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white cursor-pointer"
          >
            <AraboostifyMark className="w-8 h-8" />
            <span>Araboostify</span>
          </button>
        </div>
        {renderSidebarLinks()}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-[#0B0F1D] h-full flex flex-col border-e border-slate-200 dark:border-slate-800 z-10">
            <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold">
                <AraboostifyMark className="w-7 h-7" />
                <span>Araboostify</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.controls.closeMenu}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarLinks(() => setDrawerOpen(false))}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2">
                <LanguageSelector compact />
                <CurrencySelector compact />
                <ThemeSwitcher />
              </div>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Bar (Single Notification Bell, Balances, Add Balance, Avatar, Menu) */}
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#090C18]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t.controls.openMenu}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden xl:flex items-center gap-2">
              <LanguageSelector compact />
              <ThemeSwitcher />
            </div>
            <CurrencySelector compact />

            {/* Available Balance + Referral Earnings */}
            <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1325]">
              <div className="text-start">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none">
                  {t.dash.availableBalance}
                </p>
                <p className="mt-0.5 text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatPrice(user?.balance ?? 0)}
                </p>
              </div>
              <div className="w-px h-6 bg-slate-200 dark:bg-slate-700" />
              <div className="text-start">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none">
                  {t.dash.referralEarnings}
                </p>
                <p className="mt-0.5 text-xs font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatPrice(user?.referral_earnings ?? 0)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/dashboard/add-balance')}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.dash.addBalance}</span>
            </button>

            {/* Single Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={`${t.dash.notifications} (${unreadCount})`}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1120] text-slate-700 dark:text-slate-200 hover:border-violet-500/60 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-600 text-white text-[10px] font-bold font-mono flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute end-0 mt-2 w-80 sm:w-96 max-h-[420px] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1325] shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold">{t.dash.notifications}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>{t.dash.markAllRead}</span>
                      </button>
                    )}
                  </div>
                  <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                    {notifications.length === 0 ? (
                      <p className="p-5 text-xs text-slate-500 text-center">
                        {t.dash.noNotifications}
                      </p>
                    ) : (
                      notifications.map((n) => {
                        const locNotif = translateNotification(n.title, n.content, lang);
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => markRead(n.id)}
                            className={`w-full text-start p-3.5 transition-colors cursor-pointer ${
                              n.is_read === 0
                                ? 'bg-violet-500/5 hover:bg-violet-500/10'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 opacity-80'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                                {locNotif.title}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">
                                {n.is_read === 0 ? t.dash.unread : t.dash.read}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {locNotif.content}
                            </p>
                            {n.image_url && (
                              <img
                                src={n.image_url}
                                alt={locNotif.title}
                                className="mt-2 w-full h-24 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                                referrerPolicy="no-referrer"
                              />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Avatar */}
            <button
              type="button"
              onClick={() => navigate('/dashboard/profile')}
              aria-label={t.controls.openProfile}
              className="inline-flex items-center gap-2 ps-1 pe-2.5 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1120] hover:border-violet-500/60 transition-colors cursor-pointer"
            >
              <img
                src={
                  user?.avatar_url ||
                  '/src/assets/images/avatar_member_portrait_1796834157800.jpg'
                }
                alt={user?.username || 'Member'}
                className="w-6 h-6 rounded-md object-cover"
                referrerPolicy="no-referrer"
              />
              <span className="hidden md:inline text-xs font-semibold max-w-[90px] truncate">
                {user?.username}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Fixed Bottom Navigation Bar on Mobile (<= 15% height) */}
      <nav
        aria-label={t.nav.menu}
        className="lg:hidden fixed bottom-0 inset-x-0 h-16 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B0F1D]/95 backdrop-blur-md grid grid-cols-5"
      >
        {[
          { id: 'dashboard', path: '/dashboard', label: t.dash.dashboard, icon: LayoutDashboard },
          { id: 'new-order', path: '/dashboard/new-order', label: t.dash.newOrder, icon: ShoppingBag },
          { id: 'add-balance', path: '/dashboard/add-balance', label: t.dash.addBalance, icon: CreditCard },
          { id: 'orders', path: '/dashboard/orders', label: t.dash.orderHistory, icon: History },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer ${
                active
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>{t.nav.menu}</span>
        </button>
      </nav>
    </div>
  );
}
