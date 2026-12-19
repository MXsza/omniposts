// Server-rendered head for the two public links: /i/<slug> and /i/<slug>/stats.
//
// The app itself is a static SPA, so a crawler (WhatsApp, Telegram, X, Slack…)
// never runs the JavaScript that would fill in the invitation's own details.
// This function answers those two paths with the same app shell but with the
// head rewritten for that one invitation:
//
//   guest link  → no social card at all: no image, no title, no description,
//                 no platform name. The link is meant to read as the bare URL.
//   stats link  → the same: no social card, only the tab title.
//
// Everything else keeps the normal site tags from index.html.

const fs = require('fs');
const path = require('path');

// Public values, identical to assets/js/config.js (the anon key is shipped to
// every browser by design; no service key is used anywhere in this file).
const SUPABASE_URL = 'https://kljpelpjdzoagpxwdsnr.supabase.co';
const SUPABASE_ANON = 'sb_publishable_sc1zDEfwjVQ7t6g9QtD2VQ_i1JmQd0Y';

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

// Replace the whole social/description block of the shell with ours.
function rewriteHead(html, tags, title) {
  let out = html
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<script\s+type="application\/ld\+json"[\s\S]*?<\/script>\s*/gi, '')
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '');

  const block = `${title ? `<title>${esc(title)}</title>\n` : ''}${tags}\n`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, `${block}</head>`);
  return out;
}

// No social card on the two public links: every og:/twitter: tag and the
// description are dropped, and only the tab title stays.
function bareTags() {
  return '';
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
    if (wantsStats) {
      const name = coupleName(row, 'ar');
      const title = name ? `إحصائيات دعوة ${name}` : 'إحصائيات الدعوة';
      html = rewriteHead(html, bareTags(), title);
    } else {
      html = rewriteHead(html, bareTags(), ' ');
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
  res.status(200).send(html);
};
