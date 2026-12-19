// ============================================================================
// supabase/functions/whop-payments/index.ts
//
// Whop payments for the invitations platform.
//
// Two paths, one function:
//
//   A) POST { action: "create_checkout", pack_id, user_email }
//      → creates a Whop checkout configuration for that pack's USD price and
//        returns its purchase_url. Prices and credit counts live HERE, on the
//        server: the browser sends a pack id, never an amount.
//
//   B) Whop webhook (payment.succeeded / membership.went_valid)
//      → verifies the signature when WHOP_WEBHOOK_SECRET is set, then adds the
//        pack's credits to the buyer's profile and logs the payment, exactly
//        once per payment_id.
//
// Secrets (Supabase → Edge Functions → Secrets):
//   WHOP_API_KEY             required — server only, never in the browser
//   WHOP_COMPANY_ID          required — biz_vVqsxek3YSc1bu
//   WHOP_WEBHOOK_SECRET      recommended — ws_… from the Whop webhook; without
//                            it anyone who knows this URL can fake a payment
//   WHOP_PRODUCT_ID          optional — prod_…, sent as variant.product_id
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY — provided by Supabase
//
// Deploy:  supabase functions deploy whop-payments --no-verify-jwt
// Webhook: https://kljpelpjdzoagpxwdsnr.supabase.co/functions/v1/whop-payments
//          event: payment.succeeded
//
// No npm imports on purpose: the whole file runs on Deno and is testable in
// plain Node (see tools/test-whop-function.mjs).
// ============================================================================

// ---------------------------------------------------------------------------
// Packs — the single source of truth for price and credits.
// USD prices confirmed with Mohamed (Dec 19 2026): 19 / 35 / 55.
// ---------------------------------------------------------------------------
const PACKS = [
  { id: 'starter', name: 'Starter', credits: 25, usd: 19 },
  { id: 'pro', name: 'Pro', credits: 60, usd: 35 },
  { id: 'vip', name: 'Agency VIP', credits: 100, usd: 55 }
];

const WHOP_API = 'https://api.whop.com/api/v1';
const RETURN_URL = 'https://omniposts.online/?whop_paid=1&plan=';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, webhook-id, webhook-timestamp, webhook-signature',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function env(key: string): string {
  const deno = (globalThis as any).Deno;
  if (deno && deno.env && typeof deno.env.get === 'function') {
    return deno.env.get(key) || '';
  }
  const proc = (globalThis as any).process;
  return (proc && proc.env && proc.env[key]) || '';
}

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
  });
}

function findPack(id: string) {
  const key = String(id || '').trim().toLowerCase();
  return PACKS.find((p) => p.id === key) || null;
}

function packByAmount(amount: number) {
  if (!Number.isFinite(amount)) return null;
  return PACKS.find((p) => Math.abs(p.usd - amount) < 0.01) || null;
}

// ---------------------------------------------------------------------------
// Supabase REST (service role)
// ---------------------------------------------------------------------------

async function sbRpc(name: string, body: Record<string, unknown>) {
  const url = env('SUPABASE_URL') + '/rest/v1/rpc/' + name;
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  if (!res.ok) throw new Error('rpc_' + name + '_failed: ' + text.slice(0, 300));
  return text ? JSON.parse(text) : null;
}

// The signed-in designer's email, taken from their Supabase access token rather
// than from the request body when a token is present.
async function emailFromToken(req: Request): Promise<string> {
  const auth = req.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!token) return '';
  const url = env('SUPABASE_URL') + '/auth/v1/user';
  const anon = env('SUPABASE_ANON_KEY') || env('SUPABASE_SERVICE_ROLE_KEY');
  try {
    const res = await fetch(url, {
      headers: { apikey: anon, Authorization: 'Bearer ' + token }
    });
    if (!res.ok) return '';
    const user = await res.json();
    return (user && user.email ? String(user.email) : '').toLowerCase();
  } catch {
    return '';
  }
}

// ---------------------------------------------------------------------------
// A) create_checkout
// ---------------------------------------------------------------------------

async function handleCreateCheckout(req: Request, body: any): Promise<Response> {
  const pack = findPack(body.pack_id);
  if (!pack) return json({ ok: false, error: 'unknown_pack' }, 400);

  const tokenEmail = await emailFromToken(req);
  const bodyEmail = String(body.user_email || '').trim().toLowerCase();
  const userEmail = tokenEmail || bodyEmail;
  if (!userEmail) return json({ ok: false, error: 'missing_user_email' }, 400);

  const apiKey = env('WHOP_API_KEY');
  const companyId = env('WHOP_COMPANY_ID');
  if (!apiKey || !companyId) {
    return json({ ok: false, error: 'whop_not_configured' }, 503);
  }

  const variant: Record<string, unknown> = {
    billing_type: 'one_time',
    currency: 'usd',
    initial_price: pack.usd,
    release_method: 'buy_now'
  };
  const productId = env('WHOP_PRODUCT_ID');
  if (productId) variant.product_id = productId;

  const payload = {
    account_id: companyId,
    currency: 'usd',
    mode: 'payment',
    redirect_url: RETURN_URL + encodeURIComponent(pack.name),
    metadata: {
      user_email: userEmail,
      pack_id: pack.id,
      credits: String(pack.credits),
      plan_name: pack.name,
      usd_price: String(pack.usd)
    },
    variant
  };

  let res: Response;
  try {
    res = await fetch(WHOP_API + '/checkout_configurations', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    return json({ ok: false, error: 'whop_unreachable', detail: String(e).slice(0, 200) }, 502);
  }

  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }

  if (!res.ok || !data || !data.id) {
    const detail = (data && (data.message || data.error || data.detail)) || text.slice(0, 300);
    return json({ ok: false, error: 'whop_error', status: res.status, detail: String(detail).slice(0, 300) }, 502);
  }

  return json({
    ok: true,
    checkout_id: data.id,
    purchase_url: data.purchase_url || null,
    pack: { id: pack.id, name: pack.name, credits: pack.credits, usd: pack.usd },
    user_email: userEmail
  });
}

// ---------------------------------------------------------------------------
// B) webhook
// ---------------------------------------------------------------------------

const SUCCESS_EVENTS = ['payment.succeeded', 'payment_succeeded', 'membership.went_valid', 'membership_went_valid'];

function b64FromBytes(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

// Standard Webhooks: HMAC-SHA256 over "{id}.{timestamp}.{raw body}", keyed with
// the UTF-8 bytes of the whole ws_… secret (prefix included, not decoded).
async function verifySignature(raw: string, headers: Headers, secret: string): Promise<string> {
  const id = headers.get('webhook-id') || '';
  const ts = headers.get('webhook-timestamp') || '';
  const sig = headers.get('webhook-signature') || '';
  if (!id || !ts || !sig) return 'missing_headers';

  const seconds = Number(ts);
  if (!Number.isFinite(seconds) || Math.abs(Math.floor(Date.now() / 1000) - seconds) > 300) {
    return 'stale_timestamp';
  }

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const mac = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(id + '.' + ts + '.' + raw))
  );
  const expected = b64FromBytes(mac);

  // Compare every v1 entry; a length difference alone fails the loop.
  const parts = sig.split(' ');
  for (const part of parts) {
    const [version, value] = part.split(',');
    if (version !== 'v1' || !value) continue;
    let diff = expected.length ^ value.length;
    for (let i = 0; i < Math.max(expected.length, value.length); i++) {
      diff |= (expected.charCodeAt(i) || 0) ^ (value.charCodeAt(i) || 0);
    }
    if (diff === 0) return '';
  }
  return 'bad_signature';
}

async function handleWebhook(req: Request, raw: string, event: any): Promise<Response> {
  const secret = env('WHOP_WEBHOOK_SECRET');
  if (secret) {
    const problem = await verifySignature(raw, req.headers, secret);
    if (problem) {
      console.error('[whop-payments] webhook rejected: ' + problem);
      return json({ ok: false, error: 'invalid_signature', reason: problem }, 401);
    }
  } else {
    console.warn('[whop-payments] WHOP_WEBHOOK_SECRET is not set: webhook signature not verified');
  }

  const type = String((event && event.type) || '');
  if (!SUCCESS_EVENTS.includes(type)) {
    return json({ ok: true, ignored: true, type });
  }

  const data = (event && event.data) || {};
  const metadata =
    (data && data.metadata) ||
    (data && data.checkout_configuration && data.checkout_configuration.metadata) ||
    {};

  const paymentId = String(data.id || data.payment_id || (event && event.id) || '');
  const userEmail = String(
    metadata.user_email ||
    (data.user && data.user.email) ||
    (data.member && data.member.email) ||
    data.email ||
    ''
  ).trim().toLowerCase();

  if (!paymentId || !userEmail) {
    console.error('[whop-payments] webhook missing payment id or email', { paymentId, userEmail });
    return json({ ok: false, error: 'missing_payment_or_email' }, 400);
  }

  // Who paid for what is decided on the server: the pack id in the metadata
  // first, then the amount, never a credit count from the payload.
  const amount = Number(
    (data.total && data.total.amount) ||
    (data.amount_usd != null ? data.amount_usd : NaN) ||
    (data.amount != null ? data.amount : NaN) ||
    0
  );
  const pack = findPack(metadata.pack_id) || packByAmount(amount);
  const credits = pack ? pack.credits : 0;
  const planId = pack ? pack.id : String(metadata.pack_id || '');
  const planName = pack ? pack.name : String(metadata.plan_name || '');

  if (!pack) {
    console.error('[whop-payments] webhook cannot resolve a pack', { paymentId, amount, metadata });
  }

  let result: any;
  try {
    result = await sbRpc('whop_apply_payment', {
      p_payment_id: paymentId,
      p_user_email: userEmail,
      p_plan_id: planId,
      p_plan_name: planName,
      p_amount_usd: Number.isFinite(amount) ? amount : 0,
      p_credits: credits,
      p_provider: 'whop'
    });
  } catch (e) {
    console.error('[whop-payments] credit failed: ' + String(e));
    return json({ ok: false, error: 'credit_failed', detail: String(e).slice(0, 200) }, 500);
  }

  if (result && result.duplicate) {
    return json({ ok: true, credited: false, duplicate: true, payment_id: paymentId });
  }
  if (result && result.credited === false) {
    return json({ ok: true, credited: false, reason: result.reason || 'not_credited', user_email: userEmail });
  }

  return json({
    ok: true,
    credited: true,
    user_email: userEmail,
    credits_added: result ? result.credits_added : credits,
    credits: result ? result.credits : undefined,
    payment_id: paymentId
  });
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

export async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);

  const raw = await req.text();
  let body: any = {};
  try { body = raw ? JSON.parse(raw) : {}; } catch { body = {}; }

  const looksLikeWebhook =
    !!req.headers.get('webhook-id') ||
    !!req.headers.get('webhook-signature') ||
    (typeof body.type === 'string' && body.data);

  if (looksLikeWebhook) return await handleWebhook(req, raw, body);
  if (body && body.action === 'create_checkout') return await handleCreateCheckout(req, body);

  return json({ ok: false, error: 'unknown_action' }, 400);
}

// Deno only: the Node test harness imports handler() directly.
const deno = (globalThis as any).Deno;
if (deno && typeof deno.serve === 'function') {
  deno.serve(handler);
}
