// ============================================================================
// Omniposts Supabase Client (Postgres + Storage with strict RLS)
// Uses ONLY the public anon key. Falls back to localStorage when unconfigured.
// ============================================================================
(function(){
  const cfg = window.OMNIPOSTS_CONFIG || {};
  let clientPromise = null;

  function isConfigured(){
    return !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
              cfg.SUPABASE_URL.startsWith('https://'));
  }

  async function getClient(){
    if (!isConfigured()) return null;
    if (clientPromise) return clientPromise;
    clientPromise = new Promise((resolve) => {
      if (window.supabase && window.supabase.createClient){
        resolve(window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY));
        return;
      }
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
      s.onload = () => resolve(window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY));
      s.onerror = () => { console.warn('Could not load Supabase SDK'); resolve(null); };
      document.head.appendChild(s);
    });
    return clientPromise;
  }

  function resolveAsset(relPath){
    if (!relPath) return '';
    if (/^https?:\/\//i.test(relPath)) return relPath;
    if (cfg.USE_STORAGE_FOR_ASSETS && isConfigured()){
      const clean = relPath.replace(/^\/?assets\/img\//, '');
      return `${cfg.SUPABASE_URL}/storage/v1/object/public/${cfg.STORAGE_BUCKET}/${clean}`;
    }
    return relPath;
  }

  async function fetchInvitationById(id){
    const sb = await getClient();
    if (!sb || !id) return null;
    const { data, error } = await sb
      .from('invitations')
      .select('id, slug, tpl_id, payload, is_published, created_at')
      .eq('id', id)
      .eq('is_published', true)
      .maybeSingle();
    if (error || !data) return null;
    const inv = Object.assign({}, data.payload || {}, { id: data.id, slug: data.slug || '', tplId: data.tpl_id });
    // Fetch RSVPs/wishes counts if allowed
    const { data: rsvpRows } = await sb
      .from('rsvps')
      .select('guest_name, status, guest_count, wish, created_at')
      .eq('invitation_id', id)
      .order('created_at', { ascending: false });
    if (Array.isArray(rsvpRows)){
      inv.rsvps = rsvpRows.map(r => ({
        name: r.guest_name, status: r.status, count: r.guest_count, wish: r.wish || ''
      }));
    }
    return inv;
  }

  // The public guest link is /i/<slug>. Anyone may open it: the row is read
  // with the publishable key and only published invitations are returned.
  async function fetchInvitationBySlug(slug){
    const sb = await getClient();
    if (!sb || !slug) return null;
    const { data, error } = await sb
      .from('invitations')
      .select('id, slug, tpl_id, payload, is_published, created_at')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (error || !data) return null;
    const inv = Object.assign({}, data.payload || {}, {
      id: data.id, remoteId: data.id, slug: data.slug || slug, tplId: data.tpl_id
    });
    const { data: rsvpRows } = await sb
      .from('rsvps')
      .select('guest_name, status, guest_count, wish, created_at')
      .eq('invitation_id', data.id)
      .order('created_at', { ascending: false });
    if (Array.isArray(rsvpRows)){
      inv.rsvps = rsvpRows.map(r => ({
        name: r.guest_name, status: r.status, count: r.guest_count, wish: r.wish || ''
      }));
    }
    return inv;
  }

  // The client stats link is opened by the designer's customer, who has no
  // account, so the report comes from a database function that returns only
  // the fields the report shows, for the published invitation holding the slug.
  async function fetchPublicStats(slug){
    const sb = await getClient();
    if (!sb || !slug) return null;
    const { data, error } = await sb.rpc('invitation_public_stats', { p_slug: slug });
    if (error || !data) return null;
    return data;
  }

  // Old ?id=<uuid> links still work: this returns the slug to redirect to.
  async function fetchInvitationSlugById(id){
    const sb = await getClient();
    if (!sb || !id) return null;
    const { data, error } = await sb
      .from('invitations')
      .select('id, slug')
      .eq('id', id)
      .eq('is_published', true)
      .maybeSingle();
    if (error || !data) return null;
    return data.slug || null;
  }

  // Every invitation of the signed-in designer, straight from the database.
  // The dashboard list is built from this, not from localStorage.
  async function listMyInvitations(){
    const sb = await getClient();
    if (!sb) return [];
    const { data: authData } = await sb.auth.getUser();
    const ownerId = (authData && authData.user) ? authData.user.id : null;
    if (!ownerId) return [];
    const { data, error } = await sb
      .from('invitations')
      .select('id, slug, tpl_id, title, payload, created_at, updated_at, owner_id, rsvps(guest_name, status, guest_count, wish, created_at)')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data;
  }

  // Real per-designer counts for the admin panel.
  async function listAllInvitations(){
    const sb = await getClient();
    if (!sb) return [];
    const { data, error } = await sb
      .from('invitations')
      .select('id, owner_id, created_at')
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data;
  }

  function isUuid(v){
    return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
  }

  // Update one already-published invitation in Postgres. The database row is the
  // source of truth for guest links; localStorage stays as an offline fallback.
  // Editing reuses the existing row id and never spends a credit. There is no
  // insert fallback here on purpose: new invitations can only be created by
  // public.issue_invitation(), which charges the credit in the same transaction.
  async function saveInvitation(inv){
    const sb = await getClient();
    if (!sb) return { ok: false, reason: 'not_configured' };
    const { data: authData } = await sb.auth.getUser();
    const ownerId = (authData && authData.user) ? authData.user.id : null;
    if (!ownerId) return { ok: false, reason: 'not_signed_in' };

    const payload = Object.assign({}, inv);
    delete payload.remoteId;
    delete payload.publishedAt;
    const row = {
      owner_id: ownerId,
      tpl_id: inv.tplId,
      title: (inv.name2 ? `${inv.name1} & ${inv.name2}` : inv.name1) || inv.tplId,
      payload: payload,
      is_published: true
    };

    const existing = inv.remoteId || (isUuid(inv.id) ? inv.id : null);
    if (!existing) return { ok: false, reason: 'not_issued' };
    const { data, error } = await sb
      .from('invitations')
      .update(row)
      .eq('id', existing)
      .select('id, slug')
      .single();
    if (error || !data || !data.id) return { ok: false, error: (error && error.message) || 'update_failed' };
    return { ok: true, id: data.id, slug: data.slug || '', updated: true };
  }

  // Issue a brand-new invitation. One database call writes the invitation row
  // and spends the credit inside a single transaction, so the two can never
  // disagree: on any error there is no row and no charge. Resolves with
  // { ok:true, id, credits } only after the row is committed.
  async function issueInvitation(inv){
    const sb = await getClient();
    if (!sb) return { ok: false, reason: 'not_configured' };
    const { data: authData } = await sb.auth.getUser();
    const ownerId = (authData && authData.user) ? authData.user.id : null;
    if (!ownerId) return { ok: false, reason: 'not_signed_in' };

    const payload = Object.assign({}, inv);
    delete payload.remoteId;
    delete payload.publishedAt;
    const title = (inv.name2 ? `${inv.name1} & ${inv.name2}` : inv.name1) || inv.tplId;

    const { data, error } = await sb.rpc('issue_invitation', {
      p_tpl_id: inv.tplId,
      p_title: title,
      p_payload: payload
    });
    if (error) return { ok: false, error: error.message, code: error.code };
    if (!data || !data.id) return { ok: false, error: 'no_row_returned' };
    return { ok: true, id: data.id, slug: data.slug || '', credits: Number(data.credits) };
  }

  // RSVPs a guest left through a published guest link.
  async function fetchRsvps(invitationId){
    const sb = await getClient();
    if (!sb || !invitationId) return [];
    const { data, error } = await sb
      .from('rsvps')
      .select('guest_name, status, guest_count, wish, created_at')
      .eq('invitation_id', invitationId)
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data.map(r => ({
      name: r.guest_name, status: r.status, count: r.guest_count,
      wish: r.wish || '', at: r.created_at
    }));
  }

  async function submitRsvpRemote(invitationId, entry){
    const sb = await getClient();
    if (!sb) return { ok: false, reason: 'not_configured' };
    // A random token that belongs to this browser, not to the guest's name:
    // two guests called "محمد" keep their own replies, while a second send
    // from the same device for the same invitation is ignored by the database.
    let token = '';
    try {
      token = window.localStorage.getItem('omni_client_token') || '';
      if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)){
        token = 'ct_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
        window.localStorage.setItem('omni_client_token', token);
      }
    } catch (e) { token = ''; }
    const row = {
      invitation_id: invitationId,
      guest_name: entry.name,
      status: entry.status,
      guest_count: Math.max(1, parseInt(entry.count || 1, 10)),
      wish: entry.wish || ''
    };
    if (token) row.client_token = token;
    const { error } = await sb.from('rsvps').insert(row);
    // 23505 = the database already holds this device's reply for this
    // invitation: the guest tapped send twice, which is not a failure.
    if (error && error.code !== '23505') return { ok: false, error: error.message };
    return { ok: true };
  }

  const IMAGE_EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/avif': 'avif' };

  function fileExt(file){
    const byType = IMAGE_EXT[(file.type || '').toLowerCase()];
    if (byType) return byType;
    const fromName = (file.name || '').split('.').pop() || '';
    return (/^[a-z0-9]{1,5}$/i.test(fromName) ? fromName : 'bin').toLowerCase();
  }

  async function uploadMediaToStorage(file, folder){
    const sb = await getClient();
    if (!sb || !file) return { ok: false, reason: 'not_configured' };
    const ext = fileExt(file);
    const path = `${folder || 'uploads'}/${Date.now()}_${Math.random().toString(36).slice(2,8)}.${ext}`;
    const opts = { cacheControl: '31536000', upsert: false };
    if (file.type) opts.contentType = file.type;
    const { error } = await sb.storage.from(cfg.STORAGE_BUCKET).upload(path, file, opts);
    if (error) return { ok: false, error: error.message };
    const { data } = sb.storage.from(cfg.STORAGE_BUCKET).getPublicUrl(path);
    return { ok: true, url: data.publicUrl, path };
  }

  
  // ---------------------------------------------------------------------------
  // Live assets from Supabase Storage, with automatic fallback to the local file
  // ---------------------------------------------------------------------------
  function storageBase(){
    if (!cfg.USE_STORAGE_FOR_ASSETS || !isConfigured()) return null;
    return cfg.SUPABASE_URL.replace(/\/$/, '') + '/storage/v1/object/public/' + cfg.STORAGE_BUCKET + '/';
  }

  function storageUrlFor(value, base){
    if (!value || typeof value !== 'string') return null;
    // An absolute URL is already final: a Supabase Storage link, a designer
    // upload, data:, blob:, or a protocol-relative URL. Prefixing one of those
    // again produced nested links like
    // https://omniposts.online/https://<project>.supabase.co/... which 404'd.
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return null;
    const m = value.match(/(?:^|\/)assets\/img\/(.+)$/);
    return m ? base + m[1] : null;
  }

  // Rewrite the url(...) tokens of a CSS text, and only the relative ones.
  function rewriteCssUrls(text, base){
    if (!text || text.indexOf('assets/img/') === -1) return text;
    return String(text).replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, function(all, quote, raw){
      const next = storageUrlFor(String(raw).trim(), base);
      if (!next) return all;
      const q = quote || '"';
      return 'url(' + q + next + q + ')';
    });
  }

  function fixElement(el, base){
    if (!el || el.nodeType !== 1) return;
    const tag = el.tagName;
    if (tag === 'IMG' || tag === 'VIDEO' || tag === 'SOURCE'){
      const attr = (tag === 'VIDEO' && el.getAttribute('poster')) ? 'poster' : 'src';
      const current = el.getAttribute(attr);
      if (current && !el.getAttribute('data-omni-local') && !el.getAttribute('data-omni-fallback')){
        const next = storageUrlFor(current, base);
        if (next){
          el.setAttribute('data-omni-local', current);
          el.addEventListener('error', function(){
            const local = el.getAttribute('data-omni-local');
            el.setAttribute('data-omni-fallback', '1');
            if (local && el.getAttribute(attr) !== local) el.setAttribute(attr, local);
          }, { once: true });
          el.setAttribute(attr, next);
        }
      }
    }
    const style = el.getAttribute && el.getAttribute('style');
    if (style && style.indexOf('assets/img/') !== -1){
      const next = rewriteCssUrls(style, base);
      if (next !== style) el.setAttribute('style', next);
    }
  }

  function rewriteTree(root, base){
    if (!root || !base) return;
    const sel = 'img,video,source,[style*="assets/img/"]';
    if (root.nodeType === 1 && root.matches && root.matches(sel)) fixElement(root, base);
    if (root.querySelectorAll){
      Array.prototype.forEach.call(root.querySelectorAll(sel), function(el){ fixElement(el, base); });
    }
  }

  function rewriteStyleSheets(doc, base){
    try {
      Array.prototype.forEach.call(doc.styleSheets, function(sheet){
        let rules;
        try { rules = sheet.cssRules; } catch (e) { return; }
        if (!rules) return;
        Array.prototype.forEach.call(rules, function(rule){
          const text = rule.cssText || '';
          if (text.indexOf('assets/img/') === -1) return;
          const next = rewriteCssUrls(text, base);
          if (next === text) return;
          try {
            rule.cssText = next;
          } catch (e) {}
        });
      });
    } catch (e) {}
  }

  function applyStorageAssets(doc){
    const base = storageBase();
    if (!base || !doc || !doc.documentElement) return;
    rewriteTree(doc.documentElement, base);
    rewriteStyleSheets(doc, base);
    if (doc.__omniAssetsObserved) return;
    doc.__omniAssetsObserved = true;
    try {
      new MutationObserver(function(muts){
        muts.forEach(function(m){
          if (m.type === 'childList'){
            Array.prototype.forEach.call(m.addedNodes, function(n){ if (n.nodeType === 1) rewriteTree(n, base); });
          } else if (m.target && m.target.nodeType === 1){
            fixElement(m.target, base);
          }
        });
      }).observe(doc.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'poster', 'style'] });
    } catch (e) {}
  }

  // ---------------------------------------------------------------------------
  // Guest RSVP bridge: templates keep saving to localStorage, and when a guest
  // opens a real invitation (?id=<uuid>) the RSVP is also stored in Postgres.
  // ---------------------------------------------------------------------------
  function attachRsvpBridge(doc, win){
    if (!doc || doc.__omniRsvpBridge) return;
    doc.__omniRsvpBridge = true;
    doc.addEventListener('submit', function(ev){
      try {
        const form = ev.target;
        if (!form || !form.querySelector) return;
        const name = form.querySelector('#rName');
        const status = form.querySelector('#rStatus');
        const count = form.querySelector('#rCount');
        const wish = form.querySelector('#rWish');
        if (!name || !status) return;
        let invId = null;
        try { invId = new URLSearchParams(win.location.search).get('id'); } catch (e) {}
        if (!invId) invId = win.__omniActiveInvId || null;
        if (!invId || !window.OmniSupabase || !window.OmniSupabase.submitRsvpRemote) return;
        const st = status.value === 'no' ? 'no' : 'yes';
        let guests = parseInt((count && count.value) || '1', 10);
        if (!(guests >= 1)) guests = 1;
        if (guests > 20) guests = 20;
        const entry = {
          name: String(name.value || '').trim().slice(0, 120),
          status: st,
          count: guests,
          wish: String((wish && wish.value) || '').trim().slice(0, 600)
        };
        if (!entry.name) return;
        // One reply per guest per invitation. The button is closed while the
        // write is in flight, and the same name is not written twice from this
        // browser (the reply list is private, so the check is kept here).
        if (doc.__omniRsvpSending) return;
        doc.__omniRsvpSending = true;
        const btn = form.querySelector('button[type=submit]') || form.querySelector('.pill-btn');
        if (btn) btn.disabled = true;
        const done = function(){
          doc.__omniRsvpSending = false;
          if (btn) btn.disabled = false;
        };
        const sentKey = 'omni_rsvp_' + invId;
        let sent = [];
        try { sent = JSON.parse(win.localStorage.getItem(sentKey) || '[]'); } catch (e) { sent = []; }
        if (Array.isArray(sent) && sent.indexOf(entry.name) > -1) { done(); return; }
        window.OmniSupabase.submitRsvpRemote(invId, entry).then(function(res){
          if (res && res.ok){
            try {
              sent = Array.isArray(sent) ? sent : [];
              sent.push(entry.name);
              win.localStorage.setItem(sentKey, JSON.stringify(sent));
            } catch (e) {}
          }
          setTimeout(done, 1200);
        }).catch(function(){ done(); });
      } catch (e) {}
    }, true);
  }

  function bootBridges(){
    applyStorageAssets(document);
    attachRsvpBridge(document, window);
    document.addEventListener('load', function(ev){
      const t = ev.target;
      if (!t || t.tagName !== 'IFRAME') return;
      try {
        applyStorageAssets(t.contentDocument);
        attachRsvpBridge(t.contentDocument, t.contentWindow);
        setTimeout(function(){
          try {
            const w = t.contentWindow, d = t.contentDocument;
            if (!d || d.querySelector('#rName')) return;
            // A guest may already be typing: keep what they wrote across the
            // template's own re-render instead of clearing their reply.
            const keep = {};
            ['rName', 'rPhone', 'rStatus', 'rCount', 'rWish'].forEach(function(id){
              const el = d.getElementById(id);
              if (el) keep[id] = el.value;
            });
            ['renderInvitation', 'renderAll', 'buildSections'].forEach(function(fn){
              if (typeof w[fn] === 'function') { try { w[fn](); } catch (e) {} }
            });
            Object.keys(keep).forEach(function(id){
              const el = d.getElementById(id);
              if (el && keep[id]) el.value = keep[id];
            });
          } catch (e) {}
        }, 1500);
      } catch (e) {}
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootBridges);
  else bootBridges();

  window.OmniSupabase = {
    isConfigured, getClient, resolveAsset, applyStorageAssets, attachRsvpBridge,
    fetchInvitationById, fetchInvitationBySlug, fetchInvitationSlugById, fetchPublicStats,
    listMyInvitations, listAllInvitations,
    saveInvitation, issueInvitation, fetchRsvps, submitRsvpRemote, uploadMediaToStorage, isUuid
  };
})();
