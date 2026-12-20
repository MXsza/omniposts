const CATEGORIES = [
  {id:'all', ar:'الكل', en:'All'},
  {id:'wedding', ar:'زفاف', en:'Wedding'},
  {id:'engagement', ar:'خطوبة', en:'Engagement'},
  {id:'katb', ar:'كتب كتاب', en:'Katb Ketab'},
  {id:'henna', ar:'حنة', en:'Henna'},
  {id:'bridal_shower', ar:'برايدل شاور', en:'Bridal Shower'},
  {id:'baby', ar:'مولود', en:'Newborn'},
  {id:'gender_reveal', ar:'كشف جنس المولود', en:'Gender Reveal'}
];

// Ready to receive custom templates one by one from the user


const SVG_ICONS = {
  menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  wallet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
  sparkles:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M20 6 9 17l-5-5"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  layers:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  palette:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
  chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M7 16v-5"/><path d="M12 16V8"/><path d="M17 16v-3"/></svg>',
  shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>'
};

const FAQS = [
  {arQ:'كيف أبدأ كمصمم على المنصة؟', enQ:'How do I start as a designer?', arA:'أنشئ حساب استوديو مجاناً، اطلب إحدى باقات الجملة، وبعد التفعيل يمكنك إصدار الدعوات فوراً برصيد لا ينتهي.', enA:'Create a free studio account, order a wholesale pack, and start issuing invitations right after activation.'},
  {arQ:'ما فائدة الرابط الثاني (رابط العميل)؟', enQ:'What is the second link for?', arA:'ترسله لعميلك ليتابع منه عدد المؤكدين والمعتذرين وإجمالي الحضور ورسائل التهنئة لحظة بلحظة باسم عملك.', enA:'Share it with your client so they can track live RSVPs, headcounts, and wishes.'},
  {arQ:'هل يمكن وضع أغنية مختلفة لكل دعوة؟', enQ:'Can each invitation have its own song?', arA:'نعم، عند إنشاء كل دعوة يمكنك رفع ملف صوتي أو وضع رابط مباشر خاص بتلك الدعوة فقط.', enA:'Yes, you can upload an audio file or paste a direct URL independently for every invitation.'},
  {arQ:'هل ينتهي رصيد الباقات؟', enQ:'Do invitation credits expire?', arA:'لا، رصيدك يظل فعالاً بلا تاريخ انتهاء حتى تستخدم جميع الدعوات.', enA:'No, your credits never expire.'}
];

let lang = localStorage.getItem('op_v2_lang') || 'ar';
let users = [];          // designer profiles from Supabase (loaded only for the owner)
let currentUser = null;  // {id, name, email, is_owner, active, credits, plan, unlimited}
let invitations = [];
let activeCat = 'all';
let tplSearch = '';
let tplUsage = null; // template id -> number of invitations made with it
let lastIssuedId = null; // the invitation just issued, highlighted on the issued page
let tplSort = 'popular';
let draftSongData = '';
let draftSongFile = null;      // the picked file, kept so the designer can re-trim
let draftSongMeta = null;   // { name, duration, size } of the uploaded clip
let activeStatsId = null;
let statsFilter = 'all';
let activeAudio = null;
let templatePreviewUrls = {};
let tplUrlsLoaded = false;
let editingInvId = null;
let pendingTplId = null;
let currentPage = 'home';
let recoveryMode = false;

const $ = id => document.getElementById(id);
function esc(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function toast(msg){ const el=$('toast'); el.textContent=msg; el.classList.remove('hidden'); clearTimeout(toast._t); toast._t=setTimeout(()=>el.classList.add('hidden'),3000); }

function renderIcons(){
  document.querySelectorAll('[data-ic]').forEach(el => {
    const k = el.getAttribute('data-ic');
    if (SVG_ICONS[k]) el.innerHTML = SVG_ICONS[k];
  });
  $('menuBtn').innerHTML = SVG_ICONS.menu;
  $('invCloseBtn').innerHTML = SVG_ICONS.x;
}

function loadState(){
  try{
    invitations = JSON.parse(localStorage.getItem('op_v2_invitations') || '[]');
    templatePreviewUrls = JSON.parse(localStorage.getItem('op_v2_tpl_urls') || '{}');
  }catch(e){ invitations=[]; templatePreviewUrls={}; }
  // Accounts live in Supabase Auth now: drop the old plaintext password store.
  try{
    localStorage.removeItem('op_v2_users');
    localStorage.removeItem('op_v2_currentUserId');
  }catch(e){}
}
function saveState(){
  localStorage.setItem('op_v2_invitations', JSON.stringify(invitations));
  localStorage.setItem('op_v2_tpl_urls', JSON.stringify(templatePreviewUrls || {}));
}

// ---------------------------------------------------------------------------
// Per-template preview links. The owner pastes a live preview URL for each
// template in the admin panel; it is stored in public.platform_settings under
// tpl_preview:<template id>, so the link opens for every visitor on every
// device — not only in the browser that saved it. An empty value means the
// built-in template preview is used.
// ---------------------------------------------------------------------------
function tplPreviewKey(tid){ return 'tpl_preview:' + tid; }

async function loadTemplatePreviewUrls(){
  if (tplUrlsLoaded) return;
  tplUrlsLoaded = true;
  const client = await sbClient();
  if (!client){ tplUrlsLoaded = false; return; }
  try{
    const { data } = await client.from('platform_settings').select('key,value');
    let changed = false;
    (data || []).forEach(r => {
      if (!r || !r.key || r.key.indexOf('tpl_preview:') !== 0) return;
      const id = r.key.slice('tpl_preview:'.length);
      if (!id) return;
      const v = String(r.value || '').trim();
      if (v){
        if (templatePreviewUrls[id] !== v){ templatePreviewUrls[id] = v; changed = true; }
      } else if (templatePreviewUrls[id]){
        delete templatePreviewUrls[id];
        changed = true;
      }
    });
    if (changed){
      saveState();
      if (currentPage === 'admin' && $('adminTplUrlsGrid')) renderAdmin();
      else if (currentPage === 'designs') renderCatalog();
    }
  }catch(e){ tplUrlsLoaded = false; }
}

// Owner-only write, through the same owner-checked database function the
// payment numbers use. Returns true only when the server really stored it.
async function saveTemplateUrlToDb(tid, value){
  const client = await sbClient();
  if (!client) return false;
  const { error } = await client.rpc('admin_set_setting', { p_key: tplPreviewKey(tid), p_value: value });
  if (error){
    const raw = String(error.message || '');
    toast(raw.indexOf('not_owner') > -1
      ? (lang==='ar'?'التعديل ده للمالك فقط':'Owner only')
      : raw.indexOf('bad_url') > -1
        ? (lang==='ar'?'الرابط لازم يبدأ بـ https://':'The link must start with https://')
        : (lang==='ar'?'تعذر حفظ رابط المعاينة':'Could not save the preview link'));
    return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Supabase Auth: accounts live in Supabase (auth.users + public.profiles).
// is_owner / active / credits are read from the profile row and can never be
// written from here: the database decides them.
// ---------------------------------------------------------------------------
function sbClient(){
  return (window.OmniSupabase && typeof window.OmniSupabase.getClient === 'function')
    ? window.OmniSupabase.getClient()
    : Promise.resolve(null);
}

function profileToUser(profile, authUser){
  const meta = (authUser && authUser.user_metadata) || {};
  const owner = !!(profile && profile.is_owner);
  return {
    id: (profile && profile.id) || (authUser && authUser.id) || '',
    name: (profile && profile.full_name) || meta.full_name || (profile && profile.email) || (authUser && authUser.email) || '',
    email: (profile && profile.email) || (authUser && authUser.email) || '',
    is_owner: owner,
    active: !!(profile && profile.active),
    credits: Number((profile && profile.credits) || 0),
    plan: (profile && profile.plan) || null,
    unlimited: owner
  };
}

async function loadProfileRow(authUser){
  const client = await sbClient();
  if (!client || !authUser) return null;
  const { data, error } = await client
    .from('profiles')
    .select('id,email,full_name,plan,is_owner,active,credits')
    .eq('id', authUser.id)
    .maybeSingle();
  if (error){ console.warn('Profile load failed:', error.message); return null; }
  return data || null;
}

async function applySession(session){
  if (!session || !session.user){
    currentUser = null;
    users = [];
    return null;
  }
  const row = await loadProfileRow(session.user);
  currentUser = profileToUser(row, session.user);
  claimLegacyInvitations();
  return currentUser;
}

// Invitations saved before the switch were tied to a fake local user id.
// They only ever lived in this browser, so they belong to whoever signs in here.
function claimLegacyInvitations(){
  if (!currentUser) return;
  let changed = false;
  invitations.forEach(inv => {
    const owner = String(inv.ownerId || '');
    if (!owner || owner === 'draft' || owner.indexOf('u_') === 0){
      inv.ownerId = currentUser.id;
      changed = true;
    }
  });
  if (changed) saveState();
}

async function restoreSession(){
  const client = await sbClient();
  if (!client) return;
  try{
    const { data } = await client.auth.getSession();
    if (data && data.session) await applySession(data.session);
  }catch(e){ console.warn('Session restore failed:', e && e.message); }
  try{
    client.auth.onAuthStateChange((evt) => {
      if (evt === 'PASSWORD_RECOVERY'){
        recoveryMode = true;
        setTimeout(() => { showResetPassword(); }, 0);
        return;
      }
      if (evt === 'SIGNED_OUT'){
        setTimeout(() => { stopDashboardLive(); currentUser = null; users = []; renderAuth(); navigate('home'); }, 0);
      }
    });
  }catch(e){}
}

function authErrorText(err){
  const raw = String((err && (err.code || err.message)) || '');
  if (raw.indexOf('Invalid login credentials') > -1) return lang==='ar'?'البريد أو كلمة المرور غير صحيحة':'Invalid email or password';
  if (raw.indexOf('Email not confirmed') > -1) return lang==='ar'?'لازم تأكد بريدك الإلكتروني الأول':'Please confirm your email first';
  if (raw.indexOf('User already registered') > -1) return lang==='ar'?'هذا البريد مسجل بالفعل':'Email already registered';
  if (raw.indexOf('Password should be') > -1) return lang==='ar'?'كلمة المرور قصيرة جداً (6 أحرف على الأقل)':'Password is too short (6 characters minimum)';
  if (raw.indexOf('rate limit') > -1 || raw.indexOf('Too many') > -1) return lang==='ar'?'محاولات كثيرة، جرب بعد شوية':'Too many attempts, try again shortly';
  if (raw.indexOf('over_email_send_rate_limit') > -1 || raw.indexOf('email rate limit') > -1) return lang==='ar'?'تم إرسال رسائل كثيرة من الموقع في آخر ساعة، جرب تاني بعد شوية أو راسلنا على الدعم':'Too many emails were sent from the site in the last hour, try again a bit later';
  if (raw.indexOf('different from the old') > -1) return lang==='ar'?'كلمة المرور الجديدة لازم تختلف عن القديمة':'New password must be different from the old one';
  if (raw.indexOf('Auth session missing') > -1 || raw.indexOf('expired') > -1 || raw.indexOf('Invalid token') > -1) return lang==='ar'?'لينك الاستعادة غير صالح أو منتهي، اطلب لينك جديد':'Reset link is invalid or expired, request a new one';
  return (err && err.message) || (lang==='ar'?'حدث خطأ، حاول تاني':'Something went wrong, try again');
}

function isOwner(){ return !!(currentUser && currentUser.is_owner); }

function applyLang(){
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  document.querySelectorAll('[data-ar]').forEach(el => {
    el.textContent = lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
  });
  renderAuth();
  renderCatalog();
  renderFaq();
  if (currentUser) renderDashboard();
  if (isOwner()) renderAdmin();
  if (window.NXMeta) NXMeta.apply();
}

function toggleLang(){
  lang = lang === 'ar' ? 'en' : 'ar';
  localStorage.setItem('op_v2_lang', lang);
  applyLang();
}

function handleLogoClick(){
  if (!currentUser){ navigate('home'); return; }
  // Stay on current page if logged in; only redirect away from auth/landing pages
  if (currentPage === 'home' || currentPage === 'login' || currentPage === 'signup') navigate('dashboard');
  else window.scrollTo({top:0, behavior:'smooth'});
}
function toggleMobileMenu(){ $('mobileMenu').classList.toggle('hidden'); }

function navigate(page, skipSave){
  if (page === 'dashboard' && !currentUser) return navigate('login');
  if (page === 'issued' && !currentUser) return navigate('login');
  if (page === 'admin' && !isOwner()) return navigate(currentUser ? 'dashboard' : 'home');
  if (currentUser && (page === 'login' || page === 'signup')) page = 'dashboard';
  currentPage = $('page-' + page) ? page : (currentUser ? 'dashboard' : 'home');
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  const target = $('page-' + currentPage) || $('page-home');
  target.classList.remove('hidden');
  document.querySelectorAll('.mainnav button, .mobile-menu button').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-nav') === currentPage);
  });
  $('mobileMenu').classList.add('hidden');
  if (!skipSave) localStorage.setItem('op_v2_page', currentPage);
  if (currentPage === 'login') showLogin();
  if (currentPage === 'stats') renderStats();
  if (currentPage === 'admin') renderAdmin();
  if (currentPage === 'dashboard' && currentUser) refreshDashboardInvitations();
  if (currentPage === 'issued' && currentUser){ renderIssuedPage(); refreshDashboardInvitations(); }
  if (currentPage === 'home') initScrollReveal();
  window.scrollTo({top:0, behavior:'instant'});
  if (window.NXMeta) NXMeta.apply();
}

function renderAuth(){
  const logged = !!currentUser;
  document.body.classList.toggle('is-logged-in', logged);
  $('mainNav').classList.toggle('hidden', !logged);
  $('navAdmin').classList.toggle('hidden', !isOwner());
  $('mobileAdmin').classList.toggle('hidden', !isOwner());
  const box = $('authActions');
  if (!logged){
    box.innerHTML = `<button class="btn btn-ghost btn-sm" onclick="navigate('login')"><span class="hdr-long">${lang==='ar'?'تسجيل الدخول':'Sign in'}</span><span class="hdr-short">${lang==='ar'?'دخول':'Sign in'}</span></button>
      <button class="btn btn-primary btn-sm" onclick="navigate('signup')"><span class="hdr-long">${lang==='ar'?'إنشاء حساب':'Create account'}</span><span class="hdr-short">${lang==='ar'?'حساب جديد':'Sign up'}</span></button>`;
  } else {
    box.innerHTML = `<button class="btn btn-outline btn-sm" onclick="navigate('dashboard')">${lang==='ar'?'لوحتي':'Dashboard'}</button>
      <button class="btn btn-ghost btn-sm" onclick="logout()">${lang==='ar'?'خروج':'Sign out'}</button>`;
  }
}

async function handleSignup(e){
  e.preventDefault();
  const name = $('suName').value.trim();
  const email = $('suEmail').value.trim().toLowerCase();
  const pass = $('suPass').value;
  if (!email || !pass) return;
  const client = await sbClient();
  if (!client){ toast(lang==='ar'?'تعذر الاتصال بالسيرفر، حاول تاني':'Could not reach the server, try again'); return; }
  const btn = e.target ? e.target.querySelector('button[type=submit]') : null;
  if (btn) btn.disabled = true;
  try{
    const { data, error } = await client.auth.signUp({
      email: email,
      password: pass,
      options: { data: { full_name: name } }
    });
    if (error){ toast(authErrorText(error)); return; }
    if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0){
      toast(lang==='ar'?'هذا البريد مسجل بالفعل':'Email already registered');
      return;
    }
    if (!data || !data.session){
      navigate('login');
      setLoginNotice('تم إنشاء الحساب. سجل الدخول بباسوردك.', 'Account created. Sign in with your password.', 'ok');
      return;
    }
    await applySession(data.session);
    renderAuth();
    renderDashboard();
    if (isOwner()) renderAdmin();
    toast(lang==='ar'?'تم إنشاء الحساب بنجاح':'Account created');
    if (pendingTplId){
      const tid = pendingTplId; pendingTplId = null;
      $('dTpl').value = tid; onSelectBuilderTemplate(tid);
    }
    navigate('dashboard');
  }catch(err){
    toast(authErrorText(err));
  }finally{
    if (btn) btn.disabled = false;
  }
}

async function handleLogin(e){
  e.preventDefault();
  const email = $('liEmail').value.trim().toLowerCase();
  const pass = $('liPass').value;
  if (!email || !pass) return;
  const client = await sbClient();
  if (!client){ toast(lang==='ar'?'تعذر الاتصال بالسيرفر، حاول تاني':'Could not reach the server, try again'); return; }
  const btn = e.target ? e.target.querySelector('button[type=submit]') : null;
  if (btn) btn.disabled = true;
  try{
    const { data, error } = await client.auth.signInWithPassword({ email: email, password: pass });
    if (error){ toast(authErrorText(error)); return; }
    await applySession(data.session);
    renderAuth();
    renderDashboard();
    if (isOwner()) renderAdmin();
    toast(lang==='ar'?'تم تسجيل الدخول':'Signed in');
    if (pendingTplId){
      const tid = pendingTplId; pendingTplId = null;
      $('dTpl').value = tid; onSelectBuilderTemplate(tid);
    }
    navigate('dashboard');
  }catch(err){
    toast(authErrorText(err));
  }finally{
    if (btn) btn.disabled = false;
  }
}

async function logout(){
  const client = await sbClient();
  if (client){ try{ await client.auth.signOut(); }catch(e){} }
  currentUser = null;
  users = [];
  renderAuth();
  navigate('home');
}

// ---------------------------------------------------------------------------
// Password recovery: request a reset link, then set a new password from it.
// ---------------------------------------------------------------------------
function setLoginNotice(msgAr, msgEn, kind){
  const el = $('liNotice');
  if (!el) return;
  if (!msgAr){ el.className = 'hidden'; el.textContent = ''; return; }
  el.className = 'dash-notice ' + (kind || 'info');
  el.textContent = lang === 'ar' ? msgAr : msgEn;
}

function showForgot(e){
  if (e && e.preventDefault) e.preventDefault();
  const lc = $('loginCard'), fc = $('forgotCard'), st = $('fpStatus');
  if (st){ st.className = 'hidden'; st.textContent = ''; }
  if (lc) lc.classList.add('hidden');
  if (fc) fc.classList.remove('hidden');
  const inp = $('fpEmail'); if (inp) inp.focus();
}

function showLogin(e){
  if (e && e.preventDefault) e.preventDefault();
  setLoginNotice('', '');
  const lc = $('loginCard'), fc = $('forgotCard');
  if (fc) fc.classList.add('hidden');
  if (lc) lc.classList.remove('hidden');
}

function showResetPassword(){
  setLoginNotice('', '');
  navigate('reset', true);
}

async function handleForgotPassword(e){
  e.preventDefault();
  const email = $('fpEmail').value.trim().toLowerCase();
  if (!email) return;
  const client = await sbClient();
  if (!client){ toast(lang==='ar'?'تعذر الاتصال بالسيرفر، حاول تاني':'Could not reach the server, try again'); return; }
  const btn = e.target ? e.target.querySelector('button[type=submit]') : null;
  if (btn) btn.disabled = true;
  try{
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/' });
    if (error){ toast(authErrorText(error)); return; }
    const box = $('fpStatus');
    if (box){
      box.className = 'dash-notice ok';
      box.textContent = lang==='ar'
        ? 'لو البريد ده مسجل عندنا، بعتنالك لينك لإعادة تعيين كلمة المرور. افتح إيميلك واضغط اللينك.'
        : 'If this email is registered, we sent a reset link. Open your email and click it.';
    }
    toast(lang==='ar'?'تم إرسال لينك الاستعادة':'Reset link sent');
  }catch(err){
    toast(authErrorText(err));
  }finally{
    if (btn) btn.disabled = false;
  }
}

async function handleResetPassword(e){
  e.preventDefault();
  const pass = $('rpPass').value;
  const pass2 = $('rpPass2').value;
  if (pass !== pass2){ toast(lang==='ar'?'كلمتا المرور غير متطابقتين':'Passwords do not match'); return; }
  const client = await sbClient();
  if (!client){ toast(lang==='ar'?'تعذر الاتصال بالسيرفر، حاول تاني':'Could not reach the server, try again'); return; }
  const btn = e.target ? e.target.querySelector('button[type=submit]') : null;
  if (btn) btn.disabled = true;
  try{
    const { error } = await client.auth.updateUser({ password: pass });
    if (error){ toast(authErrorText(error)); return; }
    recoveryMode = false;
    try{ await client.auth.signOut(); }catch(err){}
    currentUser = null;
    users = [];
    renderAuth();
    navigate('login');
    setLoginNotice('تم تغيير كلمة المرور. سجل الدخول بكلمة المرور الجديدة.', 'Password updated. Sign in with your new password.', 'ok');
  }catch(err){
    toast(authErrorText(err));
  }finally{
    if (btn) btn.disabled = false;
  }
}

function getTplCode(t, idx){
  const pfxMap = {wedding:'W', engagement:'E', katb:'K', henna:'H', bridal_shower:'S', baby:'B', gender_reveal:'G'};
  const pfx = pfxMap[t.category] || 'T';
  const sameCat = TEMPLATES.filter(x => x.category === t.category);
  const pos = sameCat.findIndex(x => x.id === t.id);
  const num = String((pos >= 0 ? pos : idx) + 1).padStart(2, '0');
  return pfx + num;
}
function getCatLabel(catId){
  const found = CATEGORIES.find(c => c.id === catId);
  if (!found) return catId;
  return lang === 'ar' ? found.ar : found.en;
}
// Arabic text people type differently: أ/إ/آ for ا, ة for ه, ى for ي, plus
// diacritics and tatweel. Search compares the normalised forms so "ليله"
// still finds "ليلة" and "لولو" finds "لؤلؤ".
function normArSearch(s){
  return String(s || '')
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .trim();
}
function onTplSearch(val){
  tplSearch = normArSearch(val);
  renderCatalog();
}
function setTplSort(mode){
  tplSort = mode;
  const bn = $('sortNewest'), bp = $('sortPopular');
  if (bn) bn.classList.toggle('active', mode === 'newest');
  if (bp) bp.classList.toggle('active', mode === 'popular');
  renderCatalog();
}
// How many invitations each template has produced, counted in the database.
// Public aggregate only (template id + count); the loader never blocks the page.
async function loadTemplateUsage(){
  try{
    const client = await sbClient();
    if (!client || typeof client.rpc !== 'function') return;
    const { data, error } = await client.rpc('template_usage_counts');
    if (error || !Array.isArray(data)) return;
    const map = {};
    data.forEach(row => { map[row.tpl_id] = Number(row.uses) || 0; });
    tplUsage = map;
    if (tplSort === 'popular') renderCatalog();
  }catch(e){}
}

function resetTplFilters(){
  activeCat = 'all';
  tplSearch = '';
  tplSort = 'popular';
  const inp = $('tplSearchInput');
  if (inp) inp.value = '';
  const bn = $('sortNewest'), bp = $('sortPopular');
  if (bn) bn.classList.remove('active');
  if (bp) bp.classList.add('active');
  renderCatalog();
  if (typeof toast === 'function') toast(lang==='ar'?'تم إعادة ضبط التصفية':'Filters reset');
}
function renderCatalog(){
  const inp = $('tplSearchInput');
  if (inp) inp.placeholder = lang === 'ar' ? 'ابحث في القوالب...' : 'Search templates...';

  const bn = $('sortNewest'), bp = $('sortPopular');
  if (bn){ bn.textContent = lang==='ar'?'الأحدث':'Newest'; bn.classList.toggle('active', tplSort==='newest'); }
  if (bp){ bp.textContent = lang==='ar'?'الأكثر استخدامًا':'Most used'; bp.classList.toggle('active', tplSort==='popular'); }

  // No category names on this page: "الأحدث" orders the designs by the order
  // they were uploaded (newest first) and "الأكثر استخدامًا" shows them all.
  let list = TEMPLATES.map((t, i) => ({t, i, code: getTplCode(t, i)}));
  if (tplSearch){
    list = list.filter(x => {
      const catObj = CATEGORIES.find(c => c.id === x.t.category);
      const hay = [x.t.id, x.t.nameAr, x.t.nameEn, x.code, x.t.category, catObj?catObj.ar:'', catObj?catObj.en:''].join(' ').toLowerCase();
      return normArSearch(hay).includes(tplSearch);
    });
  }
  if (tplSort === 'newest'){
    // Real upload dates: newest first, the default order breaking ties.
    list.sort((a, b) => String(b.t.addedAt || '').localeCompare(String(a.t.addedAt || '')) || a.i - b.i);
  } else if (tplSort === 'popular' && tplUsage){
    // Most used first. With no invitation made with any template yet, the
    // default order stays exactly as it is.
    const used = list.some(x => (tplUsage[x.t.id] || 0) > 0);
    if (used) list.sort((a, b) => ((tplUsage[b.t.id] || 0) - (tplUsage[a.t.id] || 0)) || a.i - b.i);
  }

  const countLine = $('tplCountLine');
  if (countLine){
    countLine.textContent = lang === 'ar'
      ? `تم العثور على ${list.length} ${list.length===1?'قالب':'قوالب'}`
      : `Found ${list.length} ${list.length===1?'template':'templates'}`;
  }

  const area = $('catalogArea');
  if (!list.length){
    area.innerHTML = `<div class="empty-box">
      <div class="icon-badge amber">${SVG_ICONS.layers}</div>
      <h3>${lang==='ar'?'لا توجد قوالب مطابقة حالياً':'No Matching Templates Found'}</h3>
      <p class="muted" style="margin-top:8px;max-width:44ch;margin-inline:auto">${lang==='ar'?'جرّب كلمة بحث أخرى لاستعراض جميع التصميمات.':'Try another search term to see every design.'}</p>
      <button type="button" class="btn btn-outline" style="margin-top:14px" onclick="resetTplFilters()">${lang==='ar'?'عرض جميع القوالب':'Show All Templates'}</button>
    </div>`;
  } else {
    const eyeSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
    area.innerHTML = `<div class="catalog-grid">${list.map(({t, code}) => `
      <div class="tpl-card">
        <div class="phone-frame" style="--pf-pri:${esc((t.defaults&&t.defaults.accent&&t.id==='layla_zomorod')?'#123C30':'#5C1D32')};--pf-acc:${esc((t.defaults&&t.defaults.gold)||'#C49B55')}" onclick="previewTemplate('${t.id}')">
          <span class="pf-island" aria-hidden="true"></span>
          ${t.cover ? `<img src="${esc(t.cover)}" alt="${esc(lang==='ar'?t.nameAr:t.nameEn)}" loading="lazy"><div class="pf-glass"><div class="pf-seal"><span class="pf-mono">${(()=>{const s=String((t.fields&&t.fields.find(x=>x.id==='sealInitials')||{}).def||'ي · م');const p=s.split(/[·&|\/\-]+/).map(x=>x.trim()).filter(Boolean);return p.length>=2?`<b>${esc(p[0])}</b><i></i><b>${esc(p[1])}</b>`:`<b>${esc(p[0]||'ي')}</b>`;})()}</span><span class="pf-sub">${lang==='ar'?'افتح الدعوة':'Open'}</span></div></div>` : ''}
        </div>
        <div class="tpl-actions">
          <button type="button" class="btn-choose" onclick="selectTemplate('${t.id}')">${lang==='ar'?'+ اختر':'+ Select'}</button>
          <button type="button" class="btn-eye" onclick="previewTemplate('${t.id}')" title="${lang==='ar'?'معاينة':'Preview'}" aria-label="${lang==='ar'?'معاينة القالب':'Preview template'}">${eyeSvg}</button>
        </div>
        <div class="tpl-meta">
          <span class="tpl-meta-title">${esc(code)} · ${esc(lang==='ar'?t.nameAr:t.nameEn)}</span>
        </div>
      </div>`).join('')}</div>`;
  }

  const sel = $('dTpl');
  if (sel){
    const cur = sel.value;
    sel.innerHTML = `<option value="">${lang==='ar'?'— اختر قالباً لفتح خاناته —':'— Select a template —'}</option>` +
      TEMPLATES.map(t => `<option value="${esc(t.id)}">${esc(lang==='ar'?t.nameAr:t.nameEn)}</option>`).join('');
    if (cur && TEMPLATES.some(x => x.id === cur)) sel.value = cur;
  }
}
function setCat(c){ activeCat = c; renderCatalog(); }
function openExternalPreviewModal(url, title){
  const ov = $('invOverlay');
  const sh = $('invShell');
  sh.className = 'inv-shell';
  sh.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;max-width:none;border-radius:0;padding:0;margin:0;background:#120d10;display:block;overflow:hidden;';
  sh.innerHTML = `<div class="inv-ext-bar"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${lang==='ar'?'فتح في تبويب جديد':'Open in new tab'}</a></div>
    <iframe title="${esc(title)}" src="${esc(url)}" style="width:100%;height:100%;border:0;display:block;background:#fff"></iframe>`;
  ov.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}
function previewTemplate(id){
  const tpl = TEMPLATES.find(x => x.id === id);
  if (!tpl) return;
  const customUrl = (templatePreviewUrls && templatePreviewUrls[id] || '').trim();
  if (customUrl){
    openExternalPreviewModal(customUrl, lang==='ar'?tpl.nameAr:tpl.nameEn);
    return;
  }
  const vals = {};
  tpl.fields.forEach(f => { vals[f.id] = f.def || ''; });
  openInvModal({
    id: 'preview_' + id, tplId: id, lang: vals.lang || lang,
    name1: vals.name1, name2: vals.name2, datetime: vals.datetime,
    venue: vals.venue, mapUrl: vals.mapUrl, phone: vals.phone,
    schedule: (vals.schedule || '').split('\n').filter(Boolean),
    rules: (vals.rules || '').split('\n').filter(Boolean),
    message: vals.message, songUrl: '', custom: vals, rsvps: []
  }, true);
}
function selectTemplate(id){
  if (!currentUser){
    pendingTplId = id;
    toast(lang==='ar'?'سجّل الدخول أو أنشئ حساب مصمم أولاً لاختيار التصميم':'Sign in or create a designer account first');
    return navigate('login');
  }
  cancelEditInvitation(true);
  $('dTpl').value = id;
  onSelectBuilderTemplate(id);
  navigate('dashboard');
}

function renderFaq(){
  $('faqList').innerHTML = FAQS.map((f, i) => `
    <div class="faq-item ${i===0?'open':''}">
      <button class="faq-q" onclick="this.parentElement.classList.toggle('open')">
        <span>${esc(lang==='ar'?f.arQ:f.enQ)}</span><span>+</span>
      </button>
      <div class="faq-a">${esc(lang==='ar'?f.arA:f.enA)}</div>
    </div>`).join('');
}

function requestPack(name){
  toast(lang==='ar'?`لطلب ${name} راسلنا أو تواصل عبر صفحة المساعدة لتفعيل الرصيد`:`Request ${name} via Support for activation`);
  navigate('help');
}


let activeBuilderTpl = null;
let draftMedia = {};
let draftRemovedFields = {};
let draftSections = {
  families: true, story: true, saveTheDate: true, countdown: true,
  schedule: true, rules: true, dressCode: true, detailsStrip: true,
  wishes: true, rsvp: true
};

const SECTION_LABELS = {
  families:     { ar: 'العائلات', en: 'Families' },
  story:        { ar: 'حكايتنا', en: 'Our Story' },
  saveTheDate:  { ar: 'احفظ الموعد', en: 'Save the Date' },
  countdown:    { ar: 'العد التنازلي', en: 'Countdown' },
  schedule:     { ar: 'برنامج السهرة', en: 'Schedule' },
  rules:        { ar: 'تفاصيل الحضور', en: 'Rules' },
  dressCode:    { ar: 'Dress Code', en: 'Dress Code' },
  detailsStrip: { ar: 'صورة القاعة', en: 'Venue Strip' },
  wishes:       { ar: 'الأمنيات', en: 'Wishes' },
  rsvp:         { ar: 'تأكيد الحضور', en: 'RSVP' }
};

const FIELD_TO_SECTION = {
  families: 'families',
  storyTitle: 'story',
  storyText: 'story',
  storyImage: 'story',
  schedule: 'schedule',
  rules: 'rules',
  dressCodeText: 'dressCode',
  detailsStripImage: 'detailsStrip'
};

const PALETTES_BY_TPL = {"qasr_crystal": [{"ar": "عنابي وذهبي", "en": "Burgundy & Gold", "primary": "#5C1D32", "gold": "#C49B55", "text": "#3B282E"}, {"ar": "زمردي وذهبي", "en": "Emerald & Gold", "primary": "#154734", "gold": "#C6A358", "text": "#24312B"}, {"ar": "كحلي ملكي", "en": "Royal Navy", "primary": "#1B2A4A", "gold": "#C9A96E", "text": "#283142"}, {"ar": "شامبين وموكا", "en": "Mocha & Champagne", "primary": "#5A3A2E", "gold": "#C5A06C", "text": "#3A2C26"}], "layla_zomorod": [{"ar": "زمردي وذهبي", "en": "Emerald & Gold", "primary": "#123C30", "gold": "#C9A45C", "text": "#22302B"}, {"ar": "عنابي ملكي", "en": "Royal Burgundy", "primary": "#5C1D32", "gold": "#C49B55", "text": "#3B282E"}, {"ar": "كحلي وذهبي", "en": "Navy & Gold", "primary": "#1B2E4B", "gold": "#C8A665", "text": "#243040"}, {"ar": "زيتوني وعاجي", "en": "Olive & Ivory", "primary": "#3F4B2C", "gold": "#B89E68", "text": "#2D3326"}], "harir_burgundy": [{"ar": "شامبين على برجندي", "en": "Champagne on Burgundy", "primary": "#E2C391", "gold": "#C9A15F", "text": "#F5ECE6"}, {"ar": "ذهبي ملكي", "en": "Royal Gold", "primary": "#E6C77A", "gold": "#C89F48", "text": "#F8F0E5"}, {"ar": "وردي لؤلؤي", "en": "Pearl Blush", "primary": "#F0CFD2", "gold": "#D4A89F", "text": "#F9F2F2"}, {"ar": "فضي على عنابي", "en": "Silver Silk", "primary": "#DFE3E8", "gold": "#B8C0CA", "text": "#F4F5F7"}], "lulu_porcelain": [{"ar": "أزرق لؤلؤي وفضي", "en": "Dusty Blue & Pearl", "primary": "#2C4B66", "gold": "#A9B8C7", "text": "#263440"}, {"ar": "كحلي وشمبانيا", "en": "Navy & Champagne", "primary": "#1E344D", "gold": "#C8B189", "text": "#222E3A"}, {"ar": "سماوي ورمادي", "en": "Mist & Slate", "primary": "#3E5C73", "gold": "#B5C2CE", "text": "#2B3842"}, {"ar": "أخضر ضبابي", "en": "Seafoam Sage", "primary": "#355754", "gold": "#A9BCB9", "text": "#253836"}], "harir_kuhli": [{"ar": "كحلي ملكي وذهبي", "en": "Royal Navy & Gold", "primary": "#E6C891", "gold": "#C9A35E", "text": "#F2ECE2"}, {"ar": "فضي على كحلي", "en": "Silver on Navy", "primary": "#DCE3EC", "gold": "#9FB0C4", "text": "#EEF2F7"}, {"ar": "شامبين دافئ", "en": "Warm Champagne", "primary": "#EBD4AE", "gold": "#CFA869", "text": "#F5EFE6"}, {"ar": "وردي ذهبي", "en": "Rose Gold Night", "primary": "#E8BDB8", "gold": "#CD9C95", "text": "#F5ECEB"}], "thurya_blush": [{"ar": "وردي وبرونزي", "en": "Blush & Bronze", "primary": "#7A4254", "gold": "#B68B7A", "text": "#3D2B31"}, {"ar": "عنابي وذهبي", "en": "Burgundy & Gold", "primary": "#5C1D32", "gold": "#C49B55", "text": "#3B282E"}, {"ar": "موف ولؤلؤي", "en": "Mauve & Pearl", "primary": "#5E3F5B", "gold": "#BEA08E", "text": "#362835"}, {"ar": "شامبين ودافئ", "en": "Champagne Rose", "primary": "#785348", "gold": "#C8A474", "text": "#3C2D27"}], "qasr_al_tawous": [{"ar": "أزرق الطاووس", "en": "Peacock Navy", "primary": "#1F354D", "gold": "#C49B56", "text": "#2B3B31"}, {"ar": "زمردي وذهبي", "en": "Emerald & Gold", "primary": "#1A4A3A", "gold": "#C6A258", "text": "#24332C"}, {"ar": "عنابي ملكي", "en": "Royal Burgundy", "primary": "#5C1D32", "gold": "#C49B55", "text": "#3B282E"}, {"ar": "توفي وبيج", "en": "Warm Mocha", "primary": "#5A3D2B", "gold": "#C8A464", "text": "#3A2D25"}]};
const PALETTE_PRESETS = [
  { ar: 'عنابي وذهبي', en: 'Burgundy & Gold', primary: '#5C1D32', gold: '#C49B55', text: '#3B282E' },
  { ar: 'زمردي وذهبي', en: 'Emerald & Gold', primary: '#154734', gold: '#C6A358', text: '#24312B' },
  { ar: 'كحلي ملكي', en: 'Royal Navy', primary: '#1B2A4A', gold: '#C9A96E', text: '#283142' },
  { ar: 'شامبين وموكا', en: 'Mocha & Champagne', primary: '#5A3A2E', gold: '#C5A06C', text: '#3A2C26' }
];

const FIELD_HINTS = {
  sealInitials: { ar: 'لو سبته فاضي هيتكوّن تلقائياً من أول حرف من اسم العريس والعروسة', en: 'Auto-generated from initials if empty' },
  schedule: { ar: 'كل فقرة في سطر بصيغة: الوقت - عنوان الفقرة', en: 'One per line: Time - Activity' },
  rules: { ar: 'اكتب كل ملاحظة في سطر منفصل', en: 'One note per line' },
  songUrl: { ar: 'لو الأغنية موجودة على رابط مباشر MP3 / M4A', en: 'If the song already has a direct MP3/M4A link' },
  studioBrand: { ar: 'اتركه فارغاً لإخفاء التوقيع أسفل الدعوة تماماً', en: 'Leave empty to hide footer credit' }
};

function onSelectBuilderTemplate(tplId){
  const form = $('dynamicBuilderForm');
  const slot = $('dynamicFieldsSlot');
  const tpl = TEMPLATES.find(x => x.id === tplId);
  const switched = !activeBuilderTpl || activeBuilderTpl.id !== tplId;
  activeBuilderTpl = tpl || null;
  draftMedia = {};
  draftSongFile = null;
  draftSongMeta = null;
  draftRemovedFields = {};
  draftSections = {
    families: true, story: true, saveTheDate: true, countdown: true,
    schedule: true, rules: true, dressCode: true, detailsStrip: true,
    wishes: true, rsvp: true
  };
  if (!tpl){ form.classList.add('hidden'); slot.innerHTML = ''; return; }
  // A different template starts clean: no value typed for the previous
  // template may carry over into this one's fields.
  if (switched && slot) slot.innerHTML = '';
  renderBuilderUI();
  form.classList.remove('hidden');
}

function renderBuilderUI(){
  const slot = $('dynamicFieldsSlot');
  const tpl = activeBuilderTpl;
  if (!tpl || !slot) return;

  // Preserve current typed values before re-rendering
  const curVals = {};
  tpl.fields.forEach(f => {
    const el = $('bf_' + f.id);
    if (el && f.type !== 'image' && f.type !== 'audio') curVals[f.id] = el.value;
  });

  const removedCount = Object.values(draftRemovedFields).filter(Boolean).length;
  const hiddenSecCount = Object.values(draftSections).filter(v => !v).length;

  const toolbarHtml = `
    <div class="b-toolbar">
      <div class="b-toolbar-title">
        ${lang==='ar'
          ? `أدوات المصمم · ${tpl.fields.length - removedCount}/${tpl.fields.length} خانة مفعّلة${hiddenSecCount ? ` · ${hiddenSecCount} قسم مخفي` : ''}`
          : `Designer Tools · ${tpl.fields.length - removedCount}/${tpl.fields.length} active`}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${removedCount ? `<button type="button" class="b-mini-btn" onclick="restoreAllFields()">${lang==='ar'?'استرجاع كل الخانات':'Restore all fields'}</button>` : ''}
        <button type="button" class="b-mini-btn danger" onclick="resetBuilderDefaults()">${lang==='ar'?'إعادة ضبط الافتراضي':'Reset defaults'}</button>
      </div>
    </div>`;

  const secBarHtml = `
    <div class="b-sec-bar">
      <div class="b-sec-head">
        <span>${lang==='ar'?'أقسام الدعوة (اضغط لإظهار أو إخفاء أي قسم فوراً)':'Invitation Sections (click to toggle)'}</span>
      </div>
      <div class="b-sec-pills">
        ${Object.entries(SECTION_LABELS).map(([k, lbl]) => {
          const on = draftSections[k] !== false;
          return `<button type="button" class="b-sec-pill ${on?'on':''}" onclick="toggleBuilderSection('${k}')">${on?'✓':'×'} ${esc(lang==='ar'?lbl.ar:lbl.en)}</button>`;
        }).join('')}
      </div>
    </div>`;

  const palettesHtml = `
    <div class="b-palettes">
      <span style="font-size:12px;font-weight:800;color:var(--muted)">${lang==='ar'?'توليفات ألوان جاهزة:':'Quick Palettes:'}</span>
      ${(PALETTES_BY_TPL[tpl.id] || PALETTE_PRESETS).map((p, idx) => `
        <button type="button" class="b-pal-btn" onclick="applyPalettePreset(${idx})">
          <span class="b-pal-dots"><i style="background:${p.primary}"></i><i style="background:${p.gold}"></i><i style="background:${p.text}"></i></span>
          ${esc(lang==='ar'?p.ar:p.en)}
        </button>`).join('')}
    </div>`;

  const groups = {};
  const ordered = tpl.fields.slice().sort((a, b) => {
    const rank = (x) => x.id === 'songFile' ? 0 : (x.id === 'songUrl' ? 1 : 2);
    const ra = rank(a), rb = rank(b);
    if (ra !== rb && (ra < 2 || rb < 2) && a.groupAr === b.groupAr) return ra - rb;
    return 0;
  });
  ordered.forEach(f => {
    const g = lang === 'ar' ? f.groupAr : f.groupEn;
    if (!groups[g]) groups[g] = [];
    groups[g].push(f);
  });

  const groupsHtml = Object.entries(groups).map(([gName, items], idx) => `
    <details class="b-group" ${idx === 0 || idx === 1 ? 'open' : ''}>
      <summary><span>${esc(gName)} <small style="color:var(--muted);font-weight:600">(${items.filter(x=>!draftRemovedFields[x.id]).length}/${items.length})</small></span></summary>
      <div class="b-group-body form-2">${items.map(f => renderFieldInput(f, curVals[f.id])).join('')}</div>
    </details>`).join('');

  slot.innerHTML = toolbarHtml + secBarHtml + palettesHtml + groupsHtml;
}

function renderFieldInput(f, overrideVal){
  const labelText = f.id === 'songFile'
    ? (lang === 'ar' ? 'أغنية الدعوة' : 'Invitation song')
    : (f.id === 'songUrl' ? '' : (lang === 'ar' ? f.labelAr : f.labelEn));
  const lbl = esc(labelText);
  const id = 'bf_' + f.id;
  const removed = !!draftRemovedFields[f.id];
  const spanAll = (f.type === 'textarea') ? ' span-all' : '';
  const hintSrc = f.id === 'songUrl' ? null : ((f.hintAr || f.hintEn) ? { ar: f.hintAr || f.hintEn, en: f.hintEn || f.hintAr } : FIELD_HINTS[f.id]);
  const hint = hintSrc ? `<div class="b-hint">${esc(lang==='ar'?hintSrc.ar:hintSrc.en)}</div>` : '';
  const val = (overrideVal !== undefined) ? overrideVal : (f.def || '');

  const actions = removed
    ? `<button type="button" class="b-act restore" onclick="toggleFieldRemoved('${f.id}')">${lang==='ar'?'↩ استرجاع':'↩ Restore'}</button>`
    : `${f.type !== 'color' ? `<button type="button" class="b-act" onclick="clearSingleField('${f.id}')" title="${lang==='ar'?'تفريغ':'Clear'}">${lang==='ar'?'مسح':'Clear'}</button>` : ''}
       <button type="button" class="b-act del" onclick="toggleFieldRemoved('${f.id}')" title="${lang==='ar'?'إزالة من الدعوة':'Remove from invite'}">${lang==='ar'?'× حذف':'× Remove'}</button>`;

  if (removed){
    return `
      <div class="b-field-card is-removed${spanAll}">
        <div class="b-field-top"><span class="b-field-lbl">${lbl}</span><div class="b-field-actions">${actions}</div></div>
        <div class="b-removed-note">${lang==='ar'?'تم حذف هذه الخانة — لن تظهر في الدعوة':'Removed — hidden in invitation'}</div>
      </div>`;
  }

  let inputHtml = '';
  if (f.type === 'select'){
    inputHtml = `<select id="${id}">${f.options.map(o=>`<option value="${esc(o.v)}" ${o.v===val?'selected':''}>${esc(o.l)}</option>`).join('')}</select>`;
  } else if (f.type === 'textarea'){
    inputHtml = `<textarea id="${id}" rows="2">${esc(val)}</textarea>`;
  } else if (f.type === 'color'){
    const hexVal = esc(val || '#5C1D32');
    inputHtml = `<div class="b-color-row">
      <input id="${id}" type="color" value="${hexVal}" oninput="const h=document.getElementById('hex_${f.id}');if(h)h.textContent=this.value.toUpperCase();">
      <span class="b-hex" id="hex_${f.id}">${hexVal.toUpperCase()}</span>
    </div>`;
  } else if (f.id === 'songUrl'){
    inputHtml = `<details class="b-adv">
      <summary>${lang==='ar'?'رابط صوت مباشر (خيار متقدم)':'Direct audio link (advanced)'}</summary>
      <input id="${id}" type="url" placeholder="https://example.com/song.mp3" value="${esc(val)}">
      <div class="b-hint">${lang==='ar'?'لو الأغنية عندها رابط مباشر MP3 / M4A جاهز':'If the song already has a direct MP3 / M4A link'}</div>
    </details>`;
  } else if (f.id === 'songFile'){
    inputHtml = renderSongField();
  } else if (f.type === 'image' || f.type === 'audio'){
    const acc = f.type === 'image' ? 'image/*' : 'audio/*';
    const hasFile = !!draftMedia[f.id];
    inputHtml = `<input id="${id}" type="file" accept="${acc}" onchange="handleMediaField('${f.id}',this,'${f.type}')">` +
      (hasFile ? `<div class="b-media-stat">${f.type==='image'?`<img class="b-media-thumb" src="${draftMedia[f.id]}" alt="">`:'🎵'}<span>${lang==='ar'?'تم رفع الملف بنجاح':'Uploaded'}</span></div>` : '');
  } else {
    const tp = f.type === 'datetime' ? 'datetime-local' : (f.type === 'url' ? 'url' : 'text');
    inputHtml = `<input id="${id}" type="${tp}" value="${esc(val)}">`;
  }

  return `
    <div class="b-field-card${spanAll}">
      <div class="b-field-top"><span class="b-field-lbl">${lbl}</span><div class="b-field-actions">${actions}</div></div>
      ${inputHtml}
      ${hint}
    </div>`;
}

function toggleFieldRemoved(fid){
  draftRemovedFields[fid] = !draftRemovedFields[fid];
  const sec = FIELD_TO_SECTION[fid];
  if (sec && draftRemovedFields[fid]){
    // If all fields belonging to that section are removed, auto-hide the section pill too
    const siblings = Object.entries(FIELD_TO_SECTION).filter(([, s]) => s === sec).map(([k]) => k);
    if (siblings.every(k => draftRemovedFields[k])) draftSections[sec] = false;
  } else if (sec && !draftRemovedFields[fid]){
    draftSections[sec] = true;
  }
  renderBuilderUI();
}

function toggleBuilderSection(sec){
  draftSections[sec] = !(draftSections[sec] !== false);
  renderBuilderUI();
}

function clearSingleField(fid){
  if (draftMedia[fid]){
    delete draftMedia[fid];
    if (fid === 'songFile'){ draftSongFile = null; draftSongMeta = null; }
    renderBuilderUI();
    return;
  }
  const el = $('bf_' + fid);
  if (el) el.value = '';
}

function restoreAllFields(){
  draftRemovedFields = {};
  Object.keys(draftSections).forEach(k => draftSections[k] = true);
  renderBuilderUI();
  toast(lang==='ar'?'تم استرجاع جميع الخانات والأقسام':'All fields restored');
}

function applyPalettePreset(idx){
  const list = (activeBuilderTpl && PALETTES_BY_TPL[activeBuilderTpl.id]) || PALETTE_PRESETS;
  const p = list[idx];
  if (!p) return;
  const setCol = (id, v) => {
    const el = $('bf_' + id);
    if (el) el.value = v;
    const h = $('hex_' + id);
    if (h) h.textContent = v.toUpperCase();
  };
  setCol('accent', p.primary);
  setCol('goldAccent', p.gold);
  setCol('textColor', p.text);
  toast(lang==='ar'?`تم تطبيق ألوان: ${p.ar}`:`Applied ${p.en}`);
}

function resetBuilderDefaults(){
  if (!activeBuilderTpl) return;
  draftMedia = {};
  draftSongFile = null;
  draftSongMeta = null;
  draftRemovedFields = {};
  Object.keys(draftSections).forEach(k => draftSections[k] = true);
  const slot = $('dynamicFieldsSlot');
  if (slot) slot.innerHTML = '';
  renderBuilderUI();
  // Reset every input back to field default
  activeBuilderTpl.fields.forEach(f => {
    const el = $('bf_' + f.id);
    if (el && f.type !== 'image' && f.type !== 'audio') el.value = f.def || '';
    const h = $('hex_' + f.id);
    if (h && f.def) h.textContent = f.def.toUpperCase();
  });
  toast(lang==='ar'?'تمت إعادة ضبط كل الخانات للافتراضي':'Reset to defaults');
}

// ---------------------------------------------------------------------------
// Designer image pipeline: compress in the browser, then store the file in
// Supabase Storage and keep only its public URL inside the invitation payload.
// Quality comes first: a picture that already fits inside the size limit is
// uploaded byte-for-byte, only larger ones are scaled down (and re-encoded to
// WebP), and if that ever produced a heavier file the original wins.
const IMG_MAX_SIDE = 2048;
const IMG_QUALITY = 0.92;
const IMG_MAX_BYTES = 25 * 1024 * 1024;

function blobToDataUrl(blob){
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('read_failed'));
    r.readAsDataURL(blob);
  });
}

function decodeImageFile(file){
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode_failed')); };
    img.src = url;
  });
}

function canvasToWebp(canvas, quality){
  return new Promise((resolve) => {
    if (!canvas.toBlob){ resolve(null); return; }
    canvas.toBlob((b) => resolve(b), 'image/webp', quality);
  });
}

// Returns { blob, name, resized }. resized=false means the bytes are untouched.
async function prepareImageForUpload(file){
  const untouched = { blob: file, name: file.name || 'image', resized: false };
  if (!/^image\//.test(file.type || '')) return untouched;
  let decoded;
  try { decoded = await decodeImageFile(file); }
  catch (e) { return untouched; }
  const img = decoded.img;
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  const longest = Math.max(w, h);
  if (!longest || longest <= IMG_MAX_SIDE){
    URL.revokeObjectURL(decoded.url);
    return untouched;
  }
  const scale = IMG_MAX_SIDE / longest;
  const tw = Math.max(1, Math.round(w * scale));
  const th = Math.max(1, Math.round(h * scale));
  const canvas = document.createElement('canvas');
  canvas.width = tw;
  canvas.height = th;
  const ctx = canvas.getContext('2d');
  if (ctx){
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, tw, th);
  }
  URL.revokeObjectURL(decoded.url);
  const webp = ctx ? await canvasToWebp(canvas, IMG_QUALITY) : null;
  if (!webp || webp.size >= file.size) return untouched;
  const base = (file.name || 'image').replace(/\.[^.]+$/, '') || 'image';
  return { blob: webp, name: base + '.webp', resized: true };
}

// Uploads one prepared image and returns the URL to keep in the invitation.
async function uploadDesignerImage(file){
  const prepared = await prepareImageForUpload(file);
  const uploadFile = new File([prepared.blob], prepared.name, {
    type: prepared.blob.type || file.type || 'application/octet-stream'
  });
  const api = window.OmniSupabase;
  if (api && typeof api.uploadMediaToStorage === 'function'){
    const res = await api.uploadMediaToStorage(uploadFile, 'invitations');
    if (res && res.ok && res.url) return { url: res.url, resized: prepared.resized };
    console.warn('Storage upload failed, keeping the picture on this device:', res && (res.error || res.reason));
  }
  return { url: await blobToDataUrl(prepared.blob), resized: prepared.resized, local: true };
}

async function handleMediaField(fid, input, kind){
  const file = input.files && input.files[0];
  if (!file) return;
  if (kind !== 'image'){
    if (file.size > 3.5 * 1024 * 1024){ toast(lang==='ar'?'الحجم أكبر من 3.5MB':'File > 3.5MB'); input.value=''; return; }
    const r = new FileReader();
    r.onload = () => { draftMedia[fid] = r.result; renderBuilderUI(); toast(lang==='ar'?'تم رفع الملف بنجاح':'File ready'); };
    r.readAsDataURL(file);
    return;
  }
  if (file.size > IMG_MAX_BYTES){ toast(lang==='ar'?'حجم الصورة أكبر من 25MB':'Image > 25MB'); input.value=''; return; }
  toast(lang==='ar'?'بنجهّز الصورة وبنرفعها...':'Preparing and uploading the image...');
  try{
    const out = await uploadDesignerImage(file);
    draftMedia[fid] = out.url;
    renderBuilderUI();
    toast(out.local
      ? (lang==='ar'?'اتحفظت الصورة على جهازك فقط، الرفع على السيرفر فشل':'Saved on this device only, the server upload failed')
      : (lang==='ar'?'تم رفع الصورة بنجاح':'Image uploaded'));
  }catch(e){
    toast(lang==='ar'?'تعذر تجهيز الصورة، جرب صورة تانية':'Could not prepare the image, try another one');
  }finally{
    input.value = '';
  }
}

// --- Song: upload, trim to 90 seconds, store the clip in Supabase Storage ----
function fmtSongDur(sec){
  const t = Math.max(0, Number(sec) || 0);
  const m = Math.floor(t / 60);
  const s = Math.round(t - m * 60);
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

function renderSongField(){
  const url = draftMedia['songFile'] || '';
  const meta = draftSongMeta || {};
  const ar = lang === 'ar';
  const done = url ? `
      <div class="b-song-done">
        <span class="b-song-note-icon">♪</span>
        <div class="b-song-info">
          <b>${esc(meta.name || (ar ? 'أغنية جاهزة' : 'Song ready'))}</b>
          <span>${meta.duration ? fmtSongDur(meta.duration) : ''}${meta.size ? ' · ' + (meta.size / (1024 * 1024)).toFixed(1) + ' MB' : ''}</span>
        </div>
        ${draftSongFile ? `<button type="button" class="b-song-retrim" onclick="reopenSongTrimmer()">${ar ? 'قصّها تاني' : 'Re-trim'}</button>` : ''}
      </div>` : '';
  // Android's chooser drops the Files app when accept lists MIME types, leaving
  // only the recorder and the photo picker. On a phone the input is left
  // unfiltered so the system file picker always offers the device files, and
  // the chosen file is checked here instead.
  const isPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  const acceptAttr = isPhone ? '' : ' accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/mp4,audio/m4a,audio/ogg,.mp3,.wav,.m4a,.ogg"';
  return `<div class="b-song">
      <input id="bf_songFile" type="file" class="b-song-file" style="position:absolute;width:1px;height:1px;opacity:0"${acceptAttr} onchange="onSongFilePicked(this)">
      <button type="button" class="b-song-upload" onclick="pickSongFile()">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
        <span>${ar ? 'ارفع الأغنية' : 'Upload the song'}</span>
      </button>
      <div class="b-song-hint">${ar ? 'MP3 / WAV / M4A / OGG · حتى ٢٥ ميجا · هتقص منها ٩٠ ثانية بالظبط' : 'MP3 / WAV / M4A / OGG · up to 25 MB · you trim exactly 90 seconds'}</div>
      ${done}
    </div>`;
}

function pickSongFile(){
  const el = $('bf_songFile');
  if (el) el.click();
}

const SONG_EXT_RE = /\.(mp3|wav|m4a|ogg|oga|aac|flac|opus|weba|mp4|3gp)$/i;
const SONG_MAX_BYTES = 25 * 1024 * 1024;

function onSongFilePicked(input){
  const f = input.files && input.files[0];
  try { input.value = ''; } catch (e) {}
  if (!f) return;
  const type = String(f.type || '');
  const looksAudio = type.indexOf('audio/') === 0 || SONG_EXT_RE.test(f.name || '');
  if (!looksAudio){
    toast(lang === 'ar'
      ? 'الملف ده مش ملف صوت — اختار ملف MP3 أو WAV أو M4A أو OGG'
      : 'That is not an audio file — pick an MP3, WAV, M4A or OGG');
    return;
  }
  if (f.size > SONG_MAX_BYTES){
    toast(lang === 'ar' ? 'حجم الأغنية أكبر من 25 ميجا' : 'The song is larger than 25 MB');
    return;
  }
  openSongTrimmer(f);
}

function openSongTrimmer(file){
  const ar = lang === 'ar';
  if (!window.OmniAudioTrim || typeof window.OmniAudioTrim.open !== 'function'){
    toast(ar ? 'متصفحك مش بيدعم قص الأغاني — استخدم خانة الرابط المباشر تحت' : 'This browser cannot trim audio — use the direct link field below');
    return;
  }
  window.OmniAudioTrim.open(file, {
    lang: lang,
    onError: (msg) => toast(msg),
    onApply: (out) => {
      draftSongFile = file;
      draftSongMeta = { name: out.fileName, sourceName: out.sourceName, duration: out.duration, size: out.size };
      draftMedia['songFile'] = out.url;
      renderBuilderUI();
      toast(ar
        ? `تم رفع الأغنية · ${fmtSongDur(out.duration)}`
        : `Song uploaded · ${fmtSongDur(out.duration)}`);
    }
  });
}

function reopenSongTrimmer(){
  if (draftSongFile) openSongTrimmer(draftSongFile);
}

function collectDraft(){
  const tpl = activeBuilderTpl || TEMPLATES[0];
  const vals = {};
  const removed = Object.assign({}, draftRemovedFields);
  tpl.fields.forEach(f => {
    if (removed[f.id]){ vals[f.id] = ''; return; }
    if (f.type === 'image' || f.type === 'audio') vals[f.id] = draftMedia[f.id] || '';
    else { const el = $('bf_' + f.id); vals[f.id] = el ? el.value.trim() : ''; }
  });
  return {
    id: 'inv_' + Date.now(),
    ownerId: currentUser ? currentUser.id : 'draft',
    tplId: tpl.id,
    lang: vals.lang || 'ar',
    name1: vals.name1 || '',
    name2: vals.name2 || '',
    datetime: vals.datetime || '',
    venue: vals.venue || '',
    mapUrl: vals.mapUrl || '',
    phone: vals.phone || '',
    schedule: removed.schedule ? [] : (vals.schedule || '').split('\n').filter(Boolean),
    rules: removed.rules ? [] : (vals.rules || '').split('\n').filter(Boolean),
    message: vals.message || '',
    songUrl: vals.songFile || vals.songUrl || '',
    custom: vals,
    removedFields: removed,
    sections: Object.assign({}, draftSections),
    rsvps: []
  };
}

function previewDraft(){ openInvModal(collectDraft(), true); }

// Both public links live under /i/<slug>: the guest invitation and the client
// report. The slug comes from the database row, so the two links never change
// for the life of the invitation, even after an edit.
function siteBase(){
  try{
    const o = location.origin;
    return /^https?:\/\//.test(o) ? o : '';
  }catch(e){ return ''; }
}
function findInvitation(invId){
  return (typeof invitations !== 'undefined') ? invitations.find(i => i.id === invId) : null;
}
function getGuestUrl(invId){
  const inv = findInvitation(invId);
  const base = siteBase();
  const slug = inv && inv.slug;
  if (base && slug) return `${base}/i/${slug}`;
  const remote = inv && inv.remoteId;
  const value = remote || invId;
  return base
    ? `${base}/?${remote ? 'id' : 'inv'}=${encodeURIComponent(value)}`
    : `#${remote ? 'id' : 'inv'}=${encodeURIComponent(value)}`;
}
function getStatsUrl(invId){
  const inv = findInvitation(invId);
  const base = siteBase();
  if (base && inv && inv.slug) return `${base}/i/${inv.slug}/stats`;
  const value = (inv && inv.remoteId) || invId;
  return base ? `${base}/?stats=${encodeURIComponent(value)}` : `#stats=${encodeURIComponent(value)}`;
}
function copyTextValue(text, msgAr, msgEn){
  const ok = () => toast(lang==='ar'?msgAr:msgEn);
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(ok).catch(() => fallbackCopy(text, ok));
  } else fallbackCopy(text, ok);
}
function fallbackCopy(text, cb){
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); }catch(e){}
  document.body.removeChild(ta);
  if (cb) cb();
}
function copyGuestLink(invId){
  copyTextValue(getGuestUrl(invId), 'تم نسخ رابط الضيوف بنجاح', 'Guest link copied');
}
function copyStatsLink(invId){
  copyTextValue(getStatsUrl(invId), 'تم نسخ رابط إحصائيات العميل بنجاح', 'Client stats link copied');
}
function copyCurrentStatsLink(){
  if (activeStatsId) copyStatsLink(activeStatsId);
}

function editInvitation(id){
  const inv = invitations.find(i => i.id === id);
  if (!inv) return;
  if (currentUser && inv.ownerId !== currentUser.id && !isOwner()){
    toast(lang==='ar'?'لا يمكنك تعديل دعوة لا تخص حسابك':'Not allowed');
    return;
  }
  editingInvId = inv.id;
  // The edit form lives on the dashboard page, but this button sits on the
  // issued list. Without moving there, the designer stays on the list with the
  // form they are editing hidden behind it.
  navigate('dashboard');
  $('dTpl').value = inv.tplId || TEMPLATES[0].id;
  onSelectBuilderTemplate(inv.tplId || TEMPLATES[0].id);

  // Restore sections & removed fields & media
  if (inv.sections && typeof inv.sections === 'object') draftSections = Object.assign({}, draftSections, inv.sections);
  draftRemovedFields = Object.assign({}, inv.removedFields || {});
  draftMedia = {};
  const tpl = activeBuilderTpl;
  if (tpl && inv.custom){
    tpl.fields.forEach(f => {
      if ((f.type === 'image' || f.type === 'audio') && inv.custom[f.id]){
        draftMedia[f.id] = inv.custom[f.id];
      }
    });
  }
  renderBuilderUI();

  // Fill typed values after DOM renders
  if (tpl && inv.custom){
    tpl.fields.forEach(f => {
      if (f.type === 'image' || f.type === 'audio') return;
      const el = $('bf_' + f.id);
      if (el && inv.custom[f.id] !== undefined) el.value = inv.custom[f.id];
    });
  }
  updateEditModeUI();
  const titleEl = $('dashEditingText');
  if (titleEl){
    const label = inv.name2 ? `${inv.name1} & ${inv.name2}` : (inv.name1 || inv.tplId);
    titleEl.textContent = lang==='ar'
      ? `أنت تعدّل الدعوة المنشورة: ${label} — الحفظ لن يخصم أي رصيد إضافي`
      : `Editing published invite: ${label} — saving costs 0 extra credits`;
  }
  const form = $('dynamicBuilderForm');
  if (form) form.scrollIntoView({behavior:'smooth', block:'start'});
}

function cancelEditInvitation(silent){
  editingInvId = null;
  updateEditModeUI();
  if (!silent) toast(lang==='ar'?'تم إلغاء وضع التعديل':'Edit mode cancelled');
}

function updateEditModeUI(){
  const banner = $('dashEditingBanner');
  const btn = $('btnSubmitInv');
  if (banner) banner.classList.toggle('hidden', !editingInvId);
  if (btn){
    if (editingInvId){
      btn.textContent = lang==='ar' ? 'حفظ التعديلات على الدعوة (مجاناً)' : 'Save Changes (Free)';
    } else {
      btn.textContent = lang==='ar' ? 'حفظ وإصدار الرابطين' : 'Save & Issue Both Links';
    }
  }
}

// Update an invitation that is already in the database (source of truth for
// guest links). Editing costs no credit. Resolves only when the database
// confirms the row, so the caller never reports a save that did not happen.
async function publishInvitation(inv){
  try{
    if (!inv || !window.OmniSupabase || typeof window.OmniSupabase.saveInvitation !== 'function') return { ok: false, reason: 'not_configured' };
    const res = await window.OmniSupabase.saveInvitation(inv);
    if (res && res.ok && res.id){
      inv.remoteId = res.id;
      if (res.slug) inv.slug = res.slug;
      inv.publishedAt = new Date().toISOString();
      saveState();
      renderDashboard();
      return { ok: true, id: res.id };
    }
    return { ok: false, reason: (res && res.reason) || 'error', error: (res && res.error) || '' };
  }catch(e){
    return { ok: false, reason: 'exception', error: (e && e.message) || '' };
  }
}

// Issue a brand-new invitation. The database writes the row and spends the
// credit in ONE transaction (public.issue_invitation), so a failed call leaves
// no row behind and charges nothing. The credit check lives in the database,
// never in the browser.
async function issueNewInvitation(inv){
  if (!window.OmniSupabase || typeof window.OmniSupabase.issueInvitation !== 'function') return { ok: false, reason: 'not_configured' };
  try{
    return await window.OmniSupabase.issueInvitation(inv);
  }catch(e){
    return { ok: false, reason: 'exception', error: (e && e.message) || '' };
  }
}

async function issueInvitation(e){
  e.preventDefault();
  if (!currentUser) return navigate('login');

  // Post-publish editing: ALWAYS allowed even with 0 credits or deactivated account!
  if (editingInvId){
    const idx = invitations.findIndex(i => i.id === editingInvId);
    if (idx === -1){ editingInvId = null; updateEditModeUI(); return; }
    const oldInv = invitations[idx];
    const updated = collectDraft();
    updated.id = oldInv.id;
    updated.ownerId = oldInv.ownerId;
    // Keep the database row id: without it the save cannot find the published
    // row, and the edit would never reach the guest link.
    updated.remoteId = oldInv.remoteId;
    updated.slug = oldInv.slug;
    updated.publishedAt = oldInv.publishedAt;
    updated.rsvps = Array.isArray(oldInv.rsvps) ? oldInv.rsvps : [];
    updated.createdAt = oldInv.createdAt || new Date().toISOString();
    updated.updatedAt = new Date().toISOString();
    invitations[idx] = updated;
    editingInvId = null;
    draftSongData = '';
    draftSongFile = null;
    draftSongMeta = null;
    saveState();
    updateEditModeUI();
    renderDashboard();
    const upd = await publishInvitation(invitations[idx]);
    if (upd && upd.ok){
      toast(lang==='ar'?'تم حفظ التعديلات على الدعوة بنجاح بدون خصم رصيد':'Invitation updated with no extra credit deducted');
    } else if (upd && upd.reason === 'not_configured'){
      toast(lang==='ar'?'تم حفظ التعديلات على جهازك':'Changes saved on this device');
    } else {
      toast(lang==='ar'?'فشل حفظ التعديلات على السيرفر، فلم يتغير رابط الدعوة، ولم يتم خصم أي رصيد. التعديل موجود على جهازك فقط، جرّب تاني':'Saving the changes to the server failed, so the invite link is unchanged and no credit was deducted. The edit is on this device only. Try again');
    }
    return;
  }

  // New publish: requires active account AND available credit (or unlimited)
  if (!currentUser.active){
    toast(lang==='ar'?'حسابك غير مفعّل بعد، فلم يتم إصدار الدعوة ولم يتم خصم أي رصيد. يمكنك المعاينة مجاناً، والحفظ وإصدار الروابط يتطلب تفعيل الحساب من الإدارة':'Your account is not activated yet, so nothing was issued and no credit was deducted. Preview is free, but publishing requires account activation');
    return;
  }
  if (!currentUser.unlimited && (currentUser.credits || 0) <= 0){
    toast(lang==='ar'?'رصيدك غير كافٍ لإصدار دعوة جديدة، ولم يتم خصم أي رصيد — يمكنك المعاينة أو تعديل دعواتك السابقة بحرية':'No credits left for a new invite, and no credit was deducted. You can still preview or edit issued invites');
    return;
  }

  // Issue a new invitation: the database spends the credit AND writes the row
  // in one transaction, so the success message can only appear after the row
  // exists. If it fails, nothing was created and no credit was spent.
  const inv = collectDraft();
  inv.createdAt = new Date().toISOString();
  inv.updatedAt = inv.createdAt;

  const submitBtn = $('btnSubmitInv');
  if (submitBtn) submitBtn.disabled = true;
  let issued;
  try{
    issued = await issueNewInvitation(inv);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }

  if (!issued || !issued.ok){
    const raw = String((issued && (issued.error || issued.reason)) || '');
    if (raw.indexOf('inactive') > -1){
      toast(lang==='ar'?'حسابك غير مفعّل بعد، فلم يتم إصدار الدعوة ولم يتم خصم أي رصيد. فعّل الحساب من الإدارة وحاول تاني':'Your account is not activated yet, so nothing was issued and no credit was deducted.');
    } else if (raw.indexOf('no_credits') > -1){
      toast(lang==='ar'?'رصيدك غير كافٍ لإصدار دعوة جديدة، ولم يتم خصم أي رصيد. يمكنك المعاينة أو تعديل دعواتك السابقة بحرية':'No credits left for a new invite, and no credit was deducted. You can still preview or edit your previous invites.');
    } else if (raw.indexOf('not_authenticated') > -1 || raw.indexOf('not_signed_in') > -1){
      toast(lang==='ar'?'انتهت جلستك، فلم يتم إصدار الدعوة ولم يتم خصم أي رصيد. سجّل الدخول من جديد':'Your session ended, so nothing was issued and no credit was deducted. Please sign in again.');
    } else if (raw.indexOf('unknown_template') > -1){
      toast(lang==='ar'?'القالب غير متاح على السيرفر، فلم يتم إصدار الدعوة ولم يتم خصم أي رصيد. اختر قالباً تاني':'That template is not available on the server, so nothing was issued and no credit was deducted. Pick another template.');
    } else {
      toast(lang==='ar'?'فشل إصدار الدعوة على السيرفر، ولم يتم خصم أي رصيد من رصيدك. جرّب تاني بعد شوية':'Issuing the invitation failed on the server, and no credit was deducted from your balance. Please try again.');
    }
    return;
  }

  inv.remoteId = issued.id;
  inv.slug = issued.slug || '';
  inv.publishedAt = new Date().toISOString();
  invitations.unshift(inv);
  draftSongData = '';
  draftSongFile = null;
  draftSongMeta = null;
  if (!currentUser.unlimited && typeof issued.credits === 'number' && isFinite(issued.credits)) currentUser.credits = issued.credits;
  lastIssuedId = inv.remoteId || inv.id;
  saveState();
  // The designer is done with the form: fold it away and take them straight
  // to the links of the invitation they just issued.
  const builder = $('dynamicBuilderForm');
  if (builder) builder.classList.add('hidden');
  const slot = $('dynamicFieldsSlot');
  if (slot) slot.innerHTML = '';
  activeBuilderTpl = null;
  renderDashboard();
  navigate('issued');
  toast(lang==='ar'?'تم إصدار الدعوة — الروابط جاهزة في الدعوات الصادرة':'Invitation issued — its links are on the issued page');
}

function getPlanLabel(u){
  if (u.unlimited) return lang==='ar'?'إدارة ∞':'Admin ∞';
  if (u.plan === 'starter') return 'Starter (25)';
  if (u.plan === 'pro') return 'Pro (75)';
  if (u.plan === 'vip') return 'Agency VIP (130)';
  if (u.plan === 'custom') return lang==='ar'?'باقة مخصصة':'Custom Pack';
  return lang==='ar'?'بدون باقة':'No Plan';
}

function renderDashboard(){
  if (!currentUser) return;
  $('dashUserTitle').textContent = currentUser.name;
  const creditsText = currentUser.unlimited ? '∞' : (currentUser.credits || 0);
  $('dashBadges').innerHTML = `
    <span class="status-pill ${currentUser.active?'ok':'wait'}">${currentUser.active?(lang==='ar'?'الحساب مفعّل':'Active'):(lang==='ar'?'بانتظار التفعيل':'Pending Activation')}</span>
    <span class="plan-badge ${esc(currentUser.plan || 'none')}">${esc(getPlanLabel(currentUser))}</span>
    <span class="credit-pill">${lang==='ar'?'الرصيد:':'Credits:'} ${creditsText}</span>`;

  // The two cards at the top read the account and the invitation rows the
  // database returned for this user — no hard-coded numbers.
  const mine = invitations.filter(i => i.ownerId === currentUser.id);
  const publishedCount = mine.filter(i => i.remoteId).length;
  const creditsEl = $('dashCreditsValue');
  if (creditsEl) creditsEl.textContent = currentUser.unlimited ? '∞' : String(currentUser.credits || 0);
  const creditsSub = $('dashCreditsSub');
  if (creditsSub){
    creditsSub.textContent = currentUser.unlimited
      ? (lang==='ar'?'حساب الإدارة — رصيد غير محدود':'Admin account — unlimited credits')
      : (lang==='ar'
          ? `${getPlanLabel(currentUser)} · ${currentUser.active?'الحساب مفعّل':'بانتظار التفعيل'}`
          : `${getPlanLabel(currentUser)} · ${currentUser.active?'Active':'Pending activation'}`);
  }
  const invEl = $('dashInvitesValue');
  if (invEl) invEl.textContent = String(mine.length);
  const invSub = $('dashInvitesSub');
  if (invSub){
    invSub.textContent = mine.length
      ? (lang==='ar'?`${publishedCount} منهم بروابط شغالة`:`${publishedCount} with live links`)
      : (lang==='ar'?'لسه مفيش دعوات — ابدأ من تصفح القوالب':'No invitations yet — start with Browse Templates');
  }

  const banner = $('dashStatusBanner');
  if (banner){
    if (!currentUser.active){
      banner.innerHTML = `<div class="dash-notice warn"><span>${lang==='ar'?'حسابك غير مفعّل بعد: يمكنك تجربة أي قالب والقيام بالمعاينة الحية بحرية، بينما يتطلب الحفظ وإصدار الروابط تفعيل الحساب وشحن رصيد من الإدارة.':'Account pending activation: you can design and preview freely, while publishing requires activation.'}</span><button class="btn btn-sm btn-outline" onclick="navigate('pricing')">${lang==='ar'?'عرض الباقات':'View Plans'}</button></div>`;
    } else if (!currentUser.unlimited && (currentUser.credits || 0) <= 0){
      banner.innerHTML = `<div class="dash-notice warn"><span>${lang==='ar'?'انتهى رصيدك الحالي: لا يمكنك إصدار دعوة جديدة الآن، لكن يمكنك المعاينة بحرية ونسخ روابط وتعديل جميع دعواتك الصادرة سابقاً في أي وقت.':'Credits exhausted: you cannot issue new invites right now, but you can still preview, copy links, and edit all previously issued invites anytime.'}</span><button class="btn btn-sm btn-outline" onclick="navigate('pricing')">${lang==='ar'?'شحن رصيد جديد':'Top Up Credits'}</button></div>`;
    } else {
      banner.innerHTML = '';
    }
  }
  updateEditModeUI();

  renderIssuedPage();
}

// The archive page: every invitation this designer issued, straight from the
// database, each with its own delete button.
// Loose Arabic match: أ/إ/آ count as ا, ة as ه, ى as ي, and the harakat are
// ignored, so a search for "اسر" finds "آسر".
function issuedSearchKey(value){
  return String(value || '')
    .replace(/[\u064B-\u0652\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function renderIssuedPage(){
  const list = $('issuedPageList');
  if (!list || !currentUser) return;
  const searchEl = $('issuedSearch');
  if (searchEl) searchEl.placeholder = lang === 'ar' ? 'ابحث باسم الدعوة...' : 'Search by invitation name...';
  const q = searchEl ? issuedSearchKey(searchEl.value) : '';
  const all = invitations.filter(i => i.ownerId === currentUser.id);
  const mine = q
    ? all.filter(i => issuedSearchKey(`${i.name1 || ''} ${i.name2 || ''}`).indexOf(q) > -1)
    : all;
  const countEl = $('issuedPageCount');
  if (countEl){
    countEl.textContent = !all.length
      ? ''
      : (q
          ? (lang==='ar'?`${mine.length} نتيجة من ${all.length} دعوة`:`${mine.length} of ${all.length} invitations`)
          : (lang==='ar'?`${all.length} دعوة — اضغط على أي دعوة لنسخ رابطها أو حذفها`:`${all.length} invitations — open any one to copy its links or delete it`));
  }
  if (!mine.length){
    list.innerHTML = `<div class="empty-box"><p class="muted">${q
      ? (lang==='ar'?'مفيش دعوات بالاسم ده. جرّب جزء من الاسم أو امسح البحث.':'No invitations match that name. Try part of the name or clear the search.')
      : (lang==='ar'?'لم تصدر أي دعوات بعد. اختر قالباً من صفحة لوحتك للتخصيص والمعاينة أو الإصدار.':'No invitations issued yet.')}</p></div>`;
    return;
  }
  // Published invitations first: they are the ones with working links. A row
  // that only lives in this browser is shown as such, with its own issue button.
  const isJustIssued = (inv) => !!lastIssuedId && (inv.id === lastIssuedId || inv.remoteId === lastIssuedId);
  const ordered = mine.slice().sort((a, b) => {
    const an = isJustIssued(a) ? 0 : 1, bn = isJustIssued(b) ? 0 : 1;
    if (an !== bn) return an - bn;
    return (b.remoteId ? 1 : 0) - (a.remoteId ? 1 : 0);
  });
  list.innerHTML = ordered.map(inv => {
    const tplObj = TEMPLATES.find(t => t.id === inv.tplId);
    const tplName = tplObj ? (lang==='ar'?tplObj.nameAr:tplObj.nameEn) : (inv.tplId || '');
    const title = inv.name1 ? `${esc(inv.name1)}${inv.name2?' &amp; '+esc(inv.name2):''}` : esc(tplName);
    const rsvpCount = Array.isArray(inv.rsvps) ? inv.rsvps.length : 0;
    const localOnly = !inv.remoteId;
    const badge = localOnly
      ? `<span class="status-pill wait" style="margin-inline-start:8px">${lang==='ar'?'محفوظة على جهازك — غير منشورة':'Saved on this device — not published'}</span>`
      : '';
    const links = localOnly ? '' : `
        <div class="inv-link-block">
          <div class="inv-link-line"><span>${lang==='ar'?'رابط الضيوف':'Guest link'}</span><a dir="ltr" href="${esc(getGuestUrl(inv.id))}" target="_blank" rel="noopener">${esc(getGuestUrl(inv.id))}</a></div>
          <div class="inv-link-line"><span>${lang==='ar'?'رابط الإحصائيات':'Stats link'}</span><a dir="ltr" href="${esc(getStatsUrl(inv.id))}" target="_blank" rel="noopener">${esc(getStatsUrl(inv.id))}</a></div>
        </div>`;
    const delBtn = `<button class="btn btn-danger-soft btn-sm" type="button" onclick="askDeleteInvitation('${inv.id}')">${lang==='ar'?'حذف الدعوة':'Delete'}</button>`;
    const actions = localOnly
      ? `<button class="btn btn-primary btn-sm" type="button" onclick="issueLocalInvitation('${inv.id}')">${lang==='ar'?'إصدار':'Issue'}</button>
        <button class="btn btn-outline btn-sm" type="button" onclick="editInvitation('${inv.id}')">${lang==='ar'?'تعديل الدعوة':'Edit'}</button>${delBtn}`
      : `<button class="btn btn-outline btn-sm" type="button" onclick="editInvitation('${inv.id}')">${lang==='ar'?'تعديل الدعوة':'Edit'}</button>
        <button class="btn btn-outline btn-sm" type="button" onclick="openInvById('${inv.id}')">${lang==='ar'?'معاينة الضيف':'Preview Guest'}</button>
        <button class="btn btn-outline btn-sm" type="button" onclick="copyGuestLink('${inv.id}')">${lang==='ar'?'نسخ رابط الضيوف':'Copy Guest Link'}</button>
        <button class="btn btn-outline btn-sm" type="button" onclick="copyStatsLink('${inv.id}')">${lang==='ar'?'نسخ رابط إحصائيات العميل':'Copy Client Stats Link'}</button>${delBtn}`;
    const justNow = isJustIssued(inv);
    const newBadge = justNow
      ? `<span class="status-pill" style="margin-inline-start:8px;background:#C49B55;color:#2B2118;font-weight:700">${lang==='ar'?'جديد':'New'}</span>`
      : '';
    return `
    <div class="inv-card-item"${justNow ? ' style="outline:2px solid #C49B55;outline-offset:2px"' : ''}>
      <div>
        <strong style="font-size:16px">${title}</strong>${newBadge}${badge}
        <div class="small muted">${esc(tplName)} · ${esc(inv.venue || (lang==='ar'?'بدون قاعة محددة':'No venue'))} · ${rsvpCount} ${lang==='ar'?'رد':'replies'}</div>
        ${links}
      </div>
      <div class="inv-row-actions">${actions}</div>
    </div>`;
  }).join('');
}

// --- Deleting an invitation -------------------------------------------------
// The confirmation names the invitation, then the row is removed from
// public.invitations for real (the owner-delete policy allows it, and the
// guest link stops opening). A copy that only lives in this browser is removed
// from here.
let pendingDeleteId = null;

function askDeleteInvitation(id){
  const inv = invitations.find(i => i.id === id);
  if (!inv) return;
  pendingDeleteId = id;
  const nameEl = $('confirmName');
  if (nameEl){
    const who = inv.name1 ? `${inv.name1}${inv.name2 ? ' & ' + inv.name2 : ''}` : '';
    const tplObj = TEMPLATES.find(t => t.id === inv.tplId);
    const tplName = tplObj ? (lang === 'ar' ? tplObj.nameAr : tplObj.nameEn) : (inv.tplId || '');
    nameEl.textContent = who ? `${who} — ${tplName}` : tplName;
  }
  const ov = $('confirmOverlay');
  if (!ov) return;
  ov.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  const ok = $('confirmOk');
  if (ok) ok.focus();
}

function closeConfirm(){
  pendingDeleteId = null;
  const ov = $('confirmOverlay');
  if (ov) ov.classList.add('hidden');
  document.body.style.overflow = '';
}

async function confirmDeleteInvitation(){
  const id = pendingDeleteId;
  if (!id) return;
  const inv = invitations.find(i => i.id === id);
  const okBtn = $('confirmOk');
  if (okBtn){ okBtn.disabled = true; okBtn.textContent = lang === 'ar' ? 'بنحذف…' : 'Deleting…'; }
  try{
    if (inv && inv.remoteId){
      const client = await sbClient();
      if (!client){
        toast(lang === 'ar' ? 'تعذر الاتصال بالسيرفر، والدعوة لم تُحذف' : 'Could not reach the server — nothing was deleted');
        return;
      }
      const { error } = await client.from('invitations').delete().eq('id', inv.remoteId);
      if (error){
        toast(lang === 'ar' ? 'تعذر حذف الدعوة: ' + error.message : 'Could not delete: ' + error.message);
        return;
      }
    }
    invitations = invitations.filter(i => i.id !== id);
    if (editingInvId === id) cancelEditInvitation(true);
    saveState();
    closeConfirm();
    renderDashboard();
    toast(lang === 'ar' ? 'تم حذف الدعوة نهائيًا' : 'Invitation deleted');
  }catch(e){
    toast(lang === 'ar' ? 'تعذر حذف الدعوة، جرّب تاني' : 'Could not delete the invitation, try again');
  }finally{
    if (okBtn){ okBtn.disabled = false; okBtn.textContent = lang === 'ar' ? 'حذف' : 'Delete'; }
  }
}

// The dashboard list is the database's list, not this browser's. Anything that
// only exists in localStorage stays visible, marked as unpublished.
async function refreshDashboardInvitations(){
  if (!currentUser) return;
  if (!window.OmniSupabase || typeof window.OmniSupabase.listMyInvitations !== 'function') return;

  // The cards read the database, not a copy: pull the account row (credits,
  // plan, activation) again every time the dashboard opens, so a change made in
  // the database shows up without editing anything here.
  try{
    const client = await sbClient();
    const session = client ? (await client.auth.getSession()).data.session : null;
    if (session && session.user){
      const row = await loadProfileRow(session.user);
      if (row){
        const fresh = profileToUser(row, session.user);
        currentUser.credits = fresh.credits;
        currentUser.plan = fresh.plan;
        currentUser.active = fresh.active;
        currentUser.is_owner = fresh.is_owner;
        currentUser.unlimited = fresh.unlimited;
        renderAuth();
      }
    }
  }catch(e){}

  let rows = null;
  try{ rows = await window.OmniSupabase.listMyInvitations(); }catch(e){ rows = null; }
  // A failed read keeps whatever this browser already shows; an empty answer is
  // the database saying there are no invitations, so the last published copy
  // has to go too (otherwise deleting the final invitation leaves a ghost row).
  if (!Array.isArray(rows)){ renderDashboard(); startDashboardLive(); return; }
  if (!rows.length){
    const before = invitations.length;
    invitations = invitations.filter(i => !i.remoteId);
    if (invitations.length !== before) saveState();
    renderDashboard();
    startDashboardLive();
    return;
  }

  let changed = false;
  rows.forEach(row => {
    const payload = (row.payload && typeof row.payload === 'object') ? row.payload : {};
    let local = invitations.find(i => i.remoteId === row.id || i.id === row.id);
    const remote = Object.assign({}, payload, {
      id: row.id,
      remoteId: row.id,
      slug: row.slug || '',
      tplId: row.tpl_id,
      ownerId: row.owner_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    });
    if (!local){
      invitations.push(remote);
      changed = true;
      return;
    }
    // Keep what only this browser has (RSVP cache) and take the server's copy
    // of everything else, so the list matches the database.
    // The database is the truth for replies. An empty list from the server
    // means no replies, not a failed load; the local cache is used only when
    // the server did not return the embedded rows at all.
    const serverRsvps = Array.isArray(row.rsvps)
      ? row.rsvps.map(r => ({
          name: r.guest_name, status: r.status, count: r.guest_count, wish: r.wish || '', at: r.created_at
        }))
      : null;
    remote.rsvps = serverRsvps || (Array.isArray(local.rsvps) ? local.rsvps : []);
    const idx = invitations.indexOf(local);
    invitations[idx] = remote;
    changed = true;
  });

  // A row this browser still remembers as published, but the database no
  // longer has, was deleted: it must not keep showing a link that opens
  // nothing. Rows that were never published (no remoteId) stay, marked as
  // saved on this device only.
  const liveIds = new Set(rows.map(r => r.id));
  const stale = invitations.filter(i => i.remoteId && !liveIds.has(i.remoteId));
  if (stale.length){
    invitations = invitations.filter(i => !(i.remoteId && !liveIds.has(i.remoteId)));
    changed = true;
  }
  if (changed) saveState();
  renderDashboard();
  startDashboardLive();
}

// --- Live dashboard numbers ------------------------------------------------
// One realtime channel per signed-in designer: a change to their own profile
// row or to one of their invitations re-reads the numbers, so the cards move
// while the page is open. Events are coalesced, and the channel is closed on
// sign-out so nothing keeps listening for a session that ended.
let dashLiveChannel = null;
let dashLiveTimer = null;

function scheduleDashboardLiveRefresh(){
  clearTimeout(dashLiveTimer);
  dashLiveTimer = setTimeout(() => { refreshDashboardInvitations(); }, 400);
}

async function startDashboardLive(){
  if (!currentUser || dashLiveChannel) return;
  const client = await sbClient();
  if (!client || typeof client.channel !== 'function') return;
  const uid = currentUser.id;
  try{
    dashLiveChannel = client
      .channel('dash-live-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invitations', filter: 'owner_id=eq.' + uid }, scheduleDashboardLiveRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles', filter: 'id=eq.' + uid }, scheduleDashboardLiveRefresh)
      .subscribe((status) => { window.__dashLiveStatus = status; });
  }catch(e){
    dashLiveChannel = null;
  }
}

function stopDashboardLive(){
  clearTimeout(dashLiveTimer);
  dashLiveTimer = null;
  const ch = dashLiveChannel;
  dashLiveChannel = null;
  window.__dashLiveStatus = 'closed';
  if (!ch) return;
  try{ ch.unsubscribe(); }catch(e){}
}

// Issue an invitation that until now existed only in this browser.
async function issueLocalInvitation(id){
  if (!currentUser) return navigate('login');
  const inv = invitations.find(i => i.id === id);
  if (!inv) return;
  if (inv.remoteId) return;
  if (!currentUser.active){
    toast(lang==='ar'?'حسابك غير مفعّل بعد، فلم يتم إصدار الدعوة ولم يتم خصم أي رصيد':'Your account is not activated yet, so nothing was issued and no credit was deducted');
    return;
  }
  if (!currentUser.unlimited && (currentUser.credits || 0) <= 0){
    toast(lang==='ar'?'رصيدك غير كافٍ لإصدار دعوة جديدة، ولم يتم خصم أي رصيد':'No credits left for a new invite, and no credit was deducted');
    return;
  }
  const issued = await issueNewInvitation(inv);
  if (!issued || !issued.ok){
    const raw = String((issued && (issued.error || issued.reason)) || '');
    if (raw.indexOf('no_credits') > -1){
      toast(lang==='ar'?'رصيدك غير كافٍ لإصدار دعوة جديدة، ولم يتم خصم أي رصيد':'No credits left for a new invite, and no credit was deducted');
    } else if (raw.indexOf('inactive') > -1){
      toast(lang==='ar'?'حسابك غير مفعّل بعد، فلم يتم إصدار الدعوة ولم يتم خصم أي رصيد':'Your account is not activated yet, so nothing was issued and no credit was deducted');
    } else {
      toast(lang==='ar'?'فشل إصدار الدعوة على السيرفر، ولم يتم خصم أي رصيد. جرّب تاني':'Issuing the invitation failed on the server, and no credit was deducted. Try again');
    }
    return;
  }
  inv.remoteId = issued.id;
  inv.slug = issued.slug || '';
  inv.publishedAt = new Date().toISOString();
  if (!currentUser.unlimited && typeof issued.credits === 'number' && isFinite(issued.credits)) currentUser.credits = issued.credits;
  lastIssuedId = inv.remoteId || inv.id;
  saveState();
  // The designer is done with the form: fold it away and take them straight
  // to the links of the invitation they just issued.
  const builder = $('dynamicBuilderForm');
  if (builder) builder.classList.add('hidden');
  const slot = $('dynamicFieldsSlot');
  if (slot) slot.innerHTML = '';
  activeBuilderTpl = null;
  renderDashboard();
  navigate('issued');
  toast(lang==='ar'?'تم إصدار الدعوة — الروابط جاهزة في الدعوات الصادرة':'Invitation issued — its links are on the issued page');
}

function openInvById(id){
  const inv = invitations.find(i => i.id === id);
  if (inv) openInvModal(inv, false);
}


function decodeUtf8Base64(b64){
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}

function buildQasrCrystalSrcdoc(inv, isPreview){
  const tid = inv.tplId || 'qasr_crystal';
  const rawB64 = (typeof TPL_SRCDOC_B64 === 'object' && TPL_SRCDOC_B64[tid]) ? TPL_SRCDOC_B64[tid] : '';
  let html = decodeUtf8Base64(rawB64);
  const c = inv.custom || {};
  const ar = inv.lang !== 'en';
  const dt = inv.datetime ? new Date(inv.datetime) : null;

  const rem = inv.removedFields || {};
  const patch = {};
  if (inv.sections && typeof inv.sections === 'object') patch.sections = inv.sections;
  if (inv.name1) patch.groomName = inv.name1;
  if (inv.name2) patch.brideName = inv.name2;
  if (inv.datetime) patch.eventDateISO = inv.datetime;
  if (dt && !isNaN(dt)){
    try{
      patch.displayDateAr = dt.toLocaleDateString('ar-EG', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
      patch.displayTimeAr = dt.toLocaleTimeString('ar-EG', { hour:'numeric', minute:'2-digit' });
    }catch(e){}
  }
  if (inv.venue) patch.venueName = inv.venue;
  if (c.venueAddr) patch.city = c.venueAddr;
  if (inv.mapUrl) patch.mapUrl = inv.mapUrl;
  if (inv.phone){
    patch.contactPhone = inv.phone;
    patch.whatsappNumber = inv.phone;
  }
  if (inv.message) patch.invitationText = inv.message;
  if (inv.songUrl) patch.musicUrl = inv.songUrl;
  if (c.eyebrow) patch.eyebrow = c.eyebrow;
  if (c.families) patch.familiesText = c.families;
  if (c.subtitle) patch.subtitle = c.subtitle;
  if (c.gratitudeText) patch.gratitudeText = c.gratitudeText;
  if (c.storyTitle) patch.storyTitle = c.storyTitle;
  if (c.storyText) patch.storyText = c.storyText;
  if (c.dressCodeText) patch.dressCodeText = c.dressCodeText;
  if (c.closingMessage) patch.closingMessage = c.closingMessage;
  const gList = [c.gallery1, c.gallery2].filter(Boolean);
  if (gList.length) patch.galleryImages = gList;

  if (c.sealInitials) patch.sealInitials = c.sealInitials.replace(/\s*&\s*/g, ' · ');
  else if (inv.name1 && inv.name2){
    patch.sealInitials = inv.name1.trim()[0] + ' · ' + inv.name2.trim()[0];
  }
  if (c.studioBrand !== undefined) patch.designerCredit = c.studioBrand;

  if (Array.isArray(inv.schedule) && inv.schedule.length){
    patch.schedule = inv.schedule.map(line => {
      const parts = String(line).split(/\s*[-–—]\s*/);
      if (parts.length >= 2) return { time: parts[0].trim(), title: parts.slice(1).join(' - ').trim() };
      return { time: '', title: String(line).trim() };
    });
  }
  if (Array.isArray(inv.rules) && inv.rules.length){
    patch.rules = inv.rules.map(r => String(r).trim()).filter(Boolean);
  }

  const themePatch = {};
  if (c.accent && /^#[0-9a-fA-F]{3,8}$/.test(c.accent)) themePatch.primary = c.accent;
  if (c.goldAccent && /^#[0-9a-fA-F]{3,8}$/.test(c.goldAccent)) themePatch.accent = c.goldAccent;
  if (c.textColor && /^#[0-9a-fA-F]{3,8}$/.test(c.textColor)) themePatch.textBody = c.textColor;
  if (Object.keys(themePatch).length) patch.theme = themePatch;

  if (c.bgFile) patch.bgImage = c.bgFile;
  if (c.photoFile) patch.coupleHeroImage = c.photoFile;
  if (c.storyImage) patch.storyImage = c.storyImage;
  if (c.detailsStripImage) patch.detailsStripImage = c.detailsStripImage;

  // Explicitly clear any field the designer chose to remove so defaults don't reappear
  const remMap = {
    sealInitials: 'sealInitials', eyebrow: 'eyebrow', subtitle: 'subtitle',
    name1: 'groomName', name2: 'brideName', families: 'familiesText',
    message: 'invitationText', gratitudeText: 'gratitudeText',
    datetime: 'eventDateISO', venue: 'venueName', venueAddr: 'city',
    mapUrl: 'mapUrl', storyTitle: 'storyTitle', storyText: 'storyText',
    dressCodeText: 'dressCodeText', closingMessage: 'closingMessage', phone: 'contactPhone', studioBrand: 'designerCredit',
    songUrl: 'musicUrl', bgFile: 'bgImage', photoFile: 'coupleHeroImage',
    storyImage: 'storyImage', detailsStripImage: 'detailsStripImage'
  };
  Object.entries(remMap).forEach(([fid, cfgKey]) => {
    if (rem[fid]) patch[cfgKey] = '';
  });
  if (rem.datetime){ patch.displayDateAr = ''; patch.displayTimeAr = ''; }
  if (rem.phone) patch.whatsappNumber = '';
  if (rem.schedule) patch.schedule = [];
  if (rem.rules) patch.rules = [];
  if (rem.photoFile) patch.coupleHeroImage = '';
  if (rem.storyImage) patch.storyImage = '';
  if (rem.detailsStripImage) patch.detailsStripImage = '';
  if (rem.gallery1 && rem.gallery2) patch.galleryImages = [];

  // Serialize patch safely for inline script injection
  const patchJson = JSON.stringify(patch).replace(/<\//g, '<\\/');

  // Replace cfg initialization line inside qasr-crystal-preview.html so live edits always win
  const cfgLine = 'let cfg = Object.assign({}, window.INVITE_CONFIG || {}, JSON.parse(localStorage.getItem(STORAGE_CFG) || "{}"));';
  const replacement = (
    'const __omniPatch = ' + patchJson + ';\n' +
    'const __omniBase = window.INVITE_CONFIG || {};\n' +
    'let cfg = Object.assign({}, __omniBase, __omniPatch, { theme: Object.assign({}, __omniBase.theme || {}, __omniPatch.theme || {}), sections: Object.assign({}, __omniBase.sections || {}, __omniPatch.sections || {}) });\n'
  );
  if (html.includes(cfgLine)) {
    html = html.replace(cfgLine, replacement);
  }

  // If this is a quick template preview from the site gallery, keep the pristine crafted template defaults!
  return html;
}

let tpl1Timer = null;

// Hide the template's own scrollbar inside the guest frame. Only the scrollbar
// is hidden; wheel, touch and the template's auto-scroll keep working.
function hideGuestScrollbar(iframe){
  try{
    const doc = iframe && iframe.contentDocument;
    if (!doc || doc.getElementById('omni-hide-scrollbar')) return;
    const st = doc.createElement('style');
    st.id = 'omni-hide-scrollbar';
    st.textContent = 'html,body{scrollbar-width:none!important;-ms-overflow-style:none!important}' +
      'html::-webkit-scrollbar,body::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}';
    (doc.head || doc.documentElement).appendChild(st);
  }catch(e){}
}

// Absolute URL for a background or poster value. An absolute URL is used
// exactly as it is; a relative one is resolved against the document it came
// from. Nothing is ever glued onto the site origin by hand, which is what
// produced nested links like https://omniposts.online/https://<project>... 404s.
function absAssetUrl(value, base){
  if (!value) return '';
  let raw = String(value).trim();
  const m = raw.match(/^url\(\s*(['"]?)(.*?)\1\s*\)$/i);
  if (m) raw = String(m[2] || '').trim();
  if (!raw) return '';
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) return raw;
  try{ return new URL(raw, base || document.baseURI).href; }catch(e){ return ''; }
}

// Blurred copy of the invitation's own background image, painted behind the
// framed desktop view. Reads the image the template itself renders, so a
// designer-uploaded background is picked up too.
function applyGuestBackdrop(iframe, tplMeta){
  const bd = $('invBackdrop');
  if (!bd || !iframe) return;
  hideGuestScrollbar(iframe);
  const shell = $('invShell');
  let url = '';
  try{
    const doc = iframe.contentDocument;
    if (doc){
      const sels = ['#bgStage', '.bg-stage', '.bg-photo-fixed', '.bg-video', '.phone-col', 'body'];
      for (let i = 0; i < sels.length && !url; i++){
        const el = doc.querySelector(sels[i]);
        if (!el) continue;
        if (el.tagName === 'VIDEO'){
          const poster = el.getAttribute('poster');
          if (poster) url = absAssetUrl(poster, doc.baseURI);
          continue;
        }
        let bg = '';
        try{ bg = getComputedStyle(el).backgroundImage || ''; }catch(e){}
        if ((!bg || bg === 'none') && el.style && el.style.backgroundImage) bg = el.style.backgroundImage;
        const m = bg && bg.match(/url\((['"]?)(.*?)\1\)/);
        if (m && m[2]) url = absAssetUrl(m[2], doc.baseURI);
      }
    }
  }catch(e){}
  // The template reserves a scrollbar gutter on its inline-end side, which shows
  // as a dark strip inside the frame. Mirror it with an equal matte on the other
  // side so the invitation column sits centred in the frame.
  if (shell){
    let sw = 0, matte = '';
    try{
      const doc = iframe.contentDocument, win = iframe.contentWindow;
      if (doc && win){
        sw = Math.max(0, Math.round((win.innerWidth || 0) - (doc.documentElement.clientWidth || 0)));
        matte = getComputedStyle(doc.body).backgroundColor || '';
        const dir = getComputedStyle(doc.documentElement).direction || 'rtl';
        shell.style.setProperty('--inv-gutter-start', dir === 'ltr' ? sw + 'px' : '0px');
        shell.style.setProperty('--inv-gutter-end', dir === 'ltr' ? '0px' : sw + 'px');
      }
    }catch(e){ sw = 0; }
    shell.style.setProperty('--inv-gutter', sw + 'px');
    if (matte && matte !== 'rgba(0, 0, 0, 0)') shell.style.setProperty('--inv-matte', matte);
  }
  if (!url && tplMeta && tplMeta.cover) url = absAssetUrl(tplMeta.cover, document.baseURI);
  // A template asset served from the site itself is swapped for its Storage
  // copy, which is where the live images live.
  try{
    const origin = location.origin;
    if (url && origin && url.indexOf(origin + '/assets/img/') === 0 &&
        window.OmniSupabase && typeof window.OmniSupabase.resolveAsset === 'function'){
      const stored = window.OmniSupabase.resolveAsset(url.slice(origin.length + 1));
      if (stored) url = stored;
    }
  }catch(e){}
  if (url && bd.getAttribute('data-src') !== url){
    bd.setAttribute('data-src', url);
    bd.style.backgroundImage = 'url("' + url.replace(/"/g, '%22') + '")';
  }
}

// isPublicLink: the visitor arrived on the invitation's own link (/i/<slug>).
// That page is the guest's whole world, so it carries no close button back to
// the site; previews from the dashboard and the gallery keep theirs.
function openInvModal(inv, isPreview, isPublicLink){
  const invCloseBtn = $('invCloseBtn');
  if (invCloseBtn) invCloseBtn.classList.toggle('hidden', !!isPublicLink);
  clearInterval(tpl1Timer);
  if (window.NXMeta) NXMeta.invitation(inv);
  const shell = $('invShell');
  const tplId = inv.tplId || 'qasr_crystal';

  // Render the exact production qasr-crystal template inside a fullscreen iframe
  const tplMeta = TEMPLATES.find(x => x.id === tplId) || TEMPLATES[0];
  if (tplMeta && tplMeta.file){
    shell.dir = 'rtl';
    shell.removeAttribute('style');
    shell.className = 'inv-shell tpl-iframe-mode';
    shell.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.className = 'tpl-live-frame';
    iframe.title = (lang === 'ar' ? tplMeta.nameAr : tplMeta.nameEn) || 'معاينة القالب';
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms allow-downloads');
    iframe.setAttribute('allow', 'autoplay');

    const embedInv = (isPreview && String(inv.id || '').startsWith('preview_')) ? null : inv;
    const sendPatch = () => {
      if (!embedInv) return;
      const patch = buildInvitationPatch(embedInv);
      iframe.contentWindow && iframe.contentWindow.postMessage({
        type: 'OMNI_APPLY_CONFIG',
        invId: embedInv.id || null,
        patch: patch
      }, '*');
    };

    // Listen once for ready signal from the lazy-loaded template
    if (window.__omniReadyHandler) window.removeEventListener('message', window.__omniReadyHandler);
    const refreshBackdrop = () => applyGuestBackdrop(iframe, tplMeta);
    window.__omniReadyHandler = function(ev){
      if (ev.source === iframe.contentWindow && ev.data && ev.data.type === 'OMNI_TEMPLATE_READY'){
        sendPatch();
        refreshBackdrop();
        setTimeout(refreshBackdrop, 500);
        setTimeout(refreshBackdrop, 1500);
      }
    };
    window.addEventListener('message', window.__omniReadyHandler);
    iframe.onload = function(){ sendPatch(); refreshBackdrop(); setTimeout(refreshBackdrop, 500); };

    // Lazy load the template HTML ONLY right now when opened!
    iframe.src = tplMeta.file + (isPreview ? '?preview=1' : (inv.id ? '?id=' + encodeURIComponent(inv.id) : ''));
    shell.appendChild(iframe);
    $('invOverlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    return;
  }

  const ar = inv.lang !== 'en';
  const c = inv.custom || {};
  shell.dir = ar ? 'rtl' : 'ltr';
  const titleNames = inv.name2 ? `${esc(inv.name1)} &amp; ${esc(inv.name2)}` : esc(inv.name1);
  const dt = inv.datetime ? new Date(inv.datetime) : new Date('2027-04-29T21:58');
  const dayNum = isNaN(dt) ? '29' : dt.getDate();
  const monName = isNaN(dt) ? 'April' : dt.toLocaleString('en-US',{month:'long'});
  const yrNum = isNaN(dt) ? '2027' : dt.getFullYear();
  const wkEn = isNaN(dt) ? 'Thursday' : dt.toLocaleString('en-US',{weekday:'long'});
  const wkShort = wkEn.slice(0,3);
  const wkAr = isNaN(dt) ? 'الخميس' : dt.toLocaleString('ar-EG',{weekday:'long'});
  const timeStr = isNaN(dt) ? '9:58 PM' : dt.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const dateStr = isNaN(dt) ? '29.04.2027' : `${String(dt.getDate()).padStart(2,'0')}.${String(dt.getMonth()+1).padStart(2,'0')}.${dt.getFullYear()}`;
  const petals = Array.from({length:22},(_,i)=>`<span class="tpl1-petal" style="left:${(i*4.7)%100}%;animation-duration:${7+(i%5)*1.8}s;animation-delay:${(i%6)*0.7}s"></span>`).join('');
  const bgStyle = `--t-bg1:${esc(c.bg1||'#4E2029')};--t-bg2:${esc(c.bg2||'#7E424C')};--t-accent:${esc(c.accent||'#D3ADAA')};--t-text:${esc(c.textColor||'#E3E3E3')};--t-font:${c.fontFamily||"'Amiri',serif"}`;
  const tplObj = TEMPLATES.find(x=>x.id===inv.tplId) || TEMPLATES[0];
  const customBgImg = `background-image:url('${c.bgFile || tplObj.cover}');`;
  const schedHtml = (inv.schedule||[]).length ? `<div class="tpl1-glass"><h3 class="tpl1-accent">${ar?'برنامج المناسبة':'Event Schedule'}</h3><div class="tpl1-tl">${inv.schedule.map(s=>`<div class="tpl1-tl-row"><span>${esc(s)}</span><span>✦</span></div>`).join('')}</div></div>` : '';
  const rulesHtml = (inv.rules||[]).length ? `<div class="tpl1-glass"><h3 class="tpl1-accent">${ar?'تفاصيل الحفل':'Event Details'}</h3>${inv.rules.map(r=>`<div class="tpl1-rule">✦ ${esc(r)}</div>`).join('')}</div>` : '';
  const mapHtml = inv.mapUrl ? `<a class="tpl1-pill" href="${esc(inv.mapUrl)}" target="_blank" rel="noopener">${ar?'فتح الخريطة':'Open Map'}</a>` : '';
  const totalYes = (inv.rsvps||[]).filter(r=>r.status==='yes').reduce((a,b)=>a+(b.count||1),0);
  const studioText = c.studioBrand ? `Made by ${esc(c.studioBrand)}` : 'Made by Omniposts Studio';

  shell.className = 'tpl1-shell';
  shell.setAttribute('style', bgStyle + ';' + customBgImg);
  shell.innerHTML = `
    <div class="tpl1-waves"></div>
    <div class="tpl1-petals">${petals}</div>
    <div class="env-stage" id="envStage">
      <div class="env-paper" style="background-image:url('${tplObj.envImg}');background-size:cover;background-position:center"></div>
      <div class="env-flap env-flap-bottom"></div>
      <div class="env-flap env-flap-left"></div>
      <div class="env-flap env-flap-right"></div>
      <div class="env-flap env-flap-top"></div>
      <button class="env-seal" onclick="openCover('${esc(inv.songUrl)}')">
        <strong>${esc(c.sealInitials||'S&N')}</strong>
        <span>Open</span>
      </button>
    </div>
    <div class="tpl1-content">
      <div class="tpl1-hero">
        <div class="tpl1-arch"></div>
        <div class="tpl1-eyebrow">${esc(c.eyebrow||(ar?'حفل زفاف':'Wedding'))}</div>
        <div class="tpl1-monogram">${esc(c.monogram||(inv.name1[0]+' '+(inv.name2?inv.name2[0]:'')))}</div>
        <div class="tpl1-hero-meta"><span>📅 ${ar?wkAr:wkEn} ${dateStr}</span><span>🕒 ${timeStr}</span></div>
      </div>

      <div class="tpl1-glass">
        ${c.basmala?`<div class="tpl1-basmala">${esc(c.basmala)}</div>`:''}
        ${c.families?`<div class="tpl1-accent" style="font-size:17px;margin-bottom:8px">${esc(c.families)}</div>`:''}
        <p style="line-height:1.9">${esc(inv.message)}</p>
        <h3 class="tpl1-accent" style="margin-top:12px;font-size:24px">${titleNames}</h3>
      </div>

      <div class="tpl1-glass">
        <div class="small" style="opacity:.85">${ar?'الموقع':'Location'}</div>
        <h3 class="tpl1-accent" style="margin-top:6px">${esc(inv.venue)}</h3>
        ${c.venueAddr?`<p class="small" style="margin-top:4px;opacity:.9">${esc(c.venueAddr)}</p>`:''}
        ${mapHtml}
      </div>

      <div class="tpl1-cal">
        <div class="tpl1-cal-top"><span>${wkShort}</span><span>${monName}</span><span>${yrNum}</span></div>
        <div class="tpl1-cal-day">${dayNum}</div>
        <div class="small">${wkEn} · <span class="tpl1-accent">${timeStr}</span> · ${dateStr}</div>
        <button class="tpl1-pill" type="button" onclick="toast('${ar?'تم حفظ الموعد':'Date saved'}')">📅 ${ar?'احفظ الموعد':'Save the Date'}</button>
      </div>

      <div class="tpl1-glass">
        <div class="small">${ar?'العد التنازلي':'Countdown'}</div>
        <div class="tpl1-count" id="tpl1Cd">
          <div><strong id="cdD">00</strong><span>${ar?'أيام':'Days'}</span></div>
          <div><strong id="cdH">00</strong><span>${ar?'ساعات':'Hrs'}</span></div>
          <div><strong id="cdM">00</strong><span>${ar?'دقائق':'Min'}</span></div>
          <div><strong id="cdS">00</strong><span>${ar?'ثواني':'Sec'}</span></div>
        </div>
      </div>

      ${schedHtml}
      ${rulesHtml}

      <div class="tpl1-glass">
        <p>${esc(c.photoCaption||(ar?'حضوركم يُسعدنا ويُكمل فرحتنا 🤍':'Your presence completes our joy'))}</p>
        ${c.photoFile?`<img class="tpl1-photo" src="${c.photoFile}" alt="">`:''}
        <div style="margin-top:16px">
          <div class="small">${ar?'عدد الحضور':'Total Attendees'}</div>
          <div class="tpl1-accent" style="font-size:38px;font-weight:700">${totalYes}</div>
        </div>
      </div>

      <div class="tpl1-glass" id="rsvpBox">
        <h3 class="tpl1-accent" style="margin-bottom:12px">${ar?'تأكيد الحضور (RSVP)':'RSVP'}</h3>
        <form onsubmit="submitRsvp(event,'${inv.id}',${!!isPreview})" style="text-align:start">
          <label class="field"><span style="color:#4A1C24">${ar?'الاسم':'Name'}</span><input id="rsvpName" required></label>
          <div class="form-2">
            <label class="field"><span style="color:#4A1C24">${ar?'الحالة':'Status'}</span><select id="rsvpStatus"><option value="yes">${ar?'سأحضر':'Attending'}</option><option value="no">${ar?'أعتذر':'Declining'}</option></select></label>
            <label class="field"><span style="color:#4A1C24">${ar?'عدد المرافقين':'Companions'}</span><input id="rsvpCount" type="number" min="0" max="15" value="0"></label>
          </div>
          <label class="field"><span style="color:#4A1C24">${ar?'رسالة تهنئة':'Wish'}</span><input id="rsvpWish"></label>
          <button class="tpl1-pill" style="width:100%;justify-content:center" type="submit">${ar?'إرسال التأكيد':'Submit'}</button>
        </form>
      </div>

      <div style="margin-top:26px;padding-top:16px;border-top:1px solid rgba(255,255,255,.15)">
        <div class="tpl1-accent" style="font-size:20px;font-weight:700">${titleNames}</div>
        <div class="small" style="margin-top:4px">${dateStr}</div>
        <div class="small" style="margin-top:8px;opacity:.75">${studioText}</div>
      </div>
    </div>
    <div class="tpl1-bar">
      ${inv.phone?`<button onclick="window.open('https://wa.me/${esc(inv.phone.replace(/\D/g,''))}','_blank')">📞<span>${ar?'تواصل':'Contact'}</span></button>`:''}
      <button onclick="toggleInvAudio()">🎵<span>${ar?'موسيقى':'Music'}</span></button>
      <button class="tpl1-cam" onclick="toast('${ar?'كاميرا الحفل':'Event Camera'}')">📷</button>
      ${inv.mapUrl?`<button onclick="window.open('${esc(inv.mapUrl)}','_blank')">📍<span>${ar?'الموقع':'Location'}</span></button>`:''}
      <button onclick="document.getElementById('rsvpBox').scrollIntoView({behavior:'smooth'})">🤍<span>${ar?'تأكيد':'RSVP'}</span></button>
    </div>`;

  const tick = () => {
    const diff = Math.max(0, dt.getTime() - Date.now());
    const d = Math.floor(diff/86400000), h = Math.floor((diff%86400000)/3600000), m = Math.floor((diff%3600000)/60000), s = Math.floor((diff%60000)/1000);
    if ($('cdD')){ $('cdD').textContent=String(d).padStart(2,'0'); $('cdH').textContent=String(h).padStart(2,'0'); $('cdM').textContent=String(m).padStart(2,'0'); $('cdS').textContent=String(s).padStart(2,'0'); }
  };
  tick();
  tpl1Timer = setInterval(tick, 1000);
  $('invOverlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function openCover(songUrl){
  const st = $('envStage');
  if (st){
    st.classList.add('step1');
    setTimeout(()=>st.classList.add('step2'), 550);
    setTimeout(()=>st.classList.add('step3'), 1100);
    setTimeout(()=>st.classList.add('done'), 1850);
    setTimeout(()=>st.remove(), 2550);
  }
  if (songUrl){
    try{ activeAudio = new Audio(songUrl); activeAudio.loop = true; activeAudio.play().catch(()=>{}); }catch(e){}
  }
}
function toggleInvAudio(){
  if (!activeAudio) return toast(lang==='ar'?'لا توجد أغنية مرفقة بهذه الدعوة':'No song attached');
  if (activeAudio.paused) activeAudio.play().catch(()=>{}); else activeAudio.pause();
}
function closeInvOverlay(){
  clearInterval(tpl1Timer);
  if (window.NXMeta) NXMeta.closeInvitation();
  if (activeAudio){ activeAudio.pause(); activeAudio = null; }
  $('invOverlay').classList.add('hidden');
  $('invShell').innerHTML = '';
  $('invShell').className = 'inv-shell';
  document.body.style.overflow = '';
}
function submitRsvp(e, invId, isPreview){
  e.preventDefault();
  if (isPreview){ toast(lang==='ar'?'هذه معاينة — لم يتم الحفظ في إحصائيات عميل':'Preview mode only'); return; }
  const inv = invitations.find(i => i.id === invId);
  if (!inv) return;
  inv.rsvps.unshift({
    name: $('rsvpName').value.trim(),
    status: $('rsvpStatus').value,
    count: Math.max(1, parseInt($('rsvpCount').value || '1', 10)),
    wish: $('rsvpWish').value.trim()
  });
  saveState();
  renderDashboard();
  toast(lang==='ar'?'تم تسجيل ردك بنجاح':'RSVP recorded');
  e.target.reset();
}

async function openStats(id){
  activeStatsId = id;
  const inv = invitations.find(i => i.id === id);
  if (inv && inv.remoteId && window.OmniSupabase && typeof window.OmniSupabase.fetchRsvps === 'function'){
    try{
      const rows = await window.OmniSupabase.fetchRsvps(inv.remoteId);
      if (Array.isArray(rows) && rows.length){
        inv.rsvps = Array.isArray(inv.rsvps) ? inv.rsvps : [];
        const seen = {};
        inv.rsvps.forEach(r => { seen[(r.name || '') + '|' + (r.at || '')] = true; });
        rows.forEach(r => {
          const k = (r.name || '') + '|' + (r.at || '');
          if (!seen[k]){ inv.rsvps.push(r); seen[k] = true; }
        });
        saveState();
      }
    }catch(e){}
  }
  navigate('stats');
}
function setStatsFilter(f){ statsFilter = f; renderStats(); }

// The report is read by the designer's client, so the date is written the way
// a person reads it, not as the stored ISO value (which reverses in RTL).
function formatStatsDate(value, l){
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d)) return String(value).replace('T', ' ');
  try{
    const date = d.toLocaleDateString(l === 'ar' ? 'ar-EG' : 'en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
    const time = d.toLocaleTimeString(l === 'ar' ? 'ar-EG' : 'en-GB', { hour:'numeric', minute:'2-digit' });
    return `${date} — ${time}`;
  }catch(e){ return String(value).replace('T', ' '); }
}

function renderStats(){
  const inv = invitations.find(i => i.id === activeStatsId);
  const backBtn = $('statsBackBtn');
  if (backBtn) backBtn.classList.toggle('hidden', !currentUser);
  if (!inv){
    $('statsTitle').textContent = lang==='ar'?'لا توجد دعوة محددة':'No invitation selected';
    $('statsMeta').textContent = '';
    $('statsKpis').innerHTML = '';
    $('statsRows').innerHTML = `<p class="muted">${lang==='ar'?'اختر دعوة من لوحة التحكم لعرض إحصائياتها.':'Select an invitation from your dashboard.'}</p>`;
    return;
  }
  const tplObj = TEMPLATES.find(t => t.id === inv.tplId);
  const tplName = tplObj ? (lang==='ar'?tplObj.nameAr:tplObj.nameEn) : '';
  $('statsTitle').textContent = inv.name2 ? `${inv.name1} & ${inv.name2}` : (inv.name1 || tplName);
  $('statsMeta').textContent = [tplName, inv.venue, formatStatsDate(inv.datetime, lang)].filter(Boolean).join(' · ');

  const rsvps = Array.isArray(inv.rsvps) ? inv.rsvps : [];
  const yes = rsvps.filter(r => r.status === 'yes');
  const no = rsvps.filter(r => r.status === 'no');
  const headcount = yes.reduce((a,b) => a + (parseInt(b.count, 10) || 1), 0);
  const pct = rsvps.length ? Math.round((yes.length / rsvps.length) * 100) : 0;
  const noPct = rsvps.length ? 100 - pct : 0;

  $('statsKpis').innerHTML = `
    <div class="kpi"><span>${lang==='ar'?'المؤكدون':'Confirmed'}</span><strong style="color:var(--teal)">${yes.length}</strong></div>
    <div class="kpi"><span>${lang==='ar'?'إجمالي الأفراد':'Headcount'}</span><strong>${headcount}</strong></div>
    <div class="kpi"><span>${lang==='ar'?'المعتذرون':'Declined'}</span><strong style="color:var(--rose)">${no.length}</strong></div>
    <div class="kpi"><span>${lang==='ar'?'نسبة الحضور':'Rate'}</span><strong>${pct}%</strong></div>`;

  if ($('statsBarYes')) $('statsBarYes').style.width = `${pct}%`;
  if ($('statsBarNo')) $('statsBarNo').style.width = `${noPct}%`;
  if ($('statsSummaryText')) $('statsSummaryText').textContent = lang==='ar'?`إجمالي الردود: ${rsvps.length}`:`Total replies: ${rsvps.length}`;
  if ($('statsLegendYes')) $('statsLegendYes').textContent = lang==='ar'?`مؤكد: ${yes.length} (${pct}%)`:`Confirmed: ${yes.length} (${pct}%)`;
  if ($('statsLegendNo')) $('statsLegendNo').textContent = lang==='ar'?`اعتذر: ${no.length} (${noPct}%)`:`Declined: ${no.length} (${noPct}%)`;

  if ($('sfAll')){
    $('sfAll').classList.toggle('active', statsFilter === 'all');
    $('sfAll').textContent = `${lang==='ar'?'الكل':'All'} (${rsvps.length})`;
  }
  if ($('sfYes')){
    $('sfYes').classList.toggle('active', statsFilter === 'yes');
    $('sfYes').textContent = `${lang==='ar'?'مؤكد':'Confirmed'} (${yes.length})`;
  }
  if ($('sfNo')){
    $('sfNo').classList.toggle('active', statsFilter === 'no');
    $('sfNo').textContent = `${lang==='ar'?'اعتذر':'Declined'} (${no.length})`;
  }

  const q = ($('statsSearch').value || '').trim().toLowerCase();
  const rows = rsvps.filter(r => {
    const matchStatus = statsFilter === 'all' || r.status === statsFilter;
    const matchQ = !q || (r.name || '').toLowerCase().includes(q) || (r.wish || '').toLowerCase().includes(q);
    return matchStatus && matchQ;
  });
  $('statsRows').innerHTML = rows.length
    ? rows.map(r => `<div class="rsvp-card">
        <div style="flex:1;min-width:200px">
          <strong style="font-size:15.5px">${esc(r.name)}</strong>
          <div class="rsvp-wish">${esc(r.wish || (lang==='ar'?'لا توجد رسالة تهنئة مرفقة':'No wish message'))}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="small muted" style="font-weight:600">${r.status==='yes'?(parseInt(r.count,10)||1)+' '+(lang==='ar'?'أفراد':'guests'):''}</span>
          <span class="status-pill ${r.status==='yes'?'ok':'wait'}">${r.status==='yes'?(lang==='ar'?'مؤكد':'Confirmed'):(lang==='ar'?'اعتذر':'Declined')}</span>
        </div>
      </div>`).join('')
    : `<div class="empty-box"><p class="muted">${lang==='ar'?'لا توجد ردود مطابقة حالياً':'No matching replies yet'}</p></div>`;
}

function exportStatsCsv(){
  const inv = invitations.find(i => i.id === activeStatsId);
  if (!inv) return;
  const bom = '\uFEFF';
  const safe = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['الاسم,الحالة,عدد الأفراد,رسالة التهنئة', ...(inv.rsvps || []).map(r => `${safe(r.name)},${safe(r.status==='yes'?'مؤكد':'اعتذر')},${r.count||1},${safe(r.wish||'')}`)];
  const blob = new Blob([bom + lines.join('\n')], {type:'text/csv;charset=utf-8;'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `rsvp-${inv.id}.csv`;
  a.click();
}

async function loadDesigners(){
  const client = await sbClient();
  if (!client || !isOwner()){ users = []; return; }
  const { data, error } = await client
    .from('profiles')
    .select('id,email,full_name,plan,is_owner,active,credits')
    .order('created_at', { ascending: false });
  if (error){ console.warn('Designers load failed:', error.message); users = []; return; }
  users = (data || []).map(p => ({
    id: p.id,
    name: p.full_name || p.email || '',
    email: p.email || '',
    is_owner: !!p.is_owner,
    active: !!p.active,
    credits: Number(p.credits || 0),
    plan: p.plan || null,
    unlimited: !!p.is_owner
  }));
}

// Numbers for the admin cards. They come from public.admin_payment_stats(),
// an owner-only database function, so the page shows what the database holds
// rather than what this browser remembers.
async function loadAdminStats(){
  const client = await sbClient();
  if (!client || !isOwner()) return null;
  try{
    const { data, error } = await client.rpc('admin_payment_stats');
    if (error) return null;
    return data;
  }catch(e){ return null; }
}

// The refresh button: ask the database again for every number on this page.
async function refreshAdminData(){
  const btn = $('adminRefreshBtn');
  if (btn){ btn.disabled = true; btn.classList.add('is-busy'); }
  try{
    await renderAdmin();
    toast(lang==='ar'?'تم تحديث الأرقام من قاعدة البيانات':'Numbers refreshed from the database');
  } finally {
    if (btn){ btn.disabled = false; btn.classList.remove('is-busy'); }
  }
}

let subFilter = 'all';
function setSubFilter(f){ subFilter = f; renderAdminView(); }

let adminServerRows = [];
let adminStatsCache = null;
let adminSearchTimer = null;

// Fetching phase: everything this page shows comes from the database.
async function renderAdmin(){
  if (!isOwner()) return;
  await loadDesigners();
  adminStatsCache = await loadAdminStats();
  try{
    adminServerRows = (window.OmniSupabase && typeof window.OmniSupabase.listAllInvitations === 'function')
      ? await window.OmniSupabase.listAllInvitations()
      : [];
  }catch(e){ adminServerRows = []; }
  // These two load their own values and fill their own blocks.
  loadPaymentSettings();
  loadTemplatePreviewUrls();
  renderAdminView();
}

// Typing in the search box re-renders from the data already loaded instead of
// asking the database again on every keystroke.
function onAdminSearch(){
  clearTimeout(adminSearchTimer);
  adminSearchTimer = setTimeout(renderAdminView, 160);
}

// Rendering phase: no network, only what the last fetch returned.
function renderAdminView(){
  if (!isOwner()) return;
  const stats = adminStatsCache;
  const serverRows = adminServerRows;
  const hasServerCount = Array.isArray(serverRows) && serverRows.length > 0;
  const issuedTotal = hasServerCount ? serverRows.length : invitations.length;
  const issuedBy = uid => hasServerCount
    ? serverRows.filter(r => r.owner_id === uid).length
    : invitations.filter(i => i.ownerId === uid).length;
  const designers = users.filter(u => !u.is_owner && u.id !== currentUser.id);
  const withPlan = designers.filter(u => !!u.plan);
  const withoutPlan = designers.length - withPlan.length;
  const totalCredits = designers.reduce((sum, u) => sum + (u.credits || 0), 0);

  const starterCount = designers.filter(u => u.plan === 'starter').length;
  const proCount = designers.filter(u => u.plan === 'pro').length;
  const vipCount = designers.filter(u => u.plan === 'vip').length;
  const customCount = designers.filter(u => u.plan === 'custom').length;

  const money = n => (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const kpisEl = $('adminKpis');
  if (kpisEl){
    const total = stats ? stats.users_total : designers.length;
    const whopCount = stats ? stats.whop_count : 0;
    const whopUsd = stats ? stats.whop_usd : 0;
    const manCount = stats ? stats.manual_count : 0;
    const manEgp = stats ? stats.manual_egp : 0;
    kpisEl.innerHTML = `
      <div class="kpi"><span>${lang==='ar'?'عدد المستخدمين':'Users'}</span><strong>${total}</strong></div>
      <div class="kpi"><span>${lang==='ar'?'اشتراكات الدفع المصري':'Egyptian payment subscriptions'}</span><strong style="color:var(--teal)">${manCount}</strong><span class="small muted">${lang==='ar'?`فلوس الاشتراكات: ${money(manEgp)} جنيه`:`Subscription money: ${money(manEgp)} EGP`}</span></div>
      <div class="kpi"><span>${lang==='ar'?'اشتراكات Whop':'Whop subscriptions'}</span><strong style="color:var(--wine,#6E1B33)">$${money(whopUsd)}</strong><span class="small muted">${whopCount ? (lang==='ar'?`${whopCount} اشتراك مدفوع`:`${whopCount} paid subscriptions`) : (lang==='ar'?'مفيش اشتراكات مسجّلة':'No subscriptions recorded')}</span></div>
      <div class="kpi"><span>${lang==='ar'?'إجمالي الدعوات الصادرة':'Total Issued Invites'}</span><strong>${issuedTotal}</strong></div>
      <div class="kpi"><span>${lang==='ar'?'عليهم باقة':'On a Plan'}</span><strong>${withPlan.length}</strong></div>
      <div class="kpi"><span>${lang==='ar'?'بدون باقة':'No Plan'}</span><strong style="color:var(--amber)">${withoutPlan}</strong></div>`;
  }

  const pbEl = $('adminPlanBreakdown');
  if (pbEl){
    const pl = (stats && stats.plans) || {};
    pbEl.innerHTML = `
      <div class="plan-stat-chip"><span>Starter (25)</span><strong>${pl.starter != null ? pl.starter : starterCount}</strong></div>
      <div class="plan-stat-chip"><span>Pro (75)</span><strong>${pl.pro != null ? pl.pro : proCount}</strong></div>
      <div class="plan-stat-chip"><span>Agency VIP (130)</span><strong>${pl.vip != null ? pl.vip : vipCount}</strong></div>
      <div class="plan-stat-chip"><span>${lang==='ar'?'باقة مخصصة':'Custom'}</span><strong>${pl.custom != null ? pl.custom : customCount}</strong></div>
      <div class="plan-stat-chip"><span>${lang==='ar'?'بدون باقة':'No Plan'}</span><strong>${pl.none != null ? pl.none : withoutPlan}</strong></div>
      <div class="plan-stat-chip"><span>${lang==='ar'?'كروت متبقية عند الجميع':'Credits Left (All)'}</span><strong>${stats ? stats.credits_left : totalCredits}</strong></div>`;
  }

  const q = ($('adminSearch') ? $('adminSearch').value : '').trim().toLowerCase();
  const bySearch = q ? designers.filter(u => (u.name||'').toLowerCase().includes(q) || (u.email||'').toLowerCase().includes(q)) : designers;
  const filtered = bySearch.filter(u => subFilter === 'all' ? true : (subFilter === 'subscribed' ? !!u.plan : !u.plan));

  if ($('subCountAll')) $('subCountAll').textContent = designers.length;
  if ($('subCountSub')) $('subCountSub').textContent = withPlan.length;
  if ($('subCountNone')) $('subCountNone').textContent = withoutPlan;
  document.querySelectorAll('#adminSubFilters .chip-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-subfilter') === subFilter);
  });

  const list = $('adminSubsList');
  if (list){
    if (!filtered.length){
      list.innerHTML = `<div class="subs-empty">${q
        ? (lang==='ar'?'مفيش مصمم بالاسم أو البريد ده':'No designer matches that name or email')
        : (lang==='ar'?'لسه مفيش مصممين مسجلين':'No designers registered yet')}</div>`;
    } else {
      list.innerHTML = filtered.map(u => {
        const issued = issuedBy(u.id);
        const initial = (u.name || u.email || '?').trim().charAt(0).toUpperCase();
        return `
        <article class="sub-card" data-uid="${esc(u.id)}">
          <div class="sub-head">
            <div class="sub-who">
              <span class="sub-avatar">${esc(initial)}</span>
              <div class="sub-who-txt">
                <strong class="sub-name">${esc(u.name)}</strong>
                <span class="sub-mail" dir="ltr">${esc(u.email)}</span>
              </div>
            </div>
            <div class="sub-tags">
              <span class="plan-badge ${esc(u.plan || 'none')}">${esc(getPlanLabel(u))}</span>
              <span class="sub-issued">${issued} ${lang==='ar'?'دعوة صادرة':'issued'}</span>
            </div>
          </div>

          <div class="sub-line">
            <span class="sub-lbl">${lang==='ar'?'الكروت':'Credits'}</span>
            <div class="cred-stepper">
              <button class="step-btn" type="button" title="${lang==='ar'?'ناقص كارت':'minus one'}" onclick="adminStepCredits('${u.id}',-1)">−</button>
              <strong class="cred-val" id="subCred_${esc(u.id)}">${u.credits || 0}</strong>
              <button class="step-btn" type="button" title="${lang==='ar'?'زيد كارت':'plus one'}" onclick="adminStepCredits('${u.id}',1)">+</button>
            </div>
            <input type="number" class="admin-num" id="admNum_${u.id}" placeholder="${lang==='ar'?'عدد':'qty'}" min="1">
            <button class="btn btn-sm btn-outline" type="button" onclick="adminCustomCredits('${u.id}','add')">${lang==='ar'?'إضافة':'Add'}</button>
            <button class="btn btn-sm btn-outline" type="button" onclick="adminCustomCredits('${u.id}','sub')">${lang==='ar'?'خصم':'Remove'}</button>
            <button class="btn btn-sm btn-outline" type="button" onclick="adminCustomCredits('${u.id}','set')">${lang==='ar'?'تعيين':'Set'}</button>
            <button class="btn btn-sm btn-ghost" type="button" onclick="adminZeroCredits('${u.id}')">${lang==='ar'?'تصفير':'Zero'}</button>
          </div>

          <div class="sub-line sub-line-plans">
            <span class="sub-lbl">${lang==='ar'?'تفعيل باقة':'Activate plan'}</span>
            <button class="plan-btn starter" type="button" onclick="adminActivatePlan('${u.id}','starter',25)">Starter <b>+25</b></button>
            <button class="plan-btn pro" type="button" onclick="adminActivatePlan('${u.id}','pro',75)">Pro <b>+75</b></button>
            <button class="plan-btn vip" type="button" onclick="adminActivatePlan('${u.id}','vip',130)">Agency VIP <b>+130</b></button>
            <button class="plan-btn none" type="button" onclick="adminClearPlan('${u.id}')">${lang==='ar'?'إزالة الباقة':'Remove plan'}</button>
          </div>
        </article>`;
      }).join('');
    }
  }

  const grid = $('adminTplUrlsGrid');
  if (grid){
    grid.innerHTML = TEMPLATES.map((t, idx) => {
      const code = getTplCode(t, idx);
      const val = (templatePreviewUrls && templatePreviewUrls[t.id]) || '';
      return `<div class="tpl-url-card">
        <label for="tplUrl_${esc(t.id)}">${esc(code)} · ${esc(lang==='ar'?t.nameAr:t.nameEn)}</label>
        <div class="tpl-url-row">
          <input id="tplUrl_${esc(t.id)}" type="url" value="${esc(val)}" placeholder="https://example.com/preview/${esc(t.id)}">
          <button class="btn btn-sm btn-outline" type="button" onclick="saveSingleTemplateUrl('${esc(t.id)}')">${lang==='ar'?'حفظ':'Save'}</button>
          ${val ? `<button class="btn btn-sm btn-ghost" type="button" onclick="clearSingleTemplateUrl('${esc(t.id)}')">${lang==='ar'?'مسح':'Clear'}</button>` : ''}
        </div>
      </div>`;
    }).join('');
  }
}

// Owner-only writes go through a database function that re-checks is_owner itself.
async function adminUpdateDesigner(uid, patch){
  const client = await sbClient();
  if (!client) return null;
  const { data, error } = await client.rpc('admin_update_designer', Object.assign({ p_user: uid }, patch));
  if (error){
    const raw = String(error.message || '');
    toast(raw.indexOf('not_owner') > -1
      ? (lang==='ar'?'العملية دي للمالك فقط':'Owner only')
      : (lang==='ar'?'تعذر تحديث المصمم':'Could not update the designer'));
    return null;
  }
  return data;
}

async function adminActivatePlan(uid, planKey, amount){
  // Activating a plan also grants its credits and makes the account usable:
  // the owner collects by hand, so the plan itself is the activation.
  const res = await adminUpdateDesigner(uid, { p_credits: amount, p_credits_mode: 'add', p_plan: planKey, p_active: true });
  if (!res) return;
  const who = (users.find(x => x.id === uid) || {}).name || res.email || '';
  await renderAdmin();
  toast(lang==='ar'?`تم تفعيل باقة ${PLAN_TITLE(planKey)} لـ${who} وإضافة ${amount} كارت`:`Activated ${PLAN_TITLE(planKey)} for ${who} and added ${amount} credits`);
}

function PLAN_TITLE(key){
  if (key === 'starter') return 'Starter';
  if (key === 'pro') return 'Pro';
  if (key === 'vip') return 'Agency VIP';
  return lang==='ar'?'مخصصة':'Custom';
}

async function adminClearPlan(uid){
  const u = users.find(x => x.id === uid);
  if (!u || !u.plan) return;
  const res = await adminUpdateDesigner(uid, { p_plan: '' });
  if (!res) return;
  await renderAdmin();
  toast(lang==='ar'?'تم إزالة الباقة (الكروت زي ما هي)':'Plan removed (credits kept)');
}

// One tap up or down on the credits counter. Nothing else changes: the plan
// and the issued invitations stay as they are.
async function adminStepCredits(uid, delta){
  const res = await adminUpdateDesigner(uid, { p_credits: delta, p_credits_mode: 'add', p_active: true });
  if (!res) return;
  const u = users.find(x => x.id === uid);
  if (u) u.credits = res.credits;
  await renderAdmin();
  toast(lang==='ar'?(delta > 0?`تمت إضافة كارت — الرصيد ${res.credits}`:`تم خصم كارت — الرصيد ${res.credits}`):(delta > 0?'Credit added':'Credit removed'));
}

function adminAddCredits(uid, amount){
  return adminStepCredits(uid, amount);
}

async function adminCustomCredits(uid, mode){
  const inp = $('admNum_' + uid);
  if (!inp) return;
  const val = parseInt(inp.value, 10);
  if (isNaN(val) || val <= 0){ toast(lang==='ar'?'اكتب عدد كروت أكبر من صفر':'Enter a number above zero'); return; }
  const patch = mode === 'set'
    ? { p_credits: val, p_credits_mode: 'set', p_active: true }
    : { p_credits: (mode === 'sub' ? -val : val), p_credits_mode: 'add', p_active: true };
  const res = await adminUpdateDesigner(uid, patch);
  if (!res) return;
  inp.value = '';
  await renderAdmin();
  toast(lang==='ar'
    ? (mode === 'set' ? `تم تعيين الرصيد إلى ${res.credits} كارت` : (mode === 'sub' ? `تم خصم ${val} — الرصيد ${res.credits}` : `تمت إضافة ${val} — الرصيد ${res.credits}`))
    : 'Credits updated');
}

async function adminZeroCredits(uid){
  const res = await adminUpdateDesigner(uid, { p_credits: 0, p_credits_mode: 'set' });
  if (!res) return;
  await renderAdmin();
  toast(lang==='ar'?'تم تصفير الكروت (روابطه السابقة تفضل شغالة)':'Credits zeroed');
}

// Egyptian payment settings: the Vodafone Cash number and the WhatsApp number
// live in public.platform_settings and are written through an owner-checked
// database function, so the number the buyer sees is the one the owner saved.
async function loadPaymentSettings(){
  const vf = $('setVodafoneCash');
  const wa = $('setWhatsappNumber');
  if (!vf && !wa) return;
  const client = await sbClient();
  if (!client) return;
  try{
    const { data } = await client.from('platform_settings').select('key,value');
    const map = {};
    (data || []).forEach(r => { if (r && r.key) map[r.key] = r.value || ''; });
    if (vf) vf.value = map.vodafone_cash_number || '';
    if (wa) wa.value = map.whatsapp_number || '';
  }catch(e){}
}

async function savePaymentSettings(){
  const vf = $('setVodafoneCash');
  const wa = $('setWhatsappNumber');
  if (!vf && !wa) return;
  const client = await sbClient();
  if (!client){ toast(lang==='ar'?'تعذر الاتصال بالسيرفر':'Could not reach the server'); return; }
  const pairs = [
    ['vodafone_cash_number', vf ? vf.value.trim() : ''],
    ['whatsapp_number', wa ? wa.value.trim() : '']
  ];
  for (const [key, value] of pairs){
    const { error } = await client.rpc('admin_set_setting', { p_key: key, p_value: value });
    if (error){
      const raw = String(error.message || '');
      toast(raw.indexOf('not_owner') > -1
        ? (lang==='ar'?'التعديل ده للمالك فقط':'Owner only')
        : (lang==='ar'?'تعذر حفظ أرقام الدفع المصري':'Could not save the Egyptian payment numbers'));
      return;
    }
  }
  toast(lang==='ar'?'تم حفظ أرقام الدفع المصري — ظاهرة دلوقتي على صفحة الدفع':'Egyptian payment numbers saved — live on the payment page now');
}

async function saveSingleTemplateUrl(tid){
  const inp = $('tplUrl_' + tid);
  if (!inp) return;
  const v = inp.value.trim();
  if (!await saveTemplateUrlToDb(tid, v)) return;
  if (v) templatePreviewUrls[tid] = v;
  else delete templatePreviewUrls[tid];
  saveState();
  renderAdmin();
  toast(v
    ? (lang==='ar'?'تم حفظ رابط المعاينة — الرابط ده هو اللي هيفتح لأي زائر':'Preview link saved — every visitor gets this link now')
    : (lang==='ar'?'تم مسح الرابط والعودة للمعاينة المدمجة':'Preview URL cleared'));
}

async function clearSingleTemplateUrl(tid){
  if (!await saveTemplateUrlToDb(tid, '')) return;
  delete templatePreviewUrls[tid];
  saveState();
  renderAdmin();
  toast(lang==='ar'?'تم مسح الرابط والعودة للمعاينة المدمجة':'Preview URL cleared');
}

async function saveAllTemplateUrls(){
  const pending = [];
  TEMPLATES.forEach(t => {
    const inp = $('tplUrl_' + t.id);
    if (!inp) return;
    pending.push([t.id, inp.value.trim()]);
  });
  let failed = 0;
  for (const [tid, v] of pending){
    const ok = await saveTemplateUrlToDb(tid, v);
    if (!ok){ failed++; continue; }
    if (v) templatePreviewUrls[tid] = v;
    else delete templatePreviewUrls[tid];
  }
  saveState();
  renderAdmin();
  if (!failed) toast(lang==='ar'?'تم حفظ جميع روابط المعاينة بنجاح':'All template preview URLs saved');
}

function initScrollReveal(){
  const els = document.querySelectorAll('#page-home .op-reveal');
  if (!('IntersectionObserver' in window)){
    els.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, {threshold: 0.12});
  els.forEach(el => io.observe(el));
}

async function init(){
  // Guest and client links start their lookup here, in parallel with the
  // session restore below, so the invitation opens as early as possible.
  prefetchPublicLink();
  $('year').textContent = new Date().getFullYear();
  loadState();
  loadTemplatePreviewUrls();
  await restoreSession();
  renderIcons();
  applyLang();
  loadTemplateUsage();

  // A password-recovery link lands on the site with auth tokens in the hash.
  // config.js captures the hash before the Supabase client consumes it.
  const recoveryUrl = [window.OMNI_INITIAL_HASH, window.OMNI_INITIAL_SEARCH, window.location.hash, window.location.search].join(' ');
  if (recoveryMode || /type=recovery/.test(recoveryUrl)){
    recoveryMode = true;
    showResetPassword();
    return;
  }

  // Public links: /i/<slug> and /i/<slug>/stats open with no account at all.
  if (await handlePrettyLink()) return;
  // Old shared links keep working: ?id=<uuid> and ?stats=<uuid> redirect to the slug.
  if (await handleLegacyLink()) return;

  const params = new URLSearchParams(window.location.search);
  const invParam = params.get('inv');

  const savedPage = localStorage.getItem('op_v2_page');
  if (currentUser){
    if (savedPage && $('page-' + savedPage) && savedPage !== 'login' && savedPage !== 'signup') navigate(savedPage, true);
    else navigate('dashboard', true);
  } else {
    if (savedPage && $('page-' + savedPage) && savedPage !== 'dashboard' && savedPage !== 'admin') navigate(savedPage, true);
    else navigate('home', true);
  }

  if (invParam && invitations.some(i => i.id === invParam)){
    openInvById(invParam);
  }
  initScrollReveal();
  // No public link on this address: nothing was hidden, this is a no-op.
  omniBootDone();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

function buildInvitationPatch(inv){
  // Every key below comes from the template's own map (TPL_CFG_KEYS in
  // templates.js), so a field only writes a key that template really reads.
  const tplId = (inv && inv.tplId) || 'qasr_crystal';
  const map = (typeof tplCfgKeys === 'function') ? tplCfgKeys(tplId) : {};
  const c = (inv && inv.custom) || {};
  const rem = (inv && inv.removedFields) || {};
  const dt = (inv && inv.datetime) ? new Date(inv.datetime) : null;
  const patch = {};

  const writeKey = (key, value) => {
    if (!key || value === undefined || value === null || value === '') return;
    if (key === 'galleryImages'){
      if (!Array.isArray(patch.galleryImages)) patch.galleryImages = [];
      if (patch.galleryImages.indexOf(value) === -1) patch.galleryImages.push(value);
      return;
    }
    if (key.indexOf('theme.') === 0){
      patch.theme = patch.theme || {};
      patch.theme[key.slice(6)] = value;
      return;
    }
    patch[key] = value;
  };
  const put = (fid, value) => {
    const key = map[fid];
    if (!key) return;
    (Array.isArray(key) ? key : [key]).forEach(k => writeKey(k, value));
  };
  const clearKey = (key) => {
    if (!key) return;
    if (key === 'galleryImages'){ patch.galleryImages = []; return; }
    if (key === 'schedule' || key === 'rules'){ patch[key] = []; return; }
    if (key.indexOf('theme.') === 0) return; // never blank a colour
    patch[key] = '';
  };
  const clearField = (fid) => {
    const key = map[fid];
    if (!key) return;
    (Array.isArray(key) ? key : [key]).forEach(clearKey);
  };

  if (inv.sections && typeof inv.sections === 'object') patch.sections = inv.sections;

  put('name1', inv.name1);
  put('name2', inv.name2);
  if (inv.datetime){
    put('datetime', inv.datetime);
    if (dt && !isNaN(dt)){
      try{
        patch.displayDateAr = dt.toLocaleDateString('ar-EG', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
        patch.displayTimeAr = dt.toLocaleTimeString('ar-EG', { hour:'numeric', minute:'2-digit' });
      }catch(e){}
    }
  }
  put('venue', inv.venue);
  put('venueAddr', c.venueAddr);
  put('mapUrl', inv.mapUrl);
  put('phone', inv.phone);
  put('message', inv.message);
  put('eyebrow', c.eyebrow);
  put('subtitle', c.subtitle);
  put('families', c.families);
  put('gratitudeText', c.gratitudeText);
  put('storyTitle', c.storyTitle);
  put('storyText', c.storyText);
  put('dressCodeText', c.dressCodeText);
  put('closingMessage', c.closingMessage);
  if (c.studioBrand !== undefined) put('studioBrand', c.studioBrand);

  // Music: the uploaded file wins over the typed link, exactly like the builder
  const song = inv.songUrl || c.songFile || c.songUrl || '';
  if (song) put('songUrl', song);

  // Images: every image field the template declares, through its own key
  ['bgFile','photoFile','storyImage','detailsStripImage','gallery1','gallery2'].forEach(fid => put(fid, c[fid]));

  if (c.sealInitials) put('sealInitials', String(c.sealInitials).replace(/\s*&\s*/g, ' · '));
  else if (inv.name1 && inv.name2) put('sealInitials', inv.name1.trim()[0] + ' · ' + inv.name2.trim()[0]);

  if (Array.isArray(inv.schedule) && inv.schedule.length){
    put('schedule', inv.schedule.map(line => {
      if (typeof line === 'object' && line !== null) return line;
      const parts = String(line).split(/\s*[-–—]\s*/);
      return parts.length >= 2
        ? { time: parts[0].trim(), title: parts.slice(1).join(' - ').trim() }
        : { time: '', title: String(line).trim() };
    }));
  }
  if (Array.isArray(inv.rules) && inv.rules.length){
    put('rules', inv.rules.map(r => String(r).trim()).filter(Boolean));
  }

  if (c.accent && /^#[0-9a-fA-F]{3,8}$/.test(c.accent)) put('accent', c.accent);
  if (c.goldAccent && /^#[0-9a-fA-F]{3,8}$/.test(c.goldAccent)) put('goldAccent', c.goldAccent);
  if (c.textColor && /^#[0-9a-fA-F]{3,8}$/.test(c.textColor)) put('textColor', c.textColor);

  // Fields the designer removed: blank the template's own key so defaults don't reappear
  Object.keys(rem).forEach(fid => { if (rem[fid]) clearField(fid); });
  if (rem.datetime){ patch.displayDateAr = ''; patch.displayTimeAr = ''; }
  if (rem.schedule) patch.schedule = [];
  if (rem.rules) patch.rules = [];
  return patch;
}

// Guest link loader: /i/<slug> opens the published invitation from Postgres so
// ANYONE can view it, and /i/<slug>/stats opens the client report for the same
// invitation without signing in.
function prettyLink(){
  const m = String(location.pathname || '').match(/^\/i\/([A-Za-z0-9_-]+)(\/stats)?\/?$/);
  return m ? { slug: m[1], stats: !!m[2] } : null;
}

// The inline boot screen in index.html covers the app shell while a guest or
// client link resolves, so the landing page never flashes before the invite.
// These helpers hand the screen back once the data is on the page.
function omniBootActive(){
  return document.documentElement.classList.contains('omni-plink');
}
function omniBootDone(){
  if (!omniBootActive()) return;
  if (window.__omniBootTimer) clearTimeout(window.__omniBootTimer);
  document.documentElement.classList.remove('omni-plink');
  const el = document.getElementById('omniBoot');
  if (el) el.remove();
}
function omniBootFail(title, sub, retry){
  if (window.__omniBootTimer) clearTimeout(window.__omniBootTimer);
  if (typeof window.__omniBootFail === 'function'){ window.__omniBootFail(title, sub, retry); return; }
  const el = document.getElementById('omniBoot');
  if (el) el.innerHTML = '<p class="ob-title"></p>';
  const t = el && el.querySelector('.ob-title');
  if (t) t.textContent = title;
}
function omniBootTimeout(promise, ms){
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('omni-boot-timeout')), ms))
  ]);
}

// The lookup starts as soon as the app boots, so it runs while the session is
// restored instead of after it. A prefetch that is never consumed stays quiet.
var publicLinkFetch = null;
function prefetchPublicLink(){
  const route = prettyLink();
  if (!route || publicLinkFetch) return;
  const sb = window.OmniSupabase || {};
  const run = route.stats
    ? () => sb.fetchPublicStats(route.slug)
    : () => sb.fetchInvitationBySlug(route.slug);
  const promise = Promise.resolve().then(run);
  promise.catch(() => {});
  publicLinkFetch = { slug: route.slug, stats: route.stats, promise: promise };
}
function publicLinkPromise(route, fallback){
  if (publicLinkFetch && publicLinkFetch.slug === route.slug && publicLinkFetch.stats === route.stats){
    return publicLinkFetch.promise;
  }
  return fallback();
}

async function handlePrettyLink(){
  const route = prettyLink();
  if (!route) return false;
  const sb = window.OmniSupabase || {};
  const lookup = (fallback) => omniBootTimeout(publicLinkPromise(route, fallback), 20000);

  if (route.stats){
    const bootTitle = document.querySelector('#omniBoot .ob-title');
    if (bootTitle) bootTitle.textContent = 'جارٍ تحميل الإحصائيات…';
    let data = null;
    let failed = false;
    try{ data = await lookup(() => sb.fetchPublicStats(route.slug)); }catch(e){ failed = true; data = null; }
    if (!data){
      omniBootFail(
        failed ? 'تعذر تحميل الإحصائيات' : 'الدعوة غير موجودة',
        failed ? 'التحميل استغرق وقتاً أطول من المتوقع. جرّب تحديث الصفحة.' : 'الرابط غير صحيح أو تم حذف الدعوة.',
        failed
      );
      return true;
    }
    const inv = {
      id: data.id || ('slug_' + route.slug),
      remoteId: data.id || null,
      slug: data.slug || route.slug,
      tplId: data.tpl_id || '',
      name1: data.name1 || '',
      name2: data.name2 || '',
      venue: data.venue || '',
      datetime: data.datetime || '',
      rsvps: Array.isArray(data.rsvps) ? data.rsvps : []
    };
    invitations = invitations.filter(i => i.id !== inv.id);
    invitations.unshift(inv);
    activeStatsId = inv.id;
    navigate('stats', true);
    omniBootDone();
    return true;
  }

  let inv = null;
  let failed = false;
  try{ inv = await lookup(() => sb.fetchInvitationBySlug(route.slug)); }catch(e){ failed = true; inv = null; }
  if (!inv){
    omniBootFail(
      failed ? 'تعذر تحميل الدعوة' : 'الدعوة غير موجودة',
      failed ? 'التحميل استغرق وقتاً أطول من المتوقع. جرّب تحديث الصفحة.' : 'الرابط غير صحيح أو تم حذف الدعوة.',
      failed
    );
    return true;
  }
  openInvModal(inv, false, true);
  omniBootDone();
  return true;
}

// The links handed out before slugs existed still open: they redirect to the
// slug link of the same invitation.
async function handleLegacyLink(){
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get('id');
  const statsParam = params.get('stats');
  const id = idParam || statsParam;
  if (!id) return false;
  const sb = window.OmniSupabase || {};

  let slug = null;
  try{ slug = await omniBootTimeout(sb.fetchInvitationSlugById(id), 20000); }catch(e){ slug = null; }
  if (slug){
    location.replace('/i/' + slug + (statsParam ? '/stats' : ''));
    return true;
  }

  if (statsParam && invitations.some(i => i.id === statsParam)){
    activeStatsId = statsParam;
    navigate('stats', true);
    omniBootDone();
    return true;
  }
  if (idParam){
    let inv = null;
    try{ inv = await omniBootTimeout(sb.fetchInvitationById(idParam), 20000); }catch(e){ inv = null; }
    if (!inv) inv = invitations.find(x => x.id === idParam) || null;
    if (inv){ openInvModal(inv, false); omniBootDone(); return true; }
  }
  omniBootFail('الدعوة غير موجودة', 'الرابط غير صحيح أو تم حذف الدعوة.', false);
  return true;
}

