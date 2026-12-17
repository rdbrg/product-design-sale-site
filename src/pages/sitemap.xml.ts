import type { APIRoute } from 'astro';
import { publicHome } from '../data/site';
import { cases, services } from '../data/content';

export const GET: APIRoute = ({ site }) => {
  const base = publicHome(site);
  const urls = ['', ...services.map(s => 'services/' + s.slug + '/'), ...cases.map(c => 'cases/' + c.slug + '/')];
  const items = urls.map(path => '<url><loc>' + (base + path).replaceAll('&', '&amp;') + '</loc></url>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + items.join('\n') + '\n</urlset>', { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
