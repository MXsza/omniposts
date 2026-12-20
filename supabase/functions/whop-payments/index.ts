// ============================================================================
// supabase/functions/whop-payments/index.ts
//
// Whop payments for the invitations platform.
//
// Two paths, one function:
//
//   A) POST { action: "create_checkout", pack_id }
//      → creates a Whop checkout configuration for that pack's USD price and
//        returns its purchase_url + the buyer's balance before payment.
//        Prices, credits and the account id live HERE, on the server: the
//        browser sends a pack id, never an amount. No session → 401, because
//        the payment has to point at an account.
//
//   B) Whop webhook (payment.succeeded / membership.went_valid)
//      → verifies the signature, resolves the buyer by metadata.user_id first
//        and email second, checks the amount against the pack price, then adds
//        the credits and logs the payment exactly once per payment_id. A
//        payment that does not add up is logged with a status (needs_review /
//        amount_mismatch / user_not_found) and is NOT credited.
//
// Secrets (Supabase → Edge Functions → Secrets):
//   WHOP_API_KEY             required — server only, never in the browser
//   WHOP_COMPANY_ID          required — biz_vVqsxek3YSc1bu
//   WHOP_WEBHOOK_SECRET      optional env override — normally the signing
//                            secret lives in public.private_settings (written by
//                            the admin_create_webhook action, never printed)
//   WHOP_PRODUCT_ID          optional — prod_…, sent as variant.product_id
//
// Setup: POST { "action": "admin_create_webhook" } once, authorised by the
// service role, an owner session, or the single-use x-setup-token row in
// private_settings. It creates the Whop webhook and stores its secret; the
// response only ever carries the webhook id.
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
// Pro and Agency VIP carry a limited-time bonus: Pro pays 60 + 15 = 75,
// Agency VIP 100 + 30 = 130. Prices did not change.
const PACKS = [
  { id: 'starter', name: 'Starter', credits: 25, usd: 19 },
  { id: 'pro', name: 'Pro', credits: 75, usd: 35 },
  { id: 'vip', name: 'Agency VIP', credits: 130, usd: 55 }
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

function isUuid(value: unknown): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || '').trim());
}

function uuidOrEmpty(value: unknown): string {
  return isUuid(value) ? String(value).trim() : '';
}

// Whop reports the paid amount; some payloads use major units, some cents.
// Either way, only a payment that equals the pack's own price may be credited.
function amountMatches(amount: number, usd: number): boolean {
  if (!Number.isFinite(amount) || amount <= 0) return false;
  if (Math.abs(amount - usd) < 0.01) return true;
  // Some senders report integer minor units (1900) instead of 19.00. Only a
  // whole number is read that way, so a decimal amount is never rescaled.
  if (Number.isInteger(amount) && Math.abs(amount / 100 - usd) < 0.01) return true;
  return false;
}

function normaliseAmount(amount: number, usd: number): number {
  if (!Number.isFinite(amount)) return 0;
  if (Math.abs(amount - usd) < 0.01) return amount;
  if (Number.isInteger(amount) && Math.abs(amount / 100 - usd) < 0.01) {
    return Math.round((amount / 100) * 100) / 100;
  }
  return amount;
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

// ---------------------------------------------------------------------------
// private_settings — service-role only (RLS on, no policies). Holds the Whop
// webhook secret so it never lives in the frontend, in git, or in an env var
// anyone has to copy by hand.
// ---------------------------------------------------------------------------

const settingsCache: Record<string, string> = {};

function serviceHeaders(): Record<string, string> {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  return { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
}

async function getSetting(name: string, useCache = true): Promise<string> {
  if (useCache && settingsCache[name] !== undefined) return settingsCache[name];
  const url = env('SUPABASE_URL') + '/rest/v1/private_settings?select=value&key=eq.' + encodeURIComponent(name) + '&limit=1';
  try {
    const res = await fetch(url, { headers: serviceHeaders() });
    if (!res.ok) return '';
    const rows = await res.json();
    const value = rows && rows[0] && rows[0].value ? String(rows[0].value) : '';
    if (value) settingsCache[name] = value;
    return value;
  } catch {
    return '';
  }
}

async function setSetting(name: string, value: string): Promise<boolean> {
  const url = env('SUPABASE_URL') + '/rest/v1/private_settings';
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { ...serviceHeaders(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ key: name, value })
    });
    if (!res.ok) return false;
    settingsCache[name] = value;
    return true;
  } catch {
    return false;
  }
}

async function deleteSetting(name: string): Promise<boolean> {
  const url = env('SUPABASE_URL') + '/rest/v1/private_settings?key=eq.' + encodeURIComponent(name);
  try {
    const res = await fetch(url, { method: 'DELETE', headers: serviceHeaders() });
    delete settingsCache[name];
    return res.ok;
  } catch {
    return false;
  }
}

// Constant-time-ish compare so the admin paths do not leak by timing.
function sameSecret(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Who may run the one-time admin action: the service role itself, a signed-in
// owner (is_owner() answered by the database as that user), or the single-use
// setup token the operator writes into private_settings for this one call.
async function callerIsOwner(req: Request): Promise<boolean> {
  const auth = req.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!token) return false;

  const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY');
  if (serviceKey && sameSecret(token, serviceKey)) return true;

  const anon = env('SUPABASE_ANON_KEY') || serviceKey;
  try {
    const res = await fetch(env('SUPABASE_URL') + '/rest/v1/rpc/is_owner', {
      method: 'POST',
      headers: { apikey: anon, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: '{}'
    });
    if (!res.ok) return false;
    return (await res.json()) === true;
  } catch {
    return false;
  }
}

async function callerHasSetupToken(req: Request): Promise<boolean> {
  const given = (req.headers.get('x-setup-token') || '').trim();
  if (!given) return false;
  const stored = await getSetting('admin_setup_token', false);
  return !!stored && sameSecret(given, stored);
}

// The signed-in designer, taken from their Supabase access token. The account
// id is what the payment is bound to; the email is only a label.
async function userFromToken(req: Request): Promise<{ id: string; email: string } | null> {
  const auth = req.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const url = env('SUPABASE_URL') + '/auth/v1/user';
  const anon = env('SUPABASE_ANON_KEY') || env('SUPABASE_SERVICE_ROLE_KEY');
  try {
    const res = await fetch(url, {
      headers: { apikey: anon, Authorization: 'Bearer ' + token }
    });
    if (!res.ok) return null;
    const user = await res.json();
    const id = user && user.id ? String(user.id) : '';
    if (!isUuid(id)) return null;
    return { id, email: user && user.email ? String(user.email).toLowerCase() : '' };
  } catch {
    return null;
  }
}

// The buyer's current balance, so the checkout page can tell the difference
// between "not applied yet" and "applied".
async function profileCredits(userId: string): Promise<number | null> {
  if (!isUuid(userId)) return null;
  const url = env('SUPABASE_URL') + '/rest/v1/profiles?select=credits&id=eq.' + encodeURIComponent(userId) + '&limit=1';
  try {
    const res = await fetch(url, { headers: serviceHeaders() });
    if (!res.ok) return null;
    const rows = await res.json();
    const value = rows && rows[0] ? Number(rows[0].credits) : NaN;
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// A) create_checkout
// ---------------------------------------------------------------------------

async function handleCreateCheckout(req: Request, body: any): Promise<Response> {
  const pack = findPack(body.pack_id);
  if (!pack) return json({ ok: false, error: 'unknown_pack' }, 400);

  // No anonymous checkouts: the payment has to point at an account, so the
  // credits can land on it whatever email is typed at Whop.
  const user = await userFromToken(req);
  if (!user) return json({ ok: false, error: 'missing_session' }, 401);

  const userEmail = user.email || String(body.user_email || '').trim().toLowerCase();
  const creditsBefore = await profileCredits(user.id);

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
      user_id: user.id,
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
    user_id: user.id,
    user_email: userEmail,
    credits_before: creditsBefore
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
  // The secret lives in private_settings (service role only) and is cached in
  // memory per isolate. An env var still wins if someone sets one later.
  const secret = (await getSetting('whop_webhook_secret')) || env('WHOP_WEBHOOK_SECRET');
  if (!secret) {
    console.error('[whop-payments] no webhook secret configured');
    return json({ ok: false, error: 'webhook_secret_missing' }, 500);
  }
  const problem = await verifySignature(raw, req.headers, secret);
  if (problem) {
    console.error('[whop-payments] webhook rejected: ' + problem);
    return json({ ok: false, error: 'invalid_signature', reason: problem }, 401);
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
  if (!paymentId) {
    console.error('[whop-payments] webhook without a payment id');
    return json({ ok: false, error: 'missing_payment_id' }, 400);
  }

  // Who paid: the account id our checkout put in the metadata first, then the
  // email. Neither means the payment is parked for review, never credited to
  // a guess.
  const userId = uuidOrEmpty(metadata.user_id);
  const userEmail = String(
    metadata.user_email ||
    data.customer_email ||        // Whop's documented field on a payment
    (data.user && data.user.email) ||
    (data.member && data.member.email) ||
    data.email ||
    ''
  ).trim().toLowerCase();

  // What was bought is decided here, from our own pack list. A pack we do not
  // sell is never credited, whatever the payload claims.
  const pack = findPack(metadata.pack_id);

  // Whop's documented payment object carries the money in several objects:
  //   amount_charged — what the buyer paid, in the currency they paid in
  //   total          — the account-facing total (older payloads used this)
  //   usd_total      — the same total converted to USD at the time of the
  //                    charge; a required field on the Payment object
  // A buyer who pays in a local currency is accepted on the strength of
  // usd_total, which Whop computes. We never convert at a rate of our own.
  const charged =
    (data.amount_charged && typeof data.amount_charged === 'object' ? data.amount_charged : null) ||
    (data.total && typeof data.total === 'object' ? data.total : null);

  const currency = String(
    (charged && charged.currency) || data.currency || ''
  ).trim().toLowerCase();

  const usdTotalRaw = data.usd_total && typeof data.usd_total === 'object'
    ? Number(data.usd_total.amount)
    : NaN;
  const usdTotal = Number.isFinite(usdTotalRaw) && usdTotalRaw > 0
    ? Math.round(usdTotalRaw * 100) / 100
    : null;

  const chargedAmount = Number(
    (charged && charged.amount != null ? charged.amount : NaN) ||
    (data.amount != null ? data.amount : NaN) ||
    0
  );

  // What this payment is worth in USD, and where that number came from. A
  // local-currency payment without usd_total is parked, never guessed.
  let paidUsd = 0;
  let usdSource = '';
  if (!currency || currency === 'usd') {
    paidUsd = pack ? normaliseAmount(chargedAmount, pack.usd) : chargedAmount;
    usdSource = 'amount_charged';
  } else if (usdTotal !== null) {
    paidUsd = usdTotal;
    usdSource = 'usd_total';
  } else {
    usdSource = 'missing';
  }

  // Accept what the pack costs, or up to 5% less for conversion rounding and
  // fees taken at the source. There is no upper bound: tax and buyer fees are
  // added on top, so a larger charge is still a valid payment for the pack.
  const minAccepted = pack ? Math.round(pack.usd * 0.95 * 100) / 100 : 0;

  let status = 'completed';
  let reason = '';
  if (!pack) {
    status = 'needs_review';
    reason = 'unknown_pack';
  } else if (usdSource === 'missing') {
    status = 'needs_review';
    reason = 'no_usd_total';
  } else if (!(paidUsd >= minAccepted)) {
    status = 'amount_mismatch';
    reason = 'amount_mismatch';
  } else if (!userId && !userEmail) {
    status = 'needs_review';
    reason = 'no_user';
  }

  if (status !== 'completed') {
    console.warn(
      '[whop-payments] payment parked as ' + status + ' (' + reason + ') payment=' + paymentId +
      ' currency=' + (currency || 'usd') +
      ' amount_charged=' + chargedAmount +
      ' usd_total=' + (usdTotal === null ? 'null' : usdTotal) +
      ' expected_usd=' + (pack ? pack.usd : 'n/a') +
      ' paid_usd=' + paidUsd +
      ' source=' + usdSource
    );
  }

  let result: any;
  try {
    result = await sbRpc('whop_apply_payment', {
      p_payment_id: paymentId,
      p_user_email: userEmail,
      p_plan_id: pack ? pack.id : String(metadata.pack_id || ''),
      p_plan_name: pack ? pack.name : String(metadata.plan_name || ''),
      p_amount_usd: Number.isFinite(paidUsd) ? paidUsd : 0,
      p_credits: pack ? pack.credits : 0,
      p_provider: 'whop',
      p_user_id: userId || null,
      p_status: status,
      p_expected_usd: pack ? pack.usd : null,
      p_currency: currency || 'usd',
      p_amount_charged: Number.isFinite(chargedAmount) ? chargedAmount : null,
      p_usd_total: usdTotal
    });
  } catch (e) {
    console.error('[whop-payments] credit failed: ' + String(e));
    return json({ ok: false, error: 'credit_failed', detail: String(e).slice(0, 200) }, 500);
  }

  // One line per payment, no secrets and no email: enough to follow a payment
  // in the function logs without opening the database.
  console.log(
    '[whop-payments] payment ' + paymentId +
    ' status=' + ((result && result.status) || status) +
    ' credited=' + (result && result.credited === true) +
    ' duplicate=' + !!(result && result.duplicate) +
    ' credits_added=' + (result && result.credits_added != null ? result.credits_added : 0) +
    ' currency=' + (currency || 'usd') +
    ' amount_charged=' + chargedAmount +
    ' usd_total=' + (usdTotal === null ? 'null' : usdTotal) +
    ' paid_usd=' + paidUsd +
    ' source=' + usdSource
  );

  if (result && result.duplicate) {
    return json({ ok: true, credited: false, duplicate: true, payment_id: paymentId });
  }
  if (result && result.credited === false) {
    return json({
      ok: true,
      credited: false,
      status: result.status || status,
      reason: result.reason || reason || result.status || 'not_credited',
      user_email: userEmail
    });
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
// C) admin_create_webhook — one-time setup
//
// Creates the Whop webhook for this function and stores the signing secret it
// returns in private_settings. The secret is never returned, never logged and
// never printed: this response carries only the webhook id.
// ---------------------------------------------------------------------------

async function handleAdminCreateWebhook(req: Request): Promise<Response> {
  const allowed = (await callerIsOwner(req)) || (await callerHasSetupToken(req));
  if (!allowed) return json({ ok: false, error: 'forbidden' }, 403);

  const target = env('SUPABASE_URL') + '/functions/v1/whop-payments';
  const existingId = await getSetting('whop_webhook_id');
  const existingSecret = await getSetting('whop_webhook_secret');
  if (existingId && existingSecret) {
    return json({ ok: true, webhook_id: existingId, already_exists: true, url: target });
  }

  const apiKey = env('WHOP_API_KEY');
  if (!apiKey) return json({ ok: false, error: 'whop_not_configured' }, 503);

  let res: Response;
  try {
    res = await fetch(WHOP_API + '/webhooks', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: target, events: ['payment.succeeded'] })
    });
  } catch (e) {
    return json({ ok: false, error: 'whop_unreachable', detail: String(e).slice(0, 200) }, 502);
  }

  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }

  if (!res.ok || !data || !data.id || !data.webhook_secret) {
    const detail = (data && (data.message || data.error || data.detail)) || text.slice(0, 300);
    return json({ ok: false, error: 'whop_error', status: res.status, detail: String(detail).slice(0, 300) }, 502);
  }

  const stored = await setSetting('whop_webhook_secret', String(data.webhook_secret));
  if (!stored) return json({ ok: false, error: 'secret_store_failed', webhook_id: String(data.id) }, 500);
  await setSetting('whop_webhook_id', String(data.id));
  await deleteSetting('admin_setup_token');

  return json({ ok: true, webhook_id: String(data.id), events: ['payment.succeeded'], url: target });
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
  if (body && body.action === 'admin_create_webhook') return await handleAdminCreateWebhook(req);

  return json({ ok: false, error: 'unknown_action' }, 400);
}

// Deno only: the Node test harness imports handler() directly.
const deno = (globalThis as any).Deno;
if (deno && typeof deno.serve === 'function') {
  deno.serve(handler);
}
