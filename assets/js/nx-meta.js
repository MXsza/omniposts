/* Page titles, descriptions and Open Graph tags.
   Keeps the browser tab and the share card in step with the page and with the
   interface language, including when the app changes page without a reload.
   The guest invitation and the client statistics link are deliberately
   white-label: they carry the invitation's own name and never the platform
   name, so a designer can hand them to their client as they are. */
(function(){
  'use strict';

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

  function paint(title, desc){
    if (document.title !== title) document.title = title;
    setAttr('meta[name="description"]', 'content', desc || '');
    setAttr('meta[property="og:title"]', 'content', title);
    setAttr('meta[property="og:description"]', 'content', desc || '');
  }

  function coupleName(inv, l){
    var a = (inv && inv.name1 ? String(inv.name1) : '').trim();
    var b = (inv && inv.name2 ? String(inv.name2) : '').trim();
    if (a && b) return l === 'ar' ? a + ' و' + b : a + ' & ' + b;
    return a || b;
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

  function apply(){
    var l = lang();

    if (invitationOverlayOpen() && openInvitation){
      var who = coupleName(openInvitation, l);
      if (who){
        paint(
          l === 'ar' ? 'دعوة ' + who : who + ' — Invitation',
          l === 'ar'
            ? 'دعوة رقمية تفاعلية من ' + who + ': التفاصيل والموقع وتأكيد الحضور.'
            : 'An interactive digital invitation from ' + who + ': details, venue and RSVP.'
        );
        return;
      }
    }

    var page = visiblePage();

    if (page === 'stats'){
      var statsTitle = document.getElementById('statsTitle');
      var statsName = statsTitle ? String(statsTitle.textContent || '').trim() : '';
      var empty = !statsName || statsName === 'لا توجد دعوة محددة' || statsName === 'No invitation selected';
      if (!empty){
        paint(
          l === 'ar' ? 'إحصائيات دعوة ' + statsName : statsName + ' — Invitation statistics',
          l === 'ar'
            ? 'إحصائيات الحضور وردود الضيوف على دعوة ' + statsName + '.'
            : 'Guest responses and attendance for the ' + statsName + ' invitation.'
        );
        return;
      }
    }

    var title = TITLES[page] || TITLES.home;
    var desc = DESCS[page] || DESCS.home;
    paint(title[l], desc[l]);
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
