// IndexNow: tells Bing (which feeds ChatGPT search, Copilot and DuckDuckGo), Yandex and
// other IndexNow engines about new or changed public pages, so they crawl them within
// minutes instead of days. The key is public by design: it is served as /<key>.txt to
// prove we own the site. See https://www.indexnow.org/documentation
import fs from 'node:fs';
import path from 'node:path';

export const SITE_HOST = 'chargebackos.dev';
export const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** The key, read from the single public/<32 hex>.txt file whose content equals its name. */
export function indexNowKey(root) {
  const dir = path.join(root, 'public');
  const files = fs.readdirSync(dir).filter(f => /^[0-9a-f]{32}\.txt$/.test(f));
  if (files.length !== 1) throw new Error(`indexnow: expected one key file in public/, found ${files.length}`);
  const key = files[0].slice(0, -4);
  if (fs.readFileSync(path.join(dir, files[0]), 'utf8').trim() !== key) throw new Error('indexnow: key file content does not match its name');
  return key;
}

/** Every <loc> in public/sitemap.xml. */
export function sitemapUrls(root) {
  const xml = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
}

/** The JSON body for one IndexNow submission. Only https URLs on our own host are allowed. */
export function indexNowPayload(key, urls) {
  const list = [...new Set(urls)];
  for (const u of list) {
    const url = new URL(u);
    if (url.protocol !== 'https:' || url.host !== SITE_HOST) throw new Error(`indexnow: refusing foreign URL ${u}`);
  }
  if (list.length === 0 || list.length > 10000) throw new Error(`indexnow: need 1-10000 URLs, got ${list.length}`);
  return { host: SITE_HOST, key, keyLocation: `https://${SITE_HOST}/${key}.txt`, urlList: list };
}
