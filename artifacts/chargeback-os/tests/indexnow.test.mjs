// IndexNow (added 2026-12-17): new posts reach Bing/ChatGPT search quickly. The key file must
// be valid and the submission must only ever contain our own https URLs from the sitemap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { indexNowKey, sitemapUrls, indexNowPayload, SITE_HOST } from '../indexnow.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('one IndexNow key file in public/, named <key>.txt, containing exactly the key', () => {
  const key = indexNowKey(root);
  assert.match(key, /^[0-9a-f]{32}$/);
  assert.equal(readFileSync(path.join(root, 'public', `${key}.txt`), 'utf8'), key);
  assert.equal(readdirSync(path.join(root, 'public')).filter(f => /^[0-9a-f]{32}\.txt$/.test(f)).length, 1);
});

test('robots.txt does not block the key file', () => {
  const robots = readFileSync(path.join(root, 'public/robots.txt'), 'utf8');
  const key = indexNowKey(root);
  for (const line of robots.split('\n').filter(l => l.startsWith('Disallow:'))) {
    const p = line.slice(9).trim();
    assert.ok(!p || !`/${key}.txt`.startsWith(p), `${p} would block the key file`);
  }
});

test('the payload covers every sitemap URL and names our key location', () => {
  const key = indexNowKey(root);
  const urls = sitemapUrls(root);
  const body = indexNowPayload(key, urls);
  assert.equal(body.host, SITE_HOST);
  assert.equal(body.keyLocation, `https://chargebackos.dev/${key}.txt`);
  assert.deepEqual(body.urlList, [...new Set(urls)]);
  assert.ok(body.urlList.some(u => u.includes('/blog/')), 'blog posts included');
});

test('foreign, non-https or empty URL lists are refused', () => {
  const key = 'a'.repeat(32);
  assert.throws(() => indexNowPayload(key, ['https://evil.example/x']), /foreign/);
  assert.throws(() => indexNowPayload(key, ['http://chargebackos.dev/']), /foreign/);
  assert.throws(() => indexNowPayload(key, ['https://www.chargebackos.dev/']), /foreign/);
  assert.throws(() => indexNowPayload(key, []), /1-10000/);
  assert.deepEqual(indexNowPayload(key, ['https://chargebackos.dev/a', 'https://chargebackos.dev/a']).urlList, ['https://chargebackos.dev/a']);
});
