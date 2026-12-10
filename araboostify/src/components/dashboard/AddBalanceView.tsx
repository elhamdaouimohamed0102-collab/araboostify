import React, { useEffect, useState } from 'react';
import { Check, Copy, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { translateServerError } from '../../i18n/translations';
import { apiFetch, uploadImageFile } from '../../lib/api';
import { convertToUsd, getCurrencyInfo } from '../../utils/currency';
import {
  translateNetworkOrBank,
  translatePaymentMethodKey,
} from '../../utils/pricing';
import { PaymentMethodLogo } from '../icons/BrandAndPlatformIcons';
import { StatusText } from '../common/Controls';
import { QrCodeBox } from '../common/QrCodeBox';

interface DepositRecord {
  id: number;
  deposit_code: string;
  method_key: string;
  amount_usd: number;
  original_amount: number;
  original_currency: string;
  txid: string | null;
  receipt_image: string | null;
  status: string;
  admin_note: string | null;
  ticket_id: number | null;
  created_at: string;
}

export function AddBalanceView() {
  const { bootstrap, t, lang, currency, formatPrice, navigate } = useApp();
  const methods = bootstrap?.paymentMethods || [];
  const [selectedKey, setSelectedKey] = useState<string>('cash_plus');
  const [amountInput, setAmountInput] = useState<string>('100');
  const [txid, setTxid] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string>('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [deposits, setDeposits] = useState<DepositRecord[]>([]);

  const loadDeposits = () => {
    apiFetch<{ deposits: DepositRecord[] }>('/api/deposits')
      .then((d) => setDeposits(d.deposits || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadDeposits();
  }, []);

  useEffect(() => {
    if (methods.length > 0 && !methods.some((m) => m.method_key === selectedKey)) {
      setSelectedKey(methods[0].method_key);
    }
  }, [methods, selectedKey]);

  const activeMethod =
    methods.find((m) => m.method_key === selectedKey) || methods[0];

  const isUsdt = selectedKey === 'usdt_trc20';
  const requiresTxid = isUsdt || activeMethod?.requires_txid === 1;
  const inputCurrency = isUsdt ? 'USD' : currency;
  const numericAmount = Number(amountInput) || 0;
  const usdAmount = isUsdt
    ? numericAmount
    : convertToUsd(numericAmount, inputCurrency);

  const handleCopy = (val: string, field: string) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedField(field);
    setTimeout(() => setCopiedField(''), 2000);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setReceiptUrl(url);
    } catch (err) {
      setError(
        err instanceof Error
          ? translateServerError(err.message, lang)
          : t.dash.receiptUploadFailed
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (usdAmount < 1) {
      setError(t.dash.minDepositError);
      return;
    }
    if (!receiptUrl) {
      setError(t.dash.uploadReceiptError);
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ deposit: DepositRecord }>('/api/deposits', {
        method: 'POST',
        body: JSON.stringify({
          methodKey: selectedKey,
          amountUsd: usdAmount,
          originalAmount: numericAmount,
          originalCurrency: inputCurrency,
          txid: requiresTxid ? txid.trim() : undefined,
          receiptImage: receiptUrl,
        }),
      });
      setSuccessMsg(
        selectedKey === 'cash_plus'
          ? t.dash.cashPlusSubmittedMsg.replace('{code}', res.deposit.deposit_code)
          : t.dash.depositSubmittedMsg.replace('{code}', res.deposit.deposit_code)
      );
      setTxid('');
      setReceiptUrl('');
      loadDeposits();
    } catch (err) {
      setError(
        err instanceof Error
          ? translateServerError(err.message, lang)
          : t.dash.depositSubmitFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const curInfo = getCurrencyInfo(inputCurrency);

  return (
    <div className="space-y-6">
      {/* Payment Method Selection (Cash Plus, Bank Transfer, USDT TRC20 ONLY) */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
          {t.dash.selectPaymentMethod}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {methods.map((pm) => {
            const active = pm.method_key === selectedKey;
            return (
              <button
                key={pm.method_key}
                type="button"
                onClick={() => {
                  setSelectedKey(pm.method_key);
                  setError('');
                  setSuccessMsg('');
                }}
                className={`p-4 rounded-xl border text-start flex items-center gap-3.5 transition-colors duration-75 cursor-pointer ${
                  active
                    ? 'border-violet-500 bg-violet-500/10 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] hover:border-violet-500/50'
                }`}
              >
                <PaymentMethodLogo
                  methodKey={pm.method_key}
                  logoUrl={pm.logo_url}
                  className="w-11 h-11 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {lang === 'ar' ? pm.name_ar : lang === 'fr' ? pm.name_fr : pm.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {translateNetworkOrBank(pm.network_or_bank, lang)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {activeMethod && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Payment Instructions Card */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-5">
            <div className="flex items-center gap-3">
              <PaymentMethodLogo
                methodKey={activeMethod.method_key}
                logoUrl={activeMethod.logo_url}
                className="w-12 h-12"
              />
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? activeMethod.name_ar
                    : lang === 'fr'
                      ? activeMethod.name_fr
                      : activeMethod.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {translateNetworkOrBank(activeMethod.network_or_bank, lang)}
                </p>
              </div>
            </div>

            {activeMethod.method_key === 'cash_plus' && (
              <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] p-4">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.dash.beneficiaryName}
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {activeMethod.beneficiary_name}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.dash.phoneNumber}
                    </p>
                    <p dir="ltr" className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5 text-start">
                      {activeMethod.account_number}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeMethod.account_number, 'cashplus')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    {copiedField === 'cashplus' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedField === 'cashplus' ? t.dash.copied : t.dash.copyNumber}</span>
                  </button>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{t.dash.requestedAmount}</span>
                  <span className="font-mono font-bold text-violet-600 dark:text-violet-400">
                    {formatPrice(usdAmount)}
                  </span>
                </div>
              </div>
            )}

            {activeMethod.method_key === 'bank_transfer' && (
              <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] p-4">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.dash.bankAccountRib}
                  </p>
                  <p dir="ltr" className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1 break-all text-start">
                    {activeMethod.account_number}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(activeMethod.account_number, 'rib')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {copiedField === 'rib' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedField === 'rib' ? t.dash.copied : t.dash.copyRib}</span>
                </button>
              </div>
            )}

            {activeMethod.method_key === 'usdt_trc20' && (
              <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t.dash.network}
                  </span>
                  <span className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    {translateNetworkOrBank('TRON (TRC20)', lang)}
                  </span>
                </div>
                <div className="flex justify-center">
                  <QrCodeBox
                    value={activeMethod.account_number}
                    label={t.dash.walletAddressTrc20}
                  />
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.dash.walletAddressTrc20}
                  </p>
                  <p dir="ltr" className="text-xs font-bold font-mono text-slate-900 dark:text-white mt-1 break-all text-start">
                    {activeMethod.account_number}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(activeMethod.account_number, 'usdt')}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {copiedField === 'usdt' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedField === 'usdt' ? t.dash.copied : t.dash.copyWallet}</span>
                </button>
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium leading-relaxed">
                  {t.dash.trc20Warning}
                </p>
              </div>
            )}

            {activeMethod.method_key !== 'cash_plus' &&
              activeMethod.method_key !== 'bank_transfer' &&
              activeMethod.method_key !== 'usdt_trc20' && (
                <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] p-4">
                  {activeMethod.beneficiary_name && (
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.dash.beneficiaryName}
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {activeMethod.beneficiary_name}
                      </p>
                    </div>
                  )}
                  {activeMethod.show_qr === 1 && activeMethod.account_number && (
                    <div className="flex justify-center pt-1">
                      <QrCodeBox
                        value={activeMethod.account_number}
                        label={t.dash.accountDetailsLabel}
                      />
                    </div>
                  )}
                  {activeMethod.account_number && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.dash.accountDetailsLabel}
                        </p>
                        <p dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5 break-all text-start">
                          {activeMethod.account_number}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeMethod.account_number, 'custom')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        {copiedField === 'custom' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedField === 'custom' ? t.dash.copied : t.dash.copyAccount}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {lang === 'ar'
                ? activeMethod.instructions_ar
                : lang === 'fr'
                  ? activeMethod.instructions_fr
                  : activeMethod.instructions}
            </p>
          </div>

          {/* Deposit Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-5"
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.dash.submitDeposit}
            </h3>

            {error && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {successMsg}
              </div>
            )}

            <div>
              <label htmlFor="dep-amt" className="block text-xs font-semibold mb-1.5">
                {t.dash.depositAmount} ({curInfo.code})
              </label>
              <input
                id="dep-amt"
                type="number"
                step="0.01"
                min="1"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm font-mono tabular-nums focus:outline-none focus:border-violet-500"
              />
              <p className="mt-1.5 text-xs text-slate-500 font-mono tabular-nums">
                {t.dash.creditEquivalent} ${usdAmount.toFixed(2)} USD
              </p>
            </div>

            {requiresTxid && (
              <div>
                <label htmlFor="dep-txid" className="block text-xs font-semibold mb-1.5">
                  {t.dash.txidLabel}
                </label>
                <input
                  id="dep-txid"
                  type="text"
                  required
                  value={txid}
                  onChange={(e) => setTxid(e.target.value)}
                  placeholder={isUsdt ? t.dash.txidPlaceholder : t.dash.txidCustomPlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm font-mono focus:outline-none focus:border-violet-500"
                />
              </div>
            )}

            <div>
              <label htmlFor="dep-receipt" className="block text-xs font-semibold mb-1.5">
                {t.dash.uploadReceipt}
              </label>
              <label
                htmlFor="dep-receipt"
                className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#080B16] hover:border-violet-500 cursor-pointer transition-colors"
              >
                <Upload className="w-5 h-5 text-violet-500" />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {uploading
                    ? t.dash.uploading
                    : receiptUrl
                      ? t.dash.receiptUploadedHint
                      : t.dash.selectReceiptHint}
                </span>
                <input
                  id="dep-receipt"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              {receiptUrl && (
                <img
                  src={receiptUrl}
                  alt={t.dash.uploadReceipt}
                  className="mt-3 h-28 rounded-lg border border-slate-200 dark:border-slate-700 object-cover"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? t.common.loading : t.dash.submitDeposit}
            </button>
          </form>
        </div>
      )}

      {/* Deposit History */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t.dash.depositHistory}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-semibold">{t.dash.depositIdCol}</th>
                <th className="py-3 px-4 text-start font-semibold">{t.dash.methodCol}</th>
                <th className="py-3 px-4 text-end font-semibold">{t.common.amount}</th>
                <th className="py-3 px-4 text-start font-semibold">{t.common.status}</th>
                <th className="py-3 px-4 text-start font-semibold">{t.dash.noteTicketCol}</th>
                <th className="py-3 px-4 text-end font-semibold">{t.common.date}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    {t.dash.noDepositsYet}
                  </td>
                </tr>
              ) : (
                deposits.map((d) => {
                  const matched = methods.find((m) => m.method_key === d.method_key);
                  const methodTitle = matched
                    ? lang === 'ar'
                      ? matched.name_ar
                      : lang === 'fr'
                        ? matched.name_fr
                        : matched.name
                    : translatePaymentMethodKey(d.method_key, lang);
                  return (
                    <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-mono font-semibold">{d.deposit_code}</td>
                      <td className="py-3 px-4 font-medium">{methodTitle}</td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums font-semibold">
                        {formatPrice(d.amount_usd)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={d.status} />
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {d.ticket_id ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/dashboard/tickets/${d.ticket_id}`)}
                            className="text-violet-600 dark:text-violet-400 hover:underline font-medium cursor-pointer"
                          >
                            {t.dash.viewTicket}
                          </button>
                        ) : (
                          d.admin_note || '—'
                        )}
                      </td>
                      <td className="py-3 px-4 text-end font-mono text-slate-500">
                        {d.created_at.slice(0, 16)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
