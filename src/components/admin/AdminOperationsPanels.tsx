import React, { useEffect, useState } from 'react';
import { Check, Plus, Power, Search, Send, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  translateNotification,
  translateServerError,
  type LangCode,
} from '../../i18n/translations';
import { apiFetch, uploadImageFile } from '../../lib/api';
import {
  filterTicketsByQuery,
  translatePaymentMethodKey,
  translateTicketCategory,
} from '../../utils/pricing';
import { PaymentMethodLogo } from '../icons/BrandAndPlatformIcons';
import { StatusText } from '../common/Controls';

interface AdminPaymentMethod {
  id: number;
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

const CORE_PAYMENT_KEYS = new Set(['cash_plus', 'bank_transfer', 'usdt_trc20']);

function getNotificationTypeLabel(type: string, lang: LangCode): string {
  const map: Record<string, Record<LangCode, string>> = {
    news: {
      en: 'Latest Araboostify News',
      fr: 'Dernières actualités Araboostify',
      ar: 'أحدث أخبار Araboostify',
    },
    service: {
      en: 'New Services',
      fr: 'Nouveaux services',
      ar: 'خدمات جديدة',
    },
    offer: {
      en: 'Special Offers & Discounts',
      fr: 'Offres spéciales & Réductions',
      ar: 'عروض وخصومات خاصة',
    },
    update: {
      en: 'Website Updates',
      fr: 'Mises à jour du site',
      ar: 'تحديثات الموقع',
    },
    announcement: {
      en: 'Important Announcement',
      fr: 'Annonce importante',
      ar: 'إعلان هام',
    },
  };
  return map[type]?.[lang] || type;
}

export function AdminDepositsAndPaymentsPanel({ mode }: { mode: 'deposits' | 'payments' }) {
  const { t, lang, formatPrice, refreshBootstrap } = useApp();
  const [deposits, setDeposits] = useState<
    Array<{
      id: number;
      deposit_code: string;
      username: string;
      email: string;
      method_key: string;
      amount_usd: number;
      txid: string | null;
      receipt_image: string | null;
      status: string;
      created_at: string;
    }>
  >([]);
  const [methods, setMethods] = useState<AdminPaymentMethod[]>([]);
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  // Add new payment method form state
  const [newMethod, setNewMethod] = useState({
    name: '',
    name_ar: '',
    name_fr: '',
    method_key: '',
    network_or_bank: '',
    beneficiary_name: '',
    account_number: '',
    instructions: '',
    instructions_ar: '',
    instructions_fr: '',
    logo_url: '',
    requires_txid: false,
    show_qr: false,
  });
  const [keyEdited, setKeyEdited] = useState(false);
  const [creatingMethod, setCreatingMethod] = useState(false);

  const load = () => {
    if (mode === 'deposits') {
      apiFetch<{ deposits: typeof deposits }>('/api/admin/deposits')
        .then((d) => setDeposits(d.deposits || []))
        .catch(() => {});
    } else {
      apiFetch<{ methods: AdminPaymentMethod[] }>('/api/admin/payment-methods')
        .then((d) => setMethods(d.methods || []))
        .catch(() => {});
    }
  };

  useEffect(() => {
    setMsg('');
    setErrMsg('');
    load();
  }, [mode]);

  const approveDeposit = async (id: number) => {
    const res = await apiFetch<{ commissionCredited: number }>(
      `/api/admin/deposits/${id}/approve`,
      { method: 'POST', body: JSON.stringify({}) }
    );
    setMsg(
      res.commissionCredited > 0
        ? t.admin.depositApprovedCommissionMsg.replace(
            '{amount}',
            res.commissionCredited.toFixed(2)
          )
        : t.admin.depositApprovedMsg
    );
    load();
  };

  const rejectDeposit = async (id: number) => {
    await apiFetch(`/api/admin/deposits/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ adminNote: 'Receipt could not be verified' }),
    });
    setMsg(t.admin.depositRejectedMsg);
    load();
  };

  const handleCreatePaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErrMsg('');
    setCreatingMethod(true);
    try {
      await apiFetch<{ ok: boolean; method: AdminPaymentMethod }>(
        '/api/admin/payment-methods',
        {
          method: 'POST',
          body: JSON.stringify({
            name: newMethod.name,
            name_ar: newMethod.name_ar || newMethod.name,
            name_fr: newMethod.name_fr || newMethod.name,
            method_key: newMethod.method_key || undefined,
            network_or_bank: newMethod.network_or_bank,
            beneficiary_name: newMethod.beneficiary_name,
            account_number: newMethod.account_number,
            instructions: newMethod.instructions,
            instructions_ar: newMethod.instructions_ar || newMethod.instructions,
            instructions_fr: newMethod.instructions_fr || newMethod.instructions,
            logo_url: newMethod.logo_url || null,
            requires_txid: newMethod.requires_txid,
            show_qr: newMethod.show_qr,
          }),
        }
      );
      const createdTitle =
        lang === 'ar'
          ? newMethod.name_ar || newMethod.name
          : lang === 'fr'
            ? newMethod.name_fr || newMethod.name
            : newMethod.name;
      setMsg(t.admin.paymentMethodAddedMsg.replace('{name}', createdTitle));
      setNewMethod({
        name: '',
        name_ar: '',
        name_fr: '',
        method_key: '',
        network_or_bank: '',
        beneficiary_name: '',
        account_number: '',
        instructions: '',
        instructions_ar: '',
        instructions_fr: '',
        logo_url: '',
        requires_txid: false,
        show_qr: false,
      });
      setKeyEdited(false);
      await refreshBootstrap();
      load();
    } catch (err) {
      setErrMsg(
        err instanceof Error
          ? translateServerError(err.message, lang)
          : t.admin.paymentMethodSaveFailed
      );
    } finally {
      setCreatingMethod(false);
    }
  };

  if (mode === 'deposits') {
    return (
      <div className="space-y-4">
        {msg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {msg}
          </div>
        )}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 text-start">{t.admin.colDepositCode}</th>
                  <th className="py-3 px-4 text-start">{t.admin.colUser}</th>
                  <th className="py-3 px-4 text-start">{t.admin.colMethodTxid}</th>
                  <th className="py-3 px-4 text-end">{t.common.amount}</th>
                  <th className="py-3 px-4 text-start">{t.admin.colReceipt}</th>
                  <th className="py-3 px-4 text-start">{t.common.status}</th>
                  <th className="py-3 px-4 text-end">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {deposits.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      {t.admin.noDepositRequestsFound}
                    </td>
                  </tr>
                ) : (
                  deposits.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 px-4 font-mono font-bold">{d.deposit_code}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold">{d.username}</p>
                        <p className="text-[11px] text-slate-400">{d.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold">
                          {translatePaymentMethodKey(d.method_key, lang)}
                        </p>
                        {d.txid && <p className="text-[11px] font-mono text-slate-400">{d.txid}</p>}
                      </td>
                      <td className="py-3 px-4 text-end font-mono font-bold">
                        {formatPrice(d.amount_usd)}
                      </td>
                      <td className="py-3 px-4">
                        {d.receipt_image ? (
                          <a
                            href={d.receipt_image}
                            target="_blank"
                            rel="noreferrer"
                            className="text-violet-500 hover:underline font-semibold"
                          >
                            {t.admin.viewProof}
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={d.status} />
                      </td>
                      <td className="py-3 px-4 text-end space-x-2">
                        {d.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => approveDeposit(d.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>{t.admin.approve}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => rejectDeposit(d.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                              <span>{t.admin.reject}</span>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-500">
          {msg}
        </div>
      )}
      {errMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-500">
          {errMsg}
        </div>
      )}

      {/* Add New Payment Method Form */}
      <form
        onSubmit={handleCreatePaymentMethod}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4"
      >
        <h2 className="text-base font-bold">{t.admin.addPaymentMethod}</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label htmlFor="pm-name-en" className="block font-semibold mb-1">
              {t.admin.methodNameEn}
            </label>
            <input
              id="pm-name-en"
              type="text"
              required
              value={newMethod.name}
              onChange={(e) => {
                const val = e.target.value;
                setNewMethod((prev) => ({
                  ...prev,
                  name: val,
                  method_key: keyEdited
                    ? prev.method_key
                    : val
                        .trim()
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '_')
                        .replace(/^_+|_+$/g, '')
                        .slice(0, 40),
                }));
              }}
              placeholder="Binance Pay / Wafacash"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
            />
          </div>

          <div>
            <label htmlFor="pm-name-ar" className="block font-semibold mb-1">
              {t.admin.methodNameAr}
            </label>
            <input
              id="pm-name-ar"
              type="text"
              value={newMethod.name_ar}
              onChange={(e) => setNewMethod({ ...newMethod, name_ar: e.target.value })}
              placeholder="بايننس باي / وفاء كاش"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
            />
          </div>

          <div>
            <label htmlFor="pm-name-fr" className="block font-semibold mb-1">
              {t.admin.methodNameFr}
            </label>
            <input
              id="pm-name-fr"
              type="text"
              value={newMethod.name_fr}
              onChange={(e) => setNewMethod({ ...newMethod, name_fr: e.target.value })}
              placeholder="Binance Pay / Wafacash"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
            />
          </div>

          <div>
            <label htmlFor="pm-key" className="block font-semibold mb-1">
              {t.admin.methodKeyLabel}
            </label>
            <input
              id="pm-key"
              type="text"
              required
              value={newMethod.method_key}
              onChange={(e) => {
                setKeyEdited(true);
                setNewMethod({ ...newMethod, method_key: e.target.value });
              }}
              placeholder={t.admin.methodKeyPlaceholder}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] font-mono"
            />
          </div>

          <div>
            <label htmlFor="pm-net" className="block font-semibold mb-1">
              {t.admin.networkBankLabel}
            </label>
            <input
              id="pm-net"
              type="text"
              value={newMethod.network_or_bank}
              onChange={(e) => setNewMethod({ ...newMethod, network_or_bank: e.target.value })}
              placeholder={t.admin.networkBankPlaceholder}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
            />
          </div>

          <div>
            <label htmlFor="pm-ben" className="block font-semibold mb-1">
              {t.dash.beneficiaryName}
            </label>
            <input
              id="pm-ben"
              type="text"
              value={newMethod.beneficiary_name}
              onChange={(e) => setNewMethod({ ...newMethod, beneficiary_name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pm-acc" className="block font-semibold mb-1">
              {t.admin.accountNumberLabel}
            </label>
            <input
              id="pm-acc"
              type="text"
              dir="ltr"
              required
              value={newMethod.account_number}
              onChange={(e) => setNewMethod({ ...newMethod, account_number: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] font-mono text-start"
            />
          </div>

          <div>
            <label htmlFor="pm-inst-en" className="block font-semibold mb-1">
              {t.admin.instructionsEn}
            </label>
            <input
              id="pm-inst-en"
              type="text"
              value={newMethod.instructions}
              onChange={(e) => setNewMethod({ ...newMethod, instructions: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
            />
          </div>

          <div>
            <label htmlFor="pm-inst-ar" className="block font-semibold mb-1">
              {t.admin.instructionsAr}
            </label>
            <input
              id="pm-inst-ar"
              type="text"
              value={newMethod.instructions_ar}
              onChange={(e) => setNewMethod({ ...newMethod, instructions_ar: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pm-inst-fr" className="block font-semibold mb-1">
              {t.admin.instructionsFr}
            </label>
            <input
              id="pm-inst-fr"
              type="text"
              value={newMethod.instructions_fr}
              onChange={(e) => setNewMethod({ ...newMethod, instructions_fr: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
            <input
              type="checkbox"
              checked={newMethod.requires_txid}
              onChange={(e) => setNewMethod({ ...newMethod, requires_txid: e.target.checked })}
              className="rounded border-slate-300 text-violet-600"
            />
            <span>{t.admin.requiresTxidLabel}</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
            <input
              type="checkbox"
              checked={newMethod.show_qr}
              onChange={(e) => setNewMethod({ ...newMethod, show_qr: e.target.checked })}
              className="rounded border-slate-300 text-violet-600"
            />
            <span>{t.admin.showQrLabel}</span>
          </label>

          <label className="inline-flex items-center gap-2 font-semibold text-violet-600 dark:text-violet-400 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{newMethod.logo_url ? t.admin.logoUploadedLabel : t.admin.uploadLogoLabel}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const url = await uploadImageFile(f);
                  setNewMethod((prev) => ({ ...prev, logo_url: url }));
                }
              }}
            />
          </label>

          <button
            type="submit"
            disabled={creatingMethod}
            className="ms-auto inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{creatingMethod ? t.common.loading : t.admin.addPaymentMethod}</span>
          </button>
        </div>
      </form>

      {/* Existing Payment Methods Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {methods.map((m) => {
          const localizedTitle =
            lang === 'ar' ? m.name_ar || m.name : lang === 'fr' ? m.name_fr || m.name : m.name;
          const isCustom = !CORE_PAYMENT_KEYS.has(m.method_key);
          return (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <PaymentMethodLogo
                    methodKey={m.method_key}
                    logoUrl={m.logo_url}
                    className="w-9 h-9 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold truncate">{localizedTitle}</h3>
                    <p className="text-[11px] font-mono text-slate-400 truncate">{m.method_key}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/admin/payment-methods/${m.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ is_active: m.is_active === 1 ? 0 : 1 }),
                      });
                      await refreshBootstrap();
                      load();
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      m.is_active
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-rose-500/15 text-rose-500'
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    <span>{m.is_active ? t.admin.onBadge : t.admin.offBadge}</span>
                  </button>
                  {isCustom && (
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/payment-methods/${m.id}`, {
                          method: 'DELETE',
                        });
                        await refreshBootstrap();
                        setMsg(t.admin.paymentMethodDeletedMsg);
                        load();
                      }}
                      aria-label={`${t.common.delete} ${localizedTitle}`}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    {t.admin.beneficiaryNetworkLabel}
                  </label>
                  <input
                    type="text"
                    value={m.beneficiary_name}
                    onChange={(e) =>
                      setMethods((prev) =>
                        prev.map((x) =>
                          x.id === m.id ? { ...x, beneficiary_name: e.target.value } : x
                        )
                      )
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    {t.admin.accountNumberLabel}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={m.account_number}
                    onChange={(e) =>
                      setMethods((prev) =>
                        prev.map((x) =>
                          x.id === m.id ? { ...x, account_number: e.target.value } : x
                        )
                      )
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] font-mono text-start"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-medium">
                    <input
                      type="checkbox"
                      checked={Number(m.requires_txid) === 1}
                      onChange={(e) =>
                        setMethods((prev) =>
                          prev.map((x) =>
                            x.id === m.id
                              ? { ...x, requires_txid: e.target.checked ? 1 : 0 }
                              : x
                          )
                        )
                      }
                    />
                    <span>{t.admin.requiresTxidLabel}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-medium">
                    <input
                      type="checkbox"
                      checked={Number(m.show_qr) === 1}
                      onChange={(e) =>
                        setMethods((prev) =>
                          prev.map((x) =>
                            x.id === m.id ? { ...x, show_qr: e.target.checked ? 1 : 0 } : x
                          )
                        )
                      }
                    />
                    <span>{t.admin.showQrLabel}</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/payment-methods/${m.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({
                        beneficiary_name: m.beneficiary_name,
                        account_number: m.account_number,
                        requires_txid: Number(m.requires_txid) === 1,
                        show_qr: Number(m.show_qr) === 1,
                      }),
                    });
                    await refreshBootstrap();
                    setMsg(t.admin.savedMethodMsg.replace('{name}', localizedTitle));
                  }}
                  className="w-full py-2 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer"
                >
                  {t.common.save}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminNotificationsAndTicketsPanel({
  mode,
}: {
  mode: 'notifications' | 'tickets';
}) {
  const { t, lang } = useApp();
  const [notifs, setNotifs] = useState<
    Array<{
      id: number;
      target_username: string | null;
      type: string;
      title: string;
      content: string;
      image_url: string | null;
      created_at: string;
    }>
  >([]);
  const [users, setUsers] = useState<Array<{ id: number; username: string }>>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('news');
  const [targetUserId, setTargetUserId] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [tickets, setTickets] = useState<
    Array<{
      id: number;
      ticket_number: string;
      username: string;
      email?: string;
      category: string;
      subject: string;
      status: string;
      deposit_code?: string | null;
      last_message?: string | null;
      updated_at: string;
    }>
  >([]);
  const [ticketSearch, setTicketSearch] = useState('');
  const [ticketStatusFilter, setTicketStatusFilter] = useState('all');
  const [activeTicketId, setActiveTicketId] = useState<number | null>(null);
  const [thread, setThread] = useState<
    Array<{
      id: number;
      sender_username: string;
      sender_role: string;
      message: string;
      attachment_url: string | null;
      created_at: string;
    }>
  >([]);
  const [replyText, setReplyText] = useState('');

  const load = () => {
    if (mode === 'notifications') {
      apiFetch<{ notifications: typeof notifs }>('/api/admin/notifications')
        .then((d) => setNotifs(d.notifications || []))
        .catch(() => {});
      apiFetch<{ users: typeof users }>('/api/admin/users')
        .then((d) => setUsers(d.users || []))
        .catch(() => {});
    } else {
      apiFetch<{ tickets: typeof tickets }>('/api/admin/tickets')
        .then((d) => setTickets(d.tickets || []))
        .catch(() => {});
    }
  };

  useEffect(() => {
    load();
  }, [mode]);

  if (mode === 'notifications') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await apiFetch('/api/admin/notifications', {
              method: 'POST',
              body: JSON.stringify({
                targetUserId: targetUserId ? Number(targetUserId) : null,
                type,
                title,
                content,
                imageUrl: imageUrl || null,
              }),
            });
            setTitle('');
            setContent('');
            setImageUrl('');
            load();
          }}
          className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4 self-start"
        >
          <h2 className="text-base font-bold">{t.admin.publishNotification}</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.audienceLabel}</label>
            <select
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            >
              <option value="">{t.admin.allUsersBroadcast}</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.typeLabel}</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            >
              {(['news', 'service', 'offer', 'update', 'announcement'] as const).map((k) => (
                <option key={k} value={k}>
                  {getNotificationTypeLabel(k, lang)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.titleLabel}</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.admin.contentLabel}</label>
            <textarea
              required
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-violet-500 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{imageUrl ? t.admin.imageAttached : t.admin.attachImageOptional}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setImageUrl(await uploadImageFile(f));
              }}
            />
          </label>
          <button
            type="submit"
            className="w-full h-10 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
          >
            {t.admin.publishNotification}
          </button>
        </form>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] divide-y divide-slate-100 dark:divide-slate-800">
          {notifs.map((n) => {
            const loc = translateNotification(n.title, n.content, lang);
            return (
              <div key={n.id} className="p-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono text-slate-400">
                    {getNotificationTypeLabel(n.type, lang)} ·{' '}
                    {n.target_username
                      ? `${t.admin.toUserPrefix} ${n.target_username}`
                      : t.admin.allUsersTag}{' '}
                    · {n.created_at.slice(0, 16)}
                  </p>
                  <p className="mt-0.5 text-sm font-bold">{loc.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{loc.content}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/notifications/${n.id}`, { method: 'DELETE' });
                    load();
                  }}
                  aria-label={t.common.delete}
                  className="text-rose-500 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const filteredTickets = filterTicketsByQuery(tickets, ticketSearch, ticketStatusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="admin-ticket-search"
            type="text"
            value={ticketSearch}
            onChange={(e) => setTicketSearch(e.target.value)}
            placeholder={t.admin.searchTicketsPlaceholder}
            aria-label={t.admin.searchTicketsPlaceholder}
            className="w-full h-10 ps-9 pe-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] text-xs focus:outline-none focus:border-violet-500"
          />
          {ticketSearch && (
            <button
              type="button"
              onClick={() => setTicketSearch('')}
              aria-label={t.common.close}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { key: 'all', label: t.admin.allTicketsFilter },
            { key: 'open', label: t.common.open },
            { key: 'answered', label: t.common.answered },
            { key: 'closed', label: t.common.closed },
          ].map((st) => {
            const count =
              st.key === 'all'
                ? tickets.length
                : tickets.filter((tk) => tk.status === st.key).length;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => setTicketStatusFilter(st.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  ticketStatusFilter === st.key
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] divide-y divide-slate-100 dark:divide-slate-800 self-start overflow-hidden">
          {filteredTickets.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">{t.admin.noTicketsMatching}</p>
          ) : (
            filteredTickets.map((tkt) => (
              <button
                key={tkt.id}
                type="button"
                onClick={async () => {
                  setActiveTicketId(tkt.id);
                  const d = await apiFetch<{ messages: typeof thread }>(`/api/tickets/${tkt.id}`);
                  setThread(d.messages || []);
                }}
                className={`w-full p-4 text-start flex items-center justify-between gap-3 cursor-pointer ${
                  activeTicketId === tkt.id ? 'bg-violet-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-slate-400 truncate">
                    <span dir="ltr" className="inline-block whitespace-nowrap">{tkt.ticket_number}</span> ·{' '}
                    <span dir="ltr" className="inline-block">{tkt.username}</span> ·{' '}
                    {translateTicketCategory(tkt.category, lang)}
                  </p>
                  <p className="text-xs font-bold truncate">{tkt.subject}</p>
                  {tkt.last_message && (
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{tkt.last_message}</p>
                  )}
                </div>
                <StatusText status={tkt.status} />
              </button>
            ))
          )}
        </div>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4">
        {activeTicketId ? (
          <>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold">
                {t.admin.ticketConversationTitle.replace('{id}', String(activeTicketId))}
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/tickets/${activeTicketId}/status`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status: 'closed' }),
                    });
                    load();
                  }}
                  className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  {t.admin.closeTicket}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/tickets/${activeTicketId}/status`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status: 'open' }),
                    });
                    load();
                  }}
                  className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  {t.admin.reopenTicket}
                </button>
              </div>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {thread.map((m) => (
                <div
                  key={m.id}
                  className={`p-3 rounded-xl border text-xs ${
                    m.sender_role === 'admin'
                      ? 'border-violet-500/30 bg-violet-500/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]'
                  }`}
                >
                  <p className="font-bold mb-1">
                    {m.sender_username} (
                    {m.sender_role === 'admin' ? t.dash.supportStaff : t.admin.colUser})
                  </p>
                  <p>{m.message}</p>
                  {m.attachment_url && (
                    <img
                      src={m.attachment_url}
                      alt={t.admin.colReceipt}
                      className="mt-2 max-h-40 rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                await apiFetch(`/api/admin/tickets/${activeTicketId}/reply`, {
                  method: 'POST',
                  body: JSON.stringify({ message: replyText }),
                });
                setReplyText('');
                const d = await apiFetch<{ messages: typeof thread }>(
                  `/api/tickets/${activeTicketId}`
                );
                setThread(d.messages || []);
                load();
              }}
              className="flex gap-2 pt-3 border-t border-slate-200 dark:border-slate-800"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={t.admin.writeAdminReplyPlaceholder}
                className="flex-1 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.dash.reply}</span>
              </button>
            </form>
          </>
        ) : (
          <p className="text-xs text-slate-500 py-8 text-center">
            {t.admin.selectTicketHint}
          </p>
        )}
      </div>
      </div>
    </div>
  );
}
