export type PlatformId =
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'facebook'
  | 'telegram'
  | 'snapchat'
  | 'twitter'
  | 'spotify'
  | 'discord'
  | 'pinterest'
  | 'reddit'
  | 'netflix'
  | 'other';

export type SupportedLang = 'en' | 'fr' | 'ar';

export interface PlatformMeta {
  id: PlatformId;
  name: string;
  nameAr: string;
  nameFr: string;
  accentColor: string;
  categories: string[];
}

export const PLATFORM_CATALOG: PlatformMeta[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    nameAr: 'إنستغرام',
    nameFr: 'Instagram',
    accentColor: '#E1306C',
    categories: ['Followers', 'Likes', 'Views', 'Comments', 'Saves'],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    nameAr: 'تيك توك',
    nameFr: 'TikTok',
    accentColor: '#00F2EA',
    categories: ['Followers', 'Likes', 'Views', 'Shares', 'Comments'],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    nameAr: 'يوتيوب',
    nameFr: 'YouTube',
    accentColor: '#FF0000',
    categories: ['Subscribers', 'Views', 'Watch Hours', 'Likes', 'Comments'],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    nameAr: 'فيسبوك',
    nameFr: 'Facebook',
    accentColor: '#1877F2',
    categories: ['Page Likes', 'Followers', 'Post Likes', 'Video Views', 'Shares'],
  },
  {
    id: 'telegram',
    name: 'Telegram',
    nameAr: 'تيليجرام',
    nameFr: 'Telegram',
    accentColor: '#26A5E4',
    categories: ['Channel Members', 'Post Views', 'Reactions', 'Group Members'],
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    nameAr: 'سناب شات',
    nameFr: 'Snapchat',
    accentColor: '#FFFC00',
    categories: ['Followers', 'Story Views', 'Spotlight Views'],
  },
  {
    id: 'twitter',
    name: 'X / Twitter',
    nameAr: 'إكس / تويتر',
    nameFr: 'X / Twitter',
    accentColor: '#94A3B8',
    categories: ['Followers', 'Likes', 'Reposts', 'Impressions', 'Bookmarks'],
  },
  {
    id: 'spotify',
    name: 'Spotify',
    nameAr: 'سبوتيفاي',
    nameFr: 'Spotify',
    accentColor: '#1DB954',
    categories: ['Track Plays', 'Monthly Listeners', 'Followers', 'Playlist Saves'],
  },
  {
    id: 'discord',
    name: 'Discord',
    nameAr: 'ديسكورد',
    nameFr: 'Discord',
    accentColor: '#5865F2',
    categories: ['Server Members', 'Online Members', 'Server Boosts'],
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    nameAr: 'بنترست',
    nameFr: 'Pinterest',
    accentColor: '#E60023',
    categories: ['Followers', 'Repins', 'Likes'],
  },
  {
    id: 'reddit',
    name: 'Reddit',
    nameAr: 'ريديت',
    nameFr: 'Reddit',
    accentColor: '#FF4500',
    categories: ['Upvotes', 'Followers', 'Community Members'],
  },
  {
    id: 'netflix',
    name: 'Netflix & Subscriptions',
    nameAr: 'نتفليكس واشتراكات رقمية',
    nameFr: 'Netflix & Abonnements',
    accentColor: '#E50914',
    categories: ['Streaming Passes', 'Digital Memberships', 'Gift Cards'],
  },
  {
    id: 'other',
    name: 'Other Digital Services',
    nameAr: 'خدمات رقمية أخرى',
    nameFr: 'Autres services numériques',
    accentColor: '#8B5CF6',
    categories: ['Website Traffic', 'LinkedIn', 'Twitch', 'SEO Signals'],
  },
];

const CATEGORY_MAP: Record<string, { ar: string; fr: string }> = {
  Followers: { ar: 'متابعون', fr: 'Abonnés' },
  Likes: { ar: 'إعجابات', fr: 'Likes' },
  Views: { ar: 'مشاهدات', fr: 'Vues' },
  Comments: { ar: 'تعليقات', fr: 'Commentaires' },
  Saves: { ar: 'حفظ', fr: 'Enregistrements' },
  Shares: { ar: 'مشاركات', fr: 'Partages' },
  Subscribers: { ar: 'مشتركون', fr: 'Abonnés' },
  'Watch Hours': { ar: 'ساعات مشاهدة', fr: 'Heures de visionnage' },
  'Page Likes': { ar: 'إعجابات الصفحة', fr: 'Likes de page' },
  'Post Likes': { ar: 'إعجابات المنشورات', fr: 'Likes de publication' },
  'Video Views': { ar: 'مشاهدات الفيديو', fr: 'Vues vidéo' },
  'Channel Members': { ar: 'أعضاء القناة', fr: 'Membres du canal' },
  'Post Views': { ar: 'مشاهدات المنشورات', fr: 'Vues de publication' },
  Reactions: { ar: 'تفاعلات', fr: 'Réactions' },
  'Group Members': { ar: 'أعضاء المجموعة', fr: 'Membres du groupe' },
  'Story Views': { ar: 'مشاهدات الستوري', fr: 'Vues de story' },
  'Spotlight Views': { ar: 'مشاهدات الأضواء', fr: 'Vues Spotlight' },
  Reposts: { ar: 'إعادة نشر', fr: 'Reposts' },
  Impressions: { ar: 'مرات الظهور', fr: 'Impressions' },
  Bookmarks: { ar: 'حفظ في المفضلة', fr: 'Signets' },
  'Track Plays': { ar: 'استماعات الأغاني', fr: 'Écoutes de titres' },
  'Monthly Listeners': { ar: 'مستمعون شهرياً', fr: 'Auditeurs mensuels' },
  'Playlist Saves': { ar: 'حفظ قوائم التشغيل', fr: 'Sauvegardes de playlist' },
  'Server Members': { ar: 'أعضاء السيرفر', fr: 'Membres du serveur' },
  'Online Members': { ar: 'أعضاء متصلون', fr: 'Membres en ligne' },
  'Server Boosts': { ar: 'تعزيزات السيرفر', fr: 'Boosts de serveur' },
  Repins: { ar: 'إعادة تثبيت', fr: 'Repins' },
  Upvotes: { ar: 'تصويتات إيجابية', fr: 'Votes positifs' },
  'Community Members': { ar: 'أعضاء المجتمع', fr: 'Membres de communauté' },
  'Streaming Passes': { ar: 'حسابات بث مباشر', fr: 'Accès streaming' },
  'Digital Memberships': { ar: 'اشتراكات رقمية', fr: 'Abonnements numériques' },
  'Gift Cards': { ar: 'بطاقات هدايا', fr: 'Cartes cadeaux' },
  'Website Traffic': { ar: 'زيارات المواقع', fr: 'Trafic web' },
  LinkedIn: { ar: 'لينكدإن', fr: 'LinkedIn' },
  Twitch: { ar: 'تويتش', fr: 'Twitch' },
  'SEO Signals': { ar: 'إشارات SEO', fr: 'Signaux SEO' },
};

const NETWORK_BANK_MAP: Record<string, { ar: string; fr: string }> = {
  'Cash Plus Morocco': { ar: 'كاش بلوس المغرب', fr: 'Cash Plus Maroc' },
  'Moroccan Bank RIB': { ar: 'حساب بنكي مغربي (RIB)', fr: 'RIB bancaire marocain' },
  'TRON (TRC20)': { ar: 'شبكة TRON (TRC20)', fr: 'Réseau TRON (TRC20)' },
};

const METHOD_KEY_MAP: Record<string, { en: string; ar: string; fr: string }> = {
  cash_plus: { en: 'Cash Plus', ar: 'كاش بلوس', fr: 'Cash Plus' },
  bank_transfer: { en: 'Bank Transfer', ar: 'تحويل بنكي', fr: 'Virement bancaire' },
  usdt_trc20: { en: 'USDT TRC20', ar: 'تيثر USDT TRC20', fr: 'USDT TRC20' },
};

const TICKET_CATEGORY_MAP: Record<string, { ar: string; fr: string }> = {
  'Order Issue': { ar: 'مشكلة في طلب', fr: 'Problème de commande' },
  'Payment & Deposit': { ar: 'الدفع والإيداع', fr: 'Paiement et dépôt' },
  'API & Technical': { ar: 'الـ API والدعم التقني', fr: 'API et technique' },
  'Referral Program': { ar: 'برنامج الإحالة', fr: 'Programme de parrainage' },
  'General Support': { ar: 'الدعم العام', fr: 'Support général' },
};

export function getPlatformName(
  platform: PlatformMeta | PlatformId,
  lang: SupportedLang,
  short = false
): string {
  const meta =
    typeof platform === 'string'
      ? PLATFORM_CATALOG.find((p) => p.id === platform)
      : platform;
  if (!meta) return String(platform);
  if (lang === 'ar') return meta.nameAr;
  if (lang === 'fr') return short ? meta.nameFr.split(' ')[0] : meta.nameFr;
  return short ? meta.name.split(' ')[0] : meta.name;
}

export function translateCategory(category: string, lang: SupportedLang): string {
  if (lang === 'en') return category;
  const hit = CATEGORY_MAP[category];
  if (hit) return hit[lang];
  return category;
}

export function translateNetworkOrBank(value: string, lang: SupportedLang): string {
  if (lang === 'en') return value;
  const hit = NETWORK_BANK_MAP[value];
  if (hit) return hit[lang];
  return value;
}

export function translatePaymentMethodKey(key: string, lang: SupportedLang): string {
  const hit = METHOD_KEY_MAP[key];
  if (hit) return hit[lang];
  return key.replace(/_/g, ' ');
}

export function translateTicketCategory(category: string, lang: SupportedLang): string {
  if (lang === 'en') return category;
  const hit = TICKET_CATEGORY_MAP[category];
  if (hit) return hit[lang];
  return category;
}

export function translateEstimatedTime(est: string, lang: SupportedLang): string {
  if (!est || lang === 'en') return est;
  let out = est.trim();
  if (lang === 'ar') {
    out = out
      .replace(/\bInstant\b/gi, 'فوري')
      .replace(/\bhours?\b/gi, 'ساعات')
      .replace(/\bmins?\b/gi, 'دقيقة')
      .replace(/\bminutes?\b/gi, 'دقيقة')
      .replace(/\bdays?\b/gi, 'أيام');
    return out;
  }
  if (lang === 'fr') {
    out = out
      .replace(/\bInstant\b/gi, 'Instantané')
      .replace(/\bhours?\b/gi, 'heures')
      .replace(/\bmins?\b/gi, 'min')
      .replace(/\bminutes?\b/gi, 'min')
      .replace(/\bdays?\b/gi, 'jours');
    return out;
  }
  return out;
}

export function calculateOrderTotalUsd(
  quantity: number,
  pricePer1000Usd: number
): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(pricePer1000Usd)) return 0;
  if (quantity <= 0 || pricePer1000Usd < 0) return 0;
  return Math.round(((quantity / 1000) * pricePer1000Usd) * 10000) / 10000;
}

export function validateOrderInput(
  quantity: number,
  minQty: number,
  maxQty: number,
  link: string
): { valid: boolean; error?: string } {
  const trimmedLink = link.trim();
  if (!trimmedLink || trimmedLink.length < 3) {
    return { valid: false, error: 'Please provide a valid target link or username.' };
  }
  const lower = trimmedLink.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return { valid: false, error: 'Invalid link protocol.' };
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return { valid: false, error: 'Quantity must be a positive whole number.' };
  }
  if (quantity < minQty) {
    return { valid: false, error: `Minimum quantity is ${minQty.toLocaleString()}.` };
  }
  if (quantity > maxQty) {
    return { valid: false, error: `Maximum quantity is ${maxQty.toLocaleString()}.` };
  }
  return { valid: true };
}

export function calculateReferralCommissionUsd(
  depositAmountUsd: number,
  commissionPct: number,
  minQualifyingDepositUsd: number,
  referralEnabled: boolean
): { eligible: boolean; commissionUsd: number } {
  if (!referralEnabled) {
    return { eligible: false, commissionUsd: 0 };
  }
  if (
    !Number.isFinite(depositAmountUsd) ||
    !Number.isFinite(commissionPct) ||
    !Number.isFinite(minQualifyingDepositUsd)
  ) {
    return { eligible: false, commissionUsd: 0 };
  }
  if (depositAmountUsd < minQualifyingDepositUsd || commissionPct <= 0) {
    return { eligible: false, commissionUsd: 0 };
  }
  const commissionUsd =
    Math.round(depositAmountUsd * (commissionPct / 100) * 10000) / 10000;
  return { eligible: true, commissionUsd };
}

export interface SearchableOrder {
  order_number: string;
  tracking_number?: string | null;
  external_order_id?: string | null;
  link: string;
  service_name: string;
  name_ar?: string;
  name_fr?: string;
  username?: string;
  email?: string;
  status: string;
}

export function filterOrdersByQuery<T extends SearchableOrder>(
  orders: T[],
  query: string,
  statusFilter = 'all'
): T[] {
  const q = query.trim().toLowerCase();
  return orders
    .filter((o) => !statusFilter || statusFilter === 'all' || o.status === statusFilter)
    .filter((o) => {
      if (!q) return true;
      return (
        o.order_number.toLowerCase().includes(q) ||
        (o.tracking_number || '').toLowerCase().includes(q) ||
        (o.external_order_id || '').toLowerCase().includes(q) ||
        o.link.toLowerCase().includes(q) ||
        (o.username || '').toLowerCase().includes(q) ||
        (o.email || '').toLowerCase().includes(q) ||
        o.service_name.toLowerCase().includes(q) ||
        (o.name_ar || '').toLowerCase().includes(q) ||
        (o.name_fr || '').toLowerCase().includes(q)
      );
    });
}

export function formatOrderTargetHref(link: string): string | null {
  const trimmed = link.trim();
  if (!trimmed || trimmed.startsWith('@') || /\s/.test(trimmed)) {
    return null;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return null;
  }
  if (lower.startsWith('https://') || lower.startsWith('http://')) {
    return trimmed;
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}

export function calculateOrderProgressPct(
  quantity: number,
  remains: number | null | undefined,
  status: string
): number {
  if (status === 'completed') return 100;
  if (status === 'cancelled' || status === 'failed') return 0;
  if (remains != null && Number.isFinite(remains) && quantity > 0) {
    return Math.max(0, Math.min(100, Math.round(((quantity - remains) / quantity) * 100)));
  }
  if (status === 'in_progress') return 50;
  if (status === 'processing') return 20;
  return 0;
}

export interface SearchableUser {
  id?: number;
  username: string;
  email: string;
  role: string;
  status: string;
  referral_code?: string | null;
}

export function filterUsersByQuery<T extends SearchableUser>(
  users: T[],
  query: string,
  statusFilter = 'all'
): T[] {
  const q = query.trim().toLowerCase();
  const qNoAt = q.startsWith('@') ? q.slice(1) : q;
  return users
    .filter((u) => !statusFilter || statusFilter === 'all' || u.status === statusFilter)
    .filter((u) => {
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(qNoAt) ||
        u.email.toLowerCase().includes(q) ||
        (u.referral_code || '').toLowerCase().includes(q) ||
        (u.id != null && (String(u.id) === qNoAt || `#${u.id}` === q))
      );
    });
}

export interface SearchableTicket {
  ticket_number: string;
  username: string;
  email?: string;
  category: string;
  subject: string;
  status: string;
  deposit_code?: string | null;
  last_message?: string | null;
}

export function filterTicketsByQuery<T extends SearchableTicket>(
  tickets: T[],
  query: string,
  statusFilter = 'all'
): T[] {
  const q = query.trim().toLowerCase();
  const qNoAt = q.startsWith('@') ? q.slice(1) : q;
  return tickets
    .filter((tkt) => !statusFilter || statusFilter === 'all' || tkt.status === statusFilter)
    .filter((tkt) => {
      if (!q) return true;
      return (
        tkt.ticket_number.toLowerCase().includes(q) ||
        tkt.username.toLowerCase().includes(qNoAt) ||
        (tkt.email || '').toLowerCase().includes(q) ||
        tkt.subject.toLowerCase().includes(q) ||
        tkt.category.toLowerCase().includes(q) ||
        translateTicketCategory(tkt.category, 'ar').toLowerCase().includes(q) ||
        translateTicketCategory(tkt.category, 'fr').toLowerCase().includes(q) ||
        (tkt.deposit_code || '').toLowerCase().includes(q) ||
        (tkt.last_message || '').toLowerCase().includes(q)
      );
    });
}
