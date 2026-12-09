/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

function RouterView() {
  const { route, user, authReady, navigate, t } = useApp();

  useEffect(() => {
    if (!authReady) return;
    if (route.startsWith('/admin') && route !== '/admin-login') {
      if (!user) {
        navigate('/admin-login');
      } else if (user.role !== 'admin') {
        navigate('/dashboard');
      }
    }
    if (route.startsWith('/dashboard') && !user) {
      navigate('/login');
    }
  }, [authReady, route, user, navigate]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070913] flex items-center justify-center text-sm text-slate-500">
        {t.controls.loadingApp}
      </div>
    );
  }

  if (route === '/login') {
    if (user) {
      return user.role === 'admin' ? <AdminDashboard /> : <UserDashboard />;
    }
    return <AuthPage mode="login" />;
  }

  if (route === '/register') {
    if (user) {
      return user.role === 'admin' ? <AdminDashboard /> : <UserDashboard />;
    }
    return <AuthPage mode="register" />;
  }

  if (route === '/admin-login') {
    if (user?.role === 'admin') {
      return <AdminDashboard />;
    }
    return <AuthPage mode="admin-login" />;
  }

  if (route.startsWith('/admin')) {
    if (user?.role === 'admin') {
      return <AdminDashboard />;
    }
    return <AuthPage mode="admin-login" />;
  }

  if (route.startsWith('/dashboard')) {
    if (user) {
      return <UserDashboard />;
    }
    return <AuthPage mode="login" />;
  }

  return <LandingPage />;
}

export default function App() {
  return (
    <AppProvider>
      <RouterView />
    </AppProvider>
  );
}
