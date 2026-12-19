/* Omniposts — landing sections (nx-landing)
   Motion + interaction only: scroll reveal, the three-step tour, the two-links
   tabs, the design strip and the FAQ accordion. No libraries. */
(function () {
  'use strict';

  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lang = function () { return document.documentElement.lang === 'en' ? 'en' : 'ar'; };

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    var els = document.querySelectorAll('#page-home .nxl-r, #page-home .nxl-rule');
    if (!els.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () { els.forEach(function (el) { el.classList.add('is-in'); }); }, 2200);
  }

  /* ---------- three-step tour ---------- */
  function initSteps() {
    var list = document.getElementById('nxlSteps');
    if (!list) return;
    var steps = Array.prototype.slice.call(list.querySelectorAll('.nxl-step'));
    var screens = Array.prototype.slice.call(document.querySelectorAll('.nxl-phone [data-screen]'));
    if (!steps.length || !screens.length) return;
    var current = 0, timer = null, paused = false;

    function show(i) {
      current = (i + steps.length) % steps.length;
      steps.forEach(function (s, n) { s.setAttribute('aria-selected', n === current ? 'true' : 'false'); });
      screens.forEach(function (sc, n) { sc.hidden = n !== current; });
    }
    function start() {
      if (reduced || timer) return;
      timer = setInterval(function () { if (!paused) show(current + 1); }, 5200);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    steps.forEach(function (s, n) {
      s.addEventListener('click', function () { show(n); });
      s.addEventListener('mouseenter', function () { paused = true; });
      s.addEventListener('mouseleave', function () { paused = false; });
      s.addEventListener('focus', function () { paused = true; });
      s.addEventListener('blur', function () { paused = false; });
    });
    show(0);
    start();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
  }

  /* ---------- two-links tabs ---------- */
  function initTabs() {
    var bar = document.getElementById('nxlTabs');
    if (!bar) return;
    var tabs = Array.prototype.slice.call(bar.querySelectorAll('.nxl-tab'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.nxl-panel[data-panel]'));
    var screens = Array.prototype.slice.call(document.querySelectorAll('.nxl-phone [data-panel-screen]'));
    if (!tabs.length) return;

    function show(key) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === key;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function (p) {
        var on = p.getAttribute('data-panel') === key;
        p.hidden = !on;
        if (on) { p.classList.remove('nxl-anim'); void p.offsetWidth; p.classList.add('nxl-anim'); }
      });
      screens.forEach(function (s) { s.hidden = s.getAttribute('data-panel-screen') !== key; });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { show(t.getAttribute('data-tab')); });
    });
    show('guest');
  }

  /* ---------- design strip ---------- */
  function templateCard(t) {
    var name = lang() === 'ar' ? (t.nameAr || t.nameEn || t.id) : (t.nameEn || t.nameAr || t.id);
    var cat = lang() === 'ar' ? 'دعوة' : 'Invitation';
    var img = t.cover ? '<img src="' + t.cover + '" alt="" loading="lazy" decoding="async">' : '';
    return '<button type="button" class="nxl-tpl" onclick="previewTemplate(\'' + t.id + '\')" aria-label="' + name + '">' +
      '<span class="nxl-tpl-frame">' + img +
        '<span class="nxl-tpl-eye" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></span>' +
      '</span>' +
      '<span class="nxl-tpl-meta"><span class="nxl-tpl-name">' + name + '</span><span class="nxl-tpl-cat">' + cat + '</span></span>' +
    '</button>';
  }

  function renderGallery() {
    var track = document.getElementById('nxlTrack');
    if (!track || typeof TEMPLATES === 'undefined' || !TEMPLATES.length) return;
    var list = TEMPLATES.filter(function (t) { return t.cover; });
    if (!list.length) return;
    var html = list.map(templateCard).join('');
    track.innerHTML = html + html;
  }

  /* ---------- faq ---------- */
  function initFaq() {
    var root = document.getElementById('nxlFaq');
    if (!root) return;
    var items = Array.prototype.slice.call(root.querySelectorAll('.nxl-faq-item'));
    items.forEach(function (item) {
      var btn = item.querySelector('.nxl-q');
      var body = item.querySelector('.nxl-a');
      if (!btn || !body) return;
      btn.addEventListener('click', function () {
        var open = item.classList.contains('is-open');
        items.forEach(function (other) {
          if (other === item) return;
          other.classList.remove('is-open');
          var ob = other.querySelector('.nxl-a'), obtn = other.querySelector('.nxl-q');
          if (ob) ob.style.height = '0px';
          if (obtn) obtn.setAttribute('aria-expanded', 'false');
        });
        item.classList.toggle('is-open', !open);
        btn.setAttribute('aria-expanded', String(!open));
        body.style.height = open ? '0px' : body.scrollHeight + 'px';
      });
    });
    window.addEventListener('resize', function () {
      items.forEach(function (item) {
        if (!item.classList.contains('is-open')) return;
        var body = item.querySelector('.nxl-a');
        if (body) body.style.height = body.scrollHeight + 'px';
      });
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    initReveal();
    initSteps();
    initTabs();
    renderGallery();
    initFaq();

    // keep the design strip and the counters in the current language
    if (typeof window.toggleLang === 'function' && !window.toggleLang.__nxlWrapped) {
      var base = window.toggleLang;
      var wrapped = function () {
        base.apply(this, arguments);
        renderGallery();
      };
      wrapped.__nxlWrapped = true;
      window.toggleLang = wrapped;
    }
    // re-observe the reveal targets when the visitor returns to the home page
    if (typeof window.navigate === 'function' && !window.navigate.__nxlWrapped) {
      var nav = window.navigate;
      var wrappedNav = function (page, skip) {
        nav(page, skip);
        if (page === 'home') { renderGallery(); setTimeout(initReveal, 0); }
      };
      wrappedNav.__nxlWrapped = true;
      window.navigate = wrappedNav;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
