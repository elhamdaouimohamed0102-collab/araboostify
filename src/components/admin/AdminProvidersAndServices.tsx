import React, { useEffect, useState } from 'react';
import {
  Activity,
  Edit3,
  Plus,
  Power,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { translateServerError } from '../../i18n/translations';
import { apiFetch, uploadImageFile } from '../../lib/api';
import {
  getPlatformName,
  PLATFORM_CATALOG,
  translateCategory,
  type PlatformId,
} from '../../utils/pricing';
import { PlatformLogo } from '../icons/BrandAndPlatformIcons';
import { StatusText } from '../common/Controls';

export interface AdminProvider {
  id: number;
  name: string;
  api_url: string;
  api_key: string;
  is_active: number;
  last_status: string;
  last_balance: number | null;
  last_currency: string;
  last_error: string | null;
  last_checked_at: string | null;
  success_count: number;
  fail_count: number;
  orders_count: number;
}

export interface AdminService {
  id: number;
  platform: PlatformId;
  category: string;
  name: string;
  name_ar: string;
  name_fr: string;
  description: string;
  price_per_1000: number;
  min_qty: number;
  max_qty: number;
  estimated_time: string;
  image_url: string | null;
  provider_id: number | null;
  external_service_id: string | null;
  provider_name: string | null;
  is_active: number;
}

export function AdminProvidersPanel() {
  const { t, lang } = useApp();
  const [providers, setProviders] = useState<AdminProvider[]>([]);
  const [name, setName] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [selectedLogsId, setSelectedLogsId] = useState<number | null>(null);
  const [logsData, setLogsData] = useState<{
    logs: Array<{
      id: number;
      action: string;
      request_summary: string;
      response_status: number;
      success: number;
      error_message: string | null;
      created_at: string;
    }>;
    orders: Array<{
      id: number;
      order_number: string;
      username: string;
      service_name: string;
      status: string;
      charge: number;
    }>;
  } | null>(null);

  const load = () => {
    apiFetch<{ providers: AdminProvider[] }>('/api/admin/providers')
      .then((d) => setProviders(d.providers || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      if (editingId) {
        await apiFetch(`/api/admin/providers/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify({ name, apiUrl, apiKey }),
        });
        setMsg(t.admin.providerUpdatedMsg);
      } else {
        await apiFetch('/api/admin/providers', {
          method: 'POST',
          body: JSON.stringify({ name, apiUrl, apiKey }),
        });
        setMsg(t.admin.providerAddedMsg);
      }
      setName('');
      setApiUrl('');
      setApiKey('');
      setEditingId(null);
      load();
    } catch (err) {
      setMsg(
        err instanceof Error
          ? translateServerError(err.message, lang)
          : t.admin.providerSaveFailed
      );
    }
  };

  const toggleProvider = async (id: number) => {
    await apiFetch(`/api/admin/providers/${id}/toggle`, { method: 'PATCH' });
    load();
  };

  const testProvider = async (id: number) => {
    setMsg(t.admin.testingApiMsg);
    try {
      const res = await apiFetch<{ connected: boolean; balance?: number; currency?: string }>(
        `/api/admin/providers/${id}/test`,
        { method: 'POST' }
      );
      setMsg(
        res.connected
          ? t.admin.connectedBalanceMsg
              .replace('{balance}', String(res.balance ?? '—'))
              .replace('{currency}', res.currency || '')
          : t.admin.connectionTestFailed
      );
      load();
    } catch (err) {
      setMsg(
        err instanceof Error
          ? translateServerError(err.message, lang)
          : t.admin.connectionFailed
      );
      load();
    }
  };

  const viewLogs = async (id: number) => {
    setSelectedLogsId(id);
    const data = await apiFetch<NonNullable<typeof logsData>>(
      `/api/admin/providers/${id}/logs`
    );
    setLogsData(data);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4"
      >
        <h2 className="text-base font-bold">
          {editingId ? t.admin.editProvider : t.admin.addProvider}
        </h2>
        {msg && (
          <div className="p-3 rounded-lg bg-violet-500/10 border border-violet-500/30 text-xs font-medium text-violet-600 dark:text-violet-300">
            {msg}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prov-name" className="block text-xs font-semibold mb-1">
              {t.admin.providerName}
            </label>
            <input
              id="prov-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.admin.providerNamePlaceholder}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm"
            />
          </div>
          <div>
            <label htmlFor="prov-url" className="block text-xs font-semibold mb-1">
              {t.admin.apiUrlLabel}
            </label>
            <input
              id="prov-url"
              type="url"
              required
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="https://provider.com/api/v2"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm font-mono"
            />
          </div>
          <div>
            <label htmlFor="prov-key" className="block text-xs font-semibold mb-1">
              {t.admin.apiKeyLabel}
            </label>
            <input
              id="prov-key"
              type="password"
              required={!editingId}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={editingId ? t.admin.apiKeyPlaceholderEdit : t.admin.apiKeyPlaceholderNew}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm font-mono"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? t.common.save : t.admin.addProvider}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setApiUrl('');
                setApiKey('');
              }}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              {t.admin.cancel}
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {providers.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {p.name}
                </h3>
                <p className="text-xs font-mono text-slate-500 truncate">{p.api_url}</p>
                <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                  {p.api_key}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleProvider(p.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                  p.is_active === 1
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{p.is_active === 1 ? t.admin.onBadge : t.admin.offBadge}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-slate-500">{t.common.status}</p>
                <StatusText status={p.last_status} />
              </div>
              <div>
                <p className="text-slate-500">{t.admin.apiBalance}</p>
                <p className="font-mono font-bold">
                  {p.last_balance != null ? `${p.last_balance} ${p.last_currency}` : '—'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">{t.admin.requestsOkFail}</p>
                <p className="font-mono font-bold">
                  {p.success_count} / {p.fail_count}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => testProvider(p.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.admin.testConnection}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(p.id);
                  setName(p.name);
                  setApiUrl(p.api_url);
                  setApiKey(p.api_key);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t.common.edit}</span>
              </button>
              <button
                type="button"
                onClick={() => viewLogs(p.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>{t.admin.logsAndOrders} ({p.orders_count})</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedLogsId && logsData && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">
              {t.admin.providerLogsTitle.replace('{id}', String(selectedLogsId))}
            </h3>
            <button
              type="button"
              onClick={() => setSelectedLogsId(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 px-3 text-start">{t.admin.colAction}</th>
                  <th className="py-2 px-3 text-start">{t.admin.colSummary}</th>
                  <th className="py-2 px-3 text-start">{t.admin.colResult}</th>
                  <th className="py-2 px-3 text-end">{t.admin.colTime}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logsData.logs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-500">
                      {t.admin.noApiCallsYet}
                    </td>
                  </tr>
                ) : (
                  logsData.logs.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2 px-3 font-mono font-semibold">{l.action}</td>
                      <td className="py-2 px-3 font-mono">{l.request_summary}</td>
                      <td className="py-2 px-3">
                        <StatusText status={l.success ? 'completed' : 'failed'} />
                        {l.error_message && (
                          <span className="ms-2 text-rose-500">{l.error_message}</span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-end font-mono text-slate-400">
                        {l.created_at.slice(0, 16)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminServicesPanel() {
  const { t, lang, formatPrice } = useApp();
  const [services, setServices] = useState<AdminService[]>([]);
  const [providers, setProviders] = useState<AdminProvider[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    platform: 'instagram' as PlatformId,
    category: 'Followers',
    name: '',
    description: '',
    price_per_1000: '1.50',
    min_qty: '50',
    max_qty: '100000',
    estimated_time: '1-6 hours',
    image_url: '',
    provider_id: '',
    external_service_id: '',
  });

  const load = () => {
    apiFetch<{ services: AdminService[] }>('/api/admin/services')
      .then((d) => setServices(d.services || []))
      .catch(() => {});
    apiFetch<{ providers: AdminProvider[] }>('/api/admin/providers')
      .then((d) => setProviders(d.providers || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      price_per_1000: Number(form.price_per_1000),
      min_qty: Number(form.min_qty),
      max_qty: Number(form.max_qty),
      provider_id: form.provider_id ? Number(form.provider_id) : null,
      external_service_id: form.external_service_id || null,
      image_url: form.image_url || null,
    };
    if (editingId) {
      await apiFetch(`/api/admin/services/${editingId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    } else {
      await apiFetch('/api/admin/services', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    setEditingId(null);
    setForm({
      platform: 'instagram',
      category: 'Followers',
      name: '',
      description: '',
      price_per_1000: '1.50',
      min_qty: '50',
      max_qty: '100000',
      estimated_time: '1-6 hours',
      image_url: '',
      provider_id: '',
      external_service_id: '',
    });
    load();
  };

  const assignProvider = async (serviceId: number, providerId: string) => {
    await apiFetch(`/api/admin/services/${serviceId}`, {
      method: 'PATCH',
      body: JSON.stringify({ provider_id: providerId ? Number(providerId) : null }),
    });
    load();
  };

  const deleteService = async (id: number) => {
    await apiFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4"
      >
        <h2 className="text-base font-bold">
          {editingId ? t.admin.editService : t.admin.addService}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.platformLabel}</label>
            <select
              value={form.platform}
              onChange={(e) =>
                setForm({ ...form, platform: e.target.value as PlatformId })
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            >
              {PLATFORM_CATALOG.map((p) => (
                <option key={p.id} value={p.id}>
                  {getPlatformName(p, lang)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.categoryLabel}</label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">{t.admin.serviceNameLabel}</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.pricePer1kUsdLabel}</label>
            <input
              type="number"
              step="0.01"
              required
              value={form.price_per_1000}
              onChange={(e) => setForm({ ...form, price_per_1000: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.minQtyLabel}</label>
            <input
              type="number"
              required
              value={form.min_qty}
              onChange={(e) => setForm({ ...form, min_qty: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.maxQtyLabel}</label>
            <input
              type="number"
              required
              value={form.max_qty}
              onChange={(e) => setForm({ ...form, max_qty: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.estTimeLabel}</label>
            <input
              type="text"
              value={form.estimated_time}
              onChange={(e) => setForm({ ...form, estimated_time: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.assignedProviderLabel}</label>
            <select
              value={form.provider_id}
              onChange={(e) => setForm({ ...form, provider_id: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            >
              <option value="">{t.admin.internalManual}</option>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.is_active ? t.admin.onBadge : t.admin.offBadge})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.externalServiceIdLabel}</label>
            <input
              type="text"
              value={form.external_service_id}
              onChange={(e) => setForm({ ...form, external_service_id: e.target.value })}
              placeholder="412"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">{t.admin.descriptionLabel}</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer text-violet-600 dark:text-violet-400">
            <Upload className="w-4 h-4" />
            <span>{form.image_url ? t.admin.imageUploaded : t.admin.uploadServiceImage}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setForm({ ...form, image_url: await uploadImageFile(f) });
              }}
            />
          </label>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
          >
            {editingId ? t.common.save : t.admin.addService}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3 px-4 text-start">{t.admin.colService}</th>
                <th className="py-3 px-4 text-end">{t.admin.colRate1k}</th>
                <th className="py-3 px-4 text-start">{t.admin.colAssignedProviderSwitch}</th>
                <th className="py-3 px-4 text-start">{t.common.status}</th>
                <th className="py-3 px-4 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {services.map((s) => {
                const svcTitle =
                  lang === 'ar'
                    ? s.name_ar || s.name
                    : lang === 'fr'
                      ? s.name_fr || s.name
                      : s.name;
                return (
                <tr key={s.id}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <PlatformLogo platform={s.platform} className="w-5 h-5 shrink-0" />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{svcTitle}</p>
                        <p className="text-[11px] text-slate-400">
                          {translateCategory(s.category, lang)} · {s.min_qty}–{s.max_qty}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-end font-mono font-bold">
                    {formatPrice(s.price_per_1000)}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`${t.admin.assignedProviderLabel}: ${svcTitle}`}
                      value={s.provider_id ?? ''}
                      onChange={(e) => assignProvider(s.id, e.target.value)}
                      className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#080B16] text-xs"
                    >
                      <option value="">{t.admin.internalManual}</option>
                      {providers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.is_active ? t.admin.onBadge : t.admin.offBadge})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <StatusText status={s.is_active ? 'active' : 'closed'} />
                  </td>
                  <td className="py-3 px-4 text-end space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(s.id);
                        setForm({
                          platform: s.platform,
                          category: s.category,
                          name: s.name,
                          description: s.description,
                          price_per_1000: String(s.price_per_1000),
                          min_qty: String(s.min_qty),
                          max_qty: String(s.max_qty),
                          estimated_time: s.estimated_time,
                          image_url: s.image_url || '',
                          provider_id: s.provider_id ? String(s.provider_id) : '',
                          external_service_id: s.external_service_id || '',
                        });
                      }}
                      className="text-indigo-500 hover:underline font-semibold cursor-pointer"
                    >
                      {t.common.edit}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteService(s.id)}
                      aria-label={`${t.common.delete} ${svcTitle}`}
                      className="text-rose-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
