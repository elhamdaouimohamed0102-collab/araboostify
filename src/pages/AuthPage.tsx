import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateServerError } from '../i18n/translations';
import { apiFetch } from '../lib/api';
import { signInWithGoogleAccount } from '../lib/googleAuth';
import { AraboostifyMark } from '../components/icons/BrandAndPlatformIcons';
import { CurrencySelector, LanguageSelector, ThemeSwitcher } from '../components/common/Controls';

export function AuthPage({ mode }: { mode: 'login' | 'register' | 'admin-login' }) {
  const { t, navigate, setSession, bootstrap, refreshBootstrap, lang, currency } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [referralCode, setReferralCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('ref') || '';
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setError('');
  }, [mode]);

  const getDeviceFingerprint = () => {
    return `${navigator.platform || 'web'}-${screen.width}x${screen.height}-${Intl.DateTimeFormat().resolvedOptions().timeZone || 'utc'}`;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: Parameters<typeof setSession>[0]; token: string }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({
            identifier,
            password,
            fingerprint: getDeviceFingerprint(),
          }),
        }
      );
      setSession(res.user, res.token);
      if (res.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(
        err instanceof Error ? translateServerError(err.message, lang) : t.auth.loginFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: Parameters<typeof setSession>[0]; token: string }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            username,
            email,
            password,
            referralCode: referralCode.trim() || undefined,
            preferredLang: lang,
            preferredCurrency: currency,
            fingerprint: getDeviceFingerprint(),
          }),
        }
      );
      setSession(res.user, res.token);
      await refreshBootstrap();
      navigate('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error ? translateServerError(err.message, lang) : t.auth.registerFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setSubmitting(true);
    try {
      const gRes = await signInWithGoogleAccount();
      const headers: Record<string, string> = {};
      if (gRes.accessToken) {
        headers.Authorization = `Bearer ${gRes.accessToken}`;
      }
      const res = await apiFetch<{ user: Parameters<typeof setSession>[0]; token: string }>(
        '/api/auth/google',
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            idToken: gRes.idToken,
            referralCode: referralCode.trim() || undefined,
            preferredLang: lang,
            preferredCurrency: currency,
            fingerprint: getDeviceFingerprint(),
          }),
        }
      );
      setSession(res.user, res.token);
      await refreshBootstrap();
      if (res.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.auth.googleFailed;
      if (!msg.includes('popup-closed-by-user')) {
        setError(translateServerError(msg, lang));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: Parameters<typeof setSession>[0]; token: string }>(
        '/api/auth/admin-claim',
        {
          method: 'POST',
          body: JSON.stringify({ username, email, password }),
        }
      );
      setSession(res.user, res.token);
      await refreshBootstrap();
      navigate('/admin');
    } catch (err) {
      setError(
        err instanceof Error ? translateServerError(err.message, lang) : t.auth.adminSetupFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: Parameters<typeof setSession>[0]; token: string }>(
        '/api/auth/admin-passcode-login',
        {
          method: 'POST',
          body: JSON.stringify({ passcode }),
        }
      );
      setSession(res.user, res.token);
      navigate('/admin');
    } catch (err) {
      setError(
        err instanceof Error ? translateServerError(err.message, lang) : t.auth.passcodeFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const showAdminClaim =
    mode === 'admin-login' &&
    bootstrap &&
    !bootstrap.adminClaimed &&
    !bootstrap.envAdminPasscodeConfigured;

  const showEnvPasscode =
    mode === 'admin-login' && bootstrap?.envAdminPasscodeConfigured;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070913] text-slate-900 dark:text-slate-100 flex flex-col">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-violet-500 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <AraboostifyMark className="w-7 h-7" />
          <span>Araboostify</span>
        </button>
        <div className="flex items-center gap-2">
          <LanguageSelector compact />
          <CurrencySelector compact />
          <ThemeSwitcher />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-7 shadow-xl">
          {mode === 'login' && (
            <>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {t.auth.welcomeBack}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {t.auth.signInSubtitle}
              </p>

              {error && (
                <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-id" className="block text-xs font-semibold mb-1.5">
                    {t.auth.emailOrUsername}
                  </label>
                  <input
                    id="login-id"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label htmlFor="login-pw" className="block text-xs font-semibold mb-1.5">
                    {t.auth.password}
                  </label>
                  <input
                    id="login-pw"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting ? t.common.loading : t.auth.signInBtn}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                <span>{t.auth.orDivider}</span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleAuth}
                className="gsi-material-button w-full h-11 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#13182B] hover:bg-slate-50 dark:hover:bg-[#182038] text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-3 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 shrink-0">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
                <span>{t.auth.continueWithGoogle}</span>
              </button>

              <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="text-violet-600 dark:text-violet-400 font-semibold hover:underline text-start cursor-pointer"
                >
                  {t.auth.switchToRegister}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin-login')}
                  className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-start cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t.auth.adminAccessLink}</span>
                </button>
              </div>
            </>
          )}

          {mode === 'register' && (
            <>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {t.auth.createAccountTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {t.auth.createAccountSubtitle}
              </p>

              {error && (
                <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </div>
              )}

              <form onSubmit={handleRegister} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="reg-user" className="block text-xs font-semibold mb-1.5">
                    {t.auth.username}
                  </label>
                  <input
                    id="reg-user"
                    type="text"
                    required
                    minLength={3}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold mb-1.5">
                    {t.auth.email}
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label htmlFor="reg-pw" className="block text-xs font-semibold mb-1.5">
                    {t.auth.password}
                  </label>
                  <input
                    id="reg-pw"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label htmlFor="reg-ref" className="block text-xs font-semibold mb-1.5">
                    {t.auth.referralCodeOptional}
                  </label>
                  <input
                    id="reg-ref"
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder={t.auth.referralPlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm font-mono focus:outline-none focus:border-violet-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting ? t.common.loading : t.auth.registerBtn}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                <span>{t.auth.orDivider}</span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleAuth}
                className="gsi-material-button w-full h-11 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#13182B] hover:bg-slate-50 dark:hover:bg-[#182038] text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-3 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 shrink-0">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
                <span>{t.auth.continueWithGoogle}</span>
              </button>

              <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-violet-600 dark:text-violet-400 font-semibold hover:underline cursor-pointer"
                >
                  {t.auth.switchToLogin}
                </button>
              </div>
            </>
          )}

          {mode === 'admin-login' && (
            <>
              <div className="flex items-center gap-2.5 text-violet-600 dark:text-violet-400">
                <KeyRound className="w-5 h-5" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {t.auth.adminBadge}
                </span>
              </div>

              {showAdminClaim ? (
                <>
                  <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                    {t.auth.adminClaimTitle}
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {t.auth.adminClaimSubtitle}
                  </p>
                  {error && (
                    <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleAdminClaim} className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="adm-user" className="block text-xs font-semibold mb-1.5">
                        {t.auth.username}
                      </label>
                      <input
                        id="adm-user"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="admin"
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="adm-email" className="block text-xs font-semibold mb-1.5">
                        {t.auth.email}
                      </label>
                      <input
                        id="adm-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@araboostify.com"
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="adm-pw" className="block text-xs font-semibold mb-1.5">
                        {t.auth.password} {t.auth.min8CharsHint}
                      </label>
                      <input
                        id="adm-pw"
                        type="password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                    >
                      {submitting ? t.common.loading : t.auth.adminClaimBtn}
                    </button>
                  </form>
                </>
              ) : showEnvPasscode ? (
                <>
                  <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                    {t.auth.adminPortalTitle}
                  </h1>
                  {error && (
                    <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleAdminPasscode} className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="adm-passcode" className="block text-xs font-semibold mb-1.5">
                        {t.auth.adminPasscodeLabel}
                      </label>
                      <input
                        id="adm-passcode"
                        type="password"
                        required
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                    >
                      {submitting ? t.common.loading : t.auth.signInBtn}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                    {t.auth.adminPortalTitle}
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {t.auth.signInSubtitle}
                  </p>
                  {error && (
                    <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleLogin} className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="adm-id" className="block text-xs font-semibold mb-1.5">
                        {t.auth.emailOrUsername}
                      </label>
                      <input
                        id="adm-id"
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="adm-login-pw" className="block text-xs font-semibold mb-1.5">
                        {t.auth.password}
                      </label>
                      <input
                        id="adm-login-pw"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                    >
                      {submitting ? t.common.loading : t.auth.signInBtn}
                    </button>
                  </form>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
