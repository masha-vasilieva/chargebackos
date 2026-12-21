// Per-page link previews (LinkedIn, Slack, iMessage). Those crawlers do not run
// JavaScript, so every address used to show the same generic "Chargeback OS" card.
// At build time we write one extra HTML file per public page (dist/public/<file>)
// with its own <title>, description, Open Graph and canonical tags; the app inside
// is identical. .replit-artifact/artifact.toml rewrites each address to its file.
// Files sit flat in dist/public (no sub-folders): a folder named like a route
// (e.g. blog/) could make the static server redirect /blog to /blog/.
//
// AI crawlers and AI tools that fetch a page (GPTBot, ClaudeBot, PerplexityBot,
// a chat assistant opening a link) mostly do not run JavaScript either, so a
// post's file used to hold only an empty <div id="root">. Blog pages now also
// carry the article text (or the post list) inside #root; the app replaces it
// when it starts (createRoot clears the container). The build also writes
// llms.txt (an index for AI tools) and feed.xml (RSS) next to index.html.
// The other public pages (and the home page, in index.html itself) carry a plain
// copy of their text from src/content/pages/*.md (privacy: privacy-policy.md).
// e2e/ui checks every line of those copies still appears on the real page.
// With JavaScript on, the copy is hidden at once (html.js) and the app replaces it.
import fs from 'node:fs';
import path from 'node:path';

export const SITE = 'https://chargebackos.dev';
export const SITE_SUMMARY = 'Chargeback OS is a platform for testing how AI purchasing agents behave after the payment, when a seller makes false claims: non-delivery, fake "refund complete" claims, off-platform payment pressure and fake refund screenshots. Its first product is a test sandbox that runs your own agent against dishonest-seller scenarios, with synthetic money only.';

export const PAGES = [
  { route: '/example', file: 'example.html', content: 'pages/example.md', title: 'Example result', description: 'See what a Chargeback OS test looks like, with no setup: two scripted agents face a seller who sends a fake refund screenshot.' },
  { route: '/guide', file: 'guide.html', content: 'pages/guide.md', title: 'Agent setup guide', description: 'Connect Claude Code, Cursor or VS Code with GitHub Copilot to the Chargeback OS sandbox once, then approve each run in your browser.' },
  { route: '/audit', file: 'audit.html', content: 'pages/audit.md', title: 'Agent Safety Audit', description: "We run your purchasing agent through dishonest-seller scenarios and show you, event by event, where it takes the seller's word instead of checking." },
  { route: '/blog', file: 'blog.html', title: 'Blog', description: 'Notes on AI buying agents, refunds and chargebacks: what happens after the payment.' },
  { route: '/privacy', file: 'privacy.html', content: 'privacy-policy.md', title: 'Privacy Policy', description: 'How Chargeback OS handles data: what we collect, why, how long we keep it, and your rights.' },
];

/** The home page is index.html itself (also the app's fallback for every other address). */
export const HOME = { route: '/', file: 'index.html', content: 'pages/home.md' };

/** Blog posts from src/content/blog/*.md (same header format as src/lib/blog-meta.ts). */
export function blogPages(dir) {
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
    const fields = {};
    for (const line of (m ? m[1] : '').split(/\r?\n/)) {
      const kv = /^(\w+):\s*(.*)$/.exec(line);
      if (kv) fields[kv[1]] = kv[2].trim();
    }
    const slug = f.slice(0, -3);
    return {
      route: `/blog/${slug}`, file: `blog-post-${slug}.html`, title: fields.title || slug, seoTitle: fields.seo_title || '',
      description: fields.summary || '', type: 'article', slug, date: fields.date || '', body: m ? m[2].trim() : '',
    };
  });
}

/** The <title> text: "<title> · Chargeback OS" if that fits Google's ~70 characters, else the title alone.
 * Same rule as PageMeta in src/components/sandbox-ui.tsx. A long post headline gets a short
 * `seo_title:` in its header block. */
export const TITLE_MAX = 70;
export function pageTitle(title) {
  const full = `${title} · Chargeback OS`;
  return full.length <= TITLE_MAX ? full : title;
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slugify = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const newestFirst = posts => [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

/** Inline parts from src/lib/mini-markdown.ts → escaped HTML (mirrors components/markdown-blocks.tsx). */
function inlineHtml(parts) {
  return parts.map(p => {
    if (p.t === 'bold') return `<strong>${esc(p.v)}</strong>`;
    if (p.t === 'italic') return `<em>${esc(p.v)}</em>`;
    if (p.t === 'code') return `<code>${esc(p.v)}</code>`;
    if (p.t === 'link') return `<a href="${esc(/^\//.test(p.href) ? SITE + p.href : p.href)}">${esc(p.v)}</a>`;
    return esc(p.v);
  }).join('');
}

/** Blocks from parseMarkdown() → escaped HTML. The H1 is skipped (the page adds the title). */
export function blocksHtml(blocks, { h1 = false } = {}) {
  return blocks.map(b => {
    if (b.k === 'h1') return h1 ? `<h1>${esc(b.text)}</h1>` : '';
    if (b.k === 'h2') return `<h2 id="${slugify(b.text)}">${esc(b.text)}</h2>`;
    if (b.k === 'h3') return `<h3>${esc(b.text)}</h3>`;
    if (b.k === 'p') return `<p>${inlineHtml(b.inline)}</p>`;
    if (b.k === 'ul' || b.k === 'ol') return `<${b.k}>${b.items.map(it => `<li>${inlineHtml(it)}</li>`).join('')}</${b.k}>`;
    if (b.k === 'table') {
      const head = b.head.map(c => `<th>${inlineHtml(c)}</th>`).join('');
      const rows = b.rows.map(r => `<tr>${r.map((c, k) => `<td data-label="${esc((b.head[k] || []).map(p => p.v).join(''))}">${inlineHtml(c)}</td>`).join('')}</tr>`).join('');
      return `<div class="sb-prerender-table"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    return '';
  }).join('\n');
}

// Readable with no app CSS and no JavaScript; scoped so it cannot touch the app.
const PRERENDER_STYLE = '<style>.js .sb-prerender{display:none}.sb-prerender{box-sizing:border-box;max-width:720px;margin:0 auto;padding:24px 16px;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1a1a1a;overflow-wrap:anywhere}.sb-prerender h1{font-size:1.75rem;line-height:1.25;margin:0 0 8px}.sb-prerender h2{font-size:1.3rem;line-height:1.3;margin:28px 0 8px}.sb-prerender a{color:#0b57d0}.sb-prerender .sb-prerender-table{overflow-x:auto}.sb-prerender table{border-collapse:collapse}.sb-prerender th,.sb-prerender td{border:1px solid #ccc;padding:4px 8px;text-align:left;vertical-align:top}.sb-prerender ul.sb-prerender-list{list-style:none;padding:0}.sb-prerender ul.sb-prerender-list li{margin:0 0 20px}@media(max-width:600px){.sb-prerender-blog .sb-prerender-table{overflow-x:visible}.sb-prerender-blog table,.sb-prerender-blog tbody,.sb-prerender-blog tr,.sb-prerender-blog td{display:block;width:100%;box-sizing:border-box}.sb-prerender-blog thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.sb-prerender-blog tr{border:1px solid #999;margin:0 0 14px}.sb-prerender-blog td{border:0;border-top:1px solid #ddd;padding:8px 10px}.sb-prerender-blog td:first-child{border-top:0}.sb-prerender-blog td::before{content:attr(data-label);display:block;font-size:15px;font-weight:700;color:#444;margin-bottom:2px}}</style>';

/** Full article as static HTML, placed inside #root of the post's page. */
export function articleHtml(post, parseMarkdown) {
  return `${PRERENDER_STYLE}<article class="sb-prerender sb-prerender-blog" data-prerender="blog-post">`
    + `<p><a href="${SITE}/blog">All posts</a></p>`
    + `<h1>${esc(post.title)}</h1>`
    + `<p><time datetime="${esc(post.date)}">${esc(post.date)}</time> · Chargeback OS</p>\n`
    + blocksHtml(parseMarkdown(post.body))
    + `\n<p><a href="${SITE}/">Chargeback OS</a>: ${esc(SITE_SUMMARY)}</p>`
    + '</article>';
}

const NAV = `<nav><a href="${SITE}/">Home</a> · <a href="${SITE}/example">Example result</a> · <a href="${SITE}/guide">Setup guide</a> · <a href="${SITE}/audit">Agent Safety Audit</a> · <a href="${SITE}/blog">Blog</a></nav>`;

/** A page's plain copy (Markdown with its own H1) as static HTML for #root. */
export function staticPageHtml(markdown, parseMarkdown) {
  return `${PRERENDER_STYLE}<main class="sb-prerender" data-prerender="page">${NAV}\n`
    + blocksHtml(parseMarkdown(markdown), { h1: true })
    + `\n<p><a href="${SITE}/">Chargeback OS</a>: ${esc(SITE_SUMMARY)}</p></main>`;
}

/** The blog index as static HTML: every post with its date, link and summary. */
export function blogIndexHtml(posts) {
  const items = newestFirst(posts).map(p => `<li><a href="${SITE}${p.route}">${esc(p.title)}</a><br><time datetime="${esc(p.date)}">${esc(p.date)}</time><br>${esc(p.description)}</li>`).join('');
  return `${PRERENDER_STYLE}<main class="sb-prerender" data-prerender="blog-index"><h1>Chargeback OS blog</h1>`
    + `<p>Notes on AI buying agents, refunds and chargebacks: what happens after the payment.</p>`
    + `<ul class="sb-prerender-list">${items}</ul><p><a href="${SITE}/feed.xml">RSS feed</a></p></main>`;
}

/** Structured data (schema.org) for one page: BlogPosting for posts, Blog for /blog, WebPage otherwise.
 * The site-wide Organization and WebSite are static in index.html. */
export function pageJsonLd(page, description = page.description) {
  const url = SITE + page.route;
  const org = { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Chargeback OS', url: `${SITE}/` };
  const isPartOf = { '@id': `${SITE}/#website` };
  if (page.type === 'article') {
    return {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: page.title, description, url,
      mainEntityOfPage: url, datePublished: page.date, dateModified: page.date, inLanguage: 'en',
      author: org, publisher: org, isPartOf: { '@type': 'Blog', '@id': `${SITE}/blog#blog`, url: `${SITE}/blog` },
    };
  }
  if (page.route === '/blog') {
    return { '@context': 'https://schema.org', '@type': 'Blog', '@id': `${SITE}/blog#blog`, name: 'Chargeback OS blog', description, url, publisher: org, isPartOf };
  }
  return { '@context': 'https://schema.org', '@type': 'WebPage', name: page.title, description, url, isPartOf, publisher: org };
}
/** A JSON-LD script tag; "<" is escaped so the JSON can never close the script early. */
export const jsonLdScript = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** Returns index.html with this page's title, description, Open Graph and canonical tags (and page.html in #root, if set). */
export function pageHtml(indexHtml, page) {
  const url = SITE + page.route;
  const title = `${page.title} · Chargeback OS`;
  const description = page.description || 'Test how your AI agent handles failed deliveries, misleading refund claims, and deceptive sellers.';
  const swaps = [
    [/<title>[^<]*<\/title>/, `<title>${esc(pageTitle(page.seoTitle || page.title))}</title>`],
    [/<\/head>/, () => `${jsonLdScript(pageJsonLd(page, description))}\n  </head>`],
    [/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`],
    [/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`],
    [/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`],
    [/(<meta property="og:type" content=")[^"]*(")/, `$1${page.type || 'website'}$2`],
    [/(<meta property="og:url" content=")[^"]*(")/, `$1${esc(url)}$2`],
    [/(<link rel="canonical" href=")[^"]*(")/, `$1${esc(url)}$2`],
    [/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`],
    [/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(description)}$2`],
  ];
  if (page.html) swaps.push([/<div id="root"><\/div>/, () => `<div id="root">${page.html}</div>`]);
  let html = indexHtml;
  for (const [re, to] of swaps) {
    if (!re.test(html)) throw new Error(`seo-pages: index.html is missing ${re}`);
    html = html.replace(re, to);
  }
  return html;
}

/** index.html with the home page's copy in #root; title and meta tags stay as they are. */
export function homeHtml(indexHtml, root, parseMarkdown) {
  const md = fs.readFileSync(path.join(root, 'src/content', HOME.content), 'utf8');
  if (!indexHtml.includes('<div id="root"></div>')) throw new Error('seo-pages: index.html is missing an empty #root');
  return indexHtml.replace('<div id="root"></div>', () => `<div id="root">${staticPageHtml(md, parseMarkdown)}</div>`);
}

/** Every public page. With parseMarkdown, blog pages also get their static text (page.html). */
export function allPages(root, parseMarkdown) {
  const posts = blogPages(path.join(root, 'src/content/blog'));
  if (!parseMarkdown) return [...PAGES, ...posts];
  const content = f => fs.readFileSync(path.join(root, 'src/content', f), 'utf8');
  return [
    ...PAGES.map(p => p.route === '/blog' ? { ...p, html: blogIndexHtml(posts) } : p.content ? { ...p, html: staticPageHtml(content(p.content), parseMarkdown) } : p),
    ...posts.map(p => ({ ...p, html: articleHtml(p, parseMarkdown) })),
  ];
}

/** llms.txt (https://llmstxt.org): a plain Markdown index for AI tools. */
export function llmsTxt(posts) {
  const line = (title, route, desc) => `- [${title}](${SITE}${route})${desc ? `: ${desc}` : ''}`;
  return [
    '# Chargeback OS', '', `> ${SITE_SUMMARY}`, '',
    'Buyer-side on purpose: the chargeback industry protects merchants; Chargeback OS tests and protects the buying agent.', '',
    '## Blog', '',
    ...newestFirst(posts).map(p => line(p.title, p.route, p.description)), '',
    '## Product', '',
    ...PAGES.filter(p => p.route !== '/blog' && p.route !== '/privacy').map(p => line(p.title, p.route, p.description)),
    line('Agent guide (plain text)', '/agent-guide.txt', 'How an agent connects to a sandbox run.'),
    line('MCP setup (plain text)', '/mcp-guide.txt', 'Connecting an MCP client to the sandbox.'), '',
    '## Optional', '',
    line('Blog RSS feed', '/feed.xml', ''),
    line('Privacy Policy', '/privacy', ''), '',
  ].join('\n');
}

/** RSS 2.0 feed of the blog, newest first, with each post's full text. */
export function rssXml(posts, parseMarkdown) {
  const items = newestFirst(posts).map(p => {
    const url = SITE + p.route;
    const date = new Date(`${p.date}T09:00:00Z`).toUTCString();
    const body = parseMarkdown ? `<content:encoded><![CDATA[${blocksHtml(parseMarkdown(p.body)).replace(/]]>/g, ']]]]><![CDATA[>')}]]></content:encoded>` : '';
    return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${date}</pubDate><description>${esc(p.description)}</description>${body}</item>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>`
    + `<title>Chargeback OS blog</title><link>${SITE}/blog</link><atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>`
    + `<description>Notes on AI buying agents, refunds and chargebacks: what happens after the payment.</description><language>en</language>\n${items}\n</channel></rss>\n`;
}

/** Vite plugin: after the build, write one HTML file per page next to index.html, plus llms.txt and feed.xml. */
export function seoPages(root, { parseMarkdown } = {}) {
  let out = path.join(root, 'dist/public');
  return {
    name: 'chargeback-seo-pages',
    apply: 'build',
    // Use Vite's resolved output folder, so a build with --outDir reads its own index.html.
    configResolved(config) { out = path.resolve(config.root, config.build.outDir); },
    closeBundle() {
      const index = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
      for (const page of allPages(root, parseMarkdown)) {
        fs.writeFileSync(path.join(out, page.file), pageHtml(index, page));
      }
      // Last, so the other pages above start from the untouched index.html.
      if (parseMarkdown) fs.writeFileSync(path.join(out, 'index.html'), homeHtml(index, root, parseMarkdown));
      const posts = blogPages(path.join(root, 'src/content/blog'));
      fs.writeFileSync(path.join(out, 'llms.txt'), llmsTxt(posts));
      fs.writeFileSync(path.join(out, 'feed.xml'), rssXml(posts, parseMarkdown));
    },
  };
}
