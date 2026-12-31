// Site Builder: content generation (templates + Cloudflare Workers AI)
export const TYPES = {
  builder: { label: 'Building consultant / contractor', cat: 'Building consultant', svc: [
    ['Drawing & Layout Plan', 'Complete drawing set made to your plot size and local building rules.'],
    ['Grey Structure', 'Foundation, columns, slabs and brickwork built to engineering standards.'],
    ['Interior Design', 'Practical, good-looking interiors planned around how your family lives.'],
    ['Exterior & Elevation', 'Front elevation and facade design that suits your plot and budget.'],
    ['Renovation', 'Upgrade or remodel an existing house with clear scope and cost.'],
    ['Cost Estimate & Supervision', 'Transparent estimates and site supervision from start to handover.']] },
  salon: { label: 'Salon / beauty', cat: 'Beauty salon', svc: [
    ['Haircut & Styling', 'Cuts and styles done by trained stylists.'], ['Hair Colour', 'Colour, highlights and treatments with quality products.'],
    ['Facial & Skin Care', 'Facials and skin care to suit your skin type.'], ['Bridal Makeup', 'Full bridal and party makeup packages.'],
    ['Manicure & Pedicure', 'Clean, relaxing hand and foot care.'], ['Spa & Massage', 'Relaxing treatments to unwind.']] },
  clinic: { label: 'Clinic / doctor / dental', cat: 'Medical clinic', svc: [
    ['General Consultation', 'Check-up and treatment from experienced doctors.'], ['Diagnostic Tests', 'Lab tests and basic diagnostics on site.'],
    ['Child Care', 'Care for children, vaccination and growth checks.'], ['Dental Care', 'Cleaning, fillings and dental treatments.'],
    ['Follow-up Care', 'Regular follow-ups to track your recovery.'], ['Emergency Advice', 'Guidance when you need it most.']] },
  restaurant: { label: 'Restaurant / cafe', cat: 'Restaurant', svc: [
    ['Dine-in', 'Comfortable seating for families and groups.'], ['Takeaway', 'Fresh food packed to go.'], ['Home Delivery', 'Hot food delivered to your door.'],
    ['Catering', 'Food for events, offices and parties.'], ['Special Menu', 'Seasonal and chef special dishes.'], ['Party Booking', 'Book a table or hall for your event.']] },
  shop: { label: 'Shop / store', cat: 'Store', svc: [
    ['Wide Range', 'A good selection of quality products.'], ['Fair Prices', 'Honest pricing with no surprises.'], ['Home Delivery', 'Delivery available in your area.'],
    ['Bulk Orders', 'Special rates for bulk and repeat orders.'], ['Warranty & Support', 'After-sales help when you need it.'], ['Custom Orders', 'Ask us for what you do not see on the shelf.']] },
  school: { label: 'School / academy / tuition', cat: 'Educational institution', svc: [
    ['Primary Classes', 'Strong basics in a caring environment.'], ['Secondary Classes', 'Exam-focused teaching by experienced teachers.'],
    ['Test Preparation', 'Practice, mock tests and guidance.'], ['Computer & Skills', 'Practical skills for the future.'],
    ['Parent Meetings', 'Regular updates on your child progress.'], ['Admissions', 'Simple admission process with guidance.']] },
  gym: { label: 'Gym / fitness', cat: 'Gym', svc: [
    ['Personal Training', 'One-to-one coaching for your goals.'], ['Group Classes', 'Fun, energetic group sessions.'], ['Weight Training', 'Well-equipped floor with modern machines.'],
    ['Cardio Zone', 'Treadmills, bikes and more.'], ['Diet Guidance', 'Simple nutrition advice that works.'], ['Monthly Plans', 'Flexible membership plans.']] },
  other: { label: 'Other business', cat: 'Local business', svc: [
    ['Our Main Service', 'Quality work delivered on time.'], ['Consultation', 'Talk to us about what you need.'], ['Custom Solutions', 'Services tailored to your requirements.'],
    ['Fair Pricing', 'Clear prices, no hidden charges.'], ['Fast Support', 'Quick replies and friendly help.'], ['After-sales Care', 'We stay with you after the job.']] },
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const clamp = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
export const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';

export function normPhone(p) {
  let d = String(p || '').replace(/[^\d]/g, '');
  if (/^0\d{10}$/.test(d)) d = '92' + d.slice(1);
  return d ? '+' + d : '';
}

export function templateSite(i) {
  const T = TYPES[i.type] || TYPES.other, name = clamp(i.name, 80) || 'My Business', city = clamp(i.city, 60) || 'Lahore';
  const area = clamp(i.area, 80), place = area ? area + ', ' + city : city;
  const phone = normPhone(i.phone), wa = normPhone(i.wa) || phone;
  const svc = T.svc.map(x => ({ t: x[0], d: x[1], img: '' }));
  return {
    name, type: i.type in TYPES ? i.type : 'other', category: T.cat, city, area, address: clamp(i.address, 160) || place,
    phone, wa, email: clamp(i.email, 80), tagline: `${T.cat} in ${place}`,
    desc: `${name} is a trusted ${T.cat.toLowerCase()} in ${place}. ${svc.slice(0, 3).map(s => s.t).join(', ')} and more. Call or WhatsApp for a free consultation.`,
    keywords: [T.cat, name, city, place, ...svc.slice(0, 4).map(s => s.t)].join(', '),
    about: `${name} is a ${T.cat.toLowerCase()} based in ${place}. We focus on honest advice, clear pricing and work you can rely on. Our team listens to what you need, explains the options in simple words and delivers on time.\n\nWhether you are a first-time customer or coming back, we treat every job with the same care. Contact us today to discuss your requirement.`,
    hero: [
      { t: svc[0].t, s: svc[0].d, img: '' },
      { t: svc[1].t, s: svc[1].d, img: '' },
      { t: svc[2].t, s: svc[2].d, img: '' },
    ],
    services: svc,
    why: ['Experienced team', 'Clear and fair pricing', 'On-time delivery', 'Friendly support after the job'],
    faqs: [
      { q: `Where is ${name} located?`, a: `We are in ${place}. Call or WhatsApp us for directions.` },
      { q: 'How can I get a price?', a: 'Send us a WhatsApp message with your requirement and we will reply with a clear estimate.' },
      { q: 'Do you offer a free consultation?', a: 'Yes, the first consultation is free.' },
    ],
    reviews: [], gallery: [], social: {}, rating: '', accent: '#0b57d0', logo: '', map: '', lat: '', lng: '',
    hours: DAYS.map(() => ({ o: '09:00', c: '20:00', x: 0 })), tz: 'Asia/Karachi',
  };
}

export function templatePosts(s) {
  const place = (s.area ? s.area + ', ' : '') + s.city;
  return [
    { title: `How to choose the right ${s.category.toLowerCase()} in ${s.city}`, cat: 'Guide',
      body: `Choosing a ${s.category.toLowerCase()} in ${s.city} is easier when you know what to look for.\n\nCheck experience: ask for examples of previous work and speak to past customers.\n\nAsk for clear prices: a good provider explains what is included before you pay.\n\nCompare communication: quick, honest replies usually mean a smoother job.\n\nAt ${s.name} we are happy to answer your questions in ${place}, with no pressure.` },
    { title: `${s.services[0].t}: what to expect at ${s.name}`, cat: 'Services',
      body: `${s.services[0].d}\n\nWhen you contact ${s.name}, we first listen to your requirement. Then we explain the options, give a clear price and agree a timeline.\n\nCall or WhatsApp us on ${s.phone || 'our number'} to get started.` },
    { title: `Why customers in ${s.city} choose ${s.name}`, cat: 'About us',
      body: `Customers in ${place} choose ${s.name} for three reasons: honest advice, fair pricing and reliable follow-through.\n\nWe keep our promises, answer our phone and stand behind our work.\n\nVisit us or message us on WhatsApp for a free consultation.` },
  ];
}

// ---------- Workers AI ----------
const MODEL = '@cf/meta/llama-3.1-8b-instruct';
async function llm(env, system, user, max) {
  const r = await env.AI.run(MODEL, { messages: [{ role: 'system', content: system }, { role: 'user', content: user }], max_tokens: max || 1800, temperature: 0.6 });
  return String((r && (r.response || r.result || '')) || '');
}
function parseJson(t) {
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; }
}
const SYS = 'You write website copy for small local businesses. Plain, honest, specific, no hype, no emojis, no made-up awards, numbers, prices or claims. Output only valid JSON.';

export async function aiSite(env, s) {
  if (!env.AI) return null;
  const place = (s.area ? s.area + ', ' : '') + s.city;
  const p = `Business: ${s.name}\nType: ${s.category}\nLocation: ${place}\nWrite JSON with exactly these keys:\n{"tagline": "max 8 words","desc": "meta description, 140-155 characters","about": "2 short paragraphs separated by a blank line, 90-130 words total","services": [ {"t":"service name","d":"one sentence"} ] (6 items, real services for this type of business),"why": ["4 short reasons to choose us"],"faqs": [ {"q":"...","a":"..."} ] (4 items),"hero": [ {"t":"short headline","s":"one short sentence"} ] (3 items)}`;
  let j = null;
  try { j = parseJson(await llm(env, SYS, p, 1800)); } catch (e) { return null; }
  if (!j) return null;
  const out = {};
  if (j.tagline) out.tagline = clamp(j.tagline, 90);
  if (j.desc) out.desc = clamp(j.desc, 200);
  if (j.about) out.about = String(j.about).replace(/\r/g, '').split(/\n{2,}/).map(x => clamp(x, 700)).filter(Boolean).slice(0, 3).join('\n\n');
  if (Array.isArray(j.services)) { const a = j.services.map(x => ({ t: clamp(x && x.t, 60), d: clamp(x && x.d, 200), img: '' })).filter(x => x.t && x.d).slice(0, 8); if (a.length >= 3) out.services = a; }
  if (Array.isArray(j.why)) { const a = j.why.map(x => clamp(x, 80)).filter(Boolean).slice(0, 6); if (a.length >= 3) out.why = a; }
  if (Array.isArray(j.faqs)) { const a = j.faqs.map(x => ({ q: clamp(x && x.q, 140), a: clamp(x && x.a, 400) })).filter(x => x.q && x.a).slice(0, 6); if (a.length >= 2) out.faqs = a; }
  if (Array.isArray(j.hero)) { const a = j.hero.map(x => ({ t: clamp(x && x.t, 60), s: clamp(x && x.s, 140), img: '' })).filter(x => x.t).slice(0, 4); if (a.length >= 2) out.hero = a; }
  return out;
}

export async function aiPosts(env, s, topics) {
  if (!env.AI) return null;
  const place = (s.area ? s.area + ', ' : '') + s.city;
  const list = topics && topics.length ? topics.join('; ') : 'three useful blog topics for customers of this business';
  const p = `Business: ${s.name} (${s.category}) in ${place}\nWrite ${topics && topics.length ? topics.length : 3} blog posts. Topics: ${list}\nEach post: a clear title, a category word, and a body of 150-220 words in 3-4 short paragraphs separated by a blank line. Practical advice only; do not invent statistics, prices or promises.\nJSON: {"posts":[{"title":"...","cat":"...","body":"..."}]}`;
  let j = null;
  try { j = parseJson(await llm(env, SYS, p, 2600)); } catch (e) { return null; }
  if (!j || !Array.isArray(j.posts)) return null;
  const a = j.posts.map(x => ({ title: clamp(x && x.title, 120), cat: clamp(x && x.cat, 30) || 'Blog', body: String(x && x.body || '').replace(/\r/g, '').replace(/[<>]/g, '').trim().slice(0, 3000) })).filter(x => x.title && x.body.length > 80);
  return a.length ? a : null;
}

export async function buildSite(env, input, useAI) {
  const s = templateSite(input);
  let posts = templatePosts(s), ai = false;
  if (useAI && env.AI) {
    const [a, p] = await Promise.all([aiSite(env, s), aiPosts(env, s)]);
    if (a) { Object.assign(s, a); ai = true; }
    if (p) posts = p;
    if (a && !a.hero) s.hero = s.services.slice(0, 3).map(x => ({ t: x.t, s: x.d, img: '' }));
  }
  s.hero = (s.hero && s.hero.length ? s.hero : s.services.slice(0, 3).map(x => ({ t: x.t, s: x.d, img: '' })));
  return { site: s, posts, ai };
}
