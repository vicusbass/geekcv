// End-to-end checks for what agents and crawlers see. They run against the
// built Vercel function and static output, so run `npm run build` first
// (`npm test` does both).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const OUT = new URL('../.vercel/output/', import.meta.url);
const SITE = 'https://www.vicusbass.com';

const vc = JSON.parse(readFileSync(new URL('functions/_render.func/.vc-config.json', OUT), 'utf8'));
const { default: server } = await import(new URL(`functions/_render.func/${vc.handler}`, OUT));

const get = (path, accept, headers = {}) =>
  server.fetch(
    new Request(SITE + path, { headers: { ...(accept ? { accept } : {}), ...headers } }),
  );
const type = (res) => res.headers.get('content-type') ?? '';
const varies = (res) =>
  (res.headers.get('vary') ?? '')
    .toLowerCase()
    .split(',')
    .map((v) => v.trim())
    .includes('accept');
const staticFile = (name) => readFileSync(new URL(`static/${name}`, OUT), 'utf8');

const BROWSER = 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,*/*;q=0.8';
const MISSING = '/some-path-that-does-not-exist';

for (const path of ['/', '/about', '/privacy']) {
  test(`${path} serves Markdown when asked`, async () => {
    const res = await get(path, 'text/markdown');
    assert.equal(res.status, 200);
    assert.match(type(res), /^text\/markdown\b/);
    assert.ok(varies(res));
    const body = await res.text();
    assert.match(body, /^# \S/);
    assert.ok(body.length > 500);
    assert.doesNotMatch(body, /<html|undefined|\[object/i);
  });

  test(`${path} stays HTML for browsers`, async () => {
    for (const accept of ['text/html', BROWSER, '*/*', undefined]) {
      const res = await get(path, accept);
      assert.equal(res.status, 200);
      assert.match(type(res), /^text\/html\b/);
      assert.ok(varies(res));
      assert.match(await res.text(), /<!doctype html>/i);
    }
  });
}

test('Accept quality values decide the format', async () => {
  const cases = [
    ['text/markdown, text/html, */*', 'markdown'],
    ['text/markdown;q=0.9, text/html;q=0.5', 'markdown'],
    ['TEXT/Markdown; charset=utf-8', 'markdown'],
    ['text/html, text/markdown;q=0.5', 'html'],
    ['text/markdown;q=0.5, */*', 'html'],
    ['text/markdown;q=0', 'html'],
    ['text/*', 'html'],
  ];
  for (const [accept, format] of cases) {
    const res = await get('/', accept);
    assert.ok(type(res).startsWith(`text/${format}`), `${accept} -> ${type(res)}`);
  }
});

test('the theme cookie does not affect the Markdown homepage', async () => {
  const plain = await (await get('/', 'text/markdown')).text();
  const themed = await get('/', 'text/markdown', { cookie: 'vp-theme=refined' });
  assert.equal(await themed.text(), plain);
});

for (const path of [MISSING, '/blog/no-such-post']) {
  test(`404 for ${path} has a Markdown body with links`, async () => {
    const res = await get(path, 'text/markdown');
    assert.equal(res.status, 404);
    assert.match(type(res), /^text\/markdown\b/);
    assert.ok(varies(res));
    const body = await res.text();
    assert.match(body, /does not exist/);
    assert.ok(body.includes(`${SITE}/llms.txt`));
    assert.ok(body.includes(`${SITE}/sitemap-index.xml`));
  });
}

test('404 stays HTML for browsers', async () => {
  const res = await get(MISSING, BROWSER);
  assert.equal(res.status, 404);
  assert.match(type(res), /^text\/html\b/);
  assert.ok(varies(res));
  assert.match(await res.text(), /<title>404/);
});

for (const path of ['/about', '/contact', '/privacy']) {
  for (const theme of ['geek', 'refined']) {
    test(`${path} (${theme}) is a real page`, async () => {
      const res = await get(path, 'text/html', { cookie: `vp-theme=${theme}` });
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes(`<link rel="canonical" href="${SITE}${path}"`));
      assert.ok(html.includes('href="/about"') && html.includes('href="/privacy"'), 'footer links');
      const main = html
        .match(/<main[\s\S]*<\/main>/)[0]
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ');
      assert.ok(main.length >= 500, `only ${main.length} characters`);
    });
  }
}

test('trailing slashes canonicalise to the slashless page', async () => {
  for (const path of ['/about', '/privacy']) {
    const html = await (await get(`${path}/`, 'text/html')).text();
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}${path}"`));
    assert.match(type(await get(`${path}/`, 'text/markdown')), /^text\/markdown\b/);
  }
});

test('the contact endpoint still answers JSON', async () => {
  const res = await server.fetch(
    new Request(`${SITE}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'text/markdown', origin: SITE },
      body: '{}',
    }),
  );
  assert.equal(res.status, 400);
  assert.match(type(res), /^application\/json\b/);
});

test('llms.txt follows the format and says when to use the site', async () => {
  const txt = staticFile('llms.txt');
  assert.match(txt, /^# .+\n\n> .+\n/);
  assert.match(txt, /^## When to use/m);
  assert.match(txt, /^## How to get in touch/m);
  // Every link to this site has to resolve.
  const paths = [...txt.matchAll(/\]\(https:\/\/www\.vicusbass\.com([^)#]*)/g)].map((m) => m[1]);
  assert.ok(paths.includes('/about') && paths.includes('/privacy'));
  for (const path of new Set(paths)) {
    if (/\.\w+$/.test(path)) staticFile(path.slice(1));
    else assert.equal((await get(path, 'text/html')).status, 200, path);
  }
});

test('sitemap lists each trust page once, without a trailing slash', () => {
  const xml = staticFile('sitemap-0.xml');
  for (const path of ['/about', '/contact', '/privacy']) {
    assert.equal(xml.split(`<loc>${SITE}${path}</loc>`).length, 2, path);
    assert.ok(!xml.includes(`<loc>${SITE}${path}/</loc>`), path);
  }
});
