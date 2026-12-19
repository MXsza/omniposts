// Local test for supabase/functions/whop-payments/index.ts — no network, no database.
// Run: node --experimental-strip-types tools/test-whop-function.mjs
import crypto from 'node:crypto';

const FN = '/downloads/whop-supabase/supabase/functions/whop-payments/index.ts';

const SECRET = 'ws_0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
const WEBHOOK_ID = 'msg_bQPHmO2eBnHYtWWuxAN9K3Xd';

process.env.WHOP_API_KEY = 'test-whop-key';
process.env.WHOP_COMPANY_ID = 'biz_vVqsxek3YSc1bu';
process.env.SUPABASE_URL = 'https://project.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role';
process.env.SUPABASE_ANON_KEY = 'test-anon';
process.env.WHOP_WEBHOOK_SECRET = SECRET;

const { handler } = await import(FN);

let failures = 0;
function check(name, ok, extra) {
  console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  ' + extra : ''));
  if (!ok) failures++;
}

function req({ body, headers = {} } = {}) {
  const raw = body === undefined ? '' : (typeof body === 'string' ? body : JSON.stringify(body));
  return new Request('https://project.supabase.co/functions/v1/whop-payments', { method: 'POST', headers, body: raw });
}

function sign(raw, ts = Math.floor(Date.now() / 1000), secret = SECRET) {
  return 'v1,' + crypto.createHmac('sha256', secret).update(WEBHOOK_ID + '.' + ts + '.' + raw).digest('base64');
}

const settings = {};
const calls = [];
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  const parsed = opts.body ? JSON.parse(opts.body) : null;
  calls.push({ url: u, body: parsed, headers: opts.headers || {} });
  if (u.endsWith('/auth/v1/user')) {
    return new Response(JSON.stringify({ id: 'u1', email: 'Designer@Example.com' }), { status: 200 });
  }
  if (u.endsWith('/checkout_configurations')) {
    return new Response(JSON.stringify({ id: 'ch_test_1', purchase_url: 'https://whop.com/checkout/ch_test_1' }), { status: 200 });
  }
  if (u.includes('/rest/v1/private_settings')) {
    const method = String(opts.method || 'GET').toUpperCase();
    const m = u.match(/key=eq\.([^&]+)/);
    const k = m ? decodeURIComponent(m[1]) : '';
    if (method === 'GET') {
      return new Response(JSON.stringify(settings[k] !== undefined ? [{ value: settings[k] }] : []), { status: 200 });
    }
    if (method === 'POST') {
      const b = parsed || {};
      settings[b.key] = b.value;
      return new Response('', { status: 201 });
    }
    if (method === 'DELETE') {
      delete settings[k];
      return new Response('', { status: 204 });
    }
  }
  if (u.endsWith('/api/v1/webhooks')) {
    return new Response(JSON.stringify({ id: 'wh_test_1', webhook_secret: 'ws_generated_test_secret' }), { status: 200 });
  }
  if (u.includes('/rpc/is_owner')) {
    const auth = String((opts.headers || {}).Authorization || '');
    return new Response(JSON.stringify(auth.includes('owner-token')), { status: 200 });
  }
  if (u.includes('/rpc/whop_apply_payment')) {
    const body = parsed || {};
    if (body.p_payment_id === 'pay_dupe') return new Response(JSON.stringify({ credited: false, duplicate: true }), { status: 200 });
    if (body.p_payment_id === 'pay_ghost') return new Response(JSON.stringify({ credited: false, reason: 'user_not_found' }), { status: 200 });
    return new Response(JSON.stringify({ credited: true, credits_added: 25, credits: 50, user_email: body.p_user_email }), { status: 200 });
  }
  return new Response('unexpected ' + u, { status: 500 });
};

// ---- routing
{
  const res = await handler(new Request('https://x/y', { method: 'OPTIONS' }));
  check('OPTIONS → 200', res.status === 200);
}
{
  const res = await handler(req({ body: { action: 'nope' } }));
  const d = await res.json();
  check('unknown action → 400', res.status === 400 && d.error === 'unknown_action');
}

// ---- create_checkout
{
  const res = await handler(req({ body: { action: 'create_checkout', pack_id: 'gold', user_email: 'a@b.com' } }));
  const d = await res.json();
  check('unknown pack → 400', res.status === 400 && d.error === 'unknown_pack');
}
{
  const res = await handler(req({ body: { action: 'create_checkout', pack_id: 'starter' } }));
  const d = await res.json();
  check('missing email → 400', res.status === 400 && d.error === 'missing_user_email');
}
{
  calls.length = 0;
  const res = await handler(req({ body: { action: 'create_checkout', pack_id: 'pro', user_email: 'x@y.com' } }));
  const d = await res.json();
  check('create_checkout → checkout id + url', res.status === 200 && d.ok === true && d.checkout_id === 'ch_test_1' && !!d.purchase_url, JSON.stringify(d));
  check('server prices the pack (pro = 35 USD / 60)', d.pack && d.pack.usd === 35 && d.pack.credits === 60, JSON.stringify(d.pack));

  const whop = calls.find(c => c.url.endsWith('/checkout_configurations'));
  check('Whop called with the fixed company id', whop.body.account_id === 'biz_vVqsxek3YSc1bu', whop.body.account_id);
  check('Whop body: usd + payment mode', whop.body.currency === 'usd' && whop.body.mode === 'payment');
  check('redirect back to the site with plan name', String(whop.body.redirect_url).startsWith('https://omniposts.online/?whop_paid=1&plan=Pro'), whop.body.redirect_url);
  check('metadata carries user/pack/credits/price',
    whop.body.metadata.user_email === 'x@y.com' && whop.body.metadata.pack_id === 'pro' &&
    whop.body.metadata.credits === '60' && whop.body.metadata.usd_price === '35',
    JSON.stringify(whop.body.metadata));
  check('inline variant: one_time / usd / 35 / buy_now',
    whop.body.variant.billing_type === 'one_time' && whop.body.variant.currency === 'usd' &&
    whop.body.variant.initial_price === 35 && whop.body.variant.release_method === 'buy_now',
    JSON.stringify(whop.body.variant));
  check('API key sent as bearer and never echoed', String(whop.headers.Authorization) === 'Bearer test-whop-key' && !JSON.stringify(d).includes('test-whop-key'));
}
{
  const res = await handler(req({
    headers: { authorization: 'Bearer user-token' },
    body: { action: 'create_checkout', pack_id: 'starter', user_email: 'attacker@example.com' }
  }));
  const d = await res.json();
  check('token email overrides the body email', d.user_email === 'designer@example.com', d.user_email);
}

// ---- webhook
function event(type, { id = 'pay_1', metadata = {}, amount = 35, email = null } = {}) {
  return {
    id: 'evt_1',
    type,
    data: { id, metadata, total: { amount: String(amount), currency: 'usd' }, ...(email ? { user: { email } } : {}) }
  };
}
const now = () => Math.floor(Date.now() / 1000);

{
  const raw = JSON.stringify(event('checkout.created'));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('other events ignored with 200', res.status === 200 && d.ignored === true);
}
{
  const raw = JSON.stringify(event('payment.succeeded', { metadata: { user_email: 'buyer@example.com', pack_id: 'starter', credits: '999' } }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('payment.succeeded credits the buyer', res.status === 200 && d.credited === true && d.user_email === 'buyer@example.com', JSON.stringify(d));
  check('credits come from the server pack, not the payload', d.credits_added === 25, String(d.credits_added));
  const rpc = calls.find(c => c.url.includes('/rpc/whop_apply_payment'));
  check('RPC called with payment id + email + plan', rpc.body.p_payment_id === 'pay_1' && rpc.body.p_user_email === 'buyer@example.com' && rpc.body.p_plan_id === 'starter', JSON.stringify(rpc.body));
}
{
  const raw = JSON.stringify(event('payment_succeeded', { id: 'pay_dupe', metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('same payment twice → duplicate, no second credit', d.ok === true && d.duplicate === true && d.credited === false, JSON.stringify(d));
}
{
  const raw = JSON.stringify(event('membership.went_valid', { id: 'pay_ghost', metadata: { user_email: 'nobody@example.com', pack_id: 'vip' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('membership.went_valid handled; unknown email reported', res.status === 200 && d.credited === false && d.reason === 'user_not_found', JSON.stringify(d));
}
{
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_noemail', metadata: { pack_id: 'starter' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  check('no email anywhere → 400', res.status === 400);
}
{
  const raw = JSON.stringify(event('payment.succeeded', { metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': 'v1,AAAA' } }));
  check('forged signature → 401', res.status === 401, 'got ' + res.status);
}
{
  const raw = JSON.stringify(event('payment.succeeded', { metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const old = now() - 3600;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(old), 'webhook-signature': sign(raw, old) } }));
  check('stale timestamp → 401', res.status === 401, 'got ' + res.status);
}
{
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_amount', amount: 55, metadata: { user_email: 'buyer@example.com' } }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  await res.json();
  const rpc = calls.find(c => c.url.includes('/rpc/whop_apply_payment'));
  check('amount 55 USD resolves to Agency VIP (100 credits)', rpc.body.p_plan_id === 'vip' && rpc.body.p_credits === 100, JSON.stringify(rpc.body));
}
{
  // No env secret and nothing in private_settings: refuse rather than trust anyone.
  delete process.env.WHOP_WEBHOOK_SECRET;
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_nosecret', metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': 'v1,AAAA' } }));
  const d = await res.json();
  check('no secret anywhere → 500 webhook_secret_missing', res.status === 500 && d.error === 'webhook_secret_missing', JSON.stringify(d));
}

// ---- admin_create_webhook
{
  const res = await handler(req({ body: { action: 'admin_create_webhook' } }));
  const d = await res.json();
  check('admin_create_webhook without auth → 403', res.status === 403 && d.error === 'forbidden', JSON.stringify(d));
}
{
  settings.admin_setup_token = 'tok_single_use';
  const res = await handler(req({ body: { action: 'admin_create_webhook' }, headers: { 'x-setup-token': 'tok_single_use' } }));
  const d = await res.json();
  const raw = JSON.stringify(d);
  check('admin_create_webhook with setup token → 200 + webhook id', res.status === 200 && d.ok === true && d.webhook_id === 'wh_test_1', raw);
  check('response never contains the secret', !raw.includes('ws_generated_test_secret') && !('webhook_secret' in d), raw);
  check('secret stored in private_settings', settings.whop_webhook_secret === 'ws_generated_test_secret');
  check('webhook id stored in private_settings', settings.whop_webhook_id === 'wh_test_1');
  check('single-use setup token deleted', settings.admin_setup_token === undefined);
  check('webhook registered for payment.succeeded', calls.some((c) => c.url.endsWith('/api/v1/webhooks') && c.body && c.body.events && c.body.events[0] === 'payment.succeeded'));
}
{
  // A webhook signed with the secret from private_settings must pass even with no env secret.
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_stored', metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const ts = now();
  const sig = sign(raw, ts, 'ws_generated_test_secret');
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(ts), 'webhook-signature': sig } }));
  const d = await res.json();
  check('webhook signed with the stored secret → credited', res.status === 200 && d.credited === true, JSON.stringify(d));
}
{
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_stored_bad', metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const ts = now();
  const sig = sign(raw, ts, 'ws_wrong_secret');
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(ts), 'webhook-signature': sig } }));
  check('webhook signed with a wrong secret → 401', res.status === 401);
  process.env.WHOP_WEBHOOK_SECRET = SECRET;
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exitCode = failures === 0 ? 0 : 1;
