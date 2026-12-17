import type { APIRoute } from 'astro';
import { publicHome } from '../data/site';

export const GET: APIRoute = ({ site }) => new Response(
  'User-agent: *\nAllow: /\nSitemap: ' + publicHome(site) + 'sitemap.xml\n',
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
