/* Omniposts — landing sections (nx-landing)
   Motion + interaction only: scroll reveal, the design phone gallery, the
   two-links tabs and the FAQ accordion. No libraries. */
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

  /* ---------- design gallery: a marquee of phone-framed cards ---------- */
  var marquee = null;

  function sealInitials(t) {
    var f = (t.fields || []).filter(function (x) { return x.id === 'sealInitials'; })[0];
    var parts = String((f && f.def) || 'ي · م').split(/[·&|\/\-]+/)
      .map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length >= 2) return '<b>' + parts[0] + '</b><i></i><b>' + parts[1] + '</b>';
    return '<b>' + (parts[0] || 'ي') + '</b>';
  }

  function templateCard(t) {
    var name = lang() === 'ar' ? (t.nameAr || t.nameEn || t.id) : (t.nameEn || t.nameAr || t.id);
    var cat = t.category === 'wedding'
      ? (lang() === 'ar' ? 'دعوة زفاف' : 'Wedding invitation')
      : (lang() === 'ar' ? 'دعوة' : 'Invitation');
    var acc = (t.defaults && t.defaults.gold) || '#C49B55';
    var pri = (t.defaults && t.defaults.accent && t.id === 'layla_zomorod') ? '#123C30' : '#5C1D32';
    var img = t.cover ? '<img src="' + t.cover + '" alt="" loading="lazy" decoding="async">' : '';
    var glass = t.cover
      ? '<span class="pf-glass"><span class="pf-seal"><span class="pf-mono">' + sealInitials(t) + '</span>' +
        '<span class="pf-sub">' + (lang() === 'ar' ? 'افتح الدعوة' : 'Open') + '</span></span></span>'
      : '';
    return '<button type="button" class="nxl-tpl" onclick="previewTemplate(\'' + t.id + '\')" aria-label="' + name + '">' +
      '<span class="phone-frame" style="--pf-pri:' + pri + ';--pf-acc:' + acc + '">' +
        '<span class="pf-island" aria-hidden="true"></span>' + img + glass +
      '</span>' +
      '<span class="nxl-tpl-meta"><span class="nxl-tpl-name">' + name + '</span>' +
      '<span class="nxl-tpl-cat">' + cat + '</span></span>' +
    '</button>';
  }

  function renderGallery() {
    var track = document.getElementById('nxlTrack');
    if (!track || typeof TEMPLATES === 'undefined' || !TEMPLATES.length) return;
    var list = TEMPLATES.filter(function (t) { return t.cover; });
    if (!list.length) return;
    var html = list.map(templateCard).join('');
    track.innerHTML = html + html;
    var el = document.getElementById('nxlMarq');
    if (el) el.scrollLeft = 0;
  }

  /* auto-scrolls sideways, pauses on hover / touch / focus, drags with the mouse */
  function initMarquee() {
    var el = document.getElementById('nxlMarq');
    var track = document.getElementById('nxlTrack');
    if (!el || !track || marquee) return;
    marquee = el;
    if (reduced) return;

    var paused = false, down = false, moved = false, startX = 0, startScroll = 0, resumeTimer = 0, speed = 0.5;

    function half() { return track.scrollWidth / 2; }
    function wrap() {
      var h = half();
      if (h > 0 && el.scrollLeft >= h) el.scrollLeft -= h;
    }
    function resumeIn(ms) {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(function () { paused = false; }, ms);
    }
    function step() {
      if (!paused) { el.scrollLeft += speed; wrap(); }
      requestAnimationFrame(step);
    }

    el.addEventListener('mouseenter', function () { paused = true; });
    el.addEventListener('mouseleave', function () { if (!down) paused = false; });
    el.addEventListener('touchstart', function () { paused = true; }, { passive: true });
    el.addEventListener('touchend', function () { resumeIn(2200); }, { passive: true });
    el.addEventListener('focusin', function () { paused = true; });
    el.addEventListener('focusout', function () { paused = false; });
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; paused = true; startX = e.clientX; startScroll = el.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - startX) > 6) moved = true;
      el.scrollLeft = startScroll - (e.clientX - startX);
      wrap();
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      resumeIn(1400);
    });

    el.addEventListener('click', function (e) {
      if (!moved) return;
      e.preventDefault(); e.stopPropagation(); moved = false;
    }, true);

    requestAnimationFrame(step);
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
    initTabs();
    renderGallery();
    initMarquee();
    initFaq();

    if (typeof window.toggleLang === 'function' && !window.toggleLang.__nxlWrapped) {
      var base = window.toggleLang;
      var wrapped = function () {
        base.apply(this, arguments);
        renderGallery();
      };
      wrapped.__nxlWrapped = true;
      window.toggleLang = wrapped;
    }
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
