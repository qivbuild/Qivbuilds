// Site Builder: har client ki website ko uske domain par dikhata hai (Qivbuild wala design)
import { CSS } from './css.js';

export const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const clean = h => String(h || '').replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, '').replace(/\son\w+="[^"]*"/gi, '').replace(/\son\w+='[^']*'/gi, '').replace(/javascript:/gi, '');
const okUrl = u => /^(https?:\/\/|\/media\/)/i.test(u || '') ? u : '';
const okCol = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#0b57d0';
const DAYN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export async function ensure(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS sites(id INTEGER PRIMARY KEY AUTOINCREMENT,slug TEXT UNIQUE,domain TEXT,name TEXT,data TEXT,created INTEGER,updated INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS site_posts(id INTEGER PRIMARY KEY AUTOINCREMENT,site INTEGER,slug TEXT,title TEXT,cat TEXT,images TEXT,body TEXT,status TEXT DEFAULT \'live\',created INTEGER)'),
    db.prepare('CREATE INDEX IF NOT EXISTS sp_site ON site_posts(site,status)'),
    db.prepare('CREATE TABLE IF NOT EXISTS site_products(id INTEGER PRIMARY KEY AUTOINCREMENT,site INTEGER,slug TEXT,name TEXT,price TEXT,descr TEXT,images TEXT,link TEXT,status TEXT DEFAULT \'live\',created INTEGER)'),
  ]);
}

let HC = { m: new Map() };
export function dropCache() { HC.m.clear(); }
export async function siteByHost(env, host) {
  host = String(host || '').toLowerCase().replace(/^www\./, '');
  const c = HC.m.get(host);
  if (c && Date.now() - c.t < 60000) return c.v;
  let v = null;
  try { await ensure(env.DB); const r = await env.DB.prepare('SELECT * FROM sites WHERE domain=? OR domain=?').bind(host, 'www.' + host).first(); v = r ? hydrate(r) : null; } catch (e) { return null; }
  HC.m.set(host, { t: Date.now(), v });
  return v;
}
export async function siteBySlug(env, slug) {
  try { await ensure(env.DB); const r = await env.DB.prepare('SELECT * FROM sites WHERE slug=?').bind(slug).first(); return r ? hydrate(r) : null; } catch (e) { return null; }
}
export function hydrate(r) { let d = {}; try { d = JSON.parse(r.data || '{}'); } catch (e) { } return { id: r.id, slug: r.slug, domain: r.domain || '', name: r.name, d }; }

const html = (body, status, extra) => new Response(body, { status: status || 200, headers: Object.assign({ 'content-type': 'text/html;charset=utf-8', 'cache-control': 'public,max-age=60,s-maxage=120' }, extra || {}) });

function openStatusJs() {
  return `<script>(function(){var H=window.__H||[],tz=window.__TZ||'Asia/Karachi';function t(m){var h=Math.floor(m/60),mm=m%60,s=h>=12?'PM':'AM';h=h%12||12;return h+(mm?':'+(mm<10?'0':'')+mm:'')+' '+s}function p(x){var a=(x||'').split(':');return +a[0]*60+(+a[1]||0)}
var d;try{d=new Date(new Date().toLocaleString('en-US',{timeZone:tz}))}catch(e){d=new Date()}var di=(d.getDay()+6)%7,m=d.getHours()*60+d.getMinutes(),h=H[di],o=h&&!h.x&&m>=p(h.o)&&m<p(h.c),txt,cls=o?'ok':'no';
if(o)txt='Open \\u00b7 Closes '+t(p(h.c));else{var n=-1;if(h&&!h.x&&m<p(h.o))txt='Closed \\u00b7 Opens '+t(p(h.o));else{for(var k=1;k<=7;k++){var q=H[(di+k)%7];if(q&&!q.x){txt='Closed \\u00b7 Opens '+(k===1?'tomorrow ':['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][(di+k)%7]+' ')+t(p(q.o));break}}}}
if(!txt)txt='Closed';[].forEach.call(document.querySelectorAll('[data-os]'),function(e){e.textContent=txt;e.className=e.className.replace(/\\b(ok|no)\\b/g,'')+' '+cls});
[].forEach.call(document.querySelectorAll('[data-hr]'),function(e){e.onclick=function(){var x=document.getElementById('hrs');if(x)x.classList.toggle('open')}});
var sh=document.querySelector('[data-share]');if(sh)sh.onclick=function(){if(navigator.share)navigator.share({title:document.title,url:location.href}).catch(function(){});else{try{navigator.clipboard.writeText(location.href);alert('Link copied')}catch(e){}}};
var lb=document.getElementById('lb');[].forEach.call(document.querySelectorAll('[data-lb]'),function(e){e.onclick=function(){if(!lb)return;lb.querySelector('.im').style.backgroundImage='url('+e.getAttribute('data-lb')+')';lb.classList.add('on')}});if(lb)lb.onclick=function(){lb.classList.remove('on')};
var hs=document.getElementById('heroSl');if(hs&&hs.children.length>1){var hi=0;setInterval(function(){hi=(hi+1)%hs.children.length;hs.scrollTo({left:hs.clientWidth*hi,behavior:'smooth'})},4500)}
var f=document.getElementById('wf');if(f)f.onsubmit=function(ev){ev.preventDefault();var n=f.n.value,m=f.m.value;location.href='https://wa.me/'+f.getAttribute('data-wa')+'?text='+encodeURIComponent('Hello, I am '+n+'. '+m)}})();</script>`;
}

const IC = {
  call: '<svg class="i" viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>',
  dir: '<svg class="i" viewBox="0 0 24 24"><path d="M21.71 11.29l-9-9a1 1 0 00-1.41 0l-9 9a1 1 0 000 1.41l9 9c.39.39 1.02.39 1.41 0l9-9a1 1 0 000-1.41zM14 14.5V12h-4v3H8v-4c0-.55.45-1 1-1h5V7.5l3.5 3.5-3.5 3.5z"/></svg>',
  wa: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-2 .9-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.8 2.1 1.2 1 2.2 1.3 2.5 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2z"/></svg>',
  web: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>',
  share: '<svg class="i" viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>',
  clock: '<svg class="i" viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>',
  pin: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>',
  star: '<svg class="i" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>',
  job: '<svg class="i" viewBox="0 0 24 24"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>',
  chev: '<svg class="i" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>',
};

function stars(r) { const n = Math.max(0, Math.min(5, Math.round(+r || 0))); return '<span class="st">' + '★'.repeat(n) + '</span><span style="color:var(--ln)">' + '★'.repeat(5 - n) + '</span>'; }
const pTxt = t => esc(t);
const para = t => String(t || '').split(/\n{2,}/).map(x => '<p class="pp">' + esc(x) + '</p>').join('');

function mapLink(d) { return okUrl(d.map) || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((d.lat && d.lng) ? d.lat + ',' + d.lng : (d.name + ' ' + d.address))); }
function hoursText(h) {
  const g = []; (h || []).forEach((x, i) => { const t = x.x ? 'Closed' : x.o + '-' + x.c, l = g[g.length - 1]; if (l && l.t === t) l.e = i; else g.push({ t, s: i, e: i }); });
  return g.map(x => (x.s === x.e ? DAYN[x.s].slice(0, 3) : DAYN[x.s].slice(0, 3) + '-' + DAYN[x.e].slice(0, 3)) + ' ' + x.t).join(', ');
}
function schema(site, posts, origin) {
  const d = site.d, o = { '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': origin + '/#business', name: d.name, url: origin + '/', description: d.desc || d.tagline };
  if (d.phone) o.telephone = d.phone; if (d.email) o.email = d.email;
  if (okUrl(d.logo)) { o.logo = abs(origin, d.logo); o.image = abs(origin, d.logo); }
  o.address = { '@type': 'PostalAddress', streetAddress: d.address || '', addressLocality: d.city || '', addressCountry: 'PK' };
  if (+d.lat && +d.lng) o.geo = { '@type': 'GeoCoordinates', latitude: +d.lat, longitude: +d.lng };
  const same = Object.values(d.social || {}).map(okUrl).filter(Boolean); if (same.length) o.sameAs = same;
  o.openingHoursSpecification = (d.hours || []).map((h, i) => h && !h.x ? { '@type': 'OpeningHoursSpecification', dayOfWeek: DAYN[i], opens: h.o, closes: h.c } : null).filter(Boolean);
  if (+d.rating && (d.reviews || []).length) o.aggregateRating = { '@type': 'AggregateRating', ratingValue: String(d.rating), reviewCount: String(d.reviews.length) };
  return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
}
const abs = (origin, u) => /^https?:/i.test(u) ? u : origin + u;

const TABS = [['', 'Home'], ['about', 'About'], ['services', 'Services'], ['products', 'Products'], ['gallery', 'Gallery'], ['blog', 'Blog'], ['contact', 'Contact']];

function layout(site, ctx, page, o) {
  const d = site.d, base = ctx.base, origin = ctx.origin, acc = okCol(d.accent);
  const title = (o.title ? o.title + ' | ' : '') + d.name + (o.title ? '' : (d.tagline ? ' - ' + d.tagline : ''));
  const desc = esc((o.desc || d.desc || d.tagline || '').slice(0, 300));
  const canon = origin + (ctx.base ? '' : '') + o.path;
  const img = okUrl(o.img) || okUrl(d.logo) || (d.gallery && d.gallery[0]) || '';
  const logoHtml = okUrl(d.logo) ? `<img src="${esc(d.logo)}" alt="${esc(d.name)} logo" width="72" height="56" style="flex:none;width:72px;height:56px;border-radius:10px;background:#fff;object-fit:contain">` : `<div style="flex:none;width:56px;height:56px;border-radius:12px;background:${acc};color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:700">${esc((d.name || 'B').charAt(0).toUpperCase())}</div>`;
  const tabs = TABS.filter(t => t[0] !== 'products' || ctx.hasP).map(t => `<a href="${base}/${t[0]}"${t[0] === page ? ' class="on"' : ''}>${t[1]}</a>`).join('');
  const wa = String(d.wa || d.phone || '').replace(/[^\d]/g, ''), tel = String(d.phone || '').replace(/[^\d+]/g, '');
  const soc = Object.entries(d.social || {}).filter(([k, v]) => okUrl(v)).map(([k, v]) => `<a href="${esc(v)}" rel="noopener nofollow" target="_blank">${esc(k.charAt(0).toUpperCase() + k.slice(1))}</a>`).join('');
  const fav = okUrl(d.logo) ? `<link rel="icon" href="${esc(d.logo)}"><link rel="apple-touch-icon" href="${esc(d.logo)}">` : '';
  const rate = +d.rating ? `${(+d.rating).toFixed(1)} <span class="st">★</span> · ` : '';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${desc}">${d.keywords ? `<meta name="keywords" content="${esc(d.keywords)}">` : ''}<meta name="robots" content="${ctx.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}"><link rel="canonical" href="${esc(canon)}"><meta property="og:type" content="${o.type || 'website'}"><meta property="og:title" content="${esc(o.title || d.name)}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${esc(canon)}"><meta property="og:site_name" content="${esc(d.name)}">${img ? `<meta property="og:image" content="${esc(abs(origin, img))}">` : ''}<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#000000">${fav}${o.noSchema ? '' : schema(site, [], origin)}<style>:root{--bl:${acc}}@media(prefers-color-scheme:dark){:root{--bl:${acc}}}${CSS}</style></head><body><div class="wrap"><div id="top"><div class="hd"><div class="nm"><div style="display:flex;align-items:center;gap:12px;min-width:0">${logoHtml}<div style="min-width:0"><h1>${esc(d.name)}</h1></div></div></div><div class="sub">${rate}<b>${esc(d.category || '')}</b> · <span data-os class="no"></span></div></div><div class="tabs" id="tabs">${tabs}</div></div><div class="pg">${o.body}</div><footer><div class="footer-contact"><div>${esc(d.address || '')}</div><div style="margin-top:.3rem">${d.phone ? `<a href="tel:${esc(tel)}" style="color:var(--bl)">${esc(d.phone)}</a>` : ''}${d.email ? ` · <a href="mailto:${esc(d.email)}" style="color:var(--bl)">${esc(d.email)}</a>` : ''}</div>${soc ? `<div class="soc-ic">${soc}</div>` : ''}<div style="margin-top:1rem">© ${new Date().getFullYear()} ${esc(d.name)}</div></div></footer></div>${tel ? `<a class="float-btn float-call" href="tel:${esc(tel)}" aria-label="Call">${IC.call}</a>` : ''}${wa ? `<a class="float-btn float-wa" href="https://wa.me/${esc(wa)}" aria-label="WhatsApp">${IC.wa}</a>` : ''}<div id="lb"><div class="box"><div class="im"></div><div class="tx"><span class="pill">Close</span></div></div></div><script>window.__H=${JSON.stringify((d.hours || []).map(h => ({ o: h.o, c: h.c, x: h.x ? 1 : 0 })))};window.__TZ=${JSON.stringify(d.tz || 'Asia/Karachi')}</script>${openStatusJs()}</body></html>`;
}

const imgTag = (u, alt, cls, lazy) => okUrl(u) ? `<img${cls ? ` class="${cls}"` : ''} src="${esc(u)}" alt="${esc(alt || '')}" loading="${lazy === false ? 'eager' : 'lazy'}" decoding="async">` : '';

function heroHtml(d, posts, b) {
  const gal = (d.gallery || []).filter(okUrl), slides = [];
  (posts || []).filter(p => okUrl((p.images || [])[0])).slice(0, 5).forEach(p => slides.push({ t: p.title, s: p.cat || '', img: p.images[0], href: b + '/p/' + p.slug, lbl: 'Read' }));
  if (slides.length < 3) (d.hero || []).slice(0, 4).forEach((s, i) => { if (slides.length < 5) slides.push({ t: s.t, s: s.s, img: okUrl(s.img) || gal[i] || '', href: b + '/contact', lbl: 'Get in touch' }); });
  return `<div class="ph" id="heroSl">${slides.map((s, i) => {
    const im = okUrl(s.img), bg = im ? '' : ` style="background:linear-gradient(135deg,${okCol(d.accent)},#111)"`;
    return `<div class="sd"${bg}>${im ? `<img src="${esc(im)}" alt="${esc(s.t)}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">` : ''}<b>${esc(s.t)}</b><small>${esc(s.s || '')}</small><a class="pill f" href="${esc(s.href)}">${esc(s.lbl)}</a></div>`;
  }).join('')}</div>`;
}

function homeBody(site, ctx, posts, products) {
  const d = site.d, b = ctx.base, tel = String(d.phone || '').replace(/[^\d+]/g, ''), wa = String(d.wa || d.phone || '').replace(/[^\d]/g, '');
  const act = `<div class="act">${tel ? `<a href="tel:${esc(tel)}"><span>${IC.call}</span>Call</a>` : ''}<a href="${esc(mapLink(d))}" target="_blank" rel="noopener"><span>${IC.dir}</span>Directions</a>${wa ? `<a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener"><span>${IC.wa}</span>WhatsApp</a>` : ''}<a href="${b}/contact"><span>${IC.web}</span>Contact</a><button data-share type="button"><span>${IC.share}</span>Share</button></div>`;
  const hrs = `<div class="rw" data-hr>${'<div class="ic">' + IC.clock + '</div>'}<div class="t"><b data-os class="no"></b></div>${IC.down}</div><div class="hrs sec" id="hrs">${(d.hours || []).map((h, i) => `<div class="hr"><span>${DAYN[i]}</span><span>${h.x ? 'Closed' : esc(h.o) + ' - ' + esc(h.c)}</span></div>`).join('')}</div>`;
  const svcRow = `<a class="rw" href="${b}/services"><div class="ic">${IC.job}</div><div class="t c"><b>Services:</b> ${esc((d.services || []).map(s => s.t).join(', '))}</div>${IC.chev}</a>`;
  const addr = `<a class="rw" href="${esc(mapLink(d))}" target="_blank" rel="noopener"><div class="ic">${IC.pin}</div><div class="t">${esc(d.address || '')}</div>${IC.chev}</a>`;
  const rvRow = (d.reviews || []).length || +d.rating ? `<a class="rw" href="${b}/contact#reviews"><div class="ic">${IC.star}</div><div class="t">${(+d.rating || 5).toFixed(1)} ${stars(d.rating || 5)} · Reviews</div>${IC.chev}</a>` : '';
  const R = `<div class="R">${act}${hrs}${svcRow}${addr}${rvRow}</div>`;
  const about = `<div class="sec"><h2>About</h2>${para((d.about || '').split(/\n{2,}/)[0])}<div class="row"><a class="pill" href="${b}/about">Read more</a></div></div>`;
  const svc = `<div class="sec"><h2>Our services</h2><div class="cg c3" style="margin-top:.8rem">${(d.services || []).slice(0, 6).map(s => `<div class="cardx">${imgTag(s.img, s.t, 'th')}<h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div>`).join('')}</div><div class="row"><a class="pill f" href="${b}/services">All services</a></div></div>`;
  const prods = (products || []).length ? `<div class="sec"><h2>Products</h2><div class="cg c3" style="margin-top:.8rem">${products.slice(0, 4).map(p => productCard(p, d, b)).join('')}</div><div class="row"><a class="pill f" href="${b}/products">All products</a></div></div>` : '';
  const gal = (d.gallery || []).filter(okUrl).slice(0, 8);
  const gl = gal.length ? `<div class="sec"><h2>Gallery</h2><div class="grid" style="margin-top:.8rem">${gal.map(u => `<div data-lb="${esc(u)}" style="background-image:url(${esc(u)})"></div>`).join('')}</div><div class="row"><a class="pill" href="${b}/gallery">See all</a></div></div>` : '';
  const why = (d.why || []).length ? `<div class="sec"><h2>Why choose ${esc(d.name)}</h2><div class="cg" style="margin-top:.8rem">${d.why.map(w => `<div class="cardx"><h3>✓ ${esc(w)}</h3></div>`).join('')}</div></div>` : '';
  const ps = posts.slice(0, 3).length ? `<div class="sec"><h2>Latest from our blog</h2><div class="cg c3" style="margin-top:.8rem">${posts.slice(0, 3).map(p => postCard(p, b)).join('')}</div><div class="row"><a class="pill" href="${b}/blog">All posts</a></div></div>` : '';
  const faq = (d.faqs || []).length ? `<div class="sec"><h2>Questions</h2>${d.faqs.map(f => `<div class="fq"><b>${esc(f.q)}</b><span>${esc(f.a)}</span></div>`).join('')}</div>` : '';
  const cta = `<div class="sec"><h2>Ready to talk?</h2><p>Call or message us for a free consultation.</p><div class="row">${tel ? `<a class="pill f" href="tel:${esc(tel)}">Call now</a>` : ''}${wa ? `<a class="pill" href="https://wa.me/${esc(wa)}">WhatsApp</a>` : ''}</div></div>`;
  return `<div class="cols"><div class="L">${heroHtml(d, posts, b)}<div class="intro">${about}${svc}${prods}${why}${gl}${ps}${faq}${cta}</div></div>${R}</div>`;
}
const postCard = (p, b) => { const im = (p.images || [])[0]; return `<a class="cardx" data-cat="${esc(p.cat || '')}" href="${b}/p/${esc(p.slug)}" style="display:block">${imgTag(im, p.title, 'th')}<h3>${esc(p.title)}</h3><p>${esc(String(p.body || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120))}…</p><span class="pill" style="margin-top:.5rem">Read</span></a>`; };

function aboutBody(site, ctx) {
  const d = site.d, b = ctx.base;
  return `<div class="sec"><h1 style="font-size:1.6rem">About ${esc(d.name)}</h1>${para(d.about)}</div>${(d.why || []).length ? `<div class="sec"><h2>Why choose us</h2><div class="cg" style="margin-top:.8rem">${d.why.map(w => `<div class="cardx"><h3>✓ ${esc(w)}</h3></div>`).join('')}</div></div>` : ''}${(d.faqs || []).length ? `<div class="sec"><h2>Questions</h2>${d.faqs.map(f => `<div class="fq"><b>${esc(f.q)}</b><span>${esc(f.a)}</span></div>`).join('')}</div>` : ''}<div class="sec"><div class="row"><a class="pill f" href="${b}/contact">Contact us</a></div></div>`;
}
function servicesBody(site, ctx) {
  const d = site.d, b = ctx.base, wa = String(d.wa || d.phone || '').replace(/[^\d]/g, '');
  return `<div class="sec"><h1 style="font-size:1.6rem">Our services</h1><p>${esc(d.tagline || '')}</p><div class="cg c3" style="margin-top:.8rem">${(d.services || []).map(s => `<div class="cardx">${imgTag(s.img, s.t, 'th')}<h3>${esc(s.t)}</h3><p>${esc(s.d)}</p>${wa ? `<a class="pill" style="margin-top:.6rem" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent('Hello, I want to know about ' + s.t)}">Ask about this</a>` : ''}</div>`).join('')}</div></div>`;
}
function galleryBody(site, ctx, posts) {
  const d = site.d, ims = [...(d.gallery || [])]; posts.forEach(p => (p.images || []).forEach(u => ims.push(u)));
  const u = [...new Set(ims.filter(okUrl))];
  return `<div class="sec"><h1 style="font-size:1.6rem">Gallery</h1>${u.length ? `<div class="grid" style="margin-top:.8rem">${u.map(x => `<div data-lb="${esc(x)}" style="background-image:url(${esc(x)})"></div>`).join('')}</div>` : '<p>Photos coming soon.</p>'}</div>`;
}
function blogBody(site, ctx, posts) {
  const cats = [...new Set(posts.map(p => p.cat).filter(Boolean))];
  const chips = cats.length ? `<div class="chips" id="bc"><span class="pill on" data-c="">All</span>${cats.map(c => `<span class="pill" data-c="${esc(c)}">${esc(c)}</span>`).join('')}</div>` : '';
  const js = cats.length ? `<script>(function(){var c=document.getElementById('bc');if(!c)return;c.onclick=function(e){var t=e.target.closest('[data-c]');if(!t)return;[].forEach.call(c.children,function(x){x.className='pill'+(x===t?' on':'')});var v=t.getAttribute('data-c');[].forEach.call(document.querySelectorAll('[data-cat]'),function(a){a.style.display=!v||a.getAttribute('data-cat')===v?'':'none'})}})();</script>` : '';
  return `<div class="sec"><h1 style="font-size:1.6rem">Blog</h1>${chips}${posts.length ? `<div class="cg c3" style="margin-top:.8rem">${posts.map(p => postCard(p, ctx.base)).join('')}</div>` : '<p>No posts yet.</p>'}</div>${js}`;
}
function postBody(site, ctx, p) {
  const d = site.d, ims = (p.images || []).filter(okUrl), isHtml = /<(p|br|h\d|ul|ol|div)\b/i.test(p.body || '');
  const dt = new Date(+p.created || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const wa = String(d.wa || d.phone || '').replace(/[^\d]/g, '');
  return `<article class="art"><a class="pill" href="${ctx.base}/blog">← Blog</a><p style="color:var(--mut);margin:.8rem 0 0;font-size:.85rem">${esc(p.cat || '')} · ${dt}</p><h1>${esc(p.title)}</h1>${ims[0] ? `<img src="${esc(ims[0])}" alt="${esc(p.title)}" fetchpriority="high" style="width:100%;margin:.5rem 0 1rem">` : ''}<div class="${isHtml ? '' : 'pp'}">${isHtml ? clean(p.body) : para(p.body)}</div>${ims.slice(1).map(u => `<img src="${esc(u)}" alt="" loading="lazy" style="width:100%;margin:.6rem 0">`).join('')}<div class="cardx" style="margin-top:1.5rem"><h3>Need help from ${esc(d.name)}?</h3><p>Call or message us for a free consultation.</p><div class="row">${d.phone ? `<a class="pill f" href="tel:${esc(String(d.phone).replace(/[^\d+]/g, ''))}">Call</a>` : ''}${wa ? `<a class="pill" href="https://wa.me/${esc(wa)}">WhatsApp</a>` : ''}</div></div></article>`;
}
function contactBody(site, ctx) {
  const d = site.d, b = ctx.base, tel = String(d.phone || '').replace(/[^\d+]/g, ''), wa = String(d.wa || d.phone || '').replace(/[^\d]/g, '');
  const rv = (d.reviews || []).length ? `<div class="sec" id="reviews"><h2>Customer reviews</h2>${d.reviews.map(r => `<div class="rv"><b>${esc(r.n)}</b> ${stars(r.r || 5)}<p style="margin:.3rem 0;color:var(--mut)">${esc(r.t)}</p></div>`).join('')}</div>` : '';
  return `<div class="sec"><h1 style="font-size:1.6rem">Contact ${esc(d.name)}</h1><p>${esc(d.address || '')}</p><div class="row">${tel ? `<a class="pill f" href="tel:${esc(tel)}">Call ${esc(d.phone)}</a>` : ''}${wa ? `<a class="pill" href="https://wa.me/${esc(wa)}">WhatsApp</a>` : ''}<a class="pill" href="${esc(mapLink(d))}" target="_blank" rel="noopener">Directions</a>${d.email ? `<a class="pill" href="mailto:${esc(d.email)}">Email</a>` : ''}</div></div><div class="sec"><h2>Opening hours</h2>${(d.hours || []).map((h, i) => `<div class="hr"><span>${DAYN[i]}</span><span>${h.x ? 'Closed' : esc(h.o) + ' - ' + esc(h.c)}</span></div>`).join('')}</div>${wa ? `<div class="sec"><h2>Send a message</h2><form id="wf" data-wa="${esc(wa)}"><input class="in" name="n" placeholder="Your name" required><textarea class="in" name="m" rows="4" placeholder="How can we help?" required></textarea><button class="pill f" type="submit">Send on WhatsApp</button></form></div>` : ''}${rv}`;
}

async function loadProducts(env, site) {
  const rs = (await env.DB.prepare("SELECT * FROM site_products WHERE site=? AND status='live' ORDER BY id").bind(site.id).all()).results;
  return rs.map(r => { let im = []; try { im = JSON.parse(r.images || '[]'); } catch (e) { } return { id: r.id, slug: r.slug, name: r.name, price: r.price, descr: r.descr, images: im, link: r.link }; });
}
function pBtn(d, p, b, more) {
  const wa = String(d.wa || d.phone || '').replace(/[^\d]/g, ''), tel = String(d.phone || '').replace(/[^\d+]/g, '');
  const msg = 'Hello, I want to order: ' + p.name + (p.price ? ' (' + p.price + ')' : '');
  const ord = okUrl(p.link) ? `<a class="pill f" href="${esc(p.link)}" target="_blank" rel="noopener">Order online</a>` : (wa ? `<a class="pill f" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Order online</a>` : '');
  return `<div class="pb">${ord}${tel ? `<a class="pill" href="tel:${esc(tel)}">Call</a>` : ''}<a class="pill" href="${esc(mapLink(d))}" target="_blank" rel="noopener">Directions</a>${more ? `<a class="pill" href="${b}/products/${esc(p.slug)}">Learn more</a>` : ''}</div>`;
}
function productCard(p, d, b) {
  const im = (p.images || [])[0], href = `${b}/products/${esc(p.slug)}`;
  return `<div class="cardx">${okUrl(im) ? `<a href="${href}" style="display:block">${imgTag(im, p.name, 'th')}</a>` : ''}<h3>${esc(p.name)}</h3>${p.price ? `<div class="pr">${esc(p.price)}</div>` : ''}<p>${esc(String(p.descr || '').replace(/\s+/g, ' ').trim().slice(0, 110))}${String(p.descr || '').length > 110 ? '…' : ''}</p>${pBtn(d, p, b, true)}</div>`;
}
function productsBody(site, ctx, prods) {
  const d = site.d;
  return `<div class="sec"><h1 style="font-size:1.6rem">Products</h1>${prods.length ? `<div class="cg c3" style="margin-top:.8rem">${prods.map(p => productCard(p, d, ctx.base)).join('')}</div>` : '<p>No products yet.</p>'}</div>`;
}
function productBody(site, ctx, p) {
  const d = site.d, b = ctx.base, ims = (p.images || []).filter(okUrl), num = parseFloat(String(p.price || '').replace(/,/g, '').replace(/[^\d.]/g, ''));
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: String(p.descr || '').replace(/\s+/g, ' ').trim().slice(0, 300) };
  if (ims.length) ld.image = ims.map(u => abs(ctx.origin, u));
  if (num > 0) ld.offers = { '@type': 'Offer', priceCurrency: 'PKR', price: String(num), availability: 'https://schema.org/InStock', url: ctx.origin + '/products/' + p.slug };
  return `<article class="art"><a class="pill" href="${b}/products">← Products</a><h1>${esc(p.name)}</h1>${p.price ? `<div class="pr" style="font-size:1.3rem">${esc(p.price)}</div>` : ''}${ims[0] ? `<img src="${esc(ims[0])}" alt="${esc(p.name)}" fetchpriority="high" style="width:100%;margin:.6rem 0">` : ''}${para(p.descr)}${ims.slice(1).map(u => `<img src="${esc(u)}" alt="" loading="lazy" style="width:100%;margin:.6rem 0">`).join('')}${pBtn(d, p, b, false)}<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></article>`;
}

async function loadPosts(env, site) {
  const rs = (await env.DB.prepare("SELECT * FROM site_posts WHERE site=? AND status='live' ORDER BY created DESC").bind(site.id).all()).results;
  return rs.map(r => { let im = []; try { im = JSON.parse(r.images || '[]'); } catch (e) { } return { id: r.id, slug: r.slug, title: r.title, cat: r.cat, images: im, body: r.body, created: r.created }; });
}

// path: '/', '/about', ... ctx={base:'' or '/s/slug', origin, noindex}
export async function renderSite(env, site, path, ctx) {
  const d = site.d, p = path.replace(/\/+$/, '') || '/';
  let prods = []; try { prods = await loadProducts(env, site); } catch (e) { }
  ctx.hasP = prods.length > 0;
  if (p === '/robots.txt') {
    return new Response(ctx.noindex ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${ctx.origin}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain;charset=utf-8', 'cache-control': 'public,max-age=300' } });
  }
  if (p === '/sitemap.xml') {
    const ps = await loadPosts(env, site), u = ['', '/about', '/services'].concat(prods.length ? ['/products'] : [], ['/gallery', '/blog', '/contact']).map(x => ctx.origin + x).concat(ps.map(x => ctx.origin + '/p/' + x.slug), prods.map(x => ctx.origin + '/products/' + x.slug));
    return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + u.map(x => `<url><loc>${esc(x)}</loc></url>`).join('') + '</urlset>', { headers: { 'content-type': 'application/xml;charset=utf-8', 'cache-control': 'public,max-age=300' } });
  }
  const route = p.replace(/^\//, '');
  const head = (title, desc, path2, body, extra) => html(layout(site, ctx, route.split('/')[0], Object.assign({ title, desc, path: path2, body }, extra || {})), 200, ctx.noindex ? { 'x-robots-tag': 'noindex, nofollow' } : {});
  if (route === '' || route === 'index') return head('', d.desc, '/', homeBody(site, ctx, await loadPosts(env, site), prods));
  if (route === 'about') return head('About', (d.about || '').slice(0, 155), '/about', aboutBody(site, ctx));
  if (route === 'services') return head('Services', 'Services by ' + d.name + ' in ' + (d.city || '') + ': ' + (d.services || []).map(s => s.t).join(', '), '/services', servicesBody(site, ctx));
  if (route === 'products') return head('Products', 'Products from ' + d.name + ' in ' + (d.city || '') + ': ' + prods.slice(0, 6).map(x => x.name).join(', '), '/products', productsBody(site, ctx, prods));
  const pm = /^products\/([a-z0-9-]+)$/.exec(route);
  if (pm) { const pr = prods.find(x => x.slug === pm[1]); if (pr) return head(pr.name, String(pr.descr || '').replace(/\s+/g, ' ').trim().slice(0, 155), '/products/' + pr.slug, productBody(site, ctx, pr), { img: pr.images[0] }); }
  if (route === 'gallery') return head('Gallery', 'Photo gallery of ' + d.name, '/gallery', galleryBody(site, ctx, await loadPosts(env, site)));
  if (route === 'blog') return head('Blog', 'News, tips and updates from ' + d.name, '/blog', blogBody(site, ctx, await loadPosts(env, site)));
  if (route === 'contact') return head('Contact', 'Contact ' + d.name + ' - ' + (d.address || '') + ' ' + (d.phone || ''), '/contact', contactBody(site, ctx));
  const m = /^p\/([a-z0-9-]+)$/.exec(route);
  if (m) {
    const r = await env.DB.prepare("SELECT * FROM site_posts WHERE site=? AND slug=? AND status='live'").bind(site.id, m[1]).first();
    if (r) { let im = []; try { im = JSON.parse(r.images || '[]'); } catch (e) { } const post = { slug: r.slug, title: r.title, cat: r.cat, images: im, body: r.body, created: r.created };
      return head(post.title, String(post.body || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 155), '/p/' + post.slug, postBody(site, ctx, post), { type: 'article', img: im[0] }); }
  }
  return html(layout(site, ctx, '', { title: 'Page not found', path: p, body: '<div class="sec"><h1>Page not found</h1><div class="row"><a class="pill f" href="' + ctx.base + '/">Home</a></div></div>', noSchema: true }), 404);
}

// Middleware hook: custom domain par aane wali request
export async function tenantHandle({ request, env, next }) {
  const u = new URL(request.url), host = u.hostname;
  if (!env.DB) return null;
  const site = await siteByHost(env, host);
  if (!site) return null;
  const pn = u.pathname;
  if (pn.startsWith('/media/')) return next();
  if (/^\/(favicon|apple-touch-icon)/.test(pn)) { const lg = okUrl(site.d.logo); return lg ? Response.redirect(/^https?:/i.test(lg) ? lg : 'https://' + host + lg, 302) : new Response(null, { status: 204 }); }
  if (pn.startsWith('/api/') || pn.startsWith('/admin')) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
  const origin = 'https://' + host.replace(/^www\./, '');
  return renderSite(env, site, pn, { base: '', origin, noindex: false });
}
