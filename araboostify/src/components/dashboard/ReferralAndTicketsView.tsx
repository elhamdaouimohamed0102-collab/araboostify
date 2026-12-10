import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Send, Upload, Users, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch, uploadImageFile } from '../../lib/api';
import { translateTicketCategory } from '../../utils/pricing';
import { StatusText } from '../common/Controls';

interface ReferralData {
  enabled: boolean;
  commissionPct: number;
  minDepositUsd: number;
  referralCode: string;
  totalInvited: number;
  depositedFriends: number;
  totalEarnings: number;
  invited: Array<{
    id: number;
    username: string;
    created_at: string;
    qualifying_deposits: number;
    earned_from_user: number;
  }>;
  commissions: Array<{
    id: number;
    referred_username: string;
    deposit_code: string;
    deposit_amount: number;
    commission_rate: number;
    commission_amount: number;
    status: string;
    created_at: string;
  }>;
}

export function ReferralView() {
  const { t, formatPrice } = useApp();
  const [data, setData] = useState<ReferralData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiFetch<ReferralData>('/api/referrals')
      .then(setData)
      .catch(() => {});
  }, []);

  const referralLink = data
    ? `${window.location.origin}/register?ref=${data.referralCode}`
    : '';

  const copyLink = () => {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!data) {
    return <div className="p-8 text-sm text-slate-500">{t.common.loading}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.dash.referralProgram}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {t.dash.referralRuleText
                .replace('{pct}', String(data.commissionPct))
                .replace('{min}', String(data.minDepositUsd))}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              aria-label={t.dash.personalReferralLink}
              value={referralLink}
              className="h-10 w-64 sm:w-80 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-xs font-mono"
            />
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? t.dash.copied : t.dash.copyReferralLink}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">{t.dash.invitedFriends}</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums">{data.totalInvited}</p>
          </div>
          <Users className="w-5 h-5 text-indigo-500" />
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">{t.dash.friendsDeposited}</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums">{data.depositedFriends}</p>
          </div>
          <Check className="w-5 h-5 text-emerald-500" />
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">{t.dash.referralEarnings}</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatPrice(data.totalEarnings)}
            </p>
          </div>
          <Wallet className="w-5 h-5 text-emerald-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold">{t.dash.invitedFriends}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 text-start font-semibold">{t.dash.userCol}</th>
                  <th className="py-3 px-4 text-start font-semibold">{t.common.status}</th>
                  <th className="py-3 px-4 text-end font-semibold">{t.dash.earnedCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {data.invited.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-500">
                      {t.dash.noInvitedYet}
                    </td>
                  </tr>
                ) : (
                  data.invited.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4 font-semibold">{u.username}</td>
                      <td className="py-3 px-4">
                        <StatusText status={u.qualifying_deposits > 0 ? 'approved' : 'pending'} />
                      </td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums">
                        {formatPrice(u.earned_from_user)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold">{t.dash.commissionHistory}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 text-start font-semibold">{t.dash.friendCol}</th>
                  <th className="py-3 px-4 text-end font-semibold">{t.dash.depositCol}</th>
                  <th className="py-3 px-4 text-end font-semibold">{t.dash.commissionCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {data.commissions.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-500">
                      {t.dash.noCommissionsYet}
                    </td>
                  </tr>
                ) : (
                  data.commissions.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 px-4 font-semibold">{c.referred_username}</td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums">
                        {formatPrice(c.deposit_amount)}
                      </td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                        +{formatPrice(c.commission_amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TicketRow {
  id: number;
  ticket_number: string;
  category: string;
  subject: string;
  status: string;
  updated_at: string;
}

interface TicketMessage {
  id: number;
  sender_username: string;
  sender_role: 'user' | 'admin';
  message: string;
  attachment_url: string | null;
  created_at: string;
}

export function TicketsView({ selectedTicketId }: { selectedTicketId?: number }) {
  const { t, lang, navigate } = useApp();
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [activeTicket, setActiveTicket] = useState<TicketRow | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [category, setCategory] = useState('Order Issue');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyAttach, setReplyAttach] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = () => {
    apiFetch<{ tickets: TicketRow[] }>('/api/tickets')
      .then((d) => setTickets(d.tickets || []))
      .catch(() => {});
  };

  const loadThread = (id: number) => {
    apiFetch<{ ticket: TicketRow; messages: TicketMessage[] }>(`/api/tickets/${id}`)
      .then((d) => {
        setActiveTicket(d.ticket);
        setMessages(d.messages || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadTickets();
  }, []);

  useEffect(() => {
    if (selectedTicketId) {
      loadThread(selectedTicketId);
    } else {
      setActiveTicket(null);
      setMessages([]);
    }
  }, [selectedTicketId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ ticket: TicketRow }>('/api/tickets', {
        method: 'POST',
        body: JSON.stringify({
          category,
          subject,
          message,
          attachmentUrl: attachmentUrl || undefined,
        }),
      });
      setSubject('');
      setMessage('');
      setAttachmentUrl('');
      loadTickets();
      navigate(`/dashboard/tickets/${res.ticket.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSubmitting(true);
    try {
      await apiFetch(`/api/tickets/${activeTicket.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({
          message: replyText,
          attachmentUrl: replyAttach || undefined,
        }),
      });
      setReplyText('');
      setReplyAttach('');
      loadThread(activeTicket.id);
    } finally {
      setSubmitting(false);
    }
  };

  if (activeTicket) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => navigate('/dashboard/tickets')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{t.dash.backToTickets}</span>
        </button>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs font-mono text-slate-500">
                {activeTicket.ticket_number} · {translateTicketCategory(activeTicket.category, lang)}
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {activeTicket.subject}
              </h2>
            </div>
            <StatusText status={activeTicket.status} />
          </div>

          <div className="mt-5 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-4 rounded-xl border ${
                  m.sender_role === 'admin'
                    ? 'border-violet-500/30 bg-violet-500/5'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16]'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold">
                    {m.sender_username} ({m.sender_role === 'admin' ? t.dash.supportStaff : t.dash.youLabel})
                  </span>
                  <span className="font-mono text-slate-400">{m.created_at.slice(0, 16)}</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                  {m.message}
                </p>
                {m.attachment_url && (
                  <img
                    src={m.attachment_url}
                    alt={t.dash.attachmentReady}
                    className="mt-3 max-h-56 rounded-lg border border-slate-200 dark:border-slate-700"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleReply} className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <textarea
              required
              rows={3}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={t.dash.replyPlaceholder}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm focus:outline-none focus:border-violet-500"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                <Upload className="w-4 h-4 text-violet-500" />
                <span>{replyAttach ? t.dash.attachmentReady : t.dash.attachImage}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setReplyAttach(await uploadImageFile(f));
                  }}
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.dash.reply}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleCreate}
        className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] p-6 space-y-4 self-start"
      >
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {t.dash.openNewTicket}
        </h2>
        <div>
          <label htmlFor="tkt-cat" className="block text-xs font-semibold mb-1.5">
            {t.dash.category}
          </label>
          <select
            id="tkt-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm"
          >
            {['Order Issue', 'Payment & Deposit', 'API & Technical', 'Referral Program'].map((cat) => (
              <option key={cat} value={cat}>
                {translateTicketCategory(cat, lang)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tkt-sub" className="block text-xs font-semibold mb-1.5">
            {t.dash.subject}
          </label>
          <input
            id="tkt-sub"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm"
          />
        </div>
        <div>
          <label htmlFor="tkt-msg" className="block text-xs font-semibold mb-1.5">
            {t.dash.message}
          </label>
          <textarea
            id="tkt-msg"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B16] text-sm"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
          <Upload className="w-4 h-4 text-violet-500" />
          <span>{attachmentUrl ? t.dash.screenshotAttached : t.dash.attachImageOptional}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setAttachmentUrl(await uploadImageFile(f));
            }}
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
        >
          {t.dash.sendTicket}
        </button>
      </form>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1020] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold">{t.dash.supportTickets}</h3>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {tickets.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">{t.dash.noTicketsYet}</p>
          ) : (
            tickets.map((tkt) => (
              <button
                key={tkt.id}
                type="button"
                onClick={() => navigate(`/dashboard/tickets/${tkt.id}`)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 text-start cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-slate-400">
                    {tkt.ticket_number} · {translateTicketCategory(tkt.category, lang)}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {tkt.subject}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <StatusText status={tkt.status} />
                  <p className="mt-1 text-[11px] font-mono text-slate-400">
                    {tkt.updated_at.slice(0, 10)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
