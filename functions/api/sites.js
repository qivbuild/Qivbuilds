// Site Builder admin API (sirf login ke baad)
import { ensure, dropCache, esc, clean } from '../../lib/tenant.js';
import { buildSite, aiSite, aiPosts, templateSite, templatePosts, TYPES, slugify, normPhone } from '../../lib/gen.js';

const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const enc = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
async function sig(env, t) { const k = await crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET || 'x'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
async function authed(req, env) { const c = (req.headers.get('cookie') || '').match(/qa=([^;]+)/); if (!c) return false; const [e, s] = c[1].split('.'); return +e > Date.now() && s === await sig(env, e); }
const okUrl = u => /^(https?:\/\/|\/media\/)/i.test(u || '') ? String(u).slice(0, 500) : '';
const T = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const TXT = (s, n) => String(s == null ? '' : s).replace(/\r/g, '').replace(/[<>]/g, '').trim().slice(0, n);
const normDomain = d => String(d || '').toLowerCase().trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');
const okDomain = d => !d || /^(?=.{4,100}$)([a-z0-9-]+\.)+[a-z]{2,}$/.test(d);
const MAIN = /^(www\.)?qivbuild\.site$|\.pages\.dev$/;

function sanitize(d, old) {
  const o = Object.assign({}, old || {});
  const t = (k, n) => { if (d[k] !== undefined) o[k] = T(d[k], n); };
  t('name', 80); t('category', 60); t('city', 60); t('area', 80); t('address', 200); t('email', 100); t('tagline', 120); t('desc', 320); t('keywords', 300); t('rating', 4); t('lat', 20); t('lng', 20); t('tz', 40);
  if (d.type !== undefined) o.type = d.type in TYPES ? d.type : 'other';
  if (d.phone !== undefined) o.phone = normPhone(d.phone);
  if (d.wa !== undefined) o.wa = normPhone(d.wa);
  if (d.about !== undefined) o.about = TXT(d.about, 4000);
  if (d.accent !== undefined) o.accent = /^#[0-9a-f]{6}$/i.test(d.accent) ? d.accent : '#0b57d0';
  if (d.logo !== undefined) o.logo = okUrl(d.logo);
  if (d.map !== undefined) o.map = okUrl(d.map);
  if (Array.isArray(d.hero)) o.hero = d.hero.slice(0, 4).map(x => ({ t: T(x.t, 70), s: T(x.s, 160), img: okUrl(x.img) })).filter(x => x.t);
  if (Array.isArray(d.services)) o.services = d.services.slice(0, 12).map(x => ({ t: T(x.t, 70), d: T(x.d, 260), img: okUrl(x.img) })).filter(x => x.t);
  if (Array.isArray(d.why)) o.why = d.why.slice(0, 8).map(x => T(x, 100)).filter(Boolean);
  if (Array.isArray(d.faqs)) o.faqs = d.faqs.slice(0, 10).map(x => ({ q: T(x.q, 160), a: T(x.a, 500) })).filter(x => x.q && x.a);
  if (Array.isArray(d.reviews)) o.reviews = d.reviews.slice(0, 20).map(x => ({ n: T(x.n, 60), t: T(x.t, 400), r: Math.max(1, Math.min(5, +x.r || 5)) })).filter(x => x.n && x.t);
  if (Array.isArray(d.gallery)) o.gallery = d.gallery.map(okUrl).filter(Boolean).slice(0, 60);
  if (Array.isArray(d.hours)) o.hours = Array.from({ length: 7 }, (_, i) => { const h = d.hours[i] || {}; return { o: /^\d\d:\d\d$/.test(h.o) ? h.o : '09:00', c: /^\d\d:\d\d$/.test(h.c) ? h.c : '20:00', x: h.x ? 1 : 0 }; });
  if (d.social && typeof d.social === 'object') { o.social = {}; for (const k of ['facebook', 'instagram', 'linkedin', 'pinterest', 'threads', 'x', 'youtube', 'tiktok', 'gmb']) { const v = okUrl(d.social[k]); if (v) o.social[k] = v; } }
  return o;
}

export async function onRequest({ request: req, env }) {
  if (!(await authed(req, env))) return J({ error: 'Login required' }, 401);
  if (!env.DB) return J({ error: 'Database missing' }, 500);
  const db = env.DB; await ensure(db);
  const u = new URL(req.url), a = u.searchParams.get('a') || '';
  let b = {}; if (req.method === 'POST') b = await req.json().catch(() => ({}));
  const getSite = async id => { const r = await db.prepare('SELECT * FROM sites WHERE id=?').bind(+id).first(); if (!r) return null; let d = {}; try { d = JSON.parse(r.data || '{}'); } catch (e) { } return { id: r.id, slug: r.slug, domain: r.domain || '', name: r.name, d }; };
  const putSite = async (s) => { await db.prepare('UPDATE sites SET name=?,domain=?,data=?,updated=? WHERE id=?').bind(s.d.name || s.name, s.domain || null, JSON.stringify(s.d), Date.now(), s.id).run(); dropCache(); };
  const insPosts = async (sid, arr) => { for (const p of arr) { let sl = slugify(p.title).slice(0, 70) || 'post'; if (await db.prepare('SELECT 1 FROM site_posts WHERE site=? AND slug=?').bind(sid, sl).first()) sl += '-' + Date.now().toString(36); await db.prepare('INSERT INTO site_posts(site,slug,title,cat,images,body,status,created) VALUES(?,?,?,?,?,?,?,?)').bind(sid, sl, T(p.title, 140), T(p.cat, 40), JSON.stringify((p.images || []).map(okUrl).filter(Boolean)), String(p.body || ''), 'live', Date.now()).run(); } };

  if (a === 'list') {
    const rs = (await db.prepare('SELECT s.id,s.slug,s.name,s.domain,s.created,(SELECT COUNT(*) FROM site_posts p WHERE p.site=s.id) pc FROM sites s ORDER BY s.id DESC').all()).results;
    return J({ sites: rs, types: Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [k, v.label])), ai: !!env.AI });
  }
  if (a === 'get') {
    const s = await getSite(u.searchParams.get('id')); if (!s) return J({ error: 'Site nahi mili' }, 404);
    const posts = (await db.prepare('SELECT id,slug,title,cat,images,status,created FROM site_posts WHERE site=? ORDER BY created DESC').bind(s.id).all()).results;
    const products = (await db.prepare('SELECT id,slug,name,price,descr,images,link,status FROM site_products WHERE site=? ORDER BY id').bind(s.id).all()).results;
    return J({ site: s, posts, products });
  }
  if (a === 'create' && req.method === 'POST') {
    const name = T(b.name, 80); if (!name) return J({ error: 'Business ka naam likhein' }, 400);
    const dom = normDomain(b.domain); if (!okDomain(dom) || MAIN.test(dom)) return J({ error: 'Domain sahi nahi' }, 400);
    if (dom && await db.prepare('SELECT 1 FROM sites WHERE domain=?').bind(dom).first()) return J({ error: 'Ye domain pehle se kisi site par laga hai' }, 409);
    let slug = slugify(name).slice(0, 40); if (await db.prepare('SELECT 1 FROM sites WHERE slug=?').bind(slug).first()) slug += '-' + Date.now().toString(36).slice(-4);
    const type = b.type in TYPES ? b.type : 'other';
    const gen = b.auto === false ? { site: templateSite({ ...b, type }), posts: [], ai: false } : await buildSite(env, { ...b, type }, true);
    const d = sanitize(gen.site, gen.site); d.hero = gen.site.hero; d.type = type; d.category = gen.site.category;
    d.name = name; if (b.email) d.email = T(b.email, 100); if (b.logo) d.logo = okUrl(b.logo);
    const r = await db.prepare('INSERT INTO sites(slug,domain,name,data,created,updated) VALUES(?,?,?,?,?,?)').bind(slug, dom || null, name, JSON.stringify(d), Date.now(), Date.now()).run();
    const id = r.meta.last_row_id; await insPosts(id, gen.posts); dropCache();
    return J({ ok: 1, id, slug, ai: gen.ai, aiMissing: b.auto !== false && !env.AI });
  }
  if (a === 'save' && req.method === 'POST') {
    const s = await getSite(b.id); if (!s) return J({ error: 'Site nahi mili' }, 404);
    if (b.domain !== undefined) { const dom = normDomain(b.domain); if (!okDomain(dom) || MAIN.test(dom)) return J({ error: 'Domain sahi nahi' }, 400); if (dom && await db.prepare('SELECT 1 FROM sites WHERE domain=? AND id<>?').bind(dom, s.id).first()) return J({ error: 'Ye domain pehle se kisi aur site par hai' }, 409); s.domain = dom; }
    s.d = sanitize(b.d || {}, s.d); await putSite(s); return J({ ok: 1 });
  }
  if (a === 'regen' && req.method === 'POST') {
    const s = await getSite(b.id); if (!s) return J({ error: 'Site nahi mili' }, 404);
    if (!env.AI) return J({ error: 'AI binding nahi lagi. Cloudflare Pages > Settings > Bindings > Workers AI, variable name AI' }, 503);
    const part = b.part || 'text';
    if (part === 'text') { const g = await aiSite(env, s.d); if (!g) return J({ error: 'AI ne sahi jawab nahi diya, dobara try karein' }, 502); const keep = { services: g.services, why: g.why, faqs: g.faqs, hero: g.hero, about: g.about, desc: g.desc, tagline: g.tagline }; s.d = sanitize(keep, s.d); await putSite(s); return J({ ok: 1 }); }
    if (part === 'posts') { const topics = Array.isArray(b.topics) ? b.topics.map(x => T(x, 140)).filter(Boolean).slice(0, 5) : []; const ps = await aiPosts(env, s.d, topics); if (!ps) return J({ error: 'AI ne posts nahi diye, dobara try karein' }, 502); await insPosts(s.id, ps); return J({ ok: 1, n: ps.length }); }
    return J({ error: 'bad part' }, 400);
  }
  if (a === 'heroimg' && req.method === 'POST') {
    const s = await getSite(b.id); if (!s) return J({ error: 'Site nahi mili' }, 404);
    if (!env.AI || !env.R2) return J({ error: 'AI ya R2 binding nahi lagi' }, 503);
    const prompt = `Professional website hero photo for a ${s.d.category || 'local business'} named ${s.d.name} in ${s.d.city}. Clean, bright, realistic, no text, no logo, no watermark, wide composition.`;
    try {
      const r = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt, steps: 6 });
      const bin = Uint8Array.from(atob(r.image), c => c.charCodeAt(0)); const k = `img/ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      await env.R2.put(k, bin, { httpMetadata: { contentType: 'image/jpeg' } }); return J({ ok: 1, url: '/media/' + k });
    } catch (e) { return J({ error: 'Image nahi bani, thori der baad try karein' }, 502); }
  }
  if (a === 'post' && req.method === 'POST') {
    const s = await getSite(b.site); if (!s) return J({ error: 'Site nahi mili' }, 404);
    const p = b.post || {}, title = T(p.title, 140); if (!title) return J({ error: 'Title likhein' }, 400);
    const vals = [title, T(p.cat, 40), JSON.stringify((p.images || []).map(okUrl).filter(Boolean).slice(0, 20)), clean(String(p.body || '').slice(0, 30000)), p.status === 'draft' ? 'draft' : 'live'];
    if (p.id) { await db.prepare('UPDATE site_posts SET title=?,cat=?,images=?,body=?,status=? WHERE id=? AND site=?').bind(...vals, +p.id, s.id).run(); dropCache(); return J({ ok: 1 }); }
    let sl = slugify(p.slug || title).slice(0, 70); if (await db.prepare('SELECT 1 FROM site_posts WHERE site=? AND slug=?').bind(s.id, sl).first()) sl += '-' + Date.now().toString(36);
    await db.prepare('INSERT INTO site_posts(site,slug,title,cat,images,body,status,created) VALUES(?,?,?,?,?,?,?,?)').bind(s.id, sl, ...vals.slice(0, 1), vals[1], vals[2], vals[3], vals[4], Date.now()).run(); return J({ ok: 1, slug: sl });
  }
  if (a === 'product' && req.method === 'POST') {
    const s = await getSite(b.site); if (!s) return J({ error: 'Site nahi mili' }, 404);
    const p = b.product || {}, name = T(p.name, 100); if (!name) return J({ error: 'Product ka naam likhein' }, 400);
    const vals = [name, T(p.price, 40), TXT(p.descr, 3000), JSON.stringify((p.images || []).map(okUrl).filter(Boolean).slice(0, 8)), okUrl(p.link), p.status === 'draft' ? 'draft' : 'live'];
    if (p.id) { await db.prepare('UPDATE site_products SET name=?,price=?,descr=?,images=?,link=?,status=? WHERE id=? AND site=?').bind(...vals, +p.id, s.id).run(); dropCache(); return J({ ok: 1 }); }
    let sl = slugify(name).slice(0, 70); if (await db.prepare('SELECT 1 FROM site_products WHERE site=? AND slug=?').bind(s.id, sl).first()) sl += '-' + Date.now().toString(36);
    await db.prepare('INSERT INTO site_products(site,slug,name,price,descr,images,link,status,created) VALUES(?,?,?,?,?,?,?,?,?)').bind(s.id, sl, ...vals, Date.now()).run(); dropCache(); return J({ ok: 1, slug: sl });
  }
  if (a === 'delproduct' && req.method === 'POST') { await db.prepare('DELETE FROM site_products WHERE id=?').bind(+b.id).run(); dropCache(); return J({ ok: 1 }); }
  if (a === 'getpost') { const r = await db.prepare('SELECT * FROM site_posts WHERE id=?').bind(+u.searchParams.get('id')).first(); return r ? J(r) : J({ error: 'nf' }, 404); }
  if (a === 'delpost' && req.method === 'POST') { await db.prepare('DELETE FROM site_posts WHERE id=?').bind(+b.id).run(); dropCache(); return J({ ok: 1 }); }
  if (a === 'delete' && req.method === 'POST') { await db.batch([db.prepare('DELETE FROM site_posts WHERE site=?').bind(+b.id), db.prepare('DELETE FROM site_products WHERE site=?').bind(+b.id), db.prepare('DELETE FROM sites WHERE id=?').bind(+b.id)]); dropCache(); return J({ ok: 1 }); }
  return J({ error: 'bad request' }, 400);
}
