/* ==========================================================================
   /checkout — the in-site payment page
   --------------------------------------------------------------------------
   A full page on our own domain (not a redirect, not a modal). It asks the
   `whop-payments` Edge Function for a checkout configuration for the pack in
   ?pack=…, then mounts Whop's own checkout surface (Whop Elements) inside this
   page. Whop renders it in its own frame, so the card fields never touch our
   page and our page never sees a card number.

   Guard: no session → back to the site to sign in, then the site sends the
   designer straight back here for the same pack.
   ========================================================================== */
(function () {
  'use strict';

  // Display copies of the three packs. Prices and credits are decided by the
  // Edge Function; these are overwritten by whatever it answers with.
  var PACKS = {
    starter: { credits: 25, usd: 19, egp: 990, ar: 'Starter', en: 'Starter' },
    pro: { credits: 60, usd: 35, egp: 1990, ar: 'Pro', en: 'Pro' },
    vip: { credits: 100, usd: 55, egp: 2990, ar: 'Agency VIP', en: 'Agency VIP' }
  };

  var ELEMENTS_SRC = 'https://cdn.whop.com/elements/amber/elements.js';
  var LANG_KEY = 'op_v2_lang';

  var params = new URLSearchParams(location.search);
  var packId = String(params.get('pack') || '').toLowerCase();
  var state = { data: null, session: null, checkout: null, element: null, busy: false };

  var el = {
    title: document.getElementById('coTitle'),
    sub: document.getElementById('coSub'),
    summary: document.getElementById('coSummary'),
    loader: document.getElementById('coLoader'),
    loaderText: document.getElementById('coLoaderText'),
    error: document.getElementById('coError'),
    errTitle: document.getElementById('coErrTitle'),
    errBody: document.getElementById('coErrBody'),
    errCode: document.getElementById('coErrCode'),
    retry: document.getElementById('coRetry'),
    mount: document.getElementById('coMount'),
    suc: document.getElementById('coSuccess'),
    sucTitle: document.getElementById('coSucTitle'),
    sucCheck: document.getElementById('coSucCheck'),
    sucSpin: document.getElementById('coSucSpin'),
    sucActions: document.getElementById('coSucActions'),
    sucPack: document.getElementById('coSucPack'),
    sucStats: document.getElementById('coSucStats'),
    sucNote: document.getElementById('coSucNote'),
    sucDash: document.getElementById('coSucDash'),
    note: document.getElementById('coNote'),
    langBtn: document.getElementById('langBtn'),
    eyebrow: document.getElementById('coEyebrow')
  };

  function lang() {
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }
  function t(ar, en) {
    return lang() === 'ar' ? ar : en;
  }

  /* ------------------------------------------------------------------- copy */

  function paintCopy() {
    var pack = PACKS[packId];
    var data = state.data;
    var credits = (data && data.pack && data.pack.credits) || (pack && pack.credits) || 0;
    var usd = (data && data.pack && data.pack.usd) || (pack && pack.usd) || 0;
    // The server decides what is sold: if its pack differs from the one in the
    // URL, show the server's, so the name, the credits and the price agree.
    var serverPack = data && data.pack && PACKS[data.pack.id] ? data.pack.id : '';
    if (serverPack) pack = PACKS[serverPack];
    var name = pack ? t(pack.ar, pack.en) : '';

    if (el.title) {
      el.title.textContent = name
        ? t('باقة ' + name, name + ' plan')
        : t('إتمام الاشتراك', 'Complete your purchase');
    }
    if (el.sub) {
      // After the payment the panel below says it all; the promise would just
      // repeat itself.
      el.sub.hidden = !!state.success;
      el.sub.innerHTML = t(
        'الرصيد يضاف لحسابك تلقائيًا بعد الدفع، بدون انتظار.',
        'Your credits are added to your account automatically after payment.'
      );
    }
    if (el.summary) {
      var egp = (pack && pack.egp) || 0;
      var price = PAYMENTS_PAUSED
        ? '<span><b>' + (egp || '—') + '</b> ' + t('جنيه', 'EGP') + '</span>'
        : '<span><b>$' + (usd || '—') + '</b> ' + t('دفعة واحدة', 'one-time') + '</span>';
      el.summary.innerHTML =
        '<span><b>' + (credits || '—') + '</b> ' + t('دعوة', 'invitations') + '</span>' + price;
    }
    if (el.loaderText) el.loaderText.textContent = t('جاري تجهيز صفحة الدفع…', 'Preparing the secure checkout…');
    if (el.note) {
      el.note.hidden = PAYMENTS_PAUSED;
      el.note.innerHTML = t(
        'الدفع آمن عبر <b>Whop</b> — بياناتك البنكية مش بتوصل لنا. لو تم الخصم ولم يظهر الرصيد، راسلنا على support@omniposts.online برقم العملية.',
        'Secure payment by <b>Whop</b> — your card details never reach us. If you were charged and the credits are not there, email support@omniposts.online with the payment id.'
      );
    }
    if (el.eyebrow) el.eyebrow.textContent = state.success
      ? (state.success.phase === 'confirming'
          ? t('جاري التأكيد', 'Confirming')
          : t('تم الدفع', 'Payment complete'))
      : t('إتمام الاشتراك', 'Complete your purchase');
    paintSuccess();
    if (PAYMENTS_PAUSED){
      if (el.errTitle) el.errTitle.textContent = t('الدفع قريبًا', 'Payment coming soon');
      if (el.errBody) el.errBody.textContent = t(
        'الدفع هيتاح قريبًا — بنجهّز بوابة دفع مصرية (فوري، محافظ، وكروت).',
        'Payment is coming soon — we are setting up an Egyptian gateway (Fawry, wallets and cards).'
      );
    } else if (el.errTitle){
      el.errTitle.textContent = t('تعذر فتح الدفع', 'Could not open the checkout');
    }
    if (el.langBtn) el.langBtn.textContent = lang() === 'ar' ? 'EN' : 'عربي';
    if (el.retry) el.retry.textContent = t('إعادة المحاولة', 'Try again');
  }

  function applyLang(next) {
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.title = next === 'ar' ? 'Omniposts.online | إتمام الدفع' : 'Omniposts.online | Checkout';
    try { localStorage.setItem(LANG_KEY, next); } catch (e) {}
    document.querySelectorAll('[data-ar]').forEach(function (node) {
      node.textContent = next === 'ar' ? node.getAttribute('data-ar') : node.getAttribute('data-en');
    });
    paintCopy();
  }

  /* ---------------------------------------------------------------- surfaces */

  function showLoader() {
    el.loader.hidden = false;
    el.error.hidden = true;
    el.mount.hidden = true;
    if (el.suc) el.suc.hidden = true;
  }

  function showSuccess() {
    el.loader.hidden = true;
    el.error.hidden = true;
    el.mount.hidden = true;
    if (el.suc) el.suc.hidden = false;
  }

  // The success panel: what was bought, and the balance it landed on. While the
  // webhook is still on its way it says so instead of guessing a number.
  function paintSuccess() {
    var s = state.success;
    if (!s || !el.suc) return;
    var phase = s.phase || 'confirming';
    var pack = s.pack || {};
    var name = pack.name || (PACKS[packId] ? t(PACKS[packId].ar, PACKS[packId].en) : '');
    var credits = pack.credits || (PACKS[packId] && PACKS[packId].credits) || 0;
    var confirming = phase === 'confirming';

    if (el.sucCheck) el.sucCheck.hidden = confirming;
    if (el.sucSpin) el.sucSpin.hidden = !confirming;
    if (el.sucActions) el.sucActions.hidden = confirming;

    if (el.sucTitle) {
      el.sucTitle.textContent = confirming
        ? t('جاري تأكيد الدفع…', 'Confirming your payment…')
        : t('تم الدفع بنجاح', 'Payment complete');
    }
    if (el.sucPack) {
      el.sucPack.hidden = confirming;
      el.sucPack.textContent = name
        ? t('باقة ' + name + ' — ' + credits + ' دعوة', name + ' — ' + credits + ' invitations')
        : t('تم استلام دفعتك', 'Your payment went through');
    }
    if (el.sucStats) {
      // A balance that has not moved yet is not a new balance: while the
      // activation is still in flight, say what is being added instead.
      el.sucStats.innerHTML = confirming ? ''
        : (phase === 'confirmed' && typeof s.balance === 'number')
          ? '<span>' + t('رصيدك الجديد', 'New balance') + ' <b>' + s.balance + '</b> ' + t('دعوة', 'invitations') + '</span>'
          : t(
              '<span>هيتضاف <b>+' + credits + '</b> دعوة</span>',
              '<span>Adding <b>' + credits + '</b> invitations to your account</span>'
            );
    }
    if (el.sucNote) {
      el.sucNote.textContent = confirming
        ? t('بنقرا رصيدك من حسابك — ثواني ويظهر.', 'Reading your balance from your account — a few seconds.')
        : phase === 'confirmed'
          ? t('الباقة اتفعلت على حسابك والرصيد اتحدّث.', 'Your plan is active and the credits are in your account.')
          : t('الدفع تم. التفعيل بيتم خلال لحظات والرصيد هيظهر في حسابك — لو استمر التأخير راسلنا على support@omniposts.online برقم العملية.',
              'Payment received. Activation takes a moment and the credits will show in your account — if it takes longer, email support@omniposts.online with the payment id.');
    }
    if (el.sucDash) el.sucDash.textContent = t('افتح لوحة التحكم', 'Open dashboard');
  }
  function showMount() {
    el.loader.hidden = true;
    el.error.hidden = true;
    if (el.suc) el.suc.hidden = true;
    el.mount.hidden = false;
  }
  function showError(message, code) {
    el.loader.hidden = true;
    el.mount.hidden = true;
    if (el.suc) el.suc.hidden = true;
    el.error.hidden = false;
    el.errBody.textContent = message;
    el.errCode.textContent = code ? String(code) : '';
  }

  /* ---------------------------------------------------------------- checkout */

  async function getSession() {
    if (!window.OmniSupabase || typeof window.OmniSupabase.getClient !== 'function') return null;
    try {
      var client = await window.OmniSupabase.getClient();
      var res = await client.auth.getSession();
      return (res && res.data && res.data.session) || null;
    } catch (e) {
      return null;
    }
  }

  async function createCheckout(session) {
    var cfg = window.OMNIPOSTS_CONFIG || {};
    var res = await fetch((cfg.SUPABASE_URL || '') + '/functions/v1/whop-payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.SUPABASE_ANON_KEY || '',
        Authorization: 'Bearer ' + session.access_token
      },
      body: JSON.stringify({
        action: 'create_checkout',
        pack_id: packId,
        user_email: (session.user && session.user.email) || ''
      })
    });
    var data = {};
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok || !data.ok || !data.checkout_id) {
      var err = new Error(data.error || ('http_' + res.status));
      err.status = res.status;
      err.detail = data.detail || '';
      throw err;
    }
    return data;
  }

  function loadElements() {
    if (window.WhopElements) return Promise.resolve(window.WhopElements);
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = ELEMENTS_SRC;
      script.async = true;
      script.setAttribute('data-whop-elements', '');
      script.onload = function () { resolve(window.WhopElements || null); };
      script.onerror = function () { reject(new Error('elements_unavailable')); };
      document.head.appendChild(script);
    });
  }

  async function mountCheckout(data, session) {
    var factory = await loadElements();
    if (!factory) throw new Error('elements_unavailable');

    showMount();

    var checkout = factory().checkout.create({
      // The configuration holds the price, the metadata that says who paid and
      // what they bought, and the return URL — all set by our server. Nothing
      // here overrides them.
      checkoutConfiguration: data.checkout_id,
      buyerEmail: (session.user && session.user.email) || '',
      appearance: {
        theme: { appearance: 'light', accentColor: 'brown' },
        variables: { '--radius': '12px' }
      },
      onComplete: function (completion) {
        if (!completion || completion.result !== 'payment') return;
        // Stay on our own page and prove the credits landed, rather than
        // bouncing the buyer somewhere that only promises it will.
        state.success = {
          pack: data.pack || {},
          before: (typeof data.credits_before === 'number') ? data.credits_before : null,
          balance: null,
          phase: 'confirming'
        };
        showSuccess();
        paintCopy();
        confirmActivation();
      }
    });

    state.checkout = checkout;
    state.element = checkout.create('checkout');
    state.element.mount('#coMount');
  }

  async function readCredits(userId) {
    try {
      if (!window.OmniSupabase || typeof window.OmniSupabase.getClient !== 'function') return null;
      var client = await window.OmniSupabase.getClient();
      if (!client) return null;
      var res = await client.from('profiles').select('credits').eq('id', userId).maybeSingle();
      if (res && res.data && res.data.credits != null) return Number(res.data.credits);
    } catch (e) {}
    return null;
  }

  // Poll the buyer's own balance for up to 30s: the webhook is usually seconds
  // behind the payment, and "you were charged" is not the same as "it landed".
  async function confirmActivation() {
    var s = state.success;
    var user = state.session && state.session.user;
    if (!s || !user || !user.id) return;

    var deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      await new Promise(function (resolve) { setTimeout(resolve, 2000); });
      if (!state.success || state.success !== s) return;
      var now = await readCredits(user.id);
      if (now === null) continue;
      s.balance = now;
      if (s.before === null || now > s.before) {
        s.phase = 'confirmed';
        paintCopy();
        return;
      }
    }
    s.phase = 'delayed';
    paintCopy();
  }

  /* Whop is switched off while the Egyptian gateway is being set up. Opening
     the checkout page shows the message instead of preparing a payment. */
  var PAYMENTS_PAUSED = true;

  function paused() {
    showError(t('الدفع هيتاح قريبًا — بنجهّز بوابة دفع مصرية (فوري، محافظ، وكروت).',
                'Payment is coming soon — we are setting up an Egyptian gateway (Fawry, wallets and cards).'), '');
  }

  async function start() {
    if (state.busy) return;
    if (PAYMENTS_PAUSED){ paused(); return; }
    state.busy = true;
    showLoader();
    paintCopy();

    try {
      state.session = await getSession();
      if (!state.session) {
        // Not signed in: the site signs them in, then comes straight back here.
        location.replace('/?checkout=' + encodeURIComponent(packId));
        return;
      }

      var data = await createCheckout(state.session);
      state.data = data;
      paintCopy();
      await mountCheckout(data, state.session);
    } catch (err) {
      var status = err && err.status;
      var message;
      if (status === 503) {
        message = t('الدفع غير متاح دلوقتي. جرّب بعد شوية أو راسلنا على support@omniposts.online.',
          'Payment is not available right now. Try again shortly, or email support@omniposts.online.');
      } else if (status === 502 || status === 500) {
        message = t('تعذر تجهيز الدفع. جرّب تاني، ولو استمرت المشكلة راسلنا على support@omniposts.online.',
          'The checkout could not be prepared. Try again, or email support@omniposts.online.');
      } else if (status === 401) {
        location.replace('/?checkout=' + encodeURIComponent(packId));
        return;
      } else {
        message = t('تعذر فتح صفحة الدفع. تأكد من اتصالك وجرّب تاني.',
          'Could not open the checkout. Check your connection and try again.');
      }
      showError(message, (err && (err.detail || err.message)) || '');
      console.warn('[whop] checkout page failed:', err && err.message, err && err.detail);
    } finally {
      state.busy = false;
    }
  }

  /* ------------------------------------------------------------------- boot */

  function boot() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'ar') {
        document.documentElement.lang = saved;
        document.documentElement.dir = saved === 'ar' ? 'rtl' : 'ltr';
      }
    } catch (e) {}

    if (el.langBtn) {
      el.langBtn.addEventListener('click', function () {
        applyLang(lang() === 'ar' ? 'en' : 'ar');
      });
    }
    if (el.retry) {
      el.retry.addEventListener('click', function () {
        try {
          if (state.element && state.element.destroy) state.element.destroy();
          if (state.checkout && state.checkout.destroy) state.checkout.destroy();
        } catch (e) {}
        state.element = null;
        state.checkout = null;
        start();
      });
    }

    // Apply the language to every data-ar/data-en node on the page, then draw
    // the pack copy (which is not in the markup).
    applyLang(lang());

    if (!PACKS[packId]) {
      location.replace('/?go=pricing');
      return;
    }

    start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
