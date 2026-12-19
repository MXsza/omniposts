// Server-rendered head for the two public links: /i/<slug> and /i/<slug>/stats.
//
// The app itself is a static SPA, so a crawler (WhatsApp, Telegram, X, Slack…)
// never runs the JavaScript that would fill in the invitation's own details.
// This function answers those two paths with the same app shell but with the
// head rewritten for that one invitation:
//
//   guest link  → the invitation's cover image and nothing else: no title, no
//                 description, no platform name, so the card reads as the
//                 designer's own work.
//   stats link  → the invitation's name only, still without the platform name.
//
// Everything else keeps the normal site tags from index.html.

const fs = require('fs');
const path = require('path');

// Public values, identical to assets/js/config.js (the anon key is shipped to
// every browser by design; no service key is used anywhere in this file).
const SUPABASE_URL = 'https://kljpelpjdzoagpxwdsnr.supabase.co';
const SUPABASE_ANON = 'sb_publishable_sc1zDEfwjVQ7t6g9QtD2VQ_i1JmQd0Y';
const SITE = 'https://omniposts.online';

// Templates that have a 1200×630 share card in assets/og/.
const OG_TEMPLATES = new Set([
  'qasr_crystal', 'layla_zomorod', 'harir_burgundy', 'lulu_porcelain',
  'harir_kuhli', 'thurya_blush', 'qasr_al_tawous'
]);
const OG_FALLBACK = 'qasr_crystal';

let shellCache = { html: '', at: 0 };
const SHELL_TTL = 60 * 1000;

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function readShell(req) {
  const now = Date.now();
  if (shellCache.html && now - shellCache.at < SHELL_TTL) return shellCache.html;

  let html = '';
  try {
    html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  } catch (e) {
    html = '';
  }
  if (!html) {
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const proto = req.headers['x-forwarded-proto'] || 'https';
    const res = await fetch(`${proto}://${host}/index.html`, { headers: { 'cache-control': 'no-cache' } });
    html = await res.text();
  }
  if (html) shellCache = { html, at: now };
  return html;
}

async function findInvitation(slug) {
  const query = `select=slug,tpl_id,payload->>name1,payload->>name2&slug=eq.${encodeURIComponent(slug)}&is_published=eq.true&limit=1`;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/invitations?${query}`, {
    headers: {
      apikey: SUPABASE_ANON,
      Authorization: `Bearer ${SUPABASE_ANON}`,
      Accept: 'application/json'
    }
  });
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

function coupleName(row, lang) {
  const a = (row && row.name1 ? String(row.name1) : '').trim();
  const b = (row && row.name2 ? String(row.name2) : '').trim();
  if (a && b) return lang === 'ar' ? `${a} و${b}` : `${a} & ${b}`;
  return a || b || '';
}

function ogImage(tplId) {
  const tpl = OG_TEMPLATES.has(tplId) ? tplId : OG_FALLBACK;
  return `${SITE}/assets/og/${tpl}.jpg`;
}

// Replace the whole social/description block of the shell with ours.
function rewriteHead(html, tags, title) {
  let out = html
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '');

  const block = `${title ? `<title>${esc(title)}</title>\n` : ''}${tags}\n`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, `${block}</head>`);
  return out;
}

function guestTags(image) {
  return [
    '<meta name="description" content=" ">',
    '<meta property="og:title" content=" ">',
    '<meta property="og:description" content=" ">',
    '<meta property="og:site_name" content=" ">',
    '<meta property="og:type" content="website">',
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:image" content="${image}">`,
    '<meta name="twitter:title" content=" ">',
    '<meta name="twitter:description" content=" ">'
  ].join('\n');
}

function statsTags(image, title, description) {
  return [
    `<meta name="description" content="${esc(description)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:image" content="${image}">`
  ].join('\n');
}

module.exports = async function handler(req, res) {
  const slug = String((req.query && req.query.slug) || '').replace(/[^A-Za-z0-9_-]/g, '');
  const wantsStats = String((req.query && req.query.stats) || '') === '1';

  let html = '';
  try {
    html = await readShell(req);
  } catch (e) {
    html = '';
  }
  if (!html) {
    res.status(500).send('<!doctype html><title>Omniposts</title>');
    return;
  }

  let row = null;
  if (slug) {
    try {
      row = await findInvitation(slug);
    } catch (e) {
      row = null;
    }
  }

  if (row) {
    const image = ogImage(row.tpl_id);
    if (wantsStats) {
      const name = coupleName(row, 'ar');
      const title = name ? `إحصائيات دعوة ${name}` : 'إحصائيات الدعوة';
      const description = name
        ? `إحصائيات الحضور وردود الضيوف على دعوة ${name}.`
        : 'إحصائيات الحضور وردود الضيوف على الدعوة.';
      html = rewriteHead(html, statsTags(image, title, description), title);
    } else {
      const name = coupleName(row, 'ar');
      html = rewriteHead(html, guestTags(image), name ? `دعوة ${name}` : 'دعوة');
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
  res.status(200).send(html);
};
