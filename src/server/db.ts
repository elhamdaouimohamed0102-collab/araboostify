import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'araboostify.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function runInTransaction<T>(fn: () => T): T {
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // ignore rollback error
    }
    throw err;
  }
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      canonical_email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      avatar_url TEXT,
      balance REAL NOT NULL DEFAULT 0 CHECK(balance >= 0),
      referral_earnings REAL NOT NULL DEFAULT 0 CHECK(referral_earnings >= 0),
      referral_code TEXT NOT NULL UNIQUE,
      referred_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'suspended')),
      preferred_lang TEXT NOT NULL DEFAULT 'en',
      preferred_currency TEXT NOT NULL DEFAULT 'USD',
      last_login_ip TEXT,
      device_fingerprint TEXT,
      referral_flagged INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS api_providers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      api_url TEXT NOT NULL,
      api_key TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      last_status TEXT NOT NULL DEFAULT 'untested',
      last_balance REAL,
      last_currency TEXT DEFAULT 'USD',
      last_error TEXT,
      last_checked_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS provider_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider_id INTEGER NOT NULL REFERENCES api_providers(id) ON DELETE CASCADE,
      action TEXT NOT NULL,
      request_summary TEXT NOT NULL,
      response_status INTEGER,
      success INTEGER NOT NULL DEFAULT 0,
      error_message TEXT,
      order_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      description TEXT NOT NULL,
      description_ar TEXT NOT NULL,
      description_fr TEXT NOT NULL,
      price_per_1000 REAL NOT NULL CHECK(price_per_1000 >= 0),
      min_qty INTEGER NOT NULL DEFAULT 10,
      max_qty INTEGER NOT NULL DEFAULT 100000,
      estimated_time TEXT NOT NULL DEFAULT '1-6 hours',
      image_url TEXT,
      provider_id INTEGER REFERENCES api_providers(id) ON DELETE SET NULL,
      external_service_id TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      idempotency_key TEXT UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
      provider_id INTEGER REFERENCES api_providers(id) ON DELETE SET NULL,
      external_order_id TEXT,
      link TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      charge REAL NOT NULL CHECK(charge >= 0),
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'in_progress', 'completed', 'partial', 'cancelled', 'failed')),
      start_count INTEGER,
      remains INTEGER,
      provider_error TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payment_methods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      method_key TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      beneficiary_name TEXT NOT NULL,
      account_number TEXT NOT NULL,
      network_or_bank TEXT NOT NULL,
      instructions TEXT NOT NULL,
      instructions_ar TEXT NOT NULL,
      instructions_fr TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS deposits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      deposit_code TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      method_key TEXT NOT NULL,
      amount_usd REAL NOT NULL CHECK(amount_usd > 0),
      original_amount REAL NOT NULL,
      original_currency TEXT NOT NULL DEFAULT 'USD',
      txid TEXT,
      receipt_image TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      admin_note TEXT,
      ticket_id INTEGER,
      reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      reviewed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS referral_commissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      referrer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      referred_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      deposit_id INTEGER NOT NULL UNIQUE REFERENCES deposits(id) ON DELETE CASCADE,
      deposit_amount REAL NOT NULL,
      commission_rate REAL NOT NULL,
      commission_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'credited',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_number TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'answered', 'closed')),
      deposit_id INTEGER REFERENCES deposits(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ticket_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      sender_role TEXT NOT NULL CHECK(sender_role IN ('user', 'admin')),
      message TEXT NOT NULL,
      attachment_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL DEFAULT 'news',
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      image_url TEXT,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notification_reads (
      notification_id INTEGER NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      read_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (notification_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      wallet_type TEXT NOT NULL DEFAULT 'balance' CHECK(wallet_type IN ('balance', 'referral_earnings')),
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      balance_after REAL NOT NULL,
      reference_id TEXT,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      actor_username TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const userCols = db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
  if (!userCols.some((c) => c.name === 'google_sub')) {
    db.exec('ALTER TABLE users ADD COLUMN google_sub TEXT;');
  }
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL;');

  const pmCols = db.prepare('PRAGMA table_info(payment_methods)').all() as Array<{ name: string }>;
  if (!pmCols.some((c) => c.name === 'logo_url')) {
    db.exec('ALTER TABLE payment_methods ADD COLUMN logo_url TEXT;');
  }
  if (!pmCols.some((c) => c.name === 'requires_txid')) {
    db.exec('ALTER TABLE payment_methods ADD COLUMN requires_txid INTEGER NOT NULL DEFAULT 0;');
    db.exec("UPDATE payment_methods SET requires_txid = 1 WHERE method_key = 'usdt_trc20';");
  }
  if (!pmCols.some((c) => c.name === 'show_qr')) {
    db.exec('ALTER TABLE payment_methods ADD COLUMN show_qr INTEGER NOT NULL DEFAULT 0;');
    db.exec("UPDATE payment_methods SET show_qr = 1 WHERE method_key = 'usdt_trc20';");
  }

  const orderCols = db.prepare('PRAGMA table_info(orders)').all() as Array<{ name: string }>;
  if (!orderCols.some((c) => c.name === 'tracking_number')) {
    db.exec('ALTER TABLE orders ADD COLUMN tracking_number TEXT;');
    db.exec(
      "UPDATE orders SET tracking_number = COALESCE(external_order_id, REPLACE(order_number, 'ARB-', 'TRK-')) WHERE tracking_number IS NULL;"
    );
  }
  if (!orderCols.some((c) => c.name === 'tracking_note')) {
    db.exec('ALTER TABLE orders ADD COLUMN tracking_note TEXT;');
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_orders_tracking_number ON orders(tracking_number);');

  seedInitialDataIfEmpty();
}

function seedInitialDataIfEmpty(): void {
  const pmCount = (
    db.prepare('SELECT COUNT(*) as c FROM payment_methods').get() as { c: number }
  ).c;
  if (pmCount === 0) {
    const insertPm = db.prepare(`
      INSERT INTO payment_methods (
        method_key, name, name_ar, name_fr, beneficiary_name, account_number,
        network_or_bank, instructions, instructions_ar, instructions_fr, is_active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    insertPm.run(
      'cash_plus',
      'Cash Plus',
      'كاش بلوس',
      'Cash Plus',
      'admin ads',
      '0660920094',
      'Cash Plus Morocco',
      'Send your transfer via Cash Plus to beneficiary "admin ads" using phone 0660920094, then upload your payment receipt below. A support ticket will be opened automatically for verification.',
      'أرسل التحويل عبر كاش بلوس للمستفيد "admin ads" على الرقم 0660920094 ثم قم برفع صورة الإيصال أدناه. سيتم فتح تذكرة دعم تلقائياً للمراجعة.',
      'Effectuez votre transfert Cash Plus au bénéficiaire "admin ads" via le numéro 0660920094, puis téléversez votre reçu ci-dessous. Un ticket sera ouvert automatiquement.',
      1
    );

    insertPm.run(
      'bank_transfer',
      'Bank Transfer',
      'تحويل بنكي',
      'Virement bancaire',
      'Araboostify',
      '007 330 0009431700300252 70',
      'Moroccan Bank RIB',
      'Transfer your deposit amount to the RIB shown above and upload your bank transfer receipt. Balance is credited once verified by an administrator.',
      'قم بتحويل مبلغ الإيداع إلى رقم الحساب البنكي (RIB) الموضح أعلاه ثم ارفع إيصال التحويل. يتم شحن الرصيد بعد التحقق من قبل الإدارة.',
      'Transférez le montant souhaité vers le RIB indiqué ci-dessus puis téléversez votre justificatif de virement. Le solde est crédité après validation.',
      2
    );

    insertPm.run(
      'usdt_trc20',
      'USDT TRC20',
      'تيثر USDT TRC20',
      'USDT TRC20',
      'TRON (TRC20)',
      'TX687hvxa2uHmh3ouca3scWUvEKFx7pv6T',
      'TRON (TRC20)',
      'Send strictly USDT on the TRON (TRC20) network only. Enter the exact TXID and upload a screenshot of your confirmation. Transfers from other networks cannot be credited.',
      'أرسل عملة USDT حصراً عبر شبكة TRON (TRC20) فقط. أدخل معرف المعاملة (TXID) وارفع لقطة شاشة للتأكيد. لا تقبل التحويلات من شبكات أخرى.',
      'Envoyez uniquement des USDT sur le réseau TRON (TRC20). Saisissez le TXID exact et téléversez la capture de confirmation. Les autres réseaux ne sont pas acceptés.',
      3
    );
  }

  const settingsCount = (
    db.prepare('SELECT COUNT(*) as c FROM site_settings').get() as { c: number }
  ).c;
  if (settingsCount === 0) {
    const insertSetting = db.prepare(
      'INSERT INTO site_settings (key, value) VALUES (?, ?)'
    );
    const defaults: Array<[string, string]> = [
      ['brand_name', 'Araboostify'],
      ['brand_tagline', 'Precision Social Media Growth & API Automation'],
      ['support_email', 'support@araboostify.com'],
      ['telegram_support', 'https://t.me/araboostify_support'],
      ['whatsapp_support', 'https://wa.me/212660920094'],
      ['referral_enabled', 'true'],
      ['referral_commission_pct', '20'],
      ['referral_min_deposit_usd', '10'],
      ['registration_enabled', 'true'],
      ['maintenance_mode', 'false'],
      ['hero_image_url', '/src/assets/images/hero_smm_showcase_1796834156253.jpg'],
      ['feature_image_url', '/src/assets/images/feature_analytics_visual_1796834157509.jpg'],
      ['admin_avatar_url', '/src/assets/images/avatar_admin_portrait_1796834156487.jpg'],
      ['member_avatar_url', '/src/assets/images/avatar_member_portrait_1796834157800.jpg'],
      ['logo_url', ''],
      [
        'sections_enabled',
        JSON.stringify({
          howItWorks: true,
          pricing: true,
          features: true,
          payments: true,
          faq: true,
          contact: true,
        }),
      ],
    ];
    for (const [k, v] of defaults) {
      insertSetting.run(k, v);
    }
  }

  const svcCount = (
    db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }
  ).c;
  if (svcCount === 0) {
    const insertSvc = db.prepare(`
      INSERT INTO services (
        platform, category, name, name_ar, name_fr,
        description, description_ar, description_fr,
        price_per_1000, min_qty, max_qty, estimated_time, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedServices: Array<
      [string, string, string, string, string, string, string, string, number, number, number, string, number]
    > = [
      ['instagram', 'Followers', 'Instagram Real Followers [30-Day Refill]', 'متابعين إنستغرام حقيقيين [تعويض 30 يوم]', 'Abonnés Instagram Réels [Garantie 30j]', 'High-retention profiles with gradual delivery and automatic 30-day drop protection.', 'حسابات عالية الجودة مع تسليم تدريجي وضمان تعويض لمدة 30 يوماً.', 'Profils haute rétention avec livraison progressive et garantie 30 jours.', 1.45, 50, 100000, '1-4 hours', 1],
      ['instagram', 'Likes', 'Instagram Instant Post Likes', 'إعجابات منشورات إنستغرام فورية', 'Likes Instagram Instantanés', 'Fast likes for posts and Reels with natural pacing.', 'إعجابات سريعة للمنشورات والريلز بوتيرة طبيعية.', 'Likes rapides pour publications et Reels à rythme naturel.', 0.45, 20, 50000, '10-30 mins', 2],
      ['instagram', 'Views', 'Instagram Reels & Video Views', 'مشاهدات ريلز وفيديو إنستغرام', 'Vues Reels & Vidéos Instagram', 'High-speed Reel views to boost reach and explore placement.', 'مشاهدات ريلز سريعة لتعزيز الوصول والظهور في الاكسبلور.', 'Vues Reels rapides pour améliorer la portée et l’exploration.', 0.18, 100, 1000000, '5-15 mins', 3],

      ['tiktok', 'Followers', 'TikTok Active Followers', 'متابعين تيك توك نشطين', 'Abonnés TikTok Actifs', 'Reliable TikTok followers with clean profile avatars and fast start.', 'متابعين تيك توك موثوقين بصور ملف شخصي وبداية سريعة.', 'Abonnés TikTok fiables avec profils complets et démarrage rapide.', 2.1, 50, 100000, '1-6 hours', 4],
      ['tiktok', 'Views', 'TikTok Viral Video Views', 'مشاهدات فيديو تيك توك', 'Vues Vidéo TikTok Virales', 'Ultra-fast video views with high retention.', 'مشاهدات سريعة جداً لفيديوهات تيك توك مع ثبات عالٍ.', 'Vues vidéo ultra-rapides à forte rétention.', 0.12, 100, 5000000, '5-20 mins', 5],
      ['tiktok', 'Likes', 'TikTok Post Likes & Shares', 'إعجابات ومشاركات تيك توك', 'Likes & Partages TikTok', 'Instant likes to accelerate video engagement.', 'إعجابات فورية لتسريع تفاعل الفيديو.', 'Likes instantanés pour stimuler l’engagement.', 0.65, 50, 100000, '15-45 mins', 6],

      ['youtube', 'Subscribers', 'YouTube Channel Subscribers [Non-Drop]', 'مشتركين قناة يوتيوب [ثابتين]', 'Abonnés Chaîne YouTube [Stables]', 'Steady, policy-safe channel subscribers with 30-day refill guarantee.', 'مشتركين ثابتين وآمنين لقنوات يوتيوب مع ضمان 30 يوماً.', 'Abonnés stables et conformes avec garantie de recharge 30 jours.', 14.5, 50, 20000, '12-24 hours', 7],
      ['youtube', 'Views', 'YouTube High-Retention Views', 'مشاهدات يوتيوب عالية الثبات', 'Vues YouTube Haute Rétention', 'Organic-paced views supporting 2-5 minute average watch duration.', 'مشاهدات بوتيرة طبيعية تدعم مدة مشاهدة من 2 إلى 5 دقائق.', 'Vues à rythme naturel avec durée de visionnage élevée.', 2.4, 500, 500000, '2-8 hours', 8],
      ['youtube', 'Likes', 'YouTube Video Likes', 'إعجابات فيديو يوتيوب', 'Likes Vidéo YouTube', 'Clean likes for YouTube videos and Shorts.', 'إعجابات عالية الجودة لفيديوهات يوتيوب والشورتس.', 'Likes de qualité pour vidéos YouTube et Shorts.', 1.3, 50, 50000, '1-3 hours', 9],

      ['facebook', 'Followers', 'Facebook Page Followers & Likes', 'متابعين وإعجابات صفحات فيسبوك', 'Abonnés & Mentions J’aime Page Facebook', 'Real-looking followers and page likes for business and creator pages.', 'متابعين وإعجابات للصفحات التجارية وصناع المحتوى.', 'Abonnés et mentions J’aime pour pages professionnelles et créateurs.', 1.85, 100, 100000, '2-6 hours', 10],
      ['facebook', 'Views', 'Facebook Video & Reels Views', 'مشاهدات فيديو وريلز فيسبوك', 'Vues Vidéos & Reels Facebook', 'Fast video views with 3-second+ retention.', 'مشاهدات سريعة لفيديوهات وريلز فيسبوك.', 'Vues rapides pour vidéos et Reels Facebook.', 0.38, 500, 1000000, '15-60 mins', 11],

      ['telegram', 'Channel Members', 'Telegram Channel Members [Global]', 'أعضاء قناة تيليجرام [عالميين]', 'Membres Canal Telegram [Global]', 'High-capacity channel & group members with instant start.', 'أعضاء لقنوات ومجموعات تيليجرام ببداية فورية.', 'Membres pour canaux et groupes Telegram avec démarrage instantané.', 1.25, 100, 200000, '15-45 mins', 12],
      ['telegram', 'Post Views', 'Telegram Post Views [Last 5 Posts]', 'مشاهدات منشورات تيليجرام', 'Vues Publications Telegram', 'Boost visibility across your latest channel posts automatically.', 'رفع مشاهدات آخر منشورات قناتك تلقائياً.', 'Augmentez automatiquement la visibilité de vos dernières publications.', 0.15, 100, 500000, '5-15 mins', 13],

      ['snapchat', 'Followers', 'Snapchat Public Profile Followers', 'متابعين حساب سناب شات عام', 'Abonnés Profil Public Snapchat', 'Public profile followers for creators and brands.', 'متابعين للحسابات العامة على سناب شات.', 'Abonnés pour profils publics Snapchat.', 8.5, 50, 25000, '6-24 hours', 14],
      ['snapchat', 'Spotlight Views', 'Snapchat Spotlight & Story Views', 'مشاهدات ستوري وأضواء سناب شات', 'Vues Story & Spotlight Snapchat', 'Fast Spotlight and story view delivery.', 'تسليم سريع لمشاهدات الستوري والأضواء.', 'Livraison rapide de vues Story et Spotlight.', 1.9, 100, 100000, '1-4 hours', 15],

      ['twitter', 'Followers', 'X / Twitter Profile Followers', 'متابعين حساب إكس / تويتر', 'Abonnés Profil X / Twitter', 'Clean X/Twitter followers with 30-day refill.', 'متابعين لحسابات إكس مع ضمان تعويض 30 يوماً.', 'Abonnés X/Twitter fiables avec garantie 30 jours.', 3.8, 50, 50000, '1-6 hours', 16],
      ['twitter', 'Likes', 'X / Twitter Post Likes & Reposts', 'إعجابات وإعادة نشر إكس', 'Likes & Reposts X / Twitter', 'Engage your posts quickly with likes and reposts.', 'تفاعل سريع لمنشورات إكس بالإعجاب وإعادة النشر.', 'Engagez rapidement vos publications avec likes et reposts.', 1.6, 20, 50000, '15-60 mins', 17],

      ['spotify', 'Track Plays', 'Spotify Premium Track Plays', 'استماعات أغاني سبوتيفاي', 'Écoutes Titres Spotify Premium', 'Royalty-safe streams from tier-1 and global listeners.', 'تشغيلات حقيقية وآمنة لمقاطع سبوتيفاي.', 'Écoutes authentiques et sûres pour vos titres Spotify.', 1.95, 500, 500000, '12-24 hours', 18],
      ['spotify', 'Followers', 'Spotify Artist & Playlist Followers', 'متابعين فنان وقوائم سبوتيفاي', 'Abonnés Artiste & Playlist Spotify', 'Grow your artist profile and playlist credibility.', 'زيادة متابعي الفنانين وقوائم التشغيل على سبوتيفاي.', 'Développez vos abonnés artiste et playlists Spotify.', 2.2, 100, 100000, '6-18 hours', 19],

      ['discord', 'Server Members', 'Discord Server Members [Offline/Online]', 'أعضاء سيرفر ديسكورد', 'Membres Serveur Discord', 'Populate your community server safely via invite link.', 'تنمية أعضاء سيرفر ديسكورد عبر رابط الدعوة.', 'Développez les membres de votre serveur Discord via lien d’invitation.', 6.5, 50, 20000, '1-6 hours', 20],
      ['discord', 'Server Boosts', 'Discord Server Nitro Boosts (1 Month)', 'تعزيزات نيترو سيرفر ديسكورد', 'Boosts Nitro Serveur Discord (1 Mois)', 'Unlock Level 1-3 perks for your Discord server.', 'فتح مزايا المستويات لسيرفر ديسكورد لمدة شهر.', 'Débloquez les niveaux de boost pour votre serveur Discord.', 18.0, 2, 30, '1-3 hours', 21],

      ['pinterest', 'Followers', 'Pinterest Profile & Board Followers', 'متابعين حساب ولوحات بنترست', 'Abonnés Profil & Tableaux Pinterest', 'Grow Pinterest authority with steady followers.', 'تعزيز حضورك على بنترست بمتابعين ثابتين.', 'Développez votre autorité Pinterest avec des abonnés réguliers.', 3.4, 50, 50000, '2-8 hours', 22],
      ['pinterest', 'Repins', 'Pinterest Pin Saves & Repins', 'حفظ وإعادة نشر دبابيس بنترست', 'Enregistrements & Repins Pinterest', 'Boost pin discovery across search and home feeds.', 'رفع ظهور الدبابيس في نتائج البحث على بنترست.', 'Boostez la visibilité de vos épingles Pinterest.', 2.1, 50, 50000, '1-6 hours', 23],

      ['reddit', 'Upvotes', 'Reddit Post & Comment Upvotes', 'تصويتات إيجابية لمنشورات ريديت', 'Upvotes Publications & Commentaires Reddit', 'Fast upvotes to push posts into hot feeds.', 'تصويتات سريعة لرفع ترتيب المنشورات في ريديت.', 'Upvotes rapides pour propulser vos publications Reddit.', 9.5, 10, 5000, '30-90 mins', 24],
      ['reddit', 'Community Members', 'Reddit Subreddit Subscribers', 'مشتركين مجتمعات ريديت', 'Abonnés Subreddit Reddit', 'Grow your subreddit community safely.', 'تنمية أعضاء مجتمعك على ريديت بأمان.', 'Développez les abonnés de votre communauté Subreddit.', 11.0, 50, 20000, '6-24 hours', 25],

      ['netflix', 'Streaming Passes', 'Netflix 4K UHD Private Profile (1 Month)', 'ملف نتفليكس خاص 4K UHD (شهر واحد)', 'Profil Privé Netflix 4K UHD (1 Mois)', 'Dedicated PIN-protected 4K UHD profile with instant email delivery (Qty = 1000 for 1 unit pass or per item pricing).', 'ملف شخصي خاص بجودة 4K UHD مع رمز حماية وتسليم سريع.', 'Profil privé 4K UHD protégé par code PIN avec livraison rapide.', 4.5, 1000, 5000, '15-60 mins', 26],
      ['netflix', 'Digital Memberships', 'Spotify / Canva Pro Digital Pass Voucher', 'اشتراك رقمي Canva Pro / Spotify', 'Pass Numérique Canva Pro / Spotify', 'Verified digital subscription activation via your invite email.', 'تفعيل اشتراك رقمي موثق عبر بريدك الإلكتروني.', 'Activation d’abonnement numérique vérifié via votre e-mail.', 3.9, 1000, 10000, '1-3 hours', 27],

      ['other', 'Website Traffic', 'Targeted Worldwide Website Traffic', 'زيارات مواقع مستهدفة عالمية', 'Trafic Web Ciblé Mondial', 'Real referral & search visitors tracked via Google Analytics.', 'زوار حقيقيين لموقعك قابلين للتتبع في التحليلات.', 'Visiteurs réels pour votre site web mesurables dans Analytics.', 0.95, 500, 1000000, '1-6 hours', 28],
      ['other', 'LinkedIn', 'LinkedIn Company & Profile Followers', 'متابعين لينكدإن احترافيين', 'Abonnés Profil & Page LinkedIn', 'Build B2B credibility with LinkedIn followers.', 'تعزيز المصداقية المهنية على منصة لينكدإن.', 'Renforcez votre crédibilité B2B sur LinkedIn.', 7.2, 50, 25000, '6-24 hours', 29],
    ];

    for (const row of seedServices) {
      insertSvc.run(...row);
    }
  }

  const notifCount = (
    db.prepare('SELECT COUNT(*) as c FROM notifications').get() as { c: number }
  ).c;
  if (notifCount === 0) {
    db.prepare(`
      INSERT INTO notifications (target_user_id, type, title, content)
      VALUES (NULL, 'news', ?, ?)
    `).run(
      'Welcome to Araboostify',
      'Instant multi-currency SMM services, Cash Plus, Bank Transfer, USDT TRC20 deposits, and our 20% referral commission program are now live.'
    );
  }
}
