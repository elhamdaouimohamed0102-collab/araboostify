import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { db, initDatabase, runInTransaction } from './src/server/db';
import {
  canonicalizeEmail,
  hashPassword,
  sanitizeLinkUrl,
  signSessionToken,
  validateExternalProviderUrl,
  verifyPassword,
  verifySessionToken,
} from './src/server/security';
import { callSmmProviderApi, mapProviderOrderStatus, type ApiProviderRow } from './src/server/smm';
import { detectCurrencyFromCountry } from './src/utils/currency';
import {
  calculateOrderTotalUsd,
  calculateReferralCommissionUsd,
  validateOrderInput,
} from './src/utils/pricing';

await initDatabase();

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE = 'araboostify_session';
const PORT = Number(process.env.PORT) || 3000;

interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'admin';
  avatar_url: string | null;
  balance: number;
  referral_earnings: number;
  referral_code: string;
  referred_by: number | null;
  status: 'active' | 'suspended';
  preferred_lang: string;
  preferred_currency: string;
  created_at: string;
}

interface AuthedRequest extends Request {
  user?: AuthUser;
}

async function getSetting(key: string, fallback = ''): Promise<string> {
  const row = (await db
    .prepare('SELECT value FROM site_settings WHERE key = ?')
    .get(key)) as { value: string } | undefined;
  return row ? row.value : fallback;
}

async function setSetting(key: string, value: string): Promise<void> {
  await db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `).run(key, value);
}

async function logActivity(
  actorId: number | null,
  actorUsername: string,
  action: string,
  targetType: string,
  targetId: string | number | null,
  details: string
): Promise<void> {
  await db.prepare(`
    INSERT INTO activity_logs (actor_id, actor_username, action, target_type, target_id, details)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(actorId, actorUsername, action, targetType, targetId != null ? String(targetId) : null, details);
}

function generateCode(prefix: string): string {
  return `${prefix}-${crypto.randomInt(10000, 99999)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;
}

function generateReferralCode(username: string): string {
  const base = username.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'ARB';
  return `${base}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

function extractToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE] || null;
}

async function getUserById(id: number): Promise<AuthUser | undefined> {
  return (await db
    .prepare(
      `SELECT id, username, email, role, avatar_url, balance, referral_earnings,
              referral_code, referred_by, status, preferred_lang, preferred_currency, created_at
       FROM users WHERE id = ?`
    )
    .get(id)) as AuthUser | undefined;
}

function verifyMutationOrigin(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    next();
    return;
  }
  const cookies = parseCookies(req.headers.cookie);
  if (!cookies[SESSION_COOKIE]) {
    next();
    return;
  }
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith === 'Araboostify') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }
  res.status(403).json({ error: 'Invalid request origin.' });
}

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifySessionToken(token, SESSION_SECRET);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }
  const user = await getUserById(payload.uid);
  if (!user) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  if (user.status !== 'active') {
    res.status(403).json({ error: 'Account is suspended.' });
    return;
  }
  req.user = user;
  next();
}

async function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    next();
  });
}

function maskApiKey(key: string): string {
  if (!key) return '';
  if (key.length <= 6) return '••••••';
  return `${key.slice(0, 3)}••••••••${key.slice(-4)}`;
}

function detectMagicImageExt(buf: Buffer): 'png' | 'jpg' | 'webp' | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

// Applies a provider status to an order. Refunds exactly once on cancellation and
// never revives an order that was already refunded.
async function applyProviderStatus(
  orderId: number,
  mappedStatus: string,
  startCount: number | null,
  remains: number | null
): Promise<void> {
  await runInTransaction(async () => {
    const current = (await db
      .prepare('SELECT status, charge, user_id, order_number FROM orders WHERE id = ?')
      .get(orderId)) as { status: string; charge: number; user_id: number; order_number: string };
    if (current.status === 'cancelled' || current.status === 'failed') return;
    if (mappedStatus === 'cancelled') {
      const u = (await db
        .prepare('SELECT balance FROM users WHERE id = ?')
        .get(current.user_id)) as { balance: number };
      const refunded = Math.round((u.balance + current.charge) * 10000) / 10000;
      await db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(refunded, current.user_id);
      await db.prepare(
        `INSERT INTO transactions (user_id, wallet_type, type, amount, balance_after, reference_id, description)
         VALUES (?, 'balance', 'order_refund', ?, ?, ?, ?)`
      ).run(
        current.user_id,
        current.charge,
        refunded,
        current.order_number,
        `Cancelled order refund (${current.order_number})`
      );
    }
    await db.prepare(
      `UPDATE orders SET status = ?, start_count = COALESCE(?, start_count),
       remains = COALESCE(?, remains), updated_at = datetime('now') WHERE id = ?`
    ).run(mappedStatus, startCount, remains, orderId);
  });
}

async function startServer() {
  const app = express();
  // Express 4 does not catch rejected promises from async handlers: forward them to next(err).
  for (const method of ['get', 'post', 'put', 'patch', 'delete', 'all', 'use'] as const) {
    const original = (app as any)[method].bind(app);
    (app as any)[method] = (...args: any[]) =>
      original(
        ...args.map((arg) =>
          typeof arg === 'function' && arg.length < 4
            ? function (this: unknown, req: Request, res: Response, next: NextFunction) {
                try {
                  const out = arg.call(this, req, res, next);
                  if (out && typeof out.then === 'function') out.catch(next);
                } catch (err) {
                  next(err);
                }
              }
            : arg
        )
      );
  }
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));
  app.use('/api', verifyMutationOrigin);

  // Health check (for UptimeRobot) + robots.txt / sitemap.xml served explicitly
  app.get('/healthz', (_req, res) => {
    res.status(200).type('text/plain').send('ok');
  });

  app.get('/robots.txt', (req, res) => {
    const base = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
    res
      .status(200)
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
    res
      .status(200)
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `  <url><loc>${base}/</loc></url>\n` +
          `</urlset>\n`
      );
  });

  // Safe uploaded asset retrieval
  app.get('/uploads/:filename', async (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(png|jpg|webp)$/.test(rawName)) {
      res.status(404).end();
      return;
    }
    const row = (await db
      .prepare('SELECT content_type, data FROM uploads WHERE filename = ?')
      .get(rawName)) as { content_type: string; data: Buffer } | undefined;
    if (!row) {
      res.status(404).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', row.content_type);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.end(row.data);
  });

  app.post('/api/uploads', requireAuth, async (req: AuthedRequest, res) => {
    const { dataUrl } = req.body as { dataUrl?: string };
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Image payload is required.' });
      return;
    }
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl.trim()
    );
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, or WEBP images are supported.' });
      return;
    }
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image exceeds 4MB limit.' });
      return;
    }
    const ext = detectMagicImageExt(buf);
    if (!ext) {
      res.status(400).json({ error: 'Invalid or corrupted image file.' });
      return;
    }
    const filename = `${crypto.randomUUID()}.${ext}`;
    const contentType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    await db
      .prepare('INSERT INTO uploads (filename, content_type, data) VALUES (?, ?, ?)')
      .run(filename, contentType, buf);
    res.json({ url: `/uploads/${filename}` });
  });

  // ------------------------------------------------------------------
  // PUBLIC ROUTES
  // ------------------------------------------------------------------
  app.get('/api/public/bootstrap', async (req, res) => {
    const userCount = (
      (await db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'user'").get()) as {
        c: number;
      }
    ).c;
    const orderCount = (
      (await db.prepare('SELECT COUNT(*) as c FROM orders').get()) as { c: number }
    ).c;
    const serviceCount = (
      (await db.prepare('SELECT COUNT(*) as c FROM services WHERE is_active = 1').get()) as {
        c: number;
      }
    ).c;
    const adminExists =
      (
        (await db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get()) as {
          c: number;
        }
      ).c > 0;
    const envPasscodeConfigured = Boolean(
      process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
    );

    const paymentMethods = await db
      .prepare(
        `SELECT method_key, name, name_ar, name_fr, beneficiary_name, account_number,
                network_or_bank, instructions, instructions_ar, instructions_fr,
                logo_url, requires_txid, show_qr, is_active
         FROM payment_methods WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`
      )
      .all();

    const settingsRows = (await db
      .prepare('SELECT key, value FROM site_settings')
      .all()) as Array<{ key: string; value: string }>;
    const settings: Record<string, string> = {};
    for (const r of settingsRows) settings[r.key] = r.value;

    const countryHeader =
      (req.headers['cf-ipcountry'] as string | undefined) ||
      (req.headers['x-appengine-country'] as string | undefined) ||
      null;
    const suggestedCurrency = detectCurrencyFromCountry(
      countryHeader,
      null,
      (req.headers['accept-language'] as string | undefined) || null
    );

    res.json({
      stats: {
        users: userCount,
        orders: orderCount,
        services: serviceCount,
      },
      adminClaimed: adminExists,
      envAdminPasscodeConfigured: envPasscodeConfigured,
      paymentMethods,
      settings,
      suggestedCurrency,
    });
  });

  app.get('/api/public/services', async (_req, res) => {
    const services = await db
      .prepare(
        `SELECT id, platform, category, name, name_ar, name_fr,
                description, description_ar, description_fr,
                price_per_1000, min_qty, max_qty, estimated_time, image_url
         FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`
      )
      .all();
    res.json({ services });
  });

  // ------------------------------------------------------------------
  // AUTH ROUTES
  // ------------------------------------------------------------------
  app.post('/api/auth/register', async (req, res) => {
    if ((await getSetting('registration_enabled', 'true')) !== 'true') {
      res.status(403).json({ error: 'New registrations are currently paused.' });
      return;
    }

    const {
      username,
      email,
      password,
      referralCode,
      preferredLang,
      preferredCurrency,
      fingerprint,
    } = req.body as {
      username?: string;
      email?: string;
      password?: string;
      referralCode?: string;
      preferredLang?: string;
      preferredCurrency?: string;
      fingerprint?: string;
    };

    const cleanUser = (username || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanUser || cleanUser.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(cleanUser)) {
      res.status(400).json({
        error: 'Username must be at least 3 characters (letters, numbers, _, ., -).',
      });
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }
    if (!password || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const canonEmail = canonicalizeEmail(cleanEmail);
    const existing = await db
      .prepare(
        'SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) OR canonical_email = ?'
      )
      .get(cleanUser, cleanEmail, canonEmail);
    if (existing) {
      res.status(409).json({ error: 'Username or email is already registered.' });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || '';
    const cleanFp = (fingerprint || '').trim().slice(0, 128) || null;
    let referredById: number | null = null;
    let referralFlagged = 0;

    if (referralCode && referralCode.trim()) {
      const refOwner = (await db
        .prepare(
          'SELECT id, last_login_ip, device_fingerprint FROM users WHERE UPPER(referral_code) = UPPER(?)'
        )
        .get(referralCode.trim())) as
        | { id: number; last_login_ip: string | null; device_fingerprint: string | null }
        | undefined;
      if (refOwner) {
        // Anti-fraud protection: block linking if same device fingerprint or identical IP & recent match
        if (cleanFp && refOwner.device_fingerprint && cleanFp === refOwner.device_fingerprint) {
          referralFlagged = 1;
        } else {
          referredById = refOwner.id;
        }
      }
    }

    const newRefCode = generateReferralCode(cleanUser);
    const passwordHash = hashPassword(password);
    const defaultAvatar = await getSetting(
      'member_avatar_url',
      '/src/assets/images/avatar_member_portrait_1796834157800.jpg'
    );

    const info = await db
      .prepare(
        `INSERT INTO users (
          username, email, canonical_email, password_hash, role, avatar_url,
          referral_code, referred_by, preferred_lang, preferred_currency,
          last_login_ip, device_fingerprint, referral_flagged
        ) VALUES (?, ?, ?, ?, 'user', ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        cleanUser,
        cleanEmail,
        canonEmail,
        passwordHash,
        defaultAvatar,
        newRefCode,
        referredById,
        preferredLang || 'en',
        preferredCurrency || 'USD',
        clientIp,
        cleanFp,
        referralFlagged
      );

    const userId = Number(info.lastInsertRowid);
    const user = (await getUserById(userId))!;
    const token = signSessionToken(
      { uid: user.id, role: user.role, exp: Date.now() + 7 * 86400 * 1000 },
      SESSION_SECRET
    );
    setSessionCookie(res, token);
    res.status(201).json({ user, token });
  });

  app.post('/api/auth/login', async (req, res) => {
    const { identifier, password, fingerprint } = req.body as {
      identifier?: string;
      password?: string;
      fingerprint?: string;
    };
    const cleanId = (identifier || '').trim();
    if (!cleanId || !password) {
      res.status(400).json({ error: 'Email/username and password are required.' });
      return;
    }
    const row = (await db
      .prepare(
        `SELECT id, password_hash, role, status FROM users
         WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)`
      )
      .get(cleanId, cleanId)) as
      | { id: number; password_hash: string; role: 'user' | 'admin'; status: string }
      | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }
    if (row.status !== 'active') {
      res.status(403).json({ error: 'Your account has been suspended.' });
      return;
    }

    await db.prepare(
      'UPDATE users SET last_login_ip = ?, device_fingerprint = COALESCE(?, device_fingerprint) WHERE id = ?'
    ).run(req.ip || '', fingerprint ? fingerprint.slice(0, 128) : null, row.id);

    const user = (await getUserById(row.id))!;
    const token = signSessionToken(
      { uid: user.id, role: user.role, exp: Date.now() + 7 * 86400 * 1000 },
      SESSION_SECRET
    );
    setSessionCookie(res, token);
    res.json({ user, token });
  });

  // Google / Gmail Sign-In & Registration (verifies token server-side via Google Identity Toolkit)
  app.post('/api/auth/google', async (req, res) => {
    const {
      idToken,
      referralCode,
      preferredLang,
      preferredCurrency,
      fingerprint,
    } = req.body as {
      idToken?: string;
      referralCode?: string;
      preferredLang?: string;
      preferredCurrency?: string;
      fingerprint?: string;
    };

    const cleanIdToken = (idToken || '').trim();
    if (!cleanIdToken) {
      res.status(400).json({ error: 'Google authentication token is required.' });
      return;
    }

    let firebaseApiKey = '';
    try {
      const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
      firebaseApiKey = (cfg.apiKey || '').trim();
    } catch {
      firebaseApiKey = '';
    }

    if (!firebaseApiKey) {
      res.status(503).json({ error: 'Google Sign-In is not configured on the server.' });
      return;
    }

    let gUser: {
      localId: string;
      email: string;
      emailVerified?: boolean;
      displayName?: string;
      photoUrl?: string;
    } | null = null;

    try {
      const verifyRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: cleanIdToken }),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!verifyRes.ok) {
        res.status(401).json({ error: 'Invalid or expired Google sign-in token.' });
        return;
      }
      const verifyJson = (await verifyRes.json()) as {
        users?: Array<{
          localId?: string;
          email?: string;
          emailVerified?: boolean;
          displayName?: string;
          photoUrl?: string;
        }>;
      };
      const found = verifyJson.users?.[0];
      if (!found?.localId || !found?.email) {
        res.status(401).json({ error: 'Unable to verify Google account email.' });
        return;
      }
      if (!found.emailVerified) {
        res.status(403).json({ error: 'Google account email must be verified.' });
        return;
      }
      gUser = {
        localId: found.localId,
        email: found.email.trim().toLowerCase(),
        emailVerified: found.emailVerified,
        displayName: found.displayName,
        photoUrl: found.photoUrl,
      };
    } catch {
      res.status(502).json({ error: 'Unable to reach Google verification service.' });
      return;
    }

    const canonEmail = canonicalizeEmail(gUser.email);
    const clientIp = req.ip || req.socket.remoteAddress || '';
    const cleanFp = (fingerprint || '').trim().slice(0, 128) || null;

    const existing = (await db
      .prepare(
        `SELECT id, role, status, google_sub FROM users
         WHERE google_sub = ? OR LOWER(email) = LOWER(?) OR canonical_email = ?`
      )
      .get(gUser.localId, gUser.email, canonEmail)) as
      | { id: number; role: 'user' | 'admin'; status: string; google_sub: string | null }
      | undefined;

    if (existing) {
      if (existing.status !== 'active') {
        res.status(403).json({ error: 'Your account has been suspended.' });
        return;
      }
      await db.prepare(
        `UPDATE users
         SET google_sub = COALESCE(google_sub, ?),
             last_login_ip = ?,
             device_fingerprint = COALESCE(device_fingerprint, ?)
         WHERE id = ?`
      ).run(gUser.localId, clientIp, cleanFp, existing.id);

      const user = (await getUserById(existing.id))!;
      await logActivity(user.id, user.username, 'GOOGLE_LOGIN', 'user', user.id, 'Signed in with Google');
      const token = signSessionToken(
        { uid: user.id, role: user.role, exp: Date.now() + 7 * 86400 * 1000 },
        SESSION_SECRET
      );
      setSessionCookie(res, token);
      res.json({ user, token, isNewUser: false });
      return;
    }

    // Create new user from verified Google profile
    const rawBase = (gUser.displayName || gUser.email.split('@')[0] || 'member')
      .replace(/[^a-zA-Z0-9_]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 18);
    let candidateUsername = rawBase.length >= 3 ? rawBase : `user_${rawBase || 'gm'}`;
    while (
      (await db
        .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)')
        .get(candidateUsername))
    ) {
      candidateUsername = `${rawBase.slice(0, 13) || 'user'}_${crypto.randomInt(100, 9999)}`;
    }

    let referredById: number | null = null;
    let referralFlagged = 0;
    if (referralCode && referralCode.trim()) {
      const refOwner = (await db
        .prepare(
          'SELECT id, last_login_ip, device_fingerprint FROM users WHERE UPPER(referral_code) = UPPER(?)'
        )
        .get(referralCode.trim())) as
        | { id: number; last_login_ip: string | null; device_fingerprint: string | null }
        | undefined;
      if (refOwner) {
        if (cleanFp && refOwner.device_fingerprint && cleanFp === refOwner.device_fingerprint) {
          referralFlagged = 1;
        } else {
          referredById = refOwner.id;
        }
      }
    }

    const safePhoto =
      gUser.photoUrl && gUser.photoUrl.startsWith('https://')
        ? gUser.photoUrl
        : (await getSetting(
            'member_avatar_url',
            '/src/assets/images/avatar_member_portrait_1796834157800.jpg'
          ));

    const newRefCode = generateReferralCode(candidateUsername);
    const unguessableHash = hashPassword(crypto.randomBytes(32).toString('hex'));

    const info = await db
      .prepare(
        `INSERT INTO users (
          username, email, canonical_email, password_hash, role, avatar_url,
          referral_code, referred_by, preferred_lang, preferred_currency,
          last_login_ip, device_fingerprint, referral_flagged, google_sub
        ) VALUES (?, ?, ?, ?, 'user', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        candidateUsername,
        gUser.email,
        canonEmail,
        unguessableHash,
        safePhoto,
        newRefCode,
        referredById,
        preferredLang || 'en',
        preferredCurrency || 'USD',
        clientIp,
        cleanFp,
        referralFlagged,
        gUser.localId
      );

    const userId = Number(info.lastInsertRowid);
    const user = (await getUserById(userId))!;
    await logActivity(user.id, user.username, 'GOOGLE_REGISTER', 'user', user.id, 'Registered with Google');
    const token = signSessionToken(
      { uid: user.id, role: user.role, exp: Date.now() + 7 * 86400 * 1000 },
      SESSION_SECRET
    );
    setSessionCookie(res, token);
    res.status(201).json({ user, token, isNewUser: true });
  });

  // One-time Admin bootstrap route (when no admin exists and ADMIN_PASSCODE is not overriding)
  app.post('/api/auth/admin-claim', async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(403).json({
        error: 'Server ADMIN_PASSCODE is configured. Sign in using the configured administrator passcode.',
      });
      return;
    }
    const adminCount = (
      (await db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get()) as {
        c: number;
      }
    ).c;
    if (adminCount > 0) {
      res.status(409).json({ error: 'Administrator account has already been claimed.' });
      return;
    }

    const { username, email, password } = req.body as {
      username?: string;
      email?: string;
      password?: string;
    };
    const cleanUser = (username || 'admin').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Valid administrator email is required.' });
      return;
    }
    if (!password || password.length < 8) {
      res.status(400).json({
        error: 'Administrator password must be at least 8 characters.',
      });
      return;
    }

    const duplicate = await db
      .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)')
      .get(cleanUser, cleanEmail);
    if (duplicate) {
      res.status(409).json({ error: 'Username or email is already registered.' });
      return;
    }

    const result = await runInTransaction(async () => {
      const checkAgain = (
        (await db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get()) as {
          c: number;
        }
      ).c;
      if (checkAgain > 0) {
        return null;
      }
      const adminAvatar = await getSetting(
        'admin_avatar_url',
        '/src/assets/images/avatar_admin_portrait_1796834156487.jpg'
      );
      const info = await db
        .prepare(
          `INSERT INTO users (
            username, email, canonical_email, password_hash, role, avatar_url, referral_code
          ) VALUES (?, ?, ?, ?, 'admin', ?, ?)`
        )
        .run(
          cleanUser,
          cleanEmail,
          canonicalizeEmail(cleanEmail),
          hashPassword(password),
          adminAvatar,
          generateReferralCode(cleanUser)
        );
      return Number(info.lastInsertRowid);
    });

    if (!result) {
      res.status(409).json({ error: 'Administrator account has already been claimed.' });
      return;
    }
    const user = (await getUserById(result))!;
    await logActivity(user.id, user.username, 'ADMIN_CLAIM', 'user', user.id, 'Initial administrator claimed');
    const token = signSessionToken(
      { uid: user.id, role: 'admin', exp: Date.now() + 7 * 86400 * 1000 },
      SESSION_SECRET
    );
    setSessionCookie(res, token);
    res.status(201).json({ user, token });
  });

  // Env ADMIN_PASSCODE login (overrides claimed fallback when ADMIN_PASSCODE is configured)
  app.post('/api/auth/admin-passcode-login', async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (!envPasscode) {
      res.status(400).json({ error: 'Server ADMIN_PASSCODE is not configured.' });
      return;
    }
    const { passcode } = req.body as { passcode?: string };
    const provided = (passcode || '').trim();
    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(envPasscode, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }
    let admin = (await db
      .prepare("SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1")
      .get()) as { id: number } | undefined;
    if (!admin) {
      const adminAvatar = await getSetting(
        'admin_avatar_url',
        '/src/assets/images/avatar_admin_portrait_1796834156487.jpg'
      );
      const taken = await db
        .prepare('SELECT id FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?')
        .get('admin', 'admin@araboostify.com');
      const suffix = taken ? `_${crypto.randomBytes(3).toString('hex')}` : '';
      const adminName = `admin${suffix}`;
      const adminEmail = `admin${suffix}@araboostify.com`;
      const info = await db
        .prepare(
          `INSERT INTO users (
            username, email, canonical_email, password_hash, role, avatar_url, referral_code
          ) VALUES (?, ?, ?, ?, 'admin', ?, ?)`
        )
        .run(
          adminName,
          adminEmail,
          adminEmail,
          hashPassword(envPasscode),
          adminAvatar,
          'ADMIN01'
        );
      admin = { id: Number(info.lastInsertRowid) };
    }
    const user = (await getUserById(admin.id))!;
    const token = signSessionToken(
      { uid: user.id, role: 'admin', exp: Date.now() + 7 * 86400 * 1000 },
      SESSION_SECRET
    );
    setSessionCookie(res, token);
    res.json({ user, token });
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', async (req, res) => {
    const token = extractToken(req);
    if (!token) {
      res.json({ user: null });
      return;
    }
    const payload = verifySessionToken(token, SESSION_SECRET);
    if (!payload) {
      res.json({ user: null });
      return;
    }
    const user = await getUserById(payload.uid);
    if (!user || user.status !== 'active') {
      res.json({ user: null });
      return;
    }
    res.json({ user });
  });

  app.patch('/api/auth/profile', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.user!;
    const { username, preferredLang, preferredCurrency, avatarUrl } = req.body as {
      username?: string;
      preferredLang?: string;
      preferredCurrency?: string;
      avatarUrl?: string;
    };
    const nextUsername = username ? username.trim() : user.username;
    if (nextUsername.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(nextUsername)) {
      res.status(400).json({ error: 'Invalid username format.' });
      return;
    }
    if (nextUsername.toLowerCase() !== user.username.toLowerCase()) {
      const clash = await db
        .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ?')
        .get(nextUsername, user.id);
      if (clash) {
        res.status(409).json({ error: 'Username is already taken.' });
        return;
      }
    }
    const safeAvatar =
      avatarUrl === undefined
        ? user.avatar_url
        : avatarUrl.startsWith('/uploads/') || avatarUrl.startsWith('/src/assets/')
          ? avatarUrl
          : user.avatar_url;

    await db.prepare(
      `UPDATE users SET username = ?, preferred_lang = ?, preferred_currency = ?, avatar_url = ? WHERE id = ?`
    ).run(
      nextUsername,
      preferredLang || user.preferred_lang,
      preferredCurrency || user.preferred_currency,
      safeAvatar,
      user.id
    );
    res.json({ user: (await getUserById(user.id)) });
  });

  app.patch('/api/auth/password', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.user!;
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }
    const row = (await db
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(user.id)) as { password_hash: string };
    if (!verifyPassword(currentPassword, row.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    await db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
      hashPassword(newPassword),
      user.id
    );
    res.json({ ok: true });
  });

  // ------------------------------------------------------------------
  // USER DASHBOARD, SERVICES, ORDERS
  // ------------------------------------------------------------------
  app.get('/api/user/dashboard', requireAuth, async (req: AuthedRequest, res) => {
    const uid = req.user!.id;
    const totalOrders = (
      (await db.prepare('SELECT COUNT(*) as c FROM orders WHERE user_id = ?').get(uid)) as {
        c: number;
      }
    ).c;
    const completedOrders = (
      (await db
        .prepare("SELECT COUNT(*) as c FROM orders WHERE user_id = ? AND status = 'completed'")
        .get(uid)) as { c: number }
    ).c;
    const pendingOrders = (
      (await db
        .prepare(
          "SELECT COUNT(*) as c FROM orders WHERE user_id = ? AND status IN ('pending','processing','in_progress')"
        )
        .get(uid)) as { c: number }
    ).c;
    const totalSpent = (
      (await db
        .prepare(
          "SELECT COALESCE(SUM(charge), 0) as s FROM orders WHERE user_id = ? AND status NOT IN ('cancelled','failed')"
        )
        .get(uid)) as { s: number }
    ).s;
    const invitedFriends = (
      (await db.prepare('SELECT COUNT(*) as c FROM users WHERE referred_by = ?').get(uid)) as {
        c: number;
      }
    ).c;
    const recentOrders = await db
      .prepare(
        `SELECT o.*, s.name as service_name, s.platform
         FROM orders o JOIN services s ON s.id = o.service_id
         WHERE o.user_id = ? ORDER BY o.id DESC LIMIT 6`
      )
      .all(uid);

    res.json({
      summary: {
        totalOrders,
        completedOrders,
        pendingOrders,
        totalSpent,
        invitedFriends,
      },
      recentOrders,
    });
  });

  app.get('/api/services', requireAuth, async (_req, res) => {
    const services = await db
      .prepare(
        `SELECT s.id, s.platform, s.category, s.name, s.name_ar, s.name_fr,
                s.description, s.description_ar, s.description_fr,
                s.price_per_1000, s.min_qty, s.max_qty, s.estimated_time, s.image_url,
                CASE WHEN s.provider_id IS NULL THEN 1 ELSE COALESCE(p.is_active, 0) END as provider_available
         FROM services s
         LEFT JOIN api_providers p ON p.id = s.provider_id
         WHERE s.is_active = 1
         ORDER BY s.sort_order ASC, s.id ASC`
      )
      .all();
    res.json({ services });
  });

  app.post('/api/orders', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.user!;
    const { serviceId, link, quantity, idempotencyKey } = req.body as {
      serviceId?: number;
      link?: string;
      quantity?: number;
      idempotencyKey?: string;
    };

    const qty = Number(quantity);
    const svc = (await db
      .prepare('SELECT * FROM services WHERE id = ? AND is_active = 1')
      .get(Number(serviceId))) as
      | {
          id: number;
          name: string;
          platform: string;
          price_per_1000: number;
          min_qty: number;
          max_qty: number;
          provider_id: number | null;
          external_service_id: string | null;
        }
      | undefined;

    if (!svc) {
      res.status(404).json({ error: 'Selected service is not available.' });
      return;
    }

    const validation = validateOrderInput(qty, svc.min_qty, svc.max_qty, link || '');
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const safeLink = sanitizeLinkUrl(link || '');
    if (!safeLink) {
      res.status(400).json({ error: 'Invalid link format.' });
      return;
    }

    // Check assigned provider independent ON/OFF switch before charging user
    let provider: ApiProviderRow | undefined;
    if (svc.provider_id) {
      provider = (await db
        .prepare('SELECT * FROM api_providers WHERE id = ?')
        .get(svc.provider_id)) as ApiProviderRow | undefined;
      if (!provider || provider.is_active !== 1) {
        res.status(409).json({
          error:
            'This service provider is temporarily paused by the administrator. No balance was deducted.',
        });
        return;
      }
    }

    if (idempotencyKey) {
      const existingOrder = await db
        .prepare('SELECT * FROM orders WHERE idempotency_key = ? AND user_id = ?')
        .get(idempotencyKey, user.id);
      if (existingOrder) {
        res.json({ order: existingOrder, duplicate: true });
        return;
      }
    }

    const charge = calculateOrderTotalUsd(qty, svc.price_per_1000);
    const orderNumber = generateCode('ARB');
    const trackingNumber = generateCode('TRK');

    let createdOrderId = 0;
    try {
      createdOrderId = (await runInTransaction(async () => {
        const freshUser = (await db
          .prepare('SELECT balance FROM users WHERE id = ?')
          .get(user.id)) as { balance: number };
        if (freshUser.balance < charge) {
          throw new Error('INSUFFICIENT_BALANCE');
        }
        const nextBalance = Math.round((freshUser.balance - charge) * 10000) / 10000;
        await db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(nextBalance, user.id);

        const orderRes = await db
          .prepare(
            `INSERT INTO orders (
              order_number, tracking_number, idempotency_key, user_id, service_id, provider_id,
              link, quantity, charge, status, remains
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
          )
          .run(
            orderNumber,
            trackingNumber,
            idempotencyKey || null,
            user.id,
            svc.id,
            provider ? provider.id : null,
            safeLink,
            qty,
            charge,
            qty
          );
        const oid = Number(orderRes.lastInsertRowid);

        await db.prepare(
          `INSERT INTO transactions (user_id, wallet_type, type, amount, balance_after, reference_id, description)
           VALUES (?, 'balance', 'order_charge', ?, ?, ?, ?)`
        ).run(
          user.id,
          -charge,
          nextBalance,
          orderNumber,
          `Order ${orderNumber} — ${svc.name} (${qty})`
        );

        await logActivity(
          user.id,
          user.username,
          'ORDER_CREATE',
          'order',
          oid,
          `Order ${orderNumber} (${trackingNumber}) for ${safeLink} x${qty}`
        );

        return oid;
      }));
    } catch (err) {
      if (err instanceof Error && err.message === 'INSUFFICIENT_BALANCE') {
        res.status(402).json({ error: 'Insufficient available balance for this order.' });
        return;
      }
      throw err;
    }

    // Dispatch to real SMM provider API if assigned & configured with external_service_id
    if (provider && provider.is_active === 1 && svc.external_service_id) {
      const apiRes = await callSmmProviderApi(
        provider,
        'add',
        {
          service: svc.external_service_id,
          link: safeLink,
          quantity: qty,
        },
        createdOrderId
      );

      if (apiRes.ok && apiRes.data && !Array.isArray(apiRes.data) && apiRes.data.order) {
        await db.prepare(
          `UPDATE orders SET external_order_id = ?, status = 'processing', updated_at = datetime('now') WHERE id = ?`
        ).run(String(apiRes.data.order), createdOrderId);
      } else {
        // Safely mark failed & atomically refund balance so user never loses money on failed provider API calls
        await runInTransaction(async () => {
          const orderRow = (await db
            .prepare('SELECT status, charge, order_number FROM orders WHERE id = ?')
            .get(createdOrderId)) as { status: string; charge: number; order_number: string };
          if (orderRow.status === 'pending') {
            const cur = (await db
              .prepare('SELECT balance FROM users WHERE id = ?')
              .get(user.id)) as { balance: number };
            const refunded = Math.round((cur.balance + orderRow.charge) * 10000) / 10000;
            await db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(refunded, user.id);
            await db.prepare(
              `UPDATE orders SET status = 'failed', provider_error = ?, updated_at = datetime('now') WHERE id = ?`
            ).run(apiRes.error || 'Provider rejected request', createdOrderId);
            await db.prepare(
              `INSERT INTO transactions (user_id, wallet_type, type, amount, balance_after, reference_id, description)
               VALUES (?, 'balance', 'order_refund', ?, ?, ?, ?)`
            ).run(
              user.id,
              orderRow.charge,
              refunded,
              orderRow.order_number,
              `Automatic refund for failed provider submission (${orderRow.order_number})`
            );
          }
        });
      }
    }

    const finalOrder = await db
      .prepare(
        `SELECT o.*, s.name as service_name, s.platform
         FROM orders o JOIN services s ON s.id = o.service_id WHERE o.id = ?`
      )
      .get(createdOrderId);

    res.status(201).json({ order: finalOrder, user: (await getUserById(user.id)) });
  });

  app.get('/api/orders', requireAuth, async (req: AuthedRequest, res) => {
    const orders = await db
      .prepare(
        `SELECT o.*, s.name as service_name, s.name_ar, s.name_fr, s.platform, s.category
         FROM orders o JOIN services s ON s.id = o.service_id
         WHERE o.user_id = ? ORDER BY o.id DESC`
      )
      .all(req.user!.id);
    res.json({ orders });
  });

  app.get('/api/orders/:id', requireAuth, async (req: AuthedRequest, res) => {
    const order = await db
      .prepare(
        `SELECT o.*, s.name as service_name, s.name_ar, s.name_fr, s.platform, s.category, s.estimated_time
         FROM orders o JOIN services s ON s.id = o.service_id
         WHERE o.id = ? AND (o.user_id = ? OR ? = 'admin')`
      )
      .get(Number(req.params.id), req.user!.id, req.user!.role);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order });
  });

  app.post('/api/orders/:id/sync', requireAuth, async (req: AuthedRequest, res) => {
    const order = (await db
      .prepare(
        `SELECT * FROM orders WHERE id = ? AND (user_id = ? OR ? = 'admin')`
      )
      .get(Number(req.params.id), req.user!.id, req.user!.role)) as
      | {
          id: number;
          user_id: number;
          order_number: string;
          provider_id: number | null;
          external_order_id: string | null;
          charge: number;
          quantity: number;
          status: string;
        }
      | undefined;

    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (!order.provider_id || !order.external_order_id) {
      res.json({ order, synced: false, message: 'Order is managed internally.' });
      return;
    }
    const provider = (await db
      .prepare('SELECT * FROM api_providers WHERE id = ?')
      .get(order.provider_id)) as ApiProviderRow | undefined;
    if (!provider) {
      res.status(404).json({ error: 'Assigned provider not found.' });
      return;
    }

    const apiRes = await callSmmProviderApi(
      provider,
      'status',
      { order: order.external_order_id },
      order.id
    );
    if (!apiRes.ok || !apiRes.data || Array.isArray(apiRes.data)) {
      res.status(502).json({ error: apiRes.error || 'Unable to sync status from provider.' });
      return;
    }

    const mappedStatus = mapProviderOrderStatus(String(apiRes.data.status || ''));
    const startCount =
      apiRes.data.start_count != null ? Number(apiRes.data.start_count) : null;
    const remains = apiRes.data.remains != null ? Number(apiRes.data.remains) : null;

    await applyProviderStatus(order.id, mappedStatus, startCount, remains);

    const updated = await db
      .prepare(
        `SELECT o.*, s.name as service_name, s.platform FROM orders o JOIN services s ON s.id = o.service_id WHERE o.id = ?`
      )
      .get(order.id);
    res.json({ order: updated, synced: true });
  });

  // ------------------------------------------------------------------
  // DEPOSITS (Cash Plus, Bank Transfer, USDT TRC20 — NEVER OPay)
  // ------------------------------------------------------------------
  app.get('/api/deposits', requireAuth, async (req: AuthedRequest, res) => {
    const deposits = await db
      .prepare('SELECT * FROM deposits WHERE user_id = ? ORDER BY id DESC')
      .all(req.user!.id);
    res.json({ deposits });
  });

  app.post('/api/deposits', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.user!;
    const { methodKey, amountUsd, originalAmount, originalCurrency, txid, receiptImage } =
      req.body as {
        methodKey?: string;
        amountUsd?: number;
        originalAmount?: number;
        originalCurrency?: string;
        txid?: string;
        receiptImage?: string;
      };

    if (!methodKey || methodKey.toLowerCase().includes('opay')) {
      res.status(400).json({ error: 'Selected payment method is not supported.' });
      return;
    }

    const pm = (await db
      .prepare('SELECT * FROM payment_methods WHERE method_key = ? AND is_active = 1')
      .get(methodKey)) as { method_key: string; name: string; requires_txid?: number } | undefined;
    if (!pm) {
      res.status(400).json({ error: 'This payment method is currently disabled.' });
      return;
    }

    const usd = Number(amountUsd);
    if (!Number.isFinite(usd) || usd < 1 || usd > 50000) {
      res.status(400).json({ error: 'Deposit amount must be between $1 and $50,000.' });
      return;
    }

    const needsTxid = methodKey === 'usdt_trc20' || Number(pm.requires_txid) === 1;
    if (needsTxid && (!txid || txid.trim().length < 8)) {
      res.status(400).json({
        error:
          methodKey === 'usdt_trc20'
            ? 'A valid TRON (TRC20) TXID is required for USDT deposits.'
            : 'A valid transaction reference / TXID is required for this payment method.',
      });
      return;
    }

    if (!receiptImage || !receiptImage.startsWith('/uploads/')) {
      res.status(400).json({
        error: 'Please upload your payment receipt screenshot before submitting.',
      });
      return;
    }

    const depositCode = generateCode('DEP');
    const roundedUsd = Math.round(usd * 100) / 100;

    const created = await runInTransaction(async () => {
      const depRes = await db
        .prepare(
          `INSERT INTO deposits (
            deposit_code, user_id, method_key, amount_usd, original_amount,
            original_currency, txid, receipt_image, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
        )
        .run(
          depositCode,
          user.id,
          methodKey,
          roundedUsd,
          Number(originalAmount || roundedUsd),
          (originalCurrency || 'USD').toUpperCase(),
          txid ? txid.trim() : null,
          receiptImage
        );
      const depositId = Number(depRes.lastInsertRowid);

      // Automatically create a support ticket for Cash Plus (and link it cleanly)
      let ticketId: number | null = null;
      if (methodKey === 'cash_plus') {
        const ticketNumber = generateCode('TKT');
        const tRes = await db
          .prepare(
            `INSERT INTO tickets (ticket_number, user_id, category, subject, status, deposit_id)
             VALUES (?, ?, 'Payment & Deposit', ?, 'open', ?)`
          )
          .run(
            ticketNumber,
            user.id,
            `Cash Plus Deposit Verification (${depositCode} — $${roundedUsd.toFixed(2)})`,
            depositId
          );
        ticketId = Number(tRes.lastInsertRowid);
        await db.prepare(
          `INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, message, attachment_url)
           VALUES (?, ?, 'user', ?, ?)`
        ).run(
          ticketId,
          user.id,
          `Cash Plus deposit request submitted for $${roundedUsd.toFixed(2)} USD (${Number(originalAmount || roundedUsd)} ${originalCurrency || 'USD'}). Please verify the attached receipt.`,
          receiptImage
        );
        await db.prepare('UPDATE deposits SET ticket_id = ? WHERE id = ?').run(
          ticketId,
          depositId
        );
      }

      return await db.prepare('SELECT * FROM deposits WHERE id = ?').get(depositId);
    });

    res.status(201).json({ deposit: created });
  });

  // ------------------------------------------------------------------
  // REFERRALS, TICKETS, NOTIFICATIONS, TRANSACTIONS
  // ------------------------------------------------------------------
  app.get('/api/referrals', requireAuth, async (req: AuthedRequest, res) => {
    const uid = req.user!.id;
    const commissionPct = Number((await getSetting('referral_commission_pct', '20')));
    const minDeposit = Number((await getSetting('referral_min_deposit_usd', '10')));
    const enabled = (await getSetting('referral_enabled', 'true')) === 'true';

    const invited = await db
      .prepare(
        `SELECT u.id, u.username, u.created_at,
                (SELECT COUNT(*) FROM deposits d WHERE d.user_id = u.id AND d.status = 'approved' AND d.amount_usd >= ?) as qualifying_deposits,
                (SELECT COALESCE(SUM(rc.commission_amount), 0) FROM referral_commissions rc WHERE rc.referred_user_id = u.id AND rc.referrer_id = ?) as earned_from_user
         FROM users u WHERE u.referred_by = ? ORDER BY u.id DESC`
      )
      .all(minDeposit, uid, uid);

    const commissions = await db
      .prepare(
        `SELECT rc.*, u.username as referred_username, d.deposit_code
         FROM referral_commissions rc
         JOIN users u ON u.id = rc.referred_user_id
         JOIN deposits d ON d.id = rc.deposit_id
         WHERE rc.referrer_id = ? ORDER BY rc.id DESC`
      )
      .all(uid);

    res.json({
      enabled,
      commissionPct,
      minDepositUsd: minDeposit,
      referralCode: req.user!.referral_code,
      totalInvited: invited.length,
      depositedFriends: invited.filter(
        (i: unknown) => (i as { qualifying_deposits: number }).qualifying_deposits > 0
      ).length,
      totalEarnings: req.user!.referral_earnings,
      invited,
      commissions,
    });
  });

  app.get('/api/tickets', requireAuth, async (req: AuthedRequest, res) => {
    const tickets = await db
      .prepare('SELECT * FROM tickets WHERE user_id = ? ORDER BY updated_at DESC, id DESC')
      .all(req.user!.id);
    res.json({ tickets });
  });

  app.get('/api/tickets/:id', requireAuth, async (req: AuthedRequest, res) => {
    const ticket = await db
      .prepare(
        `SELECT t.*, u.username FROM tickets t JOIN users u ON u.id = t.user_id
         WHERE t.id = ? AND (t.user_id = ? OR ? = 'admin')`
      )
      .get(Number(req.params.id), req.user!.id, req.user!.role);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    const messages = await db
      .prepare(
        `SELECT m.*, u.username as sender_username, u.avatar_url as sender_avatar
         FROM ticket_messages m JOIN users u ON u.id = m.sender_id
         WHERE m.ticket_id = ? ORDER BY m.id ASC`
      )
      .all(Number(req.params.id));
    res.json({ ticket, messages });
  });

  app.post('/api/tickets', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.user!;
    const { category, subject, message, attachmentUrl } = req.body as {
      category?: string;
      subject?: string;
      message?: string;
      attachmentUrl?: string;
    };
    if (!subject || !subject.trim() || !message || !message.trim()) {
      res.status(400).json({ error: 'Subject and message are required.' });
      return;
    }
    const safeAttach =
      attachmentUrl && attachmentUrl.startsWith('/uploads/') ? attachmentUrl : null;
    const ticketNumber = generateCode('TKT');

    const created = await runInTransaction(async () => {
      const tRes = await db
        .prepare(
          `INSERT INTO tickets (ticket_number, user_id, category, subject, status)
           VALUES (?, ?, ?, ?, 'open')`
        )
        .run(ticketNumber, user.id, (category || 'General Support').trim(), subject.trim());
      const tid = Number(tRes.lastInsertRowid);
      await db.prepare(
        `INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, message, attachment_url)
         VALUES (?, ?, 'user', ?, ?)`
      ).run(tid, user.id, message.trim(), safeAttach);
      return await db.prepare('SELECT * FROM tickets WHERE id = ?').get(tid);
    });
    res.status(201).json({ ticket: created });
  });

  app.post('/api/tickets/:id/reply', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.user!;
    const ticketId = Number(req.params.id);
    const ticket = (await db
      .prepare('SELECT * FROM tickets WHERE id = ? AND user_id = ?')
      .get(ticketId, user.id)) as { id: number; status: string } | undefined;
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    const { message, attachmentUrl } = req.body as {
      message?: string;
      attachmentUrl?: string;
    };
    if (!message || !message.trim()) {
      res.status(400).json({ error: 'Reply message cannot be empty.' });
      return;
    }
    const safeAttach =
      attachmentUrl && attachmentUrl.startsWith('/uploads/') ? attachmentUrl : null;

    await db.prepare(
      `INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, message, attachment_url)
       VALUES (?, ?, 'user', ?, ?)`
    ).run(ticketId, user.id, message.trim(), safeAttach);
    await db.prepare(
      `UPDATE tickets SET status = 'open', updated_at = datetime('now') WHERE id = ?`
    ).run(ticketId);

    res.status(201).json({ ok: true });
  });

  app.get('/api/notifications', requireAuth, async (req: AuthedRequest, res) => {
    const uid = req.user!.id;
    const notifications = await db
      .prepare(
        `SELECT n.*, CASE WHEN nr.user_id IS NOT NULL THEN 1 ELSE 0 END as is_read
         FROM notifications n
         LEFT JOIN notification_reads nr ON nr.notification_id = n.id AND nr.user_id = ?
         WHERE n.target_user_id IS NULL OR n.target_user_id = ?
         ORDER BY n.id DESC LIMIT 50`
      )
      .all(uid, uid);
    res.json({ notifications });
  });

  app.post('/api/notifications/:id/read', requireAuth, async (req: AuthedRequest, res) => {
    await db.prepare(
      'INSERT OR IGNORE INTO notification_reads (notification_id, user_id) VALUES (?, ?)'
    ).run(Number(req.params.id), req.user!.id);
    res.json({ ok: true });
  });

  app.post('/api/notifications/read-all', requireAuth, async (req: AuthedRequest, res) => {
    const uid = req.user!.id;
    await db.prepare(
      `INSERT OR IGNORE INTO notification_reads (notification_id, user_id)
       SELECT id, ? FROM notifications WHERE target_user_id IS NULL OR target_user_id = ?`
    ).run(uid, uid);
    res.json({ ok: true });
  });

  app.get('/api/transactions', requireAuth, async (req: AuthedRequest, res) => {
    const transactions = await db
      .prepare('SELECT * FROM transactions WHERE user_id = ? ORDER BY id DESC LIMIT 100')
      .all(req.user!.id);
    res.json({ transactions });
  });

  // ------------------------------------------------------------------
  // ADMIN ROUTES (Strict Admin RBAC)
  // ------------------------------------------------------------------
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    const totalUsers = (
      (await db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'user'").get()) as {
        c: number;
      }
    ).c;
    const totalOrders = (
      (await db.prepare('SELECT COUNT(*) as c FROM orders').get()) as { c: number }
    ).c;
    const pendingDeposits = (
      (await db.prepare("SELECT COUNT(*) as c FROM deposits WHERE status = 'pending'").get()) as {
        c: number;
      }
    ).c;
    const openTickets = (
      (await db.prepare("SELECT COUNT(*) as c FROM tickets WHERE status != 'closed'").get()) as {
        c: number;
      }
    ).c;
    const totalDepositVolume = (
      (await db
        .prepare("SELECT COALESCE(SUM(amount_usd), 0) as s FROM deposits WHERE status = 'approved'")
        .get()) as { s: number }
    ).s;
    const totalOrderVolume = (
      (await db
        .prepare(
          "SELECT COALESCE(SUM(charge), 0) as s FROM orders WHERE status NOT IN ('cancelled','failed')"
        )
        .get()) as { s: number }
    ).s;
    const totalReferralCommissions = (
      (await db.prepare('SELECT COALESCE(SUM(commission_amount), 0) as s FROM referral_commissions').get()) as {
        s: number;
      }
    ).s;
    const activeProviders = (
      (await db.prepare('SELECT COUNT(*) as c FROM api_providers WHERE is_active = 1').get()) as {
        c: number;
      }
    ).c;
    const activeServices = (
      (await db.prepare('SELECT COUNT(*) as c FROM services WHERE is_active = 1').get()) as {
        c: number;
      }
    ).c;

    res.json({
      stats: {
        totalUsers,
        totalOrders,
        pendingDeposits,
        openTickets,
        totalDepositVolume,
        totalOrderVolume,
        totalReferralCommissions,
        activeProviders,
        activeServices,
      },
    });
  });

  // Users Management
  app.get('/api/admin/users', requireAdmin, async (_req, res) => {
    const users = await db
      .prepare(
        `SELECT id, username, email, role, avatar_url, balance, referral_earnings,
                referral_code, referred_by, status, preferred_lang, preferred_currency,
                referral_flagged, created_at
         FROM users ORDER BY id DESC`
      )
      .all();
    res.json({ users });
  });

  app.patch('/api/admin/users/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const targetId = Number(req.params.id);
    const target = await getUserById(targetId);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const { status, role, balanceDelta, reason } = req.body as {
      status?: 'active' | 'suspended';
      role?: 'user' | 'admin';
      balanceDelta?: number;
      reason?: string;
    };

    await runInTransaction(async () => {
      if (status && (status === 'active' || status === 'suspended')) {
        if (targetId === req.user!.id && status === 'suspended') {
          throw new Error('CANNOT_SUSPEND_SELF');
        }
        await db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, targetId);
      }
      if (role && (role === 'user' || role === 'admin')) {
        if (targetId === req.user!.id && role !== 'admin') {
          throw new Error('CANNOT_DEMOTE_SELF');
        }
        await db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, targetId);
      }
      if (typeof balanceDelta === 'number' && Number.isFinite(balanceDelta) && balanceDelta !== 0) {
        const fresh = (await db
          .prepare('SELECT balance FROM users WHERE id = ?')
          .get(targetId)) as { balance: number };
        const nextBal = Math.max(0, Math.round((fresh.balance + balanceDelta) * 10000) / 10000);
        await db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(nextBal, targetId);
        await db.prepare(
          `INSERT INTO transactions (user_id, wallet_type, type, amount, balance_after, reference_id, description)
           VALUES (?, 'balance', 'admin_adjustment', ?, ?, ?, ?)`
        ).run(
          targetId,
          Math.round((nextBal - fresh.balance) * 10000) / 10000,
          nextBal,
          `ADM-${req.user!.id}`,
          reason?.trim() || 'Administrator balance adjustment'
        );
      }
      await logActivity(
        req.user!.id,
        req.user!.username,
        'USER_UPDATE',
        'user',
        targetId,
        `Updated user ${target.username}: ${JSON.stringify({ status, role, balanceDelta })}`
      );
    });

    res.json({ user: (await getUserById(targetId)) });
  });

  // Services Management
  app.get('/api/admin/services', requireAdmin, async (_req, res) => {
    const services = await db
      .prepare(
        `SELECT s.*, p.name as provider_name, p.is_active as provider_active
         FROM services s LEFT JOIN api_providers p ON p.id = s.provider_id
         ORDER BY s.sort_order ASC, s.id DESC`
      )
      .all();
    res.json({ services });
  });

  app.post('/api/admin/services', requireAdmin, async (req: AuthedRequest, res) => {
    const body = req.body as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const platform = String(body.platform || 'other').trim();
    const category = String(body.category || 'Followers').trim();
    if (!name) {
      res.status(400).json({ error: 'Service name is required.' });
      return;
    }
    const price = Number(body.price_per_1000 ?? 1);
    const minQty = Number(body.min_qty ?? 10);
    const maxQty = Number(body.max_qty ?? 100000);
    const providerId = body.provider_id ? Number(body.provider_id) : null;
    const extId = body.external_service_id ? String(body.external_service_id).trim() : null;

    const info = await db
      .prepare(
        `INSERT INTO services (
          platform, category, name, name_ar, name_fr,
          description, description_ar, description_fr,
          price_per_1000, min_qty, max_qty, estimated_time,
          image_url, provider_id, external_service_id, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        platform,
        category,
        name,
        String(body.name_ar || name),
        String(body.name_fr || name),
        String(body.description || ''),
        String(body.description_ar || body.description || ''),
        String(body.description_fr || body.description || ''),
        price,
        minQty,
        maxQty,
        String(body.estimated_time || '1-6 hours'),
        body.image_url ? String(body.image_url) : null,
        providerId,
        extId,
        body.is_active === false || body.is_active === 0 ? 0 : 1
      );
    const newId = Number(info.lastInsertRowid);
    await logActivity(req.user!.id, req.user!.username, 'SERVICE_CREATE', 'service', newId, `Created service "${name}"`);
    res.status(201).json({ service: (await db.prepare('SELECT * FROM services WHERE id = ?').get(newId)) });
  });

  app.patch('/api/admin/services/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const existing = (await db.prepare('SELECT * FROM services WHERE id = ?').get(id)) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const b = req.body as Record<string, unknown>;
    await db.prepare(
      `UPDATE services SET
        platform = ?, category = ?, name = ?, name_ar = ?, name_fr = ?,
        description = ?, description_ar = ?, description_fr = ?,
        price_per_1000 = ?, min_qty = ?, max_qty = ?, estimated_time = ?,
        image_url = ?, provider_id = ?, external_service_id = ?, is_active = ?
       WHERE id = ?`
    ).run(
      String(b.platform ?? existing.platform),
      String(b.category ?? existing.category),
      String(b.name ?? existing.name),
      String(b.name_ar ?? existing.name_ar),
      String(b.name_fr ?? existing.name_fr),
      String(b.description ?? existing.description),
      String(b.description_ar ?? existing.description_ar),
      String(b.description_fr ?? existing.description_fr),
      Number(b.price_per_1000 != null ? b.price_per_1000 : existing.price_per_1000),
      Number(b.min_qty != null ? b.min_qty : existing.min_qty),
      Number(b.max_qty != null ? b.max_qty : existing.max_qty),
      String(b.estimated_time ?? existing.estimated_time),
      b.image_url !== undefined
        ? b.image_url
          ? String(b.image_url)
          : null
        : (existing.image_url as string | null),
      b.provider_id !== undefined
        ? b.provider_id
          ? Number(b.provider_id)
          : null
        : (existing.provider_id as number | null),
      b.external_service_id !== undefined
        ? b.external_service_id
          ? String(b.external_service_id)
          : null
        : (existing.external_service_id as string | null),
      b.is_active !== undefined ? (b.is_active ? 1 : 0) : Number(existing.is_active),
      id
    );
    await logActivity(
      req.user!.id,
      req.user!.username,
      'SERVICE_UPDATE',
      'service',
      id,
      `Updated service #${id}`
    );
    res.json({ service: (await db.prepare('SELECT * FROM services WHERE id = ?').get(id)) });
  });

  app.delete('/api/admin/services/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const orderRefs = (
      (await db.prepare('SELECT COUNT(*) as c FROM orders WHERE service_id = ?').get(id)) as {
        c: number;
      }
    ).c;
    if (orderRefs > 0) {
      // Soft-deactivate when historical orders reference the service so DB integrity is never broken
      await db.prepare('UPDATE services SET is_active = 0 WHERE id = ?').run(id);
      await logActivity(
        req.user!.id,
        req.user!.username,
        'SERVICE_ARCHIVE',
        'service',
        id,
        `Deactivated service #${id} (preserved ${orderRefs} historical orders)`
      );
      res.json({ ok: true, archived: true });
      return;
    }
    await db.prepare('DELETE FROM services WHERE id = ?').run(id);
    await logActivity(req.user!.id, req.user!.username, 'SERVICE_DELETE', 'service', id, `Deleted service #${id}`);
    res.json({ ok: true });
  });

  // API Providers Management
  app.get('/api/admin/providers', requireAdmin, async (_req, res) => {
    const rows = (await db
      .prepare('SELECT * FROM api_providers ORDER BY id DESC')
      .all()) as Array<ApiProviderRow & Record<string, unknown>>;
    const providers = await Promise.all(rows.map(async (p) => {
      const successCount = (
        (await db
          .prepare('SELECT COUNT(*) as c FROM provider_logs WHERE provider_id = ? AND success = 1')
          .get(p.id)) as { c: number }
      ).c;
      const failCount = (
        (await db
          .prepare('SELECT COUNT(*) as c FROM provider_logs WHERE provider_id = ? AND success = 0')
          .get(p.id)) as { c: number }
      ).c;
      const ordersCount = (
        (await db
          .prepare('SELECT COUNT(*) as c FROM orders WHERE provider_id = ?')
          .get(p.id)) as { c: number }
      ).c;
      return {
        ...p,
        api_key: maskApiKey(p.api_key),
        success_count: successCount,
        fail_count: failCount,
        orders_count: ordersCount,
      };
    }));
    res.json({ providers });
  });

  app.post('/api/admin/providers', requireAdmin, async (req: AuthedRequest, res) => {
    const { name, apiUrl, apiKey } = req.body as {
      name?: string;
      apiUrl?: string;
      apiKey?: string;
    };
    if (!name?.trim() || !apiUrl?.trim() || !apiKey?.trim()) {
      res.status(400).json({ error: 'Provider name, API URL, and API key are required.' });
      return;
    }
    const urlCheck = validateExternalProviderUrl(apiUrl);
    if (!urlCheck.valid) {
      res.status(400).json({ error: urlCheck.error });
      return;
    }
    const info = await db
      .prepare(
        `INSERT INTO api_providers (name, api_url, api_key, is_active) VALUES (?, ?, ?, 1)`
      )
      .run(name.trim(), apiUrl.trim(), apiKey.trim());
    const newId = Number(info.lastInsertRowid);
    await logActivity(req.user!.id, req.user!.username, 'PROVIDER_CREATE', 'provider', newId, `Added provider "${name.trim()}"`);
    res.status(201).json({ id: newId });
  });

  app.patch('/api/admin/providers/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const existing = (await db.prepare('SELECT * FROM api_providers WHERE id = ?').get(id)) as
      | ApiProviderRow
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Provider not found.' });
      return;
    }
    const { name, apiUrl, apiKey } = req.body as {
      name?: string;
      apiUrl?: string;
      apiKey?: string;
    };
    const nextUrl = apiUrl?.trim() || existing.api_url;
    const urlCheck = validateExternalProviderUrl(nextUrl);
    if (!urlCheck.valid) {
      res.status(400).json({ error: urlCheck.error });
      return;
    }
    const nextKey =
      apiKey && !apiKey.includes('••••') ? apiKey.trim() : existing.api_key;
    await db.prepare('UPDATE api_providers SET name = ?, api_url = ?, api_key = ? WHERE id = ?').run(
      name?.trim() || existing.name,
      nextUrl,
      nextKey,
      id
    );
    await logActivity(req.user!.id, req.user!.username, 'PROVIDER_UPDATE', 'provider', id, `Updated provider #${id}`);
    res.json({ ok: true });
  });

  app.patch('/api/admin/providers/:id/toggle', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const existing = (await db.prepare('SELECT id, name, is_active FROM api_providers WHERE id = ?').get(id)) as
      | { id: number; name: string; is_active: number }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Provider not found.' });
      return;
    }
    const next = existing.is_active === 1 ? 0 : 1;
    await db.prepare('UPDATE api_providers SET is_active = ? WHERE id = ?').run(next, id);
    await logActivity(
      req.user!.id,
      req.user!.username,
      'PROVIDER_TOGGLE',
      'provider',
      id,
      `${next ? 'Activated' : 'Deactivated'} provider "${existing.name}"`
    );
    res.json({ is_active: next });
  });

  app.post('/api/admin/providers/:id/test', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const provider = (await db.prepare('SELECT * FROM api_providers WHERE id = ?').get(id)) as
      | ApiProviderRow
      | undefined;
    if (!provider) {
      res.status(404).json({ error: 'Provider not found.' });
      return;
    }
    const result = await callSmmProviderApi(provider, 'balance');
    if (result.ok && result.data && !Array.isArray(result.data)) {
      const bal = result.data.balance != null ? Number(result.data.balance) : null;
      const cur = result.data.currency ? String(result.data.currency) : 'USD';
      await db.prepare(
        `UPDATE api_providers SET last_status = 'connected', last_balance = ?, last_currency = ?, last_error = NULL, last_checked_at = datetime('now') WHERE id = ?`
      ).run(bal, cur, id);
      res.json({ connected: true, balance: bal, currency: cur });
      return;
    }
    await db.prepare(
      `UPDATE api_providers SET last_status = 'error', last_error = ?, last_checked_at = datetime('now') WHERE id = ?`
    ).run(result.error || 'Connection failed', id);
    res.status(502).json({ connected: false, error: result.error });
  });

  app.post('/api/admin/providers/:id/services', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const provider = (await db.prepare('SELECT * FROM api_providers WHERE id = ?').get(id)) as
      | ApiProviderRow
      | undefined;
    if (!provider) {
      res.status(404).json({ error: 'Provider not found.' });
      return;
    }
    const result = await callSmmProviderApi(provider, 'services');
    if (!result.ok || !Array.isArray(result.data)) {
      res.status(502).json({ error: result.error || 'Unable to fetch provider service catalog.' });
      return;
    }
    res.json({ services: result.data });
  });

  app.get('/api/admin/providers/:id/logs', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const logs = await db
      .prepare('SELECT * FROM provider_logs WHERE provider_id = ? ORDER BY id DESC LIMIT 50')
      .all(id);
    const orders = await db
      .prepare(
        `SELECT o.*, u.username, s.name as service_name
         FROM orders o
         JOIN users u ON u.id = o.user_id
         JOIN services s ON s.id = o.service_id
         WHERE o.provider_id = ? ORDER BY o.id DESC LIMIT 50`
      )
      .all(id);
    res.json({ logs, orders });
  });

  // Admin Orders Management
  app.get('/api/admin/orders', requireAdmin, async (req, res) => {
    const qRaw = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const statusRaw = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const clauses: string[] = [];
    const params: Array<string> = [];

    if (statusRaw && statusRaw !== 'all') {
      clauses.push('o.status = ?');
      params.push(statusRaw);
    }
    if (qRaw) {
      const like = `%${qRaw}%`;
      clauses.push(
        `(o.order_number LIKE ? OR COALESCE(o.tracking_number, '') LIKE ? OR COALESCE(o.external_order_id, '') LIKE ? OR o.link LIKE ? OR u.username LIKE ? OR u.email LIKE ? OR s.name LIKE ? OR s.name_ar LIKE ? OR s.name_fr LIKE ?)`
      );
      params.push(like, like, like, like, like, like, like, like, like);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const orders = await db
      .prepare(
        `SELECT o.*, u.username, u.email, s.name as service_name, s.name_ar, s.name_fr, s.platform, s.estimated_time, p.name as provider_name
         FROM orders o
         JOIN users u ON u.id = o.user_id
         JOIN services s ON s.id = o.service_id
         LEFT JOIN api_providers p ON p.id = o.provider_id
         ${whereSql}
         ORDER BY o.id DESC LIMIT 500`
      )
      .all(...params);
    res.json({ orders });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const order = (await db.prepare('SELECT * FROM orders WHERE id = ?').get(id)) as
      | {
          id: number;
          user_id: number;
          charge: number;
          status: string;
          order_number: string;
          tracking_number: string | null;
          tracking_note: string | null;
          start_count: number | null;
          remains: number | null;
        }
      | undefined;
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const { status, tracking_number, tracking_note, start_count, remains } = req.body as {
      status?: string;
      tracking_number?: string;
      tracking_note?: string;
      start_count?: number | null;
      remains?: number | null;
    };
    const allowed = ['pending', 'processing', 'in_progress', 'completed', 'partial', 'cancelled', 'failed'];
    const nextStatus = status !== undefined ? status : order.status;
    if (!allowed.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }

    const nextTracking =
      tracking_number !== undefined
        ? tracking_number.trim().slice(0, 80) || order.tracking_number
        : order.tracking_number;
    const nextNote =
      tracking_note !== undefined ? tracking_note.trim().slice(0, 500) || null : order.tracking_note;
    const nextStartCount =
      start_count !== undefined
        ? start_count === null || start_count === ('' as unknown)
          ? null
          : Math.max(0, Math.floor(Number(start_count)))
        : order.start_count;
    const nextRemains =
      remains !== undefined
        ? remains === null || remains === ('' as unknown)
          ? null
          : Math.max(0, Math.floor(Number(remains)))
        : order.remains;

    if (
      (nextStartCount !== null && !Number.isFinite(nextStartCount)) ||
      (nextRemains !== null && !Number.isFinite(nextRemains))
    ) {
      res.status(400).json({ error: 'Start count and remains must be valid numbers.' });
      return;
    }

    await runInTransaction(async () => {
      const live = (await db.prepare('SELECT status FROM orders WHERE id = ?').get(id)) as {
        status: string;
      };
      const wasRefunded = live.status === 'cancelled' || live.status === 'failed';
      const willBeRefunded = nextStatus === 'cancelled' || nextStatus === 'failed';
      if (wasRefunded && !willBeRefunded) {
        throw new Error('ORDER_ALREADY_REFUNDED');
      }
      if (willBeRefunded && !wasRefunded) {
        const u = (await db
          .prepare('SELECT balance FROM users WHERE id = ?')
          .get(order.user_id)) as { balance: number };
        const refunded = Math.round((u.balance + order.charge) * 10000) / 10000;
        await db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(refunded, order.user_id);
        await db.prepare(
          `INSERT INTO transactions (user_id, wallet_type, type, amount, balance_after, reference_id, description)
           VALUES (?, 'balance', 'order_refund', ?, ?, ?, ?)`
        ).run(
          order.user_id,
          order.charge,
          refunded,
          order.order_number,
          `Admin cancelled order ${order.order_number}`
        );
      }
      await db.prepare(
        `UPDATE orders
         SET status = ?, tracking_number = ?, tracking_note = ?, start_count = ?, remains = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(nextStatus, nextTracking, nextNote, nextStartCount, nextRemains, id);
      await logActivity(
        req.user!.id,
        req.user!.username,
        'ORDER_STATUS',
        'order',
        id,
        `Updated order ${order.order_number} (${nextTracking || 'no tracking'}) -> ${nextStatus}`
      );
    });
    const updatedOrder = await db
      .prepare(
        `SELECT o.*, u.username, u.email, s.name as service_name, s.name_ar, s.name_fr, s.platform, s.estimated_time, p.name as provider_name
         FROM orders o
         JOIN users u ON u.id = o.user_id
         JOIN services s ON s.id = o.service_id
         LEFT JOIN api_providers p ON p.id = o.provider_id
         WHERE o.id = ?`
      )
      .get(id);
    res.json({ ok: true, order: updatedOrder });
  });

  app.post('/api/admin/orders/sync-all', requireAdmin, async (_req, res) => {
    const activeOrders = (await db
      .prepare(
        `SELECT o.id, o.provider_id, o.external_order_id, o.user_id, o.charge, o.status, o.order_number
         FROM orders o
         JOIN api_providers p ON p.id = o.provider_id
         WHERE o.external_order_id IS NOT NULL
           AND o.status IN ('pending', 'processing', 'in_progress')
           AND p.is_active = 1
         LIMIT 40`
      )
      .all()) as Array<{
      id: number;
      provider_id: number;
      external_order_id: string;
      user_id: number;
      charge: number;
      status: string;
      order_number: string;
    }>;

    let syncedCount = 0;
    for (const o of activeOrders) {
      const provider = (await db
        .prepare('SELECT * FROM api_providers WHERE id = ?')
        .get(o.provider_id)) as ApiProviderRow | undefined;
      if (!provider) continue;
      const r = await callSmmProviderApi(provider, 'status', { order: o.external_order_id }, o.id);
      if (r.ok && r.data && !Array.isArray(r.data)) {
        const mapped = mapProviderOrderStatus(String(r.data.status || ''));
        await applyProviderStatus(
          o.id,
          mapped,
          r.data.start_count != null ? Number(r.data.start_count) : null,
          r.data.remains != null ? Number(r.data.remains) : null
        );
        syncedCount++;
      }
    }
    res.json({ checked: activeOrders.length, synced: syncedCount });
  });

  // Deposits Management (Atomic Approval + 20% Referral Commission)
  app.get('/api/admin/deposits', requireAdmin, async (_req, res) => {
    const deposits = await db
      .prepare(
        `SELECT d.*, u.username, u.email
         FROM deposits d JOIN users u ON u.id = d.user_id
         ORDER BY CASE WHEN d.status = 'pending' THEN 0 ELSE 1 END, d.id DESC`
      )
      .all();
    res.json({ deposits });
  });

  app.post('/api/admin/deposits/:id/approve', requireAdmin, async (req: AuthedRequest, res) => {
    const depositId = Number(req.params.id);
    const { adminNote } = req.body as { adminNote?: string };

    const result = await runInTransaction(async () => {
      const dep = (await db
        .prepare('SELECT * FROM deposits WHERE id = ?')
        .get(depositId)) as
        | {
            id: number;
            deposit_code: string;
            user_id: number;
            method_key: string;
            amount_usd: number;
            status: string;
            ticket_id: number | null;
          }
        | undefined;
      if (!dep) throw new Error('NOT_FOUND');
      if (dep.status !== 'pending') throw new Error('ALREADY_REVIEWED');

      const depositor = (await db
        .prepare(
          'SELECT id, username, balance, referred_by, referral_flagged FROM users WHERE id = ?'
        )
        .get(dep.user_id)) as {
        id: number;
        username: string;
        balance: number;
        referred_by: number | null;
        referral_flagged: number;
      };

      const nextBalance =
        Math.round((depositor.balance + dep.amount_usd) * 10000) / 10000;
      await db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(
        nextBalance,
        depositor.id
      );

      await db.prepare(
        `UPDATE deposits SET status = 'approved', admin_note = ?, reviewed_by = ?, reviewed_at = datetime('now') WHERE id = ?`
      ).run(adminNote?.trim() || 'Approved by administrator', req.user!.id, dep.id);

      await db.prepare(
        `INSERT INTO transactions (user_id, wallet_type, type, amount, balance_after, reference_id, description)
         VALUES (?, 'balance', 'deposit_approved', ?, ?, ?, ?)`
      ).run(
        depositor.id,
        dep.amount_usd,
        nextBalance,
        dep.deposit_code,
        `Deposit approved (${dep.method_key}) — ${dep.deposit_code}`
      );

      await db.prepare(
        `INSERT INTO notifications (target_user_id, type, title, content, created_by)
         VALUES (?, 'deposit', ?, ?, ?)`
      ).run(
        depositor.id,
        'Deposit Approved',
        `Your deposit ${dep.deposit_code} of $${dep.amount_usd.toFixed(2)} USD has been verified and added to your available balance.`,
        req.user!.id
      );

      if (dep.ticket_id) {
        await db.prepare(
          `INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, message)
           VALUES (?, ?, 'admin', ?)`
        ).run(
          dep.ticket_id,
          req.user!.id,
          `Your deposit ${dep.deposit_code} ($${dep.amount_usd.toFixed(2)}) has been verified and credited to your balance.`
        );
        await db.prepare(
          `UPDATE tickets SET status = 'closed', updated_at = datetime('now') WHERE id = ?`
        ).run(dep.ticket_id);
      }

      // 20% Referral Commission Logic (never credited twice due to UNIQUE(deposit_id) + check)
      let commissionCredited = 0;
      const refEnabled = (await getSetting('referral_enabled', 'true')) === 'true';
      const refPct = Number((await getSetting('referral_commission_pct', '20')));
      const minQualify = Number((await getSetting('referral_min_deposit_usd', '10')));

      if (depositor.referred_by && depositor.referral_flagged === 0) {
        const calc = calculateReferralCommissionUsd(
          dep.amount_usd,
          refPct,
          minQualify,
          refEnabled
        );
        const alreadyCredited = await db
          .prepare('SELECT id FROM referral_commissions WHERE deposit_id = ?')
          .get(dep.id);

        if (calc.eligible && calc.commissionUsd > 0 && !alreadyCredited) {
          const referrer = (await db
            .prepare('SELECT id, referral_earnings FROM users WHERE id = ?')
            .get(depositor.referred_by)) as
            | { id: number; referral_earnings: number }
            | undefined;
          if (referrer && referrer.id !== depositor.id) {
            const nextRefEarn =
              Math.round((referrer.referral_earnings + calc.commissionUsd) * 10000) /
              10000;
            await db.prepare('UPDATE users SET referral_earnings = ? WHERE id = ?').run(
              nextRefEarn,
              referrer.id
            );
            await db.prepare(
              `INSERT INTO referral_commissions (
                referrer_id, referred_user_id, deposit_id, deposit_amount,
                commission_rate, commission_amount, status
              ) VALUES (?, ?, ?, ?, ?, ?, 'credited')`
            ).run(
              referrer.id,
              depositor.id,
              dep.id,
              dep.amount_usd,
              refPct,
              calc.commissionUsd
            );
            await db.prepare(
              `INSERT INTO transactions (user_id, wallet_type, type, amount, balance_after, reference_id, description)
               VALUES (?, 'referral_earnings', 'referral_commission', ?, ?, ?, ?)`
            ).run(
              referrer.id,
              calc.commissionUsd,
              nextRefEarn,
              dep.deposit_code,
              `${refPct}% referral commission from ${depositor.username}'s deposit (${dep.deposit_code})`
            );
            await db.prepare(
              `INSERT INTO notifications (target_user_id, type, title, content, created_by)
               VALUES (?, 'referral', ?, ?, ?)`
            ).run(
              referrer.id,
              'Referral Commission Earned',
              `You earned $${calc.commissionUsd.toFixed(2)} USD (${refPct}% commission) from your invited friend ${depositor.username}'s verified deposit.`,
              req.user!.id
            );
            commissionCredited = calc.commissionUsd;
          }
        }
      }

      await logActivity(
        req.user!.id,
        req.user!.username,
        'DEPOSIT_APPROVE',
        'deposit',
        dep.id,
        `Approved deposit ${dep.deposit_code} ($${dep.amount_usd.toFixed(2)}) for ${depositor.username}${
          commissionCredited > 0 ? ` + $${commissionCredited.toFixed(2)} referral commission` : ''
        }`
      );

      return { dep, commissionCredited };
    });

    res.json({ ok: true, ...result });
  });

  app.post('/api/admin/deposits/:id/reject', requireAdmin, async (req: AuthedRequest, res) => {
    const depositId = Number(req.params.id);
    const { adminNote } = req.body as { adminNote?: string };

    await runInTransaction(async () => {
      const dep = (await db
        .prepare('SELECT * FROM deposits WHERE id = ?')
        .get(depositId)) as
        | { id: number; deposit_code: string; user_id: number; status: string; ticket_id: number | null }
        | undefined;
      if (!dep) throw new Error('NOT_FOUND');
      if (dep.status !== 'pending') throw new Error('ALREADY_REVIEWED');

      await db.prepare(
        `UPDATE deposits SET status = 'rejected', admin_note = ?, reviewed_by = ?, reviewed_at = datetime('now') WHERE id = ?`
      ).run(adminNote?.trim() || 'Rejected by administrator', req.user!.id, dep.id);

      await db.prepare(
        `INSERT INTO notifications (target_user_id, type, title, content, created_by)
         VALUES (?, 'deposit', ?, ?, ?)`
      ).run(
        dep.user_id,
        'Deposit Rejected',
        `Your deposit ${dep.deposit_code} could not be verified. Reason: ${adminNote?.trim() || 'Invalid or unverified payment proof'}.`,
        req.user!.id
      );

      if (dep.ticket_id) {
        await db.prepare(
          `INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, message)
           VALUES (?, ?, 'admin', ?)`
        ).run(
          dep.ticket_id,
          req.user!.id,
          `Deposit ${dep.deposit_code} was rejected. Reason: ${adminNote?.trim() || 'Unable to verify payment receipt'}.`
        );
      }

      await logActivity(
        req.user!.id,
        req.user!.username,
        'DEPOSIT_REJECT',
        'deposit',
        dep.id,
        `Rejected deposit ${dep.deposit_code}`
      );
    });

    res.json({ ok: true });
  });

  // Payment Methods Management
  app.get('/api/admin/payment-methods', requireAdmin, async (_req, res) => {
    const methods = await db
      .prepare('SELECT * FROM payment_methods ORDER BY sort_order ASC, id ASC')
      .all();
    res.json({ methods });
  });

  app.post('/api/admin/payment-methods', requireAdmin, async (req: AuthedRequest, res) => {
    const b = req.body as Record<string, unknown>;
    const name = String(b.name || '').trim();
    const accountNumber = String(b.account_number || '').trim();
    const rawKey = String(b.method_key || b.name || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40);

    if (!name) {
      res.status(400).json({ error: 'Payment method name is required.' });
      return;
    }
    if (!accountNumber) {
      res.status(400).json({ error: 'Account number, phone, RIB, or wallet is required.' });
      return;
    }
    if (!rawKey || rawKey.length < 2 || rawKey.includes('opay')) {
      res.status(400).json({ error: 'Invalid payment method identifier.' });
      return;
    }
    const existing = await db
      .prepare('SELECT id FROM payment_methods WHERE method_key = ?')
      .get(rawKey);
    if (existing) {
      res.status(409).json({ error: 'A payment method with this identifier already exists.' });
      return;
    }

    const safeLogo =
      b.logo_url && String(b.logo_url).startsWith('/uploads/')
        ? String(b.logo_url)
        : null;
    const requiresTxid = b.requires_txid ? 1 : 0;
    const showQr = b.show_qr ? 1 : 0;
    const isActive = b.is_active === false || b.is_active === 0 ? 0 : 1;

    const info = await db
      .prepare(
        `INSERT INTO payment_methods (
          method_key, name, name_ar, name_fr, beneficiary_name, account_number,
          network_or_bank, instructions, instructions_ar, instructions_fr,
          logo_url, requires_txid, show_qr, is_active, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 99)`
      )
      .run(
        rawKey,
        name,
        String(b.name_ar || '').trim() || name,
        String(b.name_fr || '').trim() || name,
        String(b.beneficiary_name || '').trim(),
        accountNumber,
        String(b.network_or_bank || '').trim(),
        String(b.instructions || '').trim(),
        String(b.instructions_ar || '').trim() || String(b.instructions || '').trim(),
        String(b.instructions_fr || '').trim() || String(b.instructions || '').trim(),
        safeLogo,
        requiresTxid,
        showQr,
        isActive
      );
    const newId = Number(info.lastInsertRowid);
    await logActivity(
      req.user!.id,
      req.user!.username,
      'PAYMENT_CREATE',
      'payment_method',
      newId,
      `Created payment method ${rawKey}`
    );
    res
      .status(201)
      .json({
        ok: true,
        method: (await db.prepare('SELECT * FROM payment_methods WHERE id = ?').get(newId)),
      });
  });

  app.patch('/api/admin/payment-methods/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const existing = (await db
      .prepare('SELECT * FROM payment_methods WHERE id = ?')
      .get(id)) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Payment method not found.' });
      return;
    }
    const b = req.body as Record<string, unknown>;
    const safeLogo =
      b.logo_url !== undefined
        ? b.logo_url && String(b.logo_url).startsWith('/uploads/')
          ? String(b.logo_url)
          : null
        : (existing.logo_url as string | null);

    await db.prepare(
      `UPDATE payment_methods SET
        name = ?, name_ar = ?, name_fr = ?,
        beneficiary_name = ?, account_number = ?, network_or_bank = ?,
        instructions = ?, instructions_ar = ?, instructions_fr = ?,
        logo_url = ?, requires_txid = ?, show_qr = ?,
        is_active = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      String(b.name ?? existing.name),
      String(b.name_ar ?? existing.name_ar),
      String(b.name_fr ?? existing.name_fr),
      String(b.beneficiary_name ?? existing.beneficiary_name),
      String(b.account_number ?? existing.account_number),
      String(b.network_or_bank ?? existing.network_or_bank),
      String(b.instructions ?? existing.instructions),
      String(b.instructions_ar ?? existing.instructions_ar),
      String(b.instructions_fr ?? existing.instructions_fr),
      safeLogo,
      b.requires_txid !== undefined
        ? b.requires_txid
          ? 1
          : 0
        : Number(existing.requires_txid ?? 0),
      b.show_qr !== undefined ? (b.show_qr ? 1 : 0) : Number(existing.show_qr ?? 0),
      b.is_active !== undefined ? (b.is_active ? 1 : 0) : Number(existing.is_active),
      id
    );
    await logActivity(
      req.user!.id,
      req.user!.username,
      'PAYMENT_UPDATE',
      'payment_method',
      id,
      `Updated payment method ${String(existing.method_key)}`
    );
    res.json({
      ok: true,
      method: (await db.prepare('SELECT * FROM payment_methods WHERE id = ?').get(id)),
    });
  });

  app.delete('/api/admin/payment-methods/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const existing = (await db
      .prepare('SELECT id, method_key FROM payment_methods WHERE id = ?')
      .get(id)) as { id: number; method_key: string } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Payment method not found.' });
      return;
    }
    await db.prepare('DELETE FROM payment_methods WHERE id = ?').run(id);
    await logActivity(
      req.user!.id,
      req.user!.username,
      'PAYMENT_DELETE',
      'payment_method',
      id,
      `Removed payment method ${existing.method_key}`
    );
    res.json({ ok: true });
  });

  // Referral Management
  app.get('/api/admin/referrals', requireAdmin, async (_req, res) => {
    const commissions = await db
      .prepare(
        `SELECT rc.*, r.username as referrer_username, u.username as referred_username, d.deposit_code
         FROM referral_commissions rc
         JOIN users r ON r.id = rc.referrer_id
         JOIN users u ON u.id = rc.referred_user_id
         JOIN deposits d ON d.id = rc.deposit_id
         ORDER BY rc.id DESC`
      )
      .all();
    res.json({
      settings: {
        enabled: (await getSetting('referral_enabled', 'true')) === 'true',
        commissionPct: Number((await getSetting('referral_commission_pct', '20'))),
        minDepositUsd: Number((await getSetting('referral_min_deposit_usd', '10'))),
      },
      commissions,
    });
  });

  app.patch('/api/admin/referrals/settings', requireAdmin, async (req: AuthedRequest, res) => {
    const { enabled, commissionPct, minDepositUsd } = req.body as {
      enabled?: boolean;
      commissionPct?: number;
      minDepositUsd?: number;
    };
    if (enabled !== undefined) await setSetting('referral_enabled', enabled ? 'true' : 'false');
    if (commissionPct !== undefined && commissionPct >= 0 && commissionPct <= 100) {
      await setSetting('referral_commission_pct', String(commissionPct));
    }
    if (minDepositUsd !== undefined && minDepositUsd >= 0) {
      await setSetting('referral_min_deposit_usd', String(minDepositUsd));
    }
    await logActivity(
      req.user!.id,
      req.user!.username,
      'REFERRAL_SETTINGS',
      'settings',
      'referral',
      `Updated referral settings (${JSON.stringify({ enabled, commissionPct, minDepositUsd })})`
    );
    res.json({ ok: true });
  });

  // Notifications Management
  app.get('/api/admin/notifications', requireAdmin, async (_req, res) => {
    const notifications = await db
      .prepare(
        `SELECT n.*, u.username as target_username
         FROM notifications n LEFT JOIN users u ON u.id = n.target_user_id
         ORDER BY n.id DESC`
      )
      .all();
    res.json({ notifications });
  });

  app.post('/api/admin/notifications', requireAdmin, async (req: AuthedRequest, res) => {
    const { targetUserId, type, title, content, imageUrl } = req.body as {
      targetUserId?: number | null;
      type?: string;
      title?: string;
      content?: string;
      imageUrl?: string | null;
    };
    if (!title?.trim() || !content?.trim()) {
      res.status(400).json({ error: 'Title and content are required.' });
      return;
    }
    const safeImg = imageUrl && imageUrl.startsWith('/uploads/') ? imageUrl : null;
    const info = await db
      .prepare(
        `INSERT INTO notifications (target_user_id, type, title, content, image_url, created_by)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        targetUserId ? Number(targetUserId) : null,
        type || 'news',
        title.trim(),
        content.trim(),
        safeImg,
        req.user!.id
      );
    await logActivity(req.user!.id, req.user!.username, 'NOTIFICATION_PUBLISH', 'notification', Number(info.lastInsertRowid), `Published "${title.trim()}"`);
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  });

  app.patch('/api/admin/notifications/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const { type, title, content, imageUrl } = req.body as {
      type?: string;
      title?: string;
      content?: string;
      imageUrl?: string | null;
    };
    await db.prepare(
      `UPDATE notifications SET type = COALESCE(?, type), title = COALESCE(?, title), content = COALESCE(?, content), image_url = CASE WHEN ? = 1 THEN ? ELSE image_url END WHERE id = ?`
    ).run(
      type || null,
      title?.trim() || null,
      content?.trim() || null,
      imageUrl !== undefined ? 1 : 0,
      imageUrl && imageUrl.startsWith('/uploads/') ? imageUrl : null,
      id
    );
    await logActivity(req.user!.id, req.user!.username, 'NOTIFICATION_EDIT', 'notification', id, `Edited notification #${id}`);
    res.json({ ok: true });
  });

  app.delete('/api/admin/notifications/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    await db.prepare('DELETE FROM notifications WHERE id = ?').run(id);
    await logActivity(req.user!.id, req.user!.username, 'NOTIFICATION_DELETE', 'notification', id, `Deleted notification #${id}`);
    res.json({ ok: true });
  });

  // Admin Tickets Management
  app.get('/api/admin/tickets', requireAdmin, async (_req, res) => {
    const tickets = await db
      .prepare(
        `SELECT t.*, u.username, u.email, d.deposit_code,
                (SELECT tm.message FROM ticket_messages tm
                 WHERE tm.ticket_id = t.id ORDER BY tm.id DESC LIMIT 1) AS last_message
         FROM tickets t
         JOIN users u ON u.id = t.user_id
         LEFT JOIN deposits d ON d.id = t.deposit_id
         ORDER BY CASE WHEN t.status = 'open' THEN 0 ELSE 1 END, t.updated_at DESC`
      )
      .all();
    res.json({ tickets });
  });

  app.post('/api/admin/tickets/:id/reply', requireAdmin, async (req: AuthedRequest, res) => {
    const ticketId = Number(req.params.id);
    const ticket = (await db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticketId)) as
      | { id: number; user_id: number; ticket_number: string }
      | undefined;
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    const { message, attachmentUrl } = req.body as {
      message?: string;
      attachmentUrl?: string;
    };
    if (!message?.trim()) {
      res.status(400).json({ error: 'Reply cannot be empty.' });
      return;
    }
    const safeAttach =
      attachmentUrl && attachmentUrl.startsWith('/uploads/') ? attachmentUrl : null;
    await db.prepare(
      `INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, message, attachment_url)
       VALUES (?, ?, 'admin', ?, ?)`
    ).run(ticketId, req.user!.id, message.trim(), safeAttach);
    await db.prepare(
      `UPDATE tickets SET status = 'answered', updated_at = datetime('now') WHERE id = ?`
    ).run(ticketId);
    await db.prepare(
      `INSERT INTO notifications (target_user_id, type, title, content, created_by)
       VALUES (?, 'update', ?, ?, ?)`
    ).run(
      ticket.user_id,
      `Support Reply (${ticket.ticket_number})`,
      `An administrator replied to your support ticket ${ticket.ticket_number}.`,
      req.user!.id
    );
    await logActivity(req.user!.id, req.user!.username, 'TICKET_REPLY', 'ticket', ticketId, `Replied to ticket ${ticket.ticket_number}`);
    res.status(201).json({ ok: true });
  });

  app.patch('/api/admin/tickets/:id/status', requireAdmin, async (req: AuthedRequest, res) => {
    const ticketId = Number(req.params.id);
    const { status } = req.body as { status?: 'open' | 'answered' | 'closed' };
    if (!status || !['open', 'answered', 'closed'].includes(status)) {
      res.status(400).json({ error: 'Invalid ticket status.' });
      return;
    }
    await db.prepare("UPDATE tickets SET status = ?, updated_at = datetime('now') WHERE id = ?").run(
      status,
      ticketId
    );
    await logActivity(req.user!.id, req.user!.username, 'TICKET_STATUS', 'ticket', ticketId, `Changed ticket #${ticketId} status to ${status}`);
    res.json({ ok: true });
  });

  // Transactions, Settings, Activity Logs
  app.get('/api/admin/transactions', requireAdmin, async (_req, res) => {
    const transactions = await db
      .prepare(
        `SELECT t.*, u.username FROM transactions t JOIN users u ON u.id = t.user_id ORDER BY t.id DESC LIMIT 200`
      )
      .all();
    res.json({ transactions });
  });

  app.get('/api/admin/settings', requireAdmin, async (_req, res) => {
    const rows = (await db.prepare('SELECT key, value FROM site_settings').all()) as Array<{
      key: string;
      value: string;
    }>;
    const settings: Record<string, string> = {};
    for (const r of rows) settings[r.key] = r.value;
    res.json({ settings });
  });

  app.patch('/api/admin/settings', requireAdmin, async (req: AuthedRequest, res) => {
    const updates = req.body as Record<string, string>;
    for (const [k, v] of Object.entries(updates)) {
      if (typeof v === 'string') {
        await setSetting(k, v);
      }
    }
    await logActivity(
      req.user!.id,
      req.user!.username,
      'SETTINGS_UPDATE',
      'settings',
      'site',
      `Updated settings keys: ${Object.keys(updates).join(', ')}`
    );
    res.json({ ok: true });
  });

  app.get('/api/admin/activity-logs', requireAdmin, async (_req, res) => {
    const logs = await db
      .prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 150')
      .all();
    res.json({ logs });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const known: Record<string, [number, string]> = {
      NOT_FOUND: [404, 'Record not found.'],
      ALREADY_REVIEWED: [409, 'This deposit has already been reviewed.'],
      CANNOT_SUSPEND_SELF: [400, 'You cannot suspend your own account.'],
      CANNOT_DEMOTE_SELF: [400, 'You cannot remove your own administrator role.'],
      ORDER_ALREADY_REFUNDED: [409, 'This order was already refunded and cannot be reactivated.'],
    };
    const match = err instanceof Error ? known[err.message] : undefined;
    if (match) {
      if (!res.headersSent) res.status(match[0]).json({ error: match[1] });
      return;
    }
    console.error('[Server Error]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error.' });
    }
  });

  const httpServer = http.createServer(app);

  // Mount Vite in dev or serve dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Araboostify server listening on http://0.0.0.0:${PORT}`);
  });
}

await startServer();
