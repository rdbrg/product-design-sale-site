import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const site = 'https://rdbrg.github.io/product-design-sale-site/';
const root = new URL('../', import.meta.url);
const result = spawnSync(process.execPath, [fileURLToPath(new URL('node_modules/astro/bin/astro.mjs', root)), 'build', '--outDir', '.verification-build'], {
  cwd: fileURLToPath(root),
  env: { ...process.env, SITE_URL: site },
  stdio: 'inherit',
});
assert.equal(result.status, 0, 'Publication verification build must succeed');
const output = new URL('.verification-build/', root);
const read = name => readFile(new URL(name, output), 'utf8');
const sitemap = await read('sitemap.xml');
const robots = await read('robots.txt');
assert.ok(robots.includes('Sitemap: ' + site + 'sitemap.xml'));
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(urls).size, 8);
const caseUrls = urls.filter(url => url.startsWith(site + 'cases/'));
assert.equal(caseUrls.length, 4);
const titles = new Set();
const descriptions = new Set();
const base = new URL(site).pathname;
for (const url of urls) {
  assert.ok(url.startsWith(site));
  const html = await read(url.slice(site.length) + 'index.html');
  assert.ok(html.includes('rel="canonical" href="' + url + '"'));
  assert.ok(html.includes('property="og:url" content="' + url + '"'));
  const image = html.match(/property="og:image" content="([^"]+)"/)[1];
  assert.ok(image.startsWith(site + 'images/'));
  await access(new URL(image.slice(site.length), output));
  assert.ok(!html.includes('product-portfolio/projects/'));
  assert.ok(html.includes('href="' + base + 'favicon.svg"'));
  assert.equal(html.match(/<h1[ >]/g)?.length, 1);
  titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
  descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
  const graph = JSON.parse(html.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
  assert.equal(graph.find(item => item['@type'] === 'WebPage').url, url);
  const services = graph.filter(item => item['@type'] === 'Service');
  assert.equal(services.length, url === site ? 3 : caseUrls.includes(url) ? 0 : 1);
  if (url === site) {
    const list = graph.find(item => item['@type'] === 'ItemList');
    assert.deepEqual(list.itemListElement.map(item => item.url), caseUrls);
  }
  if (caseUrls.includes(url)) {
    const article = graph.find(item => item['@type'] === 'Article');
    assert.equal(article.url, url);
    assert.equal(article.image, image);
  }
  for (const service of services) assert.ok(urls.includes(service.url));
  for (const [,path] of html.matchAll(/(?:src|href)="(\/[^"#]*)/g)) {
    assert.ok(path.startsWith(base), path);
    await access(new URL(path.slice(base.length) + (path.endsWith('/') ? 'index.html' : ''), output));
  }
}
assert.equal(titles.size, urls.length);
assert.equal(descriptions.size, urls.length);
console.log('PASS: all eight publication URLs, internal case links, metadata, structured data and local assets.');
