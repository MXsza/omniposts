/* One address per page.
   ---------------------------------------------------------------------------
   Every page of the platform gets its own URL (/pricing, /template, /sign-in …)
   instead of all of them living on "/". Moving between pages rewrites the
   address bar with the History API, so nothing reloads; the back and forward
   buttons walk the pages the visitor actually visited; and opening one of these
   addresses directly, or refreshing it, lands on that page.

   The page itself is still the same single document. Vercel rewrites each of
   these paths to /index.html (see vercel.json), so the file is served for all
   of them and this script reads the page out of the path.

   Guest and client links (/i/<slug> and /i/<slug>/stats) are served by their
   own function and are left completely alone: their address is the invitation.
   --------------------------------------------------------------------------- */
(function(){
  'use strict';

  var ROUTES = {
    home:      '/',
    designs:   '/template',
    pricing:   '/pricing',
    faq:       '/faq',
    help:      '/help',
    dashboard: '/dashboard',
    admin:     '/admin',
    login:     '/sign-in',
    signup:    '/sign-up',
    stats:     '/stats',
    privacy:   '/privacy',
    terms:     '/terms',
    refund:    '/refund',
    reset:     '/reset'
  };

  /* Addresses that also work and land on the same page. /designs and the short
     forms were never handed out; they are here so either spelling of a link a
     visitor types still opens the right page. */
  var ALIASES = {
    '/designs':   'designs',
    '/templates': 'designs',
    '/signin':    'login',
    '/login':     'login',
    '/signup':    'signup',
    '/register':  'signup'
  };

  var BY_PATH = {};
  for (var key in ROUTES){
    if (Object.prototype.hasOwnProperty.call(ROUTES, key)) BY_PATH[ROUTES[key]] = key;
  }
  for (var alias in ALIASES){
    if (Object.prototype.hasOwnProperty.call(ALIASES, alias)) BY_PATH[alias] = ALIASES[alias];
  }

  /* The invitation and the client report keep the address they were handed. */
  if (/^\/i\/[A-Za-z0-9_-]+(\/stats)?\/?$/.test(location.pathname || '')) return;

  function norm(path){
    var p = String(path || '').toLowerCase();
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return p || '/';
  }

  function pageFromPath(){
    return BY_PATH[norm(location.pathname)] || null;
  }

  function pathFor(page){
    return Object.prototype.hasOwnProperty.call(ROUTES, page) ? ROUTES[page] : null;
  }

  function visiblePage(){
    var el = document.querySelector('.page:not(.hidden)');
    var id = el && el.id ? String(el.id).replace(/^page-/, '') : '';
    return id || 'home';
  }

  /* Links handed out before these pages had addresses of their own. */
  function legacyPage(){
    var params;
    try { params = new URLSearchParams(location.search); } catch (e) { return null; }
    var policy = params.get('policy');
    var go = params.get('go');
    if (policy && Object.prototype.hasOwnProperty.call(ROUTES, policy)) return policy;
    if (go && Object.prototype.hasOwnProperty.call(ROUTES, go)) return go;
    return null;
  }

  /* The canonical link and the share address follow the page, so a page with an
     address of its own is not read as a copy of the home page. Nothing here
     touches anything the visitor can see. */
  /* Pages that belong to one account are not for the index. Everything else is
     indexable, and the tag is removed the moment a public page is shown. */
  var PRIVATE = { dashboard: 1, admin: 1, login: 1, signup: 1, stats: 1, reset: 1 };

  function head(){
    var page = visiblePage();
    var url = location.origin + (pathFor(page) || '/');
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', url);
    var ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', url);

    var robots = document.querySelector('meta[name="robots"]');
    if (PRIVATE[page]){
      if (!robots){
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        document.head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex, follow');
    } else if (robots){
      robots.parentNode.removeChild(robots);
    }
  }

  function sync(mode){
    var page = visiblePage();
    var path = pathFor(page) || '/';
    head();
    if (norm(location.pathname) === path) return;
    try {
      var state = { page: page };
      if (mode === 'push') history.pushState(state, '', path);
      else history.replaceState(state, '', path);
    } catch (e) {}
  }

  var suppress = false;
  var firstCall = true;
  var routed = false;
  var original = window.navigate;

  if (typeof original === 'function'){
    window.navigate = function(page, skipSave){
      /* The app asks for its own first page once, on boot, with skipSave set —
         a click never passes it. That call is the one the address overrides,
         and the app's own guards still run (a guest asking for the dashboard
         still lands on the sign-in page). */
      if (firstCall){
        firstCall = false;
        if (skipSave === true && !suppress){
          var fromPath = pageFromPath();
          var legacy = legacyPage();
          // A link handed out before these pages had addresses of their own
          // wins over the bare root. The root is always the home page: the
          // address decides, not the page the visitor happened to leave last.
          var wanted = (legacy && (!fromPath || fromPath === 'home')) ? legacy : fromPath;
          if (wanted){
            var first = original.call(this, wanted, true);
            routed = true;
            sync('replace');
            return first;
          }
        }
      }
      var result = original.call(this, page, skipSave);
      routed = true;
      if (!suppress) sync('push');
      return result;
    };
  }

  /* A click that never goes through navigate (there is none today) still ends
     on the right address, and a page that never picks a page at all — a
     password-recovery link returns before it does — is left on its address. */
  window.addEventListener('popstate', function(){
    var page = pageFromPath() || 'home';
    suppress = true;
    try {
      if (typeof window.navigate === 'function') window.navigate(page, true);
    } finally {
      suppress = false;
    }
  });

  /* Nothing is written to the address bar before the app has drawn its page,
     so a direct load of /pricing is never overwritten by the remembered page. */
  function boot(){
    if (!routed){
      if (++boot.tries < 160) return setTimeout(boot, 50);
      return;
    }
    sync('replace');
  }
  boot.tries = 0;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
