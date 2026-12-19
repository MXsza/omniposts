/* ==========================================================================
   Omniposts — Whop payments (front end)
   --------------------------------------------------------------------------
   Packs are priced on the server (Supabase Edge Function `whop-payments`);
   this file only asks for a checkout and sends the designer to Whop's payment
   page. It also reads the return link (?whop_paid=1&plan=…) and refreshes the
   account so the new credits and the activation show up without a manual
   reload.

   Loaded last, after app.js and nx-hero.js, so it can wrap window.nxPlan and
   window.requestPack without editing either file.
   ========================================================================== */
(function () {
  'use strict';

  // Same three packs as supabase/functions/whop-payments/index.ts.
  // USD prices confirmed with Mohamed: 19 / 35 / 55. The server is the
  // authority on what is charged; these copies only draw the price on screen.
  var PACKS = {
    starter: { credits: 25, usd: 19, egp: 990, ar: 'Starter', en: 'Starter', label: 'Starter - 25' },
    pro: { credits: 60, usd: 35, egp: 1990, ar: 'Pro', en: 'Pro', label: 'Pro - 60' },
    vip: { credits: 100, usd: 55, egp: 2990, ar: 'Agency VIP', en: 'Agency VIP', label: 'Agency VIP - 100' }
  };
  var ORDER = ['starter', 'pro', 'vip'];

  var PENDING_KEY = 'nx_checkout_pending';
  var PLAN_KEY = 'nx_plan';
  var busy = false;
  var lastButton = null;

  function lang() {
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }

  function t(ar, en) {
    return lang() === 'ar' ? ar : en;
  }

  function normalizePack(value) {
    var v = String(value == null ? '' : value).trim().toLowerCase();
    if (PACKS[v]) return v;
    for (var key in PACKS) {
      if (PACKS[key].label.toLowerCase() === v) return key;
      if (PACKS[key].ar.toLowerCase() === v || PACKS[key].en.toLowerCase() === v) return key;
    }
    return '';
  }

  function config() {
    return window.OMNIPOSTS_CONFIG || {};
  }

  async function supabaseClient() {
    if (!window.OmniSupabase || typeof window.OmniSupabase.getClient !== 'function') return null;
    try { return await window.OmniSupabase.getClient(); } catch (e) { return null; }
  }

  async function currentSession() {
    var client = await supabaseClient();
    if (!client) return null;
    try {
      var res = await client.auth.getSession();
      return (res && res.data && res.data.session) || null;
    } catch (e) {
      return null;
    }
  }

  function rememberPack(pack) {
    try { sessionStorage.setItem(PENDING_KEY, pack); } catch (e) {}
  }
  function pendingPack() {
    try { return sessionStorage.getItem(PENDING_KEY) || ''; } catch (e) { return ''; }
  }
  function forgetPack() {
    try { sessionStorage.removeItem(PENDING_KEY); } catch (e) {}
  }

  /* ------------------------------------------------------------- button state */

  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    var onclick = btn.getAttribute('onclick') || '';
    if (btn.classList.contains('nx-plan-btn') || /nxPlan\(|requestPack\(/.test(onclick)) {
      lastButton = btn;
    }
  }, true);

  function setButtonBusy(on) {
    if (!lastButton || !lastButton.isConnected) return;
    if (on) {
      lastButton.dataset.wcLabel = lastButton.innerHTML;
      lastButton.disabled = true;
      lastButton.innerHTML = '<span>' + t('جاري تجهيز الدفع…', 'Opening checkout…') + '</span>';
    } else {
      lastButton.disabled = false;
      if (lastButton.dataset.wcLabel) lastButton.innerHTML = lastButton.dataset.wcLabel;
    }
  }

  /* ------------------------------------------------------------------ prices */

  function usdText(n) {
    return '$' + (Number.isInteger(n) ? n : n.toFixed(2));
  }

  function perInvite(pack) {
    var each = pack.usd / pack.credits;
    return '$' + each.toFixed(2);
  }

  // The dollar figure is what Whop charges; the Egyptian pound beside it is the
  // local price Mohamed set for the same pack (990 / 1,990 / 2,990). Both are
  // drawn at the same size and weight, side by side on one line.
  function egpNumber(pack) {
    return Number(pack.egp || 0).toLocaleString('en-US');
  }

  // Every price on screen (the dollar figure, the pound figure beside it and the
  // per-invitation rate) is rewritten from the same table the server charges
  // from — a mismatch here would be a wrong price shown to a buyer.
  function paintPrices() {
    var ar = lang() === 'ar';

    document.querySelectorAll('#nx-pricing .nx-plan-price').forEach(function (el, i) {
      var pack = PACKS[ORDER[i]];
      if (!pack) return;
      var nums = el.querySelectorAll('b');
      var units = el.querySelectorAll('.nx-money > span');
      if (nums[0]) nums[0].textContent = pack.usd;
      if (nums[1]) nums[1].textContent = egpNumber(pack);
      if (units[0]) {
        units[0].setAttribute('data-ar', 'دولار');
        units[0].setAttribute('data-en', 'USD');
        units[0].textContent = ar ? 'دولار' : 'USD';
      }
      if (units[1]) {
        units[1].setAttribute('data-ar', 'جنيه');
        units[1].setAttribute('data-en', 'EGP');
        units[1].textContent = ar ? 'جنيه' : 'EGP';
      }
    });

    var arabicDigits = { 25: '٢٥', 60: '٦٠', 100: '١٠٠' };

    document.querySelectorAll('#nx-pricing .nx-plan-per').forEach(function (el, i) {
      var pack = PACKS[ORDER[i]];
      if (!pack) return;
      var count = ar ? (arabicDigits[pack.credits] || String(pack.credits)) : String(pack.credits);
      var unit = ar ? 'دعوة' : 'invites';
      // In Arabic the amount and its currency stay in that order ("0.76 دولار
      // للدعوة") so bidi cannot move the symbol to the wrong side of the number.
      var rate = ar
        ? '<span dir="ltr">' + perInvite(pack).replace('$', '') + '</span> <span data-ar="دولار للدعوة" data-en="USD/invite">دولار للدعوة</span>'
        : '<span dir="ltr">' + perInvite(pack) + '/invite</span>';
      el.innerHTML = count + ' <span data-ar="دعوة" data-en="invites">' + unit + '</span>' +
        '<span class="nx-per-rate"> · ' + rate + '</span>';
    });

    document.querySelectorAll('#page-pricing .price-num').forEach(function (el, i) {
      var pack = PACKS[ORDER[i]];
      if (!pack) return;
      var nums = el.querySelectorAll('b');
      var units = el.querySelectorAll('small');
      if (nums[0]) nums[0].textContent = pack.usd;
      if (nums[1]) nums[1].textContent = egpNumber(pack);
      if (units[0]) {
        units[0].setAttribute('data-ar', 'دولار');
        units[0].setAttribute('data-en', 'USD');
        units[0].textContent = ar ? 'دولار' : 'USD';
      }
      if (units[1]) {
        units[1].setAttribute('data-ar', 'جنيه');
        units[1].setAttribute('data-en', 'EGP');
        units[1].textContent = ar ? 'جنيه' : 'EGP';
      }
    });

    document.querySelectorAll('#page-pricing .per-unit').forEach(function (el, i) {
      var pack = PACKS[ORDER[i]];
      if (!pack) return;
      var text = ar
        ? pack.credits + ' دعوة · ' + perInvite(pack).replace('$', '') + ' دولار للدعوة'
        : pack.credits + ' invites · ' + perInvite(pack) + '/invite';
      el.setAttribute('data-ar', ar ? text : el.getAttribute('data-ar') || text);
      el.setAttribute('data-en', ar ? el.getAttribute('data-en') || text : text);
      el.textContent = text;
    });
  }

  /* ---------------------------------------------------------------- checkout */

  // The payment itself lives on its own page: /checkout?pack=…, where Whop's
  // checkout is mounted. This module only gets the designer there.
  function goToCheckoutPage(pack) {
    window.location.href = '/checkout?pack=' + encodeURIComponent(pack);
  }

  async function open(pack, label) {
    pack = normalizePack(pack || label || '');
    if (!pack || busy) return;

    var session = await currentSession();
    if (!session) {
      rememberPack(pack);
      try { localStorage.setItem(PLAN_KEY, JSON.stringify({ key: pack, label: PACKS[pack].label })); } catch (e) {}
      if (typeof window.navigate === 'function') window.navigate('signup');
      return;
    }

    busy = true;
    setButtonBusy(true);
    goToCheckoutPage(pack);
  }

  /* ------------------------------------------------------------- after payment */

  async function refreshAccount() {
    var session = await currentSession();
    if (!session) return null;
    try {
      if (typeof window.applySession === 'function') await window.applySession(session);
      if (typeof window.renderAuth === 'function') window.renderAuth();
      if (typeof window.renderDashboard === 'function') window.renderDashboard();
    } catch (e) {}
    return session;
  }

  // The webhook lands within a second or two of the payment; poll the profile
  // for a short while so the header shows the new balance on its own.
  function refreshAfterPayment() {
    var tries = [600, 1800, 3500, 6000, 10000];
    tries.forEach(function (delay) { setTimeout(refreshAccount, delay); });
  }

  function handleReturn() {
    var params = new URLSearchParams(location.search);
    if (params.get('whop_paid') !== '1') return;

    var planName = params.get('plan') || '';
    try {
      history.replaceState({}, '', location.pathname + location.hash);
    } catch (e) {}

    refreshAfterPayment();

    setTimeout(function () {
      if (typeof window.toast === 'function') {
        window.toast(planName
          ? t('تم الدفع بنجاح — رصيد باقة ' + planName + ' بيتفعّل في حسابك دلوقتي.',
              'Payment received — your ' + planName + ' credits are activating now.')
          : t('تم الدفع بنجاح — رصيدك بيتفعّل في حسابك دلوقتي.',
              'Payment received — your credits are activating now.'));
      }
      if (typeof window.navigate === 'function') window.navigate('dashboard');
    }, 400);
  }

  /* --------------------------------------------------------------- site wiring */

  window.nxPlan = function (key, label) {
    try { localStorage.setItem(PLAN_KEY, JSON.stringify({ key: key, label: label })); } catch (e) {}
    open(key, label);
  };

  window.requestPack = function (name) {
    open(name);
  };

  function wrapApplySession() {
    if (typeof window.applySession !== 'function' || window.applySession.__wcWrapped) return;
    var original = window.applySession;
    var wrapped = async function () {
      var user = await original.apply(this, arguments);
      if (user) {
        var pending = pendingPack();
        if (pending) {
          forgetPack();
          setTimeout(function () { open(pending); }, 500);
        }
      }
      return user;
    };
    wrapped.__wcWrapped = true;
    window.applySession = wrapped;
  }

  window.WhopCheckout = {
    open: open,
    refreshAccount: refreshAccount,
    packs: function () { return PACKS; }
  };

  function boot() {
    wrapApplySession();
    // Draw the dollar price (what Whop charges) and the pound price beside it
    // from the same table the server charges from.
    paintPrices();
    handleReturn();

    // Back from the checkout page's guard: the designer signed in, so send them
    // straight to the payment page for the pack they picked.
    var wanted = '';
    try { wanted = new URLSearchParams(location.search).get('checkout') || ''; } catch (e) {}
    if (wanted) {
      try { history.replaceState({}, '', location.pathname); } catch (e) {}
      open(wanted);
    }

    // "Back to plans" on the checkout page lands here.
    var go = '';
    try { go = new URLSearchParams(location.search).get('go') || ''; } catch (e) {}
    if (go) {
      try { history.replaceState({}, '', location.pathname); } catch (e) {}
      setTimeout(function () {
        if (typeof window.navigate === 'function') window.navigate(go);
      }, 700);
    }

    // A language switch rewrites the copy from data-ar/data-en; put the USD
    // numbers back afterwards.
    var langBtn = document.getElementById('langBtn');
    if (langBtn) langBtn.addEventListener('click', function () { setTimeout(paintPrices, 60); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
