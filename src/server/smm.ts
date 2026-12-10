import { db } from './db';
import { validateExternalProviderUrl } from './security';

export interface ApiProviderRow {
  id: number;
  name: string;
  api_url: string;
  api_key: string;
  is_active: number;
}

export interface ProviderCallResult {
  ok: boolean;
  statusCode: number;
  data?: Record<string, unknown> | unknown[];
  error?: string;
}

async function logProviderCall(params: {
  providerId: number;
  action: string;
  requestSummary: string;
  responseStatus: number;
  success: boolean;
  errorMessage?: string;
  orderId?: number | null;
}) {
  await db.prepare(`
    INSERT INTO provider_logs (
      provider_id, action, request_summary, response_status, success, error_message, order_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    params.providerId,
    params.action,
    params.requestSummary,
    params.responseStatus,
    params.success ? 1 : 0,
    params.errorMessage || null,
    params.orderId ?? null
  );
}

export async function callSmmProviderApi(
  provider: ApiProviderRow,
  action: 'balance' | 'services' | 'add' | 'status',
  extraParams: Record<string, string | number> = {},
  orderId?: number | null
): Promise<ProviderCallResult> {
  const urlCheck = validateExternalProviderUrl(provider.api_url);
  if (!urlCheck.valid || !urlCheck.url) {
    const errMsg = urlCheck.error || 'Invalid provider URL';
    await logProviderCall({
      providerId: provider.id,
      action,
      requestSummary: `action=${action} (blocked URL)`,
      responseStatus: 0,
      success: false,
      errorMessage: errMsg,
      orderId,
    });
    return { ok: false, statusCode: 0, error: errMsg };
  }

  const formBody = new URLSearchParams();
  formBody.set('key', provider.api_key);
  formBody.set('action', action);
  for (const [k, v] of Object.entries(extraParams)) {
    formBody.set(k, String(v));
  }

  const safeSummary = Object.entries({ action, ...extraParams })
    .map(([k, v]) => `${k}=${v}`)
    .join('&');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(urlCheck.url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
        'User-Agent': 'Araboostify-SMM-Bridge/1.0',
      },
      body: formBody.toString(),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const text = await response.text();
    let parsed: Record<string, unknown> | unknown[];
    try {
      parsed = JSON.parse(text);
    } catch {
      const msg = `Non-JSON response (HTTP ${response.status})`;
      await logProviderCall({
        providerId: provider.id,
        action,
        requestSummary: safeSummary,
        responseStatus: response.status,
        success: false,
        errorMessage: msg,
        orderId,
      });
      return { ok: false, statusCode: response.status, error: msg };
    }

    if (!response.ok || (!Array.isArray(parsed) && typeof parsed.error === 'string')) {
      const errMsg =
        (!Array.isArray(parsed) && typeof parsed.error === 'string' && parsed.error) ||
        `Provider returned HTTP ${response.status}`;
      await logProviderCall({
        providerId: provider.id,
        action,
        requestSummary: safeSummary,
        responseStatus: response.status,
        success: false,
        errorMessage: errMsg,
        orderId,
      });
      return { ok: false, statusCode: response.status, data: parsed, error: errMsg };
    }

    await logProviderCall({
      providerId: provider.id,
      action,
      requestSummary: safeSummary,
      responseStatus: response.status,
      success: true,
      orderId,
    });
    return { ok: true, statusCode: response.status, data: parsed };
  } catch (err) {
    clearTimeout(timer);
    const errMsg =
      err instanceof Error ? err.message : 'Network failure contacting provider';
    await logProviderCall({
      providerId: provider.id,
      action,
      requestSummary: safeSummary,
      responseStatus: 0,
      success: false,
      errorMessage: errMsg,
      orderId,
    });
    return { ok: false, statusCode: 0, error: errMsg };
  }
}

export function mapProviderOrderStatus(
  rawStatus?: string
): 'pending' | 'processing' | 'in_progress' | 'completed' | 'partial' | 'cancelled' {
  const norm = (rawStatus || '').trim().toLowerCase().replace(/\s+/g, '_');
  if (norm === 'completed' || norm === 'complete') return 'completed';
  if (norm === 'in_progress' || norm === 'inprogress') return 'in_progress';
  if (norm === 'processing') return 'processing';
  if (norm === 'partial') return 'partial';
  if (norm === 'canceled' || norm === 'cancelled' || norm === 'refunded') return 'cancelled';
  return 'pending';
}
