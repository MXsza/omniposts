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

const USER_ID = '11111111-2222-4333-8444-555555555555';
const settings = {};
const calls = [];
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  const parsed = opts.body ? JSON.parse(opts.body) : null;
  calls.push({ url: u, body: parsed, headers: opts.headers || {} });
  if (u.endsWith('/auth/v1/user')) {
    const auth = String((opts.headers || {}).Authorization || '');
    if (!auth.includes('user-token')) return new Response('{}', { status: 401 });
    return new Response(JSON.stringify({ id: USER_ID, email: 'Designer@Example.com' }), { status: 200 });
  }
  if (u.includes('/rest/v1/profiles?select=credits')) {
    return new Response(JSON.stringify([{ credits: 100 }]), { status: 200 });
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
    if (body.p_payment_id === 'pay_ghost') return new Response(JSON.stringify({ credited: false, status: 'completed', reason: 'user_not_found' }), { status: 200 });
    if (body.p_status && body.p_status !== 'completed') {
      // Mirrors whop_apply_payment: a parked payment is logged, never credited.
      return new Response(JSON.stringify({ credited: false, status: body.p_status, user_email: body.p_user_email }), { status: 200 });
    }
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
  check('no session → 401 missing_session', res.status === 401 && d.error === 'missing_session', JSON.stringify(d));
}
{
  calls.length = 0;
  const res = await handler(req({ headers: { authorization: 'Bearer user-token' }, body: { action: 'create_checkout', pack_id: 'pro', user_email: 'x@y.com' } }));
  const d = await res.json();
  check('create_checkout → checkout id + url', res.status === 200 && d.ok === true && d.checkout_id === 'ch_test_1' && !!d.purchase_url, JSON.stringify(d));
  check('server prices the pack (pro = 35 USD / 60)', d.pack && d.pack.usd === 35 && d.pack.credits === 60, JSON.stringify(d.pack));

  const whop = calls.find(c => c.url.endsWith('/checkout_configurations'));
  check('Whop called with the fixed company id', whop.body.account_id === 'biz_vVqsxek3YSc1bu', whop.body.account_id);
  check('Whop body: usd + payment mode', whop.body.currency === 'usd' && whop.body.mode === 'payment');
  check('redirect back to the site with plan name', String(whop.body.redirect_url).startsWith('https://omniposts.online/?whop_paid=1&plan=Pro'), whop.body.redirect_url);
  check('metadata carries account id + user/pack/credits/price',
    whop.body.metadata.user_id === USER_ID &&
    whop.body.metadata.user_email === 'designer@example.com' && whop.body.metadata.pack_id === 'pro' &&
    whop.body.metadata.credits === '60' && whop.body.metadata.usd_price === '35',
    JSON.stringify(whop.body.metadata));
  check('response carries the balance before the payment', d.credits_before === 100 && d.user_id === USER_ID, JSON.stringify({ credits_before: d.credits_before }));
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
function event(type, { id = 'pay_1', metadata = {}, amount = 35, email = null, currency = 'usd', usdTotal = null, chargedField = 'total' } = {}) {
  const money = { amount: String(amount), currency, decimals: 2 };
  return {
    id: 'evt_1',
    type,
    data: {
      id,
      metadata,
      currency,
      [chargedField]: money,
      ...(usdTotal === null ? {} : { usd_total: { amount: String(usdTotal), currency: 'usd', decimals: 2 } }),
      ...(email ? { user: { email } } : {})
    }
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
  const raw = JSON.stringify(event('payment.succeeded', { amount: 19, metadata: { user_email: 'buyer@example.com', pack_id: 'starter', credits: '999' } }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('payment.succeeded credits the buyer', res.status === 200 && d.credited === true && d.user_email === 'buyer@example.com', JSON.stringify(d));
  check('credits come from the server pack, not the payload', d.credits_added === 25, String(d.credits_added));
  const rpc = calls.find(c => c.url.includes('/rpc/whop_apply_payment'));
  check('RPC called with payment id + email + plan', rpc.body.p_payment_id === 'pay_1' && rpc.body.p_user_email === 'buyer@example.com' && rpc.body.p_plan_id === 'starter', JSON.stringify(rpc.body));
}
{
  const raw = JSON.stringify(event('payment_succeeded', { id: 'pay_dupe', amount: 19, metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('same payment twice → duplicate, no second credit', d.ok === true && d.duplicate === true && d.credited === false, JSON.stringify(d));
}
{
  const raw = JSON.stringify(event('membership.went_valid', { id: 'pay_ghost', amount: 55, metadata: { user_email: 'nobody@example.com', pack_id: 'vip' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('membership.went_valid handled; unknown email reported', res.status === 200 && d.credited === false && d.reason === 'user_not_found', JSON.stringify(d));
}
{
  // Correct amount, but nothing says who paid: parked for review, never guessed.
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_noemail', amount: 19, metadata: { pack_id: 'starter' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('no user id and no email → needs_review, no credit', res.status === 200 && d.credited === false && d.status === 'needs_review', JSON.stringify(d));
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
  // The amount alone never picks a pack any more: no pack id, no credit.
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_amount', amount: 55, metadata: { user_email: 'buyer@example.com' } }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  const rpc = calls.find(c => c.url.includes('/rpc/whop_apply_payment'));
  check('no pack id → needs_review, logged with status', res.status === 200 && d.credited === false && d.status === 'needs_review' && rpc.body.p_status === 'needs_review', JSON.stringify(rpc.body));
}
{
  // Paid 5 USD for a 19 USD pack: logged, not credited.
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_short', amount: 5, metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  const rpc = calls.find(c => c.url.includes('/rpc/whop_apply_payment'));
  check('amount below the pack price → amount_mismatch, no credit',
    res.status === 200 && d.credited === false && d.status === 'amount_mismatch' &&
    rpc.body.p_status === 'amount_mismatch' && Number(rpc.body.p_expected_usd) === 19 && Number(rpc.body.p_amount_usd) === 5,
    JSON.stringify(rpc.body));
}
{
  // Shape taken from docs.whop.com/api-reference/payments/payment-succeeded:
  // money in data.amount_charged, buyer in data.customer_email, metadata in data.metadata.
  const docEvent = {
    id: 'evt_doc',
    type: 'payment.succeeded',
    data: {
      id: 'pay_doc_1',
      currency: 'usd',
      amount_charged: { amount: '19.00', currency: 'usd', decimals: 2, display_decimals: 2 },
      amount_after_fees: { amount: '18.11', currency: 'usd', decimals: 2 },
      customer_email: 'buyer@example.com',
      metadata: { user_id: USER_ID, user_email: 'buyer@example.com', pack_id: 'starter', credits: '25' },
      checkout_configuration_id: 'ch_123'
    }
  };
  const raw = JSON.stringify(docEvent);
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  const rpc = calls.find(c => c.url.includes('/rpc/whop_apply_payment'));
  check('documented Whop payload (amount_charged) credits the buyer',
    res.status === 200 && d.credited === true && Number(rpc.body.p_amount_usd) === 19 && rpc.body.p_currency === 'usd',
    JSON.stringify(rpc.body));
}
{
  // Integer minor units (1900) are read as 19.00 for a 19 USD pack.
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_cents', amount: 1900, metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('integer minor units (1900) match a 19 USD pack', d.credited === true, JSON.stringify(d));
}
{
  // 3500 minor units = 35.00 USD for a 19 USD pack. There is no upper bound:
  // tax and buyer fees are added on top, so a larger charge is still valid.
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_3500', amount: 3500, metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('3500 (=$35) for a 19 USD pack → credited, no upper bound', d.credited === true && d.credits_added === 25, JSON.stringify(d));
}
{
  // A local-currency payment without Whop's usd_total is parked, never guessed.
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_egp', amount: 19, currency: 'egp', metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  const rpc = calls.find(c => c.url.includes('/rpc/whop_apply_payment'));
  check('non-USD without usd_total → needs_review / no_usd_total, no credit',
    res.status === 200 && d.credited === false && d.status === 'needs_review' &&
    rpc.body.p_status === 'needs_review' && rpc.body.p_currency === 'egp' && rpc.body.p_usd_total === null,
    JSON.stringify(rpc.body));
}
{
  {
  // A Saudi buyer pays SAR; Whop reports the USD value in usd_total.
  const raw = JSON.stringify(event('payment.succeeded', {
    id: 'pay_sar', amount: 71.25, currency: 'sar', chargedField: 'amount_charged', usdTotal: 19.00,
    metadata: { user_email: 'buyer@example.com', pack_id: 'starter' }
  }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  const rpc = calls.find(c => c.url.includes('whop_apply_payment'));
  check('SAR 71.25 with usd_total 19.00 → credited 25',
    res.status === 200 && d.credited === true && d.credits_added === 25, JSON.stringify(d));
  check('SAR row records currency=sar, amount_charged=71.25, usd_total=19',
    rpc.body.p_currency === 'sar' && rpc.body.p_amount_charged === 71.25 &&
    rpc.body.p_usd_total === 19 && rpc.body.p_amount_usd === 19 && rpc.body.p_expected_usd === 19,
    JSON.stringify(rpc.body));
}
{
  // USD with tax added on top: 20.52 for a 19 pack.
  const raw = JSON.stringify(event('payment.succeeded', {
    id: 'pay_tax', amount: 20.52, currency: 'usd', chargedField: 'amount_charged', usdTotal: 20.52,
    metadata: { user_email: 'buyer@example.com', pack_id: 'starter' }
  }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('USD 20.52 (with tax) → credited 25', d.credited === true && d.credits_added === 25, JSON.stringify(d));
}
{
  // 5% tolerance downwards, and no further.
  const atLimit = JSON.stringify(event('payment.succeeded', { id: 'pay_1805', amount: 18.05, metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const r1 = await handler(req({ body: atLimit, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(atLimit) } }));
  const d1 = await r1.json();
  check('USD 18.05 (19 × 0.95) → credited', d1.credited === true && d1.credits_added === 25, JSON.stringify(d1));

  const below = JSON.stringify(event('payment.succeeded', { id: 'pay_1800', amount: 18.00, metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
  const r2 = await handler(req({ body: below, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(below) } }));
  const d2 = await r2.json();
  check('USD 18.00 (below 95%) → amount_mismatch, no credit', d2.credited === false && d2.status === 'amount_mismatch', JSON.stringify(d2));
}
{
  // Local currency whose usd_total is short of the pack: still a mismatch.
  const raw = JSON.stringify(event('payment.succeeded', {
    id: 'pay_sar_low', amount: 30.00, currency: 'sar', chargedField: 'amount_charged', usdTotal: 8.00,
    metadata: { user_email: 'buyer@example.com', pack_id: 'starter' }
  }));
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  check('SAR with usd_total 8.00 → amount_mismatch', d.credited === false && d.status === 'amount_mismatch', JSON.stringify(d));
}

// Account id wins over whatever email the payer used at Whop.
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_byid', amount: 19, metadata: { user_id: USER_ID, user_email: 'someone-else@example.com', pack_id: 'starter' } }));
  calls.length = 0;
  const res = await handler(req({ body: raw, headers: { 'webhook-id': WEBHOOK_ID, 'webhook-timestamp': String(now()), 'webhook-signature': sign(raw) } }));
  const d = await res.json();
  const rpc = calls.find(c => c.url.includes('/rpc/whop_apply_payment'));
  check('webhook credits by account id, not the email', res.status === 200 && d.credited === true && rpc.body.p_user_id === USER_ID, JSON.stringify(rpc.body));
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
  const raw = JSON.stringify(event('payment.succeeded', { id: 'pay_stored', amount: 19, metadata: { user_email: 'buyer@example.com', pack_id: 'starter' } }));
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
