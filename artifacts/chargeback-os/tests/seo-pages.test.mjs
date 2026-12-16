import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, readdirSync, cpSync } from 'node:fs';
import os from 'node:os';
import { allPages, pageHtml, seoPages, SITE, pageTitle, pageJsonLd, jsonLdScript, TITLE_MAX } from '../seo-pages.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const index = readFileSync(path.join(root, 'index.html'), 'utf8');
const pages = allPages(root);
const meta = (html, attr, name) => new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`).exec(html)?.[1];

test('every public page gets its own title, description, Open Graph and canonical tags', () => {
  for (const page of pages) {
    const html = pageHtml(index, page);
    assert.equal(/<title>([^<]*)<\/title>/.exec(html)[1], pageTitle(page.seoTitle || page.title).replace(/&/g, '&amp;').replace(/"/g, '&quot;'), page.route);
    assert.ok(meta(html, 'property', 'og:title').startsWith(page.title.replace(/"/g, '&quot;')), page.route);
    assert.equal(meta(html, 'property', 'og:url'), SITE + page.route);
    assert.match(html, new RegExp(`<link rel="canonical" href="${SITE}${page.route}"`));
    assert.ok(meta(html, 'name', 'description').length > 40, `${page.route} has a real description`);
    assert.notEqual(meta(html, 'property', 'og:description'), meta(index, 'property', 'og:description'), page.route);
    // The app itself is unchanged; the only new script is this page's structured data.
    assert.ok(html.includes('<div id="root"></div>'));
    assert.equal(html.match(/<script/g).length, index.match(/<script/g).length + 1);
    assert.equal(html.match(/<script type="application\/ld\+json">/g).length, index.match(/<script type="application\/ld\+json">/g).length + 1);
  }
});

// Semrush site audit, 2026-12-16: 11 post titles ran 88-143 characters and Google
// cuts titles at about 70. Long headlines now carry a short seo_title in their header.
test('every page title fits in search results (70 characters or fewer)', () => {
  for (const page of pages) {
    const t = pageTitle(page.seoTitle || page.title);
    assert.ok(t.length <= TITLE_MAX, `${page.route}: "${t}" is ${t.length} characters; add a shorter seo_title`);
  }
  assert.equal(pageTitle('Blog'), 'Blog · Chargeback OS');
  const long = 'x'.repeat(60);
  assert.equal(pageTitle(long), long, 'a title that would not fit drops the site name');
  // The headline itself stays on the page and in link previews.
  const post = pages.find(p => p.seoTitle);
  assert.ok(post, 'at least one post uses seo_title');
  const html = pageHtml(index, post);
  assert.ok(meta(html, 'property', 'og:title').startsWith(post.title.replace(/"/g, '&quot;')));
});

// Semrush site audit, 2026-12-16: no page had structured data (Markup: n/a).
test('every page carries schema.org structured data; posts are BlogPostings', () => {
  const ld = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  const site = ld(index);
  assert.equal(site.length, 1);
  const types = site[0]['@graph'].map(n => n['@type']);
  assert.deepEqual(types, ['Organization', 'WebSite']);
  assert.equal(site[0]['@graph'][0]['@id'], `${SITE}/#organization`);
  for (const page of pages) {
    const all = ld(pageHtml(index, page));
    assert.equal(all.length, 2, page.route);
    const own = all[1];
    assert.equal(own['@context'], 'https://schema.org');
    assert.equal(own.url, SITE + page.route, page.route);
    assert.ok(own.description.length > 40, page.route);
    if (page.type === 'article') {
      assert.equal(own['@type'], 'BlogPosting', page.route);
      assert.equal(own.headline, page.title);
      assert.match(own.datePublished, /^\d{4}-\d{2}-\d{2}$/, page.route);
      assert.equal(own.publisher['@id'], `${SITE}/#organization`);
    } else {
      assert.equal(own['@type'], page.route === '/blog' ? 'Blog' : 'WebPage', page.route);
    }
  }
});

test('structured data cannot break out of its script tag', () => {
  const s = jsonLdScript(pageJsonLd({ route: '/x', title: 'a </script><script>alert(1)</script>', description: 'd' }));
  assert.equal(s.match(/<\/script>/g).length, 1);
  assert.ok(!s.includes('<script>alert'));
  assert.equal(JSON.parse(s.replace(/^<script[^>]*>|<\/script>$/g, '')).name, 'a </script><script>alert(1)</script>');
});

test('blog posts are articles with their own summary; files are flat (no sub-folders)', () => {
  const posts = pages.filter(p => p.route.startsWith('/blog/'));
  assert.ok(posts.length >= 1);
  for (const p of posts) {
    assert.equal(p.type, 'article');
    assert.match(pageHtml(index, p), /<meta property="og:type" content="article"/);
  }
  for (const p of pages) assert.ok(!p.file.includes('/'), `${p.file} must sit in dist/public itself`);
});

test('titles and descriptions are HTML-escaped', () => {
  const html = pageHtml(index, { route: '/x', file: 'x.html', title: 'A "quoted" <b>title</b> & co', description: 'Desc with "quotes" & <tags> long enough here.' });
  assert.ok(html.includes('<title>A &quot;quoted&quot; &lt;b&gt;title&lt;/b&gt; &amp; co · Chargeback OS</title>'));
  assert.ok(!html.includes('<b>title</b>'));
});

test('the build plugin writes into Vite\'s resolved outDir, not a fixed folder', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'seo-'));
  mkdirSync(path.join(tmp, 'src/content'), { recursive: true });
  cpSync(path.join(root, 'src/content/blog'), path.join(tmp, 'src/content/blog'), { recursive: true });
  mkdirSync(path.join(tmp, 'custom-out'));
  copyFileSync(path.join(root, 'index.html'), path.join(tmp, 'custom-out/index.html'));
  const plugin = seoPages(tmp);
  plugin.configResolved({ root: tmp, build: { outDir: 'custom-out' } });
  plugin.closeBundle();
  const files = readdirSync(path.join(tmp, 'custom-out'));
  for (const page of pages) assert.ok(files.includes(page.file), page.file);
});

// AI crawlers and AI tools that fetch a page mostly do not run JavaScript. Until
// 2026-12-15 a post's page held only an empty #root, so they saw a title and a
// one-line summary but none of the article. These tests keep the text in the HTML.
import vm from 'node:vm';
import ts from 'typescript';
import { blogPages, articleHtml, blogIndexHtml, llmsTxt, rssXml } from '../seo-pages.mjs';

const { parseMarkdown } = (() => {
  const src = readFileSync(path.join(root, 'src/lib/mini-markdown.ts'), 'utf8');
  const js = ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(js, { module: mod, exports: mod.exports });
  return mod.exports;
})();
const posts = blogPages(path.join(root, 'src/content/blog'));
const rootContent = html => /<div id="root">([\s\S]*)<\/div>\s*<script type="module"/.exec(html)?.[1] ?? '';
const plain = s => s.replace(/\*\*|`|\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

test('every blog post page carries its full article text in the HTML (no JavaScript needed)', () => {
  const withText = allPages(root, parseMarkdown);
  for (const post of posts) {
    const page = withText.find(p => p.route === post.route);
    const html = pageHtml(index, page);
    const body = rootContent(html);
    assert.ok(body.includes('data-prerender="blog-post"'), post.route);
    assert.ok(body.includes(`<h1>${plain(post.title)}</h1>`), `${post.route} has its title as the H1`);
    // Every heading and every paragraph's opening words from the Markdown are in the page.
    for (const block of parseMarkdown(post.body)) {
      if (block.k === 'h2' || block.k === 'h3') assert.ok(body.includes(`>${plain(block.text)}</h`), `${post.route}: heading "${block.text}"`);
      if (block.k === 'p') {
        const first = block.inline.find(x => x.t === 'text' && x.v.trim().length > 12);
        if (first) assert.ok(body.includes(plain(first.v.trim().slice(0, 40))), `${post.route}: paragraph "${first.v.slice(0, 40)}"`);
      }
    }
    assert.ok(body.length > 2000, `${post.route} has real article text (${body.length} chars)`);
    // Text only: no scripts in the copy; the head gains only the post's structured data.
    assert.ok(!/<script/i.test(body), post.route);
    assert.equal(html.match(/<script(?! type="application\/ld\+json")/g).length, index.match(/<script(?! type="application\/ld\+json")/g).length);
    // In-site links are absolute, so they work for a crawler reading the file anywhere.
    assert.ok(!/href="\//.test(body), `${post.route} has no relative links`);
  }
});

test('the blog index page lists every post with its link and summary in the HTML', () => {
  const html = pageHtml(index, allPages(root, parseMarkdown).find(p => p.route === '/blog'));
  const body = rootContent(html);
  for (const post of posts) {
    assert.ok(body.includes(`href="${SITE}${post.route}"`), post.route);
    assert.ok(body.includes(plain(post.description)), `${post.route} summary`);
  }
  // Newest first.
  const order = posts.map(p => body.indexOf(`${SITE}${p.route}"`));
  const byDate = [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)).map(p => body.indexOf(`${SITE}${p.route}"`));
  assert.deepEqual([...order].sort((a, b) => a - b), byDate);
});

test('every other public page, and the home page, carries its own copy in the HTML', async () => {
  const { homeHtml, HOME, PAGES } = await import('../seo-pages.mjs');
  const withText = allPages(root, parseMarkdown);
  const expectH1 = { '/example': 'What a test looks like', '/guide': 'Connect once. Choose each run.', '/audit': 'Agent Safety Audit', '/privacy': 'Privacy Policy' };
  for (const page of withText.filter(p => !p.route.startsWith('/blog'))) {
    const body = rootContent(pageHtml(index, page));
    assert.ok(body.includes('data-prerender="page"'), page.route);
    assert.ok(body.includes(`<h1>${expectH1[page.route]}</h1>`), `${page.route} H1`);
    assert.equal((body.match(/<h1>/g) || []).length, 1, `${page.route} has one H1`);
    assert.ok(body.length > 1200, `${page.route} has real text (${body.length})`);
    assert.ok(!/<script/i.test(body) && !/href="\//.test(body), page.route);
  }
  assert.ok(PAGES.every(p => p.route === '/blog' || p.content), 'every public page has a copy');
  const home = homeHtml(index, root, parseMarkdown);
  const body = rootContent(home);
  assert.ok(body.includes('<h1>Agents can transact. Buyers need the evidence.</h1>'));
  assert.ok(body.includes('Experiment boundaries'));
  // Home keeps the site-wide title, description and canonical.
  assert.equal(home.replace(/<div id="root">[\s\S]*<\/div>(\s*<script type="module")/, '<div id="root"></div>$1'), index);
  assert.equal(HOME.route, '/');
});

test('with JavaScript on, the plain copy is hidden at once (html.js); without it, it shows', () => {
  assert.ok(index.includes('<script>document.documentElement.classList.add("js");</script>'));
  assert.ok(index.indexOf('classList.add("js")') < index.indexOf('<div id="root">'));
  const html = pageHtml(index, allPages(root, parseMarkdown).find(p => p.route === '/audit'));
  assert.ok(html.includes('.js .sb-prerender{display:none}'));
});

test('article text is HTML-escaped; unsafe link targets never become links', () => {
  const post = { title: 'T <b>x</b>', date: '2026-12-15', body: 'Hello <script>alert(1)</script> & "q".\n\n[bad](javascript:alert(1)) [ok](/blog/x)' };
  const html = articleHtml(post, parseMarkdown);
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;q&quot;'));
  assert.ok(!html.includes('javascript:'));
  assert.ok(html.includes(`<a href="${SITE}/blog/x">ok</a>`));
  assert.ok(html.includes('<h1>T &lt;b&gt;x&lt;/b&gt;</h1>'));
  assert.ok(!blogIndexHtml([{ ...post, route: '/blog/x', slug: 'x', description: '<i>d</i>' }]).includes('<i>d</i>'));
});

test('llms.txt lists the site summary, every post (newest first) and the product pages', () => {
  const txt = llmsTxt(posts);
  assert.ok(txt.startsWith('# Chargeback OS\n\n> '));
  let last = -1;
  for (const post of [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))) {
    const at = txt.indexOf(`- [${post.title}](${SITE}${post.route}): ${post.description}`);
    assert.ok(at > last, post.route);
    last = at;
  }
  for (const route of ['/example', '/guide', '/audit']) assert.ok(txt.includes(`(${SITE}${route})`), route);
  assert.ok(!/@|mailto:/.test(txt), 'no contact details');
});

test('feed.xml is RSS 2.0 with one item per post, each with its full text', () => {
  const xml = rssXml(posts, parseMarkdown);
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
  assert.equal((xml.match(/<item>/g) || []).length, posts.length);
  for (const post of posts) {
    const item = new RegExp(`<item><title>[^<]*</title><link>${SITE}${post.route}</link>[\\s\\S]*?</item>`).exec(xml)?.[0];
    assert.ok(item, post.route);
    assert.match(item, /<pubDate>\w{3}, \d{2} \w{3} \d{4} 09:00:00 GMT<\/pubDate>/);
    assert.ok(item.includes('<content:encoded><![CDATA[<'), `${post.route} has full text`);
  }
  // A "]]>" in a post must not end the CDATA early and break the feed.
  const tricky = rssXml([{ ...posts[0], body: 'a ]]> b' }], parseMarkdown);
  assert.equal((tricky.match(/<!\[CDATA\[/g) || []).length, (tricky.match(/\]\]>/g) || []).length);
  assert.ok(tricky.includes('a ]]&gt; b'));
});

test('the build writes llms.txt, feed.xml and blog pages with their text; robots.txt lets crawlers read them', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'seo-text-'));
  mkdirSync(path.join(tmp, 'src'), { recursive: true });
  cpSync(path.join(root, 'src/content'), path.join(tmp, 'src/content'), { recursive: true });
  mkdirSync(path.join(tmp, 'dist/public'), { recursive: true });
  copyFileSync(path.join(root, 'index.html'), path.join(tmp, 'dist/public/index.html'));
  const plugin = seoPages(tmp, { parseMarkdown });
  plugin.configResolved({ root: tmp, build: { outDir: 'dist/public' } });
  plugin.closeBundle();
  const out = f => readFileSync(path.join(tmp, 'dist/public', f), 'utf8');
  assert.ok(out('llms.txt').startsWith('# Chargeback OS'));
  assert.ok(out('feed.xml').includes('<rss version="2.0"'));
  for (const post of posts) assert.ok(out(post.file).includes('data-prerender="blog-post"'), post.file);
  assert.ok(out('blog.html').includes('data-prerender="blog-index"'));
  for (const f of ['example.html', 'guide.html', 'audit.html', 'privacy.html', 'index.html']) assert.ok(out(f).includes('data-prerender="page"'), f);
  // Other pages are built from the original index.html, not from the home copy.
  assert.equal((out('audit.html').match(/data-prerender/g) || []).length, 1);
  assert.ok(!out('audit.html').includes('Agents can transact'));
  // index.html points feed readers at the feed.
  assert.ok(index.includes('<link rel="alternate" type="application/rss+xml" title="Chargeback OS blog" href="https://chargebackos.dev/feed.xml" />'));
  const robots = readFileSync(path.join(root, 'public/robots.txt'), 'utf8');
  for (const blocked of robots.matchAll(/^Disallow:\s*(\S+)/gm)) {
    for (const p of ['/blog', '/llms.txt', '/feed.xml']) assert.ok(!p.startsWith(blocked[1]), `${blocked[1]} blocks ${p}`);
  }
  assert.ok(!/User-agent:\s*(GPTBot|ClaudeBot|PerplexityBot|Google-Extended)/i.test(robots), 'AI crawlers are not singled out');
});
