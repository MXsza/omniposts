/* Omniposts — hero v2 interactions (nx-*)
   Motion: one IntersectionObserver + CSS transitions. No library.
   Plan buttons: logged-out visitor -> signup/login with the plan remembered. */
(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function markIn(el) { el.classList.add('nx-in'); }

  function revealAll() {
    document.querySelectorAll('.nx-reveal, .nx-stage, .nx-stats, .nx-seal-break, .nx-card')
      .forEach(markIn);
  }

  function initReveal() {
    var targets = document.querySelectorAll('.nx-reveal, .nx-stage, .nx-stats, .nx-card');
    if (reduced || !('IntersectionObserver' in window)) { revealAll(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        markIn(e.target);
        if (e.target.classList.contains('nx-stage')) {
          var seal = e.target.querySelector('.nx-seal-break');
          if (seal) setTimeout(function () { markIn(seal); }, 520);
        }
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
    // safety net: whatever the observer misses settles to its final state
    setTimeout(revealAll, 1500);
  }

  function initParallax() {
    var stage = document.querySelector('.nx-stage-in');
    if (!stage || reduced) return;
    if (!window.matchMedia || !window.matchMedia('(hover:hover)').matches) return;
    var raf = null;
    window.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var y = Math.min(window.scrollY || 0, 420);
        stage.style.setProperty('--nx-py', (y * -0.03).toFixed(2) + 'px');
        raf = null;
      });
    }, { passive: true });
  }

  /* ---- plan selection ---- */
  var PLAN_KEY = 'nx_plan';

  function readPlan() {
    try { return JSON.parse(localStorage.getItem(PLAN_KEY) || 'null'); } catch (e) { return null; }
  }

  window.nxPlan = function (key, label) {
    try { localStorage.setItem(PLAN_KEY, JSON.stringify({ key: key, label: label })); } catch (e) {}
    var logged = (typeof currentUser !== 'undefined') && currentUser;
    if (logged && typeof requestPack === 'function') { requestPack(label); return; }
    if (typeof navigate === 'function') navigate('signup');
  };

  window.nxScrollToPricing = function () {
    var el = document.getElementById('nx-pricing');
    if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  function paintPlanNote() {
    var card = document.querySelector('#page-signup .auth-card');
    if (!card) return;
    var plan = readPlan();
    var note = card.querySelector('.nx-plan-note');
    if (!plan) { if (note) note.remove(); return; }
    var ar = (typeof lang === 'undefined') || lang === 'ar';
    if (!note) {
      note = document.createElement('div');
      note.className = 'nx-plan-note';
      var firstField = card.querySelector('.field');
      card.insertBefore(note, firstField || null);
    }
    note.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' +
      '<span>' + (ar ? 'الباقة المختارة: ' : 'Selected plan: ') + String(plan.label) + '</span>';
  }

  function boot() {
    initReveal();
    initParallax();
    // keep the chosen plan visible on the signup page
    if (typeof window.navigate === 'function' && !window.navigate.__nxWrapped) {
      var base = window.navigate;
      var wrapped = function (page, skip) {
        base(page, skip);
        if (page === 'signup' || page === 'login') setTimeout(paintPlanNote, 0);
      };
      wrapped.__nxWrapped = true;
      window.navigate = wrapped;
    }
    paintPlanNote();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
