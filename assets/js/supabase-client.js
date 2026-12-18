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
      .select('id, tpl_id, payload, is_published, created_at')
      .eq('id', id)
      .eq('is_published', true)
      .maybeSingle();
    if (error || !data) return null;
    const inv = Object.assign({}, data.payload || {}, { id: data.id, tplId: data.tpl_id });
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

  async function saveInvitation(inv){
    const sb = await getClient();
    if (!sb) return { ok: false, reason: 'not_configured' };
    const { data: authData } = await sb.auth.getUser();
    const ownerId = (authData && authData.user) ? authData.user.id : null;
    const { data, error } = await sb
      .from('invitations')
      .insert({
        owner_id: ownerId,
        tpl_id: inv.tplId,
        title: (inv.name2 ? `${inv.name1} & ${inv.name2}` : inv.name1) || inv.tplId,
        payload: inv,
        is_published: true
      })
      .select('id')
      .single();
    if (error) return { ok: false, error: error.message };
    return { ok: true, id: data.id };
  }

  async function submitRsvpRemote(invitationId, entry){
    const sb = await getClient();
    if (!sb) return { ok: false, reason: 'not_configured' };
    const { error } = await sb.from('rsvps').insert({
      invitation_id: invitationId,
      guest_name: entry.name,
      status: entry.status,
      guest_count: Math.max(1, parseInt(entry.count || 1, 10)),
      wish: entry.wish || ''
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  async function uploadMediaToStorage(file, folder){
    const sb = await getClient();
    if (!sb || !file) return { ok: false, reason: 'not_configured' };
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    const path = `${folder || 'uploads'}/${Date.now()}_${Math.random().toString(36).slice(2,8)}.${ext}`;
    const { error } = await sb.storage.from(cfg.STORAGE_BUCKET).upload(path, file, {
      cacheControl: '31536000', upsert: false
    });
    if (error) return { ok: false, error: error.message };
    const { data } = sb.storage.from(cfg.STORAGE_BUCKET).getPublicUrl(path);
    return { ok: true, url: data.publicUrl, path };
  }

  window.OmniSupabase = {
    isConfigured, getClient, resolveAsset,
    fetchInvitationById, saveInvitation, submitRsvpRemote, uploadMediaToStorage
  };
})();
