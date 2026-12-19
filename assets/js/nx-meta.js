/* Page titles, descriptions and Open Graph tags.
   Keeps the browser tab and the share card in step with the page and with the
   interface language, including when the app changes page without a reload.
   The two public links (the guest invitation and the client statistics link)
   carry no social card at all: no image, no title, no description, no platform
   name. They keep only their tab title, so the shared link reads as a bare URL
   instead of someone else's preview. */
(function(){
  'use strict';

  /* Tab titles: the site name, a pipe, then the page name — "Omniposts.online |
     التصميمات". Kept in their own map so the share-card titles below stay
     exactly as they were approved. */
  var TAB = {
    home:      { ar: 'Omniposts.online | منصة الدعوات الرقمية', en: 'Omniposts.online | Digital Invitations Platform' },
    designs:   { ar: 'Omniposts.online | التصميمات',  en: 'Omniposts.online | Designs' },
    pricing:   { ar: 'Omniposts.online | الأسعار',    en: 'Omniposts.online | Pricing' },
    faq:       { ar: 'Omniposts.online | الأسئلة الشائعة', en: 'Omniposts.online | FAQ' },
    help:      { ar: 'Omniposts.online | المساعدة',   en: 'Omniposts.online | Help' },
    dashboard: { ar: 'Omniposts.online | لوحة التحكم', en: 'Omniposts.online | Dashboard' },
    admin:     { ar: 'Omniposts.online | الإدارة',    en: 'Omniposts.online | Admin' },
    login:     { ar: 'Omniposts.online | تسجيل الدخول', en: 'Omniposts.online | Sign in' },
    signup:    { ar: 'Omniposts.online | إنشاء حساب', en: 'Omniposts.online | Create account' },
    stats:     { ar: 'Omniposts.online | الإحصائيات', en: 'Omniposts.online | Statistics' },
    privacy:   { ar: 'Omniposts.online | سياسة الخصوصية', en: 'Omniposts.online | Privacy policy' },
    terms:     { ar: 'Omniposts.online | الشروط والأحكام', en: 'Omniposts.online | Terms' },
    refund:    { ar: 'Omniposts.online | سياسة الاسترداد', en: 'Omniposts.online | Refund policy' },
    reset:     { ar: 'Omniposts.online | استعادة كلمة المرور', en: 'Omniposts.online | Reset password' }
  };

  var TITLES = {
    home:      { ar: 'Omniposts — منصة الدعوات الرقمية التفاعلية', en: 'Omniposts — Interactive Digital Invitations Platform' },
    designs:   { ar: 'التصميمات — Omniposts',   en: 'Designs — Omniposts' },
    pricing:   { ar: 'الأسعار — Omniposts',     en: 'Pricing — Omniposts' },
    faq:       { ar: 'الأسئلة الشائعة — Omniposts', en: 'FAQ — Omniposts' },
    help:      { ar: 'المساعدة — Omniposts',    en: 'Help — Omniposts' },
    dashboard: { ar: 'لوحة التحكم — Omniposts', en: 'Dashboard — Omniposts' },
    admin:     { ar: 'الإدارة — Omniposts',     en: 'Admin — Omniposts' },
    login:     { ar: 'تسجيل الدخول — Omniposts', en: 'Sign in — Omniposts' },
    signup:    { ar: 'إنشاء حساب — Omniposts',  en: 'Create account — Omniposts' },
    stats:     { ar: 'الإحصائيات — Omniposts',  en: 'Statistics — Omniposts' }
  };

  var DESCS = {
    home: {
      ar: 'منصة بالجملة لمصممي الدعوات الرقمية ومنظمي الحفلات: قوالب تفاعلية، رابط ضيوف، ورابط إحصائيات لكل مناسبة.',
      en: 'A wholesale platform for invitation designers and event planners: interactive templates, a guest link and a statistics link for every event.'
    },
    designs: {
      ar: 'تصفّح قوالب الدعوات الرقمية التفاعلية: زفاف، خطوبة، كتب كتاب، حنة، مولود، برايدل شاور، وكشف جنس المولود.',
      en: 'Browse interactive digital invitation templates: wedding, engagement, katb ketab, henna, baby, bridal shower and gender reveal.'
    },
    pricing: {
      ar: 'باقات دعوات بدون صلاحية انتهاء: Starter وPro وAgency VIP بأسعار جملة ورصيد دعوات دائم.',
      en: 'Invitation packs that never expire: Starter, Pro and Agency VIP at wholesale rates with a permanent credit balance.'
    },
    faq: {
      ar: 'أسئلة وأجوبة عن المنصة والقوالب والروابط والدفع وتفعيل الرصيد.',
      en: 'Answers about the platform, the templates, the links, payment and credit activation.'
    },
    help: {
      ar: 'تواصل مع فريق الدعم واعرف طريقة تفعيل الرصيد بعد الدفع.',
      en: 'Reach the support team and learn how credits are activated after payment.'
    },
    dashboard: {
      ar: 'أدر دعواتك وروابطك ورصيدك من مكان واحد.',
      en: 'Manage your invitations, links and credits in one place.'
    },
    admin: {
      ar: 'لوحة إدارة المستخدمين والدعوات وتفعيل الأرصدة.',
      en: 'Admin panel for users, invitations and credit activation.'
    },
    login: {
      ar: 'سجّل الدخول إلى حسابك في Omniposts لمتابعة دعواتك وروابطك.',
      en: 'Sign in to your Omniposts account to follow your invitations and links.'
    },
    signup: {
      ar: 'أنشئ حسابك في Omniposts وابدأ إصدار الدعوات لعملائك.',
      en: 'Create your Omniposts account and start issuing invitations for your clients.'
    },
    stats: {
      ar: 'إحصائيات الحضور وردود الضيوف على الدعوة.',
      en: 'Attendance and guest responses for the invitation.'
    }
  };

  var openInvitation = null;

  function lang(){
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }

  function setAttr(selector, attr, value){
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }

  function paint(tab, title, desc, image){
    if (document.title !== tab) document.title = tab;
    setAttr('meta[name="description"]', 'content', desc || '');
    setAttr('meta[property="og:title"]', 'content', title);
    setAttr('meta[property="og:description"]', 'content', desc || '');
    if (image){
      setAttr('meta[property="og:image"]', 'content', image);
      setAttr('meta[name="twitter:image"]', 'content', image);
    }
    setAttr('meta[name="twitter:title"]', 'content', title);
    setAttr('meta[name="twitter:description"]', 'content', desc || '');
    setAttr('meta[name="twitter:card"]', 'content', 'summary_large_image');
  }

  /* The two public links show no social card at all. Any og:/twitter: tag and
     the description are removed from the document, and only the tab title is
     left, so a crawler that runs JavaScript finds nothing to build a card
     from. */
  function stripCard(){
    var kill = 'meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]';
    var nodes = document.querySelectorAll(kill);
    for (var i = 0; i < nodes.length; i++) nodes[i].parentNode.removeChild(nodes[i]);
  }

  function titleOnly(t){
    stripCard();
    if (document.title !== t) document.title = t;
  }

  function paintInvitation(inv, l){
    var who = coupleName(inv, l);
    titleOnly(who ? (l === 'ar' ? 'دعوة ' + who : who + ' — Invitation') : (l === 'ar' ? 'دعوة' : 'Invitation'));
  }

  function coupleName(inv, l){
    var a = (inv && inv.name1 ? String(inv.name1) : '').trim();
    var b = (inv && inv.name2 ? String(inv.name2) : '').trim();
    if (a && b) return l === 'ar' ? a + ' و' + b : a + ' & ' + b;
    return a || b;
  }

  function publicRoute(){
    var m = String(location.pathname || '').match(/^\/i\/[A-Za-z0-9_-]+(\/stats)?\/?$/);
    return m ? { stats: !!m[1] } : null;
  }

  function visiblePage(){
    var el = document.querySelector('.page:not(.hidden)');
    var id = el && el.id ? String(el.id) : '';
    return id.replace(/^page-/, '') || 'home';
  }

  function invitationOverlayOpen(){
    var el = document.getElementById('invOverlay');
    return !!el && !el.classList.contains('hidden');
  }

  var PUBLIC_DOC = publicRoute() !== null;

  function statsTitleText(l){
    var el = document.getElementById('statsTitle');
    var name = el ? String(el.textContent || '').trim() : '';
    var empty = !name || name === 'لا توجد دعوة محددة' || name === 'No invitation selected';
    if (empty) return null;
    return l === 'ar' ? 'إحصائيات دعوة ' + name : name + ' — Invitation statistics';
  }

  function isStatsDoc(){
    return /\/stats\/?$/.test(String(location.pathname || '')) || /[?&]stats=/.test(String(location.search || ''));
  }

  function apply(){
    var l = lang();
    var page = visiblePage();
    if (document.body && document.body.getAttribute('data-page') !== page){
      document.body.setAttribute('data-page', page);
    }

    /* A public link (/i/<slug> or /i/<slug>/stats) keeps no social card at all
       for the whole life of the document: no image, no title, no description,
       no platform name. Even if the app later swaps what it shows, the tags
       never come back — only the tab title moves. */
    if (PUBLIC_DOC){
      if (invitationOverlayOpen() && openInvitation){ paintInvitation(openInvitation, l); return; }
      var st = statsTitleText(l);
      if (st){ titleOnly(st); return; }
      if (isStatsDoc()){ titleOnly(l === 'ar' ? 'إحصائيات الدعوة' : 'Invitation statistics'); return; }
      stripCard();
      return;
    }

    if (invitationOverlayOpen() && openInvitation){
      paintInvitation(openInvitation, l);
      return;
    }

    if (page === 'stats'){
      var statsTitle = statsTitleText(l);
      if (statsTitle){ titleOnly(statsTitle); return; }
    }

    var tab = TAB[page] || TAB.home;
    var title = TITLES[page] || TITLES.home;
    var desc = DESCS[page] || DESCS.home;
    paint(tab[l], title[l], desc[l]);
  }

  window.NXMeta = {
    apply: apply,
    invitation: function(inv){
      openInvitation = inv || null;
      apply();
      setTimeout(apply, 90);
    },
    closeInvitation: function(){
      openInvitation = null;
      apply();
    }
  };

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
  window.addEventListener('load', apply);
  window.addEventListener('popstate', apply);
})();
