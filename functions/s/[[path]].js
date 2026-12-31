// Preview: qivbuild.site/s/<site-slug>/...  (domain connect hone se pehle website dekhne ke liye)
import { siteBySlug, renderSite } from '../../lib/tenant.js';
export async function onRequest({ request, env, params }) {
  const p = [].concat(params.path || []), slug = p[0];
  if (!slug) return new Response('Not found', { status: 404 });
  const site = await siteBySlug(env, slug);
  if (!site) return new Response('Site not found', { status: 404 });
  const u = new URL(request.url), rest = '/' + p.slice(1).join('/');
  if (!u.pathname.endsWith('/') && p.length === 1) return Response.redirect(u.origin + '/s/' + slug + '/', 302);
  return renderSite(env, site, rest, { base: '/s/' + slug, origin: u.origin + '/s/' + slug, noindex: true });
}
