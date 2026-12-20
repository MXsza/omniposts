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
    starter: { credits: 25, base: 25, bonus: 0, usd: 19, egp: 990, ar: 'Starter', en: 'Starter', label: 'Starter - 25' },
    pro: { credits: 75, base: 60, bonus: 15, usd: 35, egp: 1990, ar: 'Pro', en: 'Pro', label: 'Pro - 75' },
    vip: { credits: 130, base: 100, bonus: 30, usd: 55, egp: 2990, ar: 'Agency VIP', en: 'Agency VIP', label: 'Agency VIP - 130' }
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

    // One pass per card: a pack without a bonus shows a plain count line, a pack
    // with one shows the gift block (base → total). Digits stay Western in both
    // languages: the Arabic-Indic forms were hard to tell apart at card size.
    document.querySelectorAll('#nx-pricing .nx-plan').forEach(function (card, i) {
      var pack = PACKS[ORDER[i]];
      if (!pack) return;
      var base = pack.base || pack.credits;
      var unit = ar ? 'تصميم دعوة' : 'invitation designs';
      var per = card.querySelector('.nx-plan-per');
      if (per) {
        per.innerHTML = '<b>' + base + '</b> <span data-ar="تصميم دعوة" data-en="invitation designs">' + unit + '</span>';
      }
      var gBase = card.querySelector('.nx-gift-nums .g-base');
      var gTotal = card.querySelector('.nx-gift-nums .g-total');
      if (gBase) gBase.textContent = base;
      if (gTotal) gTotal.textContent = pack.credits;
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

    document.querySelectorAll('#page-pricing .price-card').forEach(function (card, i) {
      var pack = PACKS[ORDER[i]];
      if (!pack) return;
      var base = pack.base || pack.credits;
      var unit = ar ? 'تصميم دعوة' : 'invitation designs';
      var per = card.querySelector('.per-unit');
      if (per) {
        var text = base + ' ' + unit;
        per.setAttribute('data-ar', ar ? text : (per.getAttribute('data-ar') || text));
        per.setAttribute('data-en', ar ? (per.getAttribute('data-en') || text) : text);
        per.textContent = text;
      }
      var gBase = card.querySelector('.nx-gift-nums .g-base');
      var gTotal = card.querySelector('.nx-gift-nums .g-total');
      if (gBase) gBase.textContent = base;
      if (gTotal) gTotal.textContent = pack.credits;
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

    // Signed in: the buyer picks how to pay (card from anywhere, or an
    // Egyptian wallet). Both routes lead to the same pack.
    showPaymentSheet(pack);
  }

  /* --------------------------------------------------- payment method sheet */

  // "Pay from anywhere" keeps the Whop page exactly as it was. "Pay from Egypt"
  // shows the Vodafone Cash number the owner saved in the admin panel and hands
  // the buyer to WhatsApp with the pack and the amount already written out.
  var sheet = null, sheetPack = '', settingsCache = null, settingsAt = 0;

  var ICON_CARD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6 15h4"/></svg>';
  var ICON_WALLET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a3 3 0 0 1 3 3v9a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5z"/><path d="M3 9h18"/><circle cx="17" cy="13.5" r="1.2"/></svg>';
  var ICON_GO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>';
  var ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.4.5-.6.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.5-.4-.5-.6-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 1.9 3 4.7 4.1 2.3.9 2.8.8 3.3.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.3-.6-.4z"/><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>';

  function fmtEgp(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  async function loadSettings(force) {
    var now = Date.now();
    if (!force && settingsCache && now - settingsAt < 30000) return settingsCache;
    var out = {};
    try {
      var client = await supabaseClient();
      if (client) {
        var res = await client.from('platform_settings').select('key,value');
        if (res && Array.isArray(res.data)) {
          res.data.forEach(function (row) { if (row && row.key) out[row.key] = row.value || ''; });
        }
      }
    } catch (e) {}
    settingsCache = out;
    settingsAt = now;
    return out;
  }

  function onlyDigits(v) { return String(v == null ? '' : v).replace(/\D/g, ''); }

  // wa.me needs the international form. An Egyptian number typed the local way
  // (01021022425) becomes 201021022425; anything already international is left
  // as it is.
  function waLink(digits) {
    var d = onlyDigits(digits);
    if (/^0\d{10}$/.test(d)) return '20' + d.slice(1);
    return d;
  }

  function packLabel(pack) {
    return t(pack.ar, pack.en) + ' — ' + pack.credits + t(' دعوة', ' invites');
  }

  function waMessage(pack, amount, label) {
    return t(
      'مرحبًا Omniposts، عايز أفعّل باقة ' + label + ' بمبلغ ' + amount + ' جنيه عن طريق فودافون كاش. هبعت سكرين شوت التحويل ورقم المحفظة اللي حوّلت منها والبريد المسجل بيه حسابي.',
      'Hi Omniposts, I would like to activate the ' + label + ' pack for ' + amount + ' EGP paid by Vodafone Cash. I will send the transfer screenshot, the wallet number I paid from and the account email.');
  }

  function buildSheet() {
    if (sheet) return sheet;
    var el = document.createElement('div');
    el.className = 'pm-overlay hidden';
    el.id = 'pmOverlay';
    el.innerHTML =
      '<div class="pm-sheet" role="dialog" aria-modal="true" aria-labelledby="pmTitle">' +
        '<button class="pm-close" type="button" id="pmClose" aria-label="' + t('إغلاق', 'Close') + '"></button>' +
        '<div class="pm-step" id="pmStepChoose">' +
          '<div class="pm-head">' +
            '<span class="pm-eyebrow">' + t('الدفع', 'Payment') + '</span>' +
            '<h3 id="pmTitle">' + t('اختر طريقة الدفع', 'Choose how to pay') + '</h3>' +
            '<p class="pm-sub" id="pmSub"></p>' +
          '</div>' +
          '<div class="pm-opts">' +
            '<button class="pm-opt" type="button" id="pmIntl">' +
              '<span class="pm-opt-ic">' + ICON_CARD + '</span>' +
              '<span class="pm-opt-body"><b>' + t('الدفع لكل الدول', 'Pay from anywhere') + '</b>' +
              '<small>' + t('كارت، Apple Pay، Google Pay', 'Card, Apple Pay, Google Pay') + '</small></span>' +
              '<span class="pm-opt-go">' + ICON_GO + '</span>' +
            '</button>' +
            '<button class="pm-opt" type="button" id="pmLocal">' +
              '<span class="pm-opt-ic">' + ICON_WALLET + '</span>' +
              '<span class="pm-opt-body"><b>' + t('الدفع للمصريين', 'Pay from Egypt') + '</b>' +
              '<small>' + t('فودافون كاش والمحافظ الإلكترونية', 'Vodafone Cash and Egyptian wallets') + '</small></span>' +
              '<span class="pm-opt-go">' + ICON_GO + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="pm-step hidden" id="pmStepLocal">' +
          '<button class="pm-back" type="button" id="pmBack">' + ICON_GO + t('رجوع', 'Back') + '</button>' +
          '<div class="pm-head">' +
            '<h3>' + t('الدفع بالمحافظ الإلكترونية', 'Pay with an Egyptian wallet') + '</h3>' +
            '<p class="pm-sub">' + t('حوّل المبلغ على رقم فودافون كاش، وبعدها ابعتلنا بيانات التحويل على واتساب ونفعّل رصيدك في دقائق.',
                                     'Send the amount to the Vodafone Cash number, then send the transfer details on WhatsApp and we activate your credits within minutes.') + '</p>' +
          '</div>' +
          '<div class="pm-due">' +
            '<div class="pm-due-row"><span>' + t('الباقة', 'Pack') + '</span><b id="pmPackName"></b></div>' +
            '<div class="pm-due-row pm-due-amount"><span>' + t('المبلغ المطلوب', 'Amount due') + '</span><b id="pmAmount"></b></div>' +
          '</div>' +
          '<div class="pm-vf" id="pmVf">' +
            '<span class="pm-vf-label">' + t('رقم فودافون كاش', 'Vodafone Cash number') + '</span>' +
            '<div class="pm-vf-row">' +
              '<span class="pm-vf-num" id="pmNumber" dir="ltr"></span>' +
              '<button class="pm-copy" type="button" id="pmCopy">' + t('نسخ', 'Copy') + '</button>' +
            '</div>' +
            '<div class="pm-vf-owner">' + t('صاحب المحفظة: محمد', 'Wallet name: Mohamed') + '</div>' +
          '</div>' +
          '<div class="pm-off hidden" id="pmOff">' + t('الدفع المصري غير متاح حاليًا', 'Egyptian wallet payment is not available right now') + '</div>' +
          '<ol class="pm-list">' +
            '<li>' + t('حوّل المبلغ المطلوب على الرقم اللي فوق من محفظتك.', 'Send the amount above from your wallet to that number.') + '</li>' +
            '<li>' + t('صوّر التحويل صورة كاملة تبيّن المبلغ والتاريخ ورقم المحفظة اللي حوّلت منها.', 'Take a full screenshot of the transfer showing the amount, the date and the wallet you sent from.') + '</li>' +
            '<li>' + t('ابعت الصورة ورقم المحفظة والبريد المسجل بيه حسابك على المنصة على واتساب.', 'Send the screenshot, the wallet number and the email on your account on WhatsApp.') + '</li>' +
            '<li>' + t('يتم التفعيل خلال دقائق، والدعم متاح ٢٤ ساعة.', 'Activation within minutes, and support is available 24 hours.') + '</li>' +
          '</ol>' +
          '<a class="pm-wa hidden" id="pmWa" href="#" target="_blank" rel="noopener">' + ICON_WA + '<span>' + t('إرسال البيانات على واتساب', 'Send the details on WhatsApp') + '</span></a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);

    el.addEventListener('click', function (e) { if (e.target === el) closeSheet(); });
    el.querySelector('#pmClose').addEventListener('click', closeSheet);
    el.querySelector('#pmIntl').addEventListener('click', function () {
      var pack = sheetPack;
      closeSheet();
      if (pack) goToCheckoutPage(pack);
    });
    el.querySelector('#pmLocal').addEventListener('click', function () {
      setStep('local');
      fillLocal();
    });
    el.querySelector('#pmBack').addEventListener('click', function () { setStep('choose'); });
    el.querySelector('#pmCopy').addEventListener('click', copyNumber);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet && !sheet.classList.contains('hidden')) closeSheet();
    });
    sheet = el;
    return el;
  }

  function setStep(step) {
    var choose = document.getElementById('pmStepChoose');
    var local = document.getElementById('pmStepLocal');
    if (!choose || !local) return;
    choose.classList.toggle('hidden', step !== 'choose');
    local.classList.toggle('hidden', step !== 'local');
    if (sheet) sheet.scrollTop = 0;
  }

  async function fillLocal() {
    var pack = PACKS[sheetPack];
    if (!pack) return;
    var amount = fmtEgp(pack.egp);
    var label = packLabel(pack);
    var nameEl = document.getElementById('pmPackName');
    var amountEl = document.getElementById('pmAmount');
    if (nameEl) nameEl.textContent = label;
    if (amountEl) amountEl.textContent = t(amount + ' جنيه', amount + ' EGP');

    var st = await loadSettings(true);
    var vf = onlyDigits(st.vodafone_cash_number || '');
    var wa = waLink(onlyDigits(st.whatsapp_number || '') || vf);
    var has = !!vf;

    var vfBox = document.getElementById('pmVf');
    var offBox = document.getElementById('pmOff');
    var waBtn = document.getElementById('pmWa');
    var numEl = document.getElementById('pmNumber');
    if (vfBox) vfBox.classList.toggle('hidden', !has);
    if (offBox) offBox.classList.toggle('hidden', has);
    if (numEl) numEl.textContent = has ? vf : '';
    if (waBtn) {
      if (has && wa) {
        waBtn.classList.remove('hidden');
        waBtn.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(waMessage(pack, amount, label));
      } else {
        waBtn.classList.add('hidden');
      }
    }
  }

  // Copy the number, with a plain-textarea fallback for browsers that refuse
  // the async clipboard. The button only says "copied" when a copy really
  // happened; if both routes fail it says so instead of lying.
  function copyNumber() {
    var el = document.getElementById('pmNumber');
    var txt = el ? el.textContent.trim() : '';
    if (!txt) return;

    var settled = false;
    var ok = function () { if (!settled) { settled = true; flashCopied(true); } };
    var bad = function () { if (!settled) { settled = true; flashCopied(false); } };
    var legacy = function () { if (settled) return; if (legacyCopy(txt)) ok(); else bad(); };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(txt).then(ok, legacy);
      } catch (e) {
        legacy();
      }
      // Some browsers leave the promise pending when the tab is not focused.
      setTimeout(legacy, 700);
    } else {
      legacy();
    }
  }

  function legacyCopy(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var done = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!done;
    } catch (e) {
      return false;
    }
  }

  function flashCopied(success) {
    var b = document.getElementById('pmCopy');
    if (!b) return;
    b.textContent = success ? t('تم النسخ', 'Copied') : t('تعذر النسخ', 'Copy failed');
    b.classList.toggle('is-copied', !!success);
    setTimeout(function () {
      b.textContent = t('نسخ', 'Copy');
      b.classList.remove('is-copied');
    }, 1600);
  }

  function showPaymentSheet(pack) {
    buildSheet();
    sheetPack = pack;
    var sub = document.getElementById('pmSub');
    if (sub) sub.textContent = t(
      'الأسعار بالدولار للدفع بالكارت من أي دولة، وبالجنيه للدفع من مصر بالمحافظ الإلكترونية.',
      'Prices are in US dollars for card payments from anywhere, and in Egyptian pounds for wallet payments inside Egypt.');
    setStep('choose');
    sheet.classList.remove('hidden');
    document.documentElement.classList.add('pm-open');
  }

  function closeSheet() {
    if (!sheet) return;
    sheet.classList.add('hidden');
    document.documentElement.classList.remove('pm-open');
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

  // Any page change closes the sheet: it belongs to the page it opened on.
  function wrapNavigate() {
    if (typeof window.navigate !== 'function' || window.navigate.__wcWrapped) return;
    var original = window.navigate;
    var wrapped = function () {
      closeSheet();
      return original.apply(this, arguments);
    };
    wrapped.__wcWrapped = true;
    window.navigate = wrapped;
  }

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
    wrapNavigate();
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
