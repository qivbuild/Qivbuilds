import {tenantHandle} from '../lib/tenant.js';
// Har HTML page ke <head> me verification meta tags (admin se) khud lagata hai; admin/api ko noindex karta hai
let VC={t:0,s:null},HC={t:0,v:''};
// Admin ki settings (verify codes + By Owner page) 60 sec cache ke saath
let PC={t:0,s:null};
async function getPublicSettings(env){
  if(PC.s&&Date.now()-PC.t<60000)return PC.s;
  const o={};
  try{(await env.DB.prepare('SELECT k,v FROM settings').all()).results.forEach(x=>{if(x.k!=='verify')try{o[x.k]=JSON.parse(x.v)}catch(e){o[x.k]=x.v}})}catch(e){return null}
  PC={t:Date.now(),s:o};return o}
const nrm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
async function boHero(env,keys){
  const out={};
  try{
    const cats=(await env.DB.prepare('SELECT path,name,img FROM categories').all()).results;
    const ps=(await env.DB.prepare("SELECT title,body,cats,images FROM posts WHERE status='live' ORDER BY created DESC").all()).results;
    const items=[];
    for(const x of ps){const im=nz(JSON.parse(x.images||'[]')[0]||'');if(!im)continue;const first=(JSON.parse(x.cats||'[]'))[0]||'',c=cats.find(k=>k.path===first);
      items.push({im,f:[first.split('/')[0],x.title,String(x.body||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,200),c&&c.name]})}
    for(const c of cats){if(c.img)items.push({im:nz(c.img),f:[c.path.split('/')[0],c.name,c.name]})}
    for(const key of keys){const p=nrm(key),sp=p.replace(' building','').replace(' planning','');
      const it=items.find(i=>{const t=i.f.map(nrm).join(' | ');return t.indexOf(p)>=0||t.indexOf(sp)>=0});if(it&&it.im)out[key]=it.im}
  }catch(e){}
  return out}
async function getSettings(env){
  if(VC.s&&Date.now()-VC.t<60000)return VC.s;
  const o={};
  try{(await env.DB.prepare("SELECT k,v FROM settings WHERE k IN ('verify','byowner','about','biz')").all()).results.forEach(x=>{try{o[x.k]=JSON.parse(x.v)}catch(e){}})}catch(e){}
  VC={t:Date.now(),s:o};return o}
// ---- By Owner page: admin ki pictures/text server par HTML mein daal deta hai ----
// Pehle yeh JavaScript se API ke baad lagti thi: layout hilta tha (CLS) aur LCP image HTML mein nazar nahi aati thi.
const bEsc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nz=u=>typeof u==='string'?u.replace(/^https?:\/\/(?:www\.)?qivbuild\.site(?=\/media\/)/i,''):u;
const bOk=u=>/^(\/media\/|https?:\/\/)/i.test(u||'');
const bRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function bSrcset(u){
  const m=/^(\/media\/img\/m-[a-z0-9]+)(?:-(?:480|800|2000))?\.webp$/.exec(u||'');
  if(!m)return '';
  return `${m[1]}-480.webp 480w,${m[1]}-800.webp 800w,${m[1]}.webp 1280w`}
function ssrByowner(html,S){
  const B=S&&S.byowner;if(!B||typeof B!=='object'||typeof html!=='string')return html;
  const at=html.indexOf('id="p-byowner"');if(at<0)return html;
  const head=html.slice(0,at);let tail=html.slice(at);
  let headHit=true;
  if(B.head&&(B.head.title||B.head.text)){headHit=false;tail=tail.replace(/(<div class="sec"><h2>)([\s\S]*?)(<\/h2><p>)([\s\S]*?)(<\/p>)/,(m,a,h,b,p,c)=>{headHit=true;return a+(B.head.title?bEsc(B.head.title):h)+b+(B.head.text?bEsc(B.head.text):p)+c})}
  const cards=(B.cards||[]).filter(c=>c&&c.key).map(c=>({...c,img:nz(c.img)}));let hit=0;
  cards.forEach((c,ci)=>{
    const re=new RegExp('<div class="ph byowner-slider res-hero bo-empty" data-project="'+bRe(bEsc(c.key))+'"><span class="res-tag">([\\s\\S]*?)</span></div><div style="padding:1rem"><h3 style="margin:0.4rem 0">([\\s\\S]*?)</h3><p>([\\s\\S]*?)</p>');
    tail=tail.replace(re,(m,tag,h3,p)=>{
      hit++;
      let sl='<div class="ph byowner-slider res-hero bo-empty" data-project="'+bEsc(c.key)+'"><span class="res-tag">'+tag+'</span></div>';
      if(c.img&&bOk(c.img)){
        const ss=bSrcset(c.img),pr=ci<3?' fetchpriority="high"':' loading="lazy"';
        sl='<div class="ph byowner-slider res-hero" data-project="'+bEsc(c.key)+'" data-fixed="1" style="background-image:none"><img alt="'+bEsc(((c.title||c.key)+' - Qivbuild').replace(/\s+/g,' '))+'" width="1728" height="1344" decoding="async"'+pr
          +(ss?' srcset="'+bEsc(ss)+'" sizes="(min-width:1280px) 31vw,(min-width:900px) 47vw,94vw" onerror="this.onerror=null;this.removeAttribute(\'srcset\');this.removeAttribute(\'sizes\');this.src=\''+bEsc(c.img)+'\'"':'')
          +' src="'+bEsc(c.img)+'"><span class="res-tag">'+tag+'</span></div>'}
      return sl+'<div style="padding:1rem"><h3 style="margin:0.4rem 0">'+(c.title?bEsc(c.title):h3)+'</h3><p>'+(c.text?bEsc(c.text):p)+'</p>'})});
  // Sab cards server par lag gaye to browser wala JS dobara kuch na badle
  if(headHit&&cards.length&&hit===cards.length)tail=tail.replace('id="p-byowner"','id="p-byowner" data-ssr="1"');
  return head+tail}
// Home ki pehli (hero) tasveer ko HTML ke saath hi preload karta hai taake LCP jaldi aaye
async function heroLink(env){
  if(HC.t&&Date.now()-HC.t<60000)return HC.v;
  let u='';
  try{const p=await env.DB.prepare("SELECT images FROM posts WHERE status='live' ORDER BY created DESC LIMIT 1").first();u=(JSON.parse(p?.images||'[]')[0])||'';
    if(!u){const c=await env.DB.prepare("SELECT img FROM categories WHERE img IS NOT NULL AND img!='' ORDER BY id LIMIT 1").first();u=c?.img||''}}catch(e){}
  let h='';u=nz(u);
  if(typeof u==='string'&&/^(\/media\/img\/[\w.-]+|https:\/\/[^\s"'<>]+)$/.test(u)){
    const m=/^(\/media\/img\/m-[a-z0-9]+)(?:-(?:480|800|2000))?\.webp$/.exec(u);
    h=m?`<link rel="preload" as="image" href="${m[1]}-800.webp" imagesrcset="${m[1]}-480.webp 480w,${m[1]}-800.webp 800w,${m[1]}.webp 1280w" imagesizes="(min-width:1280px) 57vw,(min-width:900px) 56vw,100vw" fetchpriority="high">`:`<link rel="preload" as="image" href="${u}" fetchpriority="high">`}
  HC={t:Date.now(),v:h};return h}
// ---- About page: admin ka heading/text server par HTML mein (text badalne se layout nahi hilta) ----
function ssrAbout(html,S){
  const A=S&&S.about;if(!A||typeof A!=='object'||typeof html!=='string')return html;
  const at=html.indexOf('id="p-about"');if(at<0)return html;
  const head=html.slice(0,at);let tail=html.slice(at);
  if(A.head&&(A.head.title||A.head.text))tail=tail.replace(/(<div class="sec"[^>]*><h2>)([\s\S]*?)(<\/h2><p>)([\s\S]*?)(<\/p>)/,(m,a,h,b,p,c)=>a+(A.head.title?bEsc(A.head.title):h)+b+(A.head.text?bEsc(A.head.text):p)+c);
  (A.steps||[]).forEach((st,i)=>{
    if(!st||!(st.title||st.text)||!(i>=0&&i<20))return;
    const re=new RegExp('(<div class="abs" id="ab-'+i+'">[\\s\\S]*?<div class="abt">[\\s\\S]*?<h2>)([\\s\\S]*?)(</h2><p>)([\\s\\S]*?)(</p>)');
    tail=tail.replace(re,(m,a,h,b,p,c)=>a+(st.title?bEsc(st.title):h)+b+(st.text?bEsc(st.text):p)+c)});
  let pre='';const i0=A.steps&&A.steps[0]&&A.steps[0].img,m0=typeof i0==='string'&&/^(?:https?:\/\/(?:www\.)?qivbuild\.site)?(\/media\/img\/m-[a-z0-9]+)(?:-(?:480|800|2000))?\.webp$/.exec(i0);
  if(m0){const b=m0[1];pre='<link rel="preload" as="image" fetchpriority="high" href="'+b+'-800.webp" imagesrcset="'+b+'-480.webp 480w,'+b+'-800.webp 800w,'+b+'.webp 1280w" imagesizes="(min-width:900px) 300px,calc(100vw - 32px)">'}
  return (pre&&head.indexOf('</head>')>-1?head.replace('</head>',()=>pre+'</head>'):head)+tail}
export async function onRequest({request,env,next}){
  const u=new URL(request.url);
  // Site Builder: client ke apne domain ki requests alag renderer se (Qivbuild ka apna kaam bilkul nahi chhedta)
  if(!/^(www\.)?qivbuild\.site$|\.pages\.dev$|^localhost$/.test(u.hostname)){try{const t=await tenantHandle({request,env,next});if(t)return t}catch(e){}}
  if(u.pathname.startsWith('/s/'))return next();
  const res=await next();
  // Jo file/API maujood nahi, uske liye HTML (SPA fallback) ki jagah asli 404 do
  if((res.headers.get('content-type')||'').includes('text/html')){
    const pn=u.pathname;
    if(pn.startsWith('/api/'))return new Response('{"error":"not found"}',{status:404,headers:{'content-type':'application/json','cache-control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
    if(pn.startsWith('/.well-known/')||/\.(js|mjs|css|json|txt|xml|map|webmanifest)$/i.test(pn))return new Response('Not found',{status:404,headers:{'content-type':'text/plain;charset=utf-8','cache-control':'no-store'}});
  }
  let r;
  const pg=u.pathname.replace(/\.html$/,'').replace(/\/$/,''),ssr=pg==='/byowner'?ssrByowner:pg==='/about'?ssrAbout:null;
  if(ssr&&res.status===200&&(res.headers.get('content-type')||'').includes('text/html')){
    let t=ssr(await res.text(),await getSettings(env));
    const ps=await getPublicSettings(env);
    if(ps&&t.indexOf('</head>')>-1)t=t.replace('</head>',()=>'<script>window.__setP=Promise.resolve('+JSON.stringify(ps).replace(/</g,'\\u003c')+')</script></head>');
    if(pg==='/byowner'){
      const keys=[...t.matchAll(/<div class="ph byowner-slider res-hero bo-empty" data-project="([^"]+)"/g)].map(m=>m[1]);
      const HM=keys.length?await boHero(env,keys.map(k=>k.replace(/&amp;/g,'&'))):{};
      const okU=u=>/^(\/media\/img\/[\w.-]+|https:\/\/[^\s"'<>]+)$/.test(u||'');
      t=t.replace(/<div class="ph byowner-slider res-hero bo-empty" data-project="([^"]+)">/g,(m,k)=>{const u=HM[k.replace(/&amp;/g,'&')];return okU(u)?'<div class="ph byowner-slider res-hero" data-project="'+k+'" style="background-image:url(\''+u+'\');background-size:cover;background-position:center">':m});
      const f=keys.map(k=>HM[k.replace(/&amp;/g,'&')]).find(okU);
      if(f&&t.indexOf('</head>')>-1)t=t.replace('</head>',()=>'<link rel="preload" as="image" href="'+f+'" fetchpriority="high"></head>')}
    const hd=new Headers(res.headers);
    ['content-length','etag','last-modified','content-encoding'].forEach(k=>hd.delete(k));
    hd.set('cache-control','public, max-age=60, stale-while-revalidate=300');
    r=new Response(t,{status:200,headers:hd})}
  else if((pg==='/gallery'||pg==='/blog')&&!u.search&&res.status===200&&(res.headers.get('content-type')||'').includes('text/html')){
    let t=await res.text();
    try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),1500);
      const a=await (await fetch(new URL('/api/'+pg.slice(1),u),{signal:ac.signal})).json();clearTimeout(tm);
      const RX=/^(?:https?:\/\/(?:www\.)?qivbuild\.site)?(\/media\/img\/m-[a-z0-9]+)(?:-(?:480|800|2000))?\.webp$/;
      let lk='';
      for(let i=0;i<(pg==='/blog'?3:1);i++){
        const im=Array.isArray(a)&&a[i]&&a[i].img;
        if(typeof im!=='string'||!/^(\/media\/img\/[\w.-]+|https:\/\/[^\s"'<>]+)$/.test(im))continue;
        const m=pg==='/blog'&&RX.exec(im),md=i?' media="(min-width:900px)"':'';
        lk+=m?'<link rel="preload" as="image" fetchpriority="high"'+md+' href="'+m[1]+'-480.webp" imagesrcset="'+m[1]+'-480.webp 480w,'+m[1]+'-800.webp 800w" imagesizes="(min-width:1280px) 30vw,(min-width:900px) 46vw,calc(100vw - 32px)">':'<link rel="preload" as="image" href="'+im+'" fetchpriority="high"'+md+'>'}
      if(lk&&t.indexOf('</head>')>-1){
        t=t.replace('</head>',()=>lk+'</head>')}}catch(e){}
    const hd=new Headers(res.headers);
    ['content-length','etag','last-modified','content-encoding'].forEach(k=>hd.delete(k));
    r=new Response(t,{status:200,headers:hd})}
  else r=new Response(res.body,res);
  if(u.pathname.startsWith('/admin')||u.pathname.startsWith('/api')){r.headers.set('X-Robots-Tag','noindex, nofollow, noarchive');return r}
  if(/(^|\.)qivbuild\.site$/.test(u.hostname)){r.headers.delete('X-Robots-Tag')}r.headers.set('x-qiv-mw','3');
  if(!(r.headers.get('content-type')||'').includes('text/html'))return r;
  const v=(await getSettings(env)).verify||{};
  const M={google:'google-site-verification',bing:'msvalidate.01',facebook:'facebook-domain-verification',pinterest:'p:domain_verify',linkedin:'linkedin-verification',instagram:'instagram-verification'};
  const tags=Object.keys(M).filter(k=>v[k]).map(k=>`<meta name="${M[k]}" content="${String(v[k]).replace(/"/g,'')}">`).join('');
  const clean=x=>String(x||'').replace(/["'\s<>]/g,'').trim(),
    gid=clean(v.ga).toUpperCase(),gtm=clean(v.gtm).toUpperCase(),
    place=clean(v.placeid);
  const L=[];
  if(/^G-[A-Z0-9]{6,14}$/.test(gid))L.push(`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",${JSON.stringify(gid)});A("https://www.googletagmanager.com/gtag/js?id="+${JSON.stringify(gid)})`);
  if(/^GTM-[A-Z0-9]{4,10}$/.test(gtm))L.push(`window.dataLayer=window.dataLayer||[];dataLayer.push({"gtm.start":new Date().getTime(),event:"gtm.js"});A("https://www.googletagmanager.com/gtm.js?id="+${JSON.stringify(gtm)})`);
  const ga=L.length?`<script>(function(){var d=0;function A(u){var s=document.createElement("script");s.async=1;s.src=u;document.head.appendChild(s)}function l(){if(d)return;d=1;${L.map(x=>'try{'+x+'}catch(e){}').join('')}}["touchstart","pointerdown","keydown","wheel","scroll"].forEach(function(e){addEventListener(e,l,{once:true,passive:true})});setTimeout(l,25000)})()</script>`:'';
  // Google Maps Place ID -> schema (hasMap + googlePlaceId), home/about/contact par; @id wahi jo page ke business schema ka hai
  const pn2=u.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/',
    sch=(/^[A-Za-z0-9_-]{10,200}$/.test(place)&&['/','/index','/about','/contact'].includes(pn2))?`<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"ProfessionalService","@id":"https://qivbuild.site/#business","name":"Qivbuild","url":"https://qivbuild.site/","hasMap":"https://www.google.com/maps/place/?q=place_id:"+place,"identifier":{"@type":"PropertyValue","propertyID":"Google Place ID","value":place}}).replace(/</g,'\\u003c')}</script>`:'';
  // Listings & GMB: admin ke 'biz' data se LocalBusiness schema, sameAs, footer social links, Maps links
  const biz=(await getSettings(env)).biz||null,hu=x=>/^https:\/\/[^\s"'<>]+$/.test(x||'')?x:'';
  let bsch='';
  if(biz&&['/','/index','/about','/contact'].includes(pn2)){
    const L=biz.l||{},same=['facebook','instagram','linkedin','pinterest','threads','x','youtube','gbp'].map(k=>hu(L[k])).filter(Boolean),
      o={"@context":"https://schema.org","@type":"ProfessionalService","@id":"https://qivbuild.site/#business"};
    if(biz.name)o.name=String(biz.name).slice(0,120);if(biz.desc)o.description=String(biz.desc).slice(0,750);if(biz.phone)o.telephone=biz.phone;if(biz.email)o.email=biz.email;
    if(biz.cat)o.additionalType=undefined,o.knowsAbout=[biz.cat].concat(String(biz.cat2||'').split(',').map(x=>x.trim()).filter(Boolean));
    if(biz.addr)o.address={"@type":"PostalAddress","streetAddress":biz.addr,"addressLocality":biz.city||'Lahore',"addressRegion":"Punjab","postalCode":biz.zip||'',"addressCountry":"PK"};
    if(+biz.lat&&+biz.lng)o.geo={"@type":"GeoCoordinates","latitude":+biz.lat,"longitude":+biz.lng};
    if(same.length)o.sameAs=same;if(hu(L.maps))o.hasMap=L.maps;if(Array.isArray(biz.hrs)){const D=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],ok=/^\d\d:\d\d$/;o.openingHoursSpecification=biz.hrs.map((h,i)=>h&&!h.x&&ok.test(h.o)&&ok.test(h.c)?{"@type":"OpeningHoursSpecification","dayOfWeek":D[i],"opens":h.o,"closes":h.c}:null).filter(Boolean)}
    const lg=biz.logo&&/^(\/media\/|https:\/\/)/.test(biz.logo)?(biz.logo[0]==='/'?'https://qivbuild.site'+biz.logo:biz.logo):'';if(lg){o.logo=lg;o.image=lg}
    bsch=`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`}
  const home=u.pathname==='/'||u.pathname==='/index'||u.pathname==='/index.html',add=tags+sch+bsch+ga+(home?await heroLink(env):'');
  const hw=new HTMLRewriter().on('link[rel="icon"][sizes="16x16"],link[rel="icon"][sizes="32x32"]',{element(e){e.remove()}});
  if(biz&&biz.l){const SC={'a.soc-fb':'facebook','a.soc-ig':'instagram','a.soc-th':'threads','a.soc-li':'linkedin','a.soc-x':'x','a.soc-pin':'pinterest'};
    for(const s in SC){const x=hu(biz.l[SC[s]]);if(x)hw.on(s,{element(e){e.setAttribute('href',x)}})}
    const mp=hu(biz.l.maps)||hu(biz.l.gbp);if(mp)hw.on('a[href*="google.com/maps/search"]',{element(e){e.setAttribute('href',mp)}})}
  if(!/^\/tools/.test(u.pathname))hw.on('#tabs',{element(e){e.append('<a href="https://qivbuild.site/tools">Tools</a>',{html:true})}});
  return (add?hw.on('head',{element(e){e.append(add,{html:true})}}):hw).transform(r);
}
