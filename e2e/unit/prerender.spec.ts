// Blog pages as an AI crawler or a no-JavaScript reader sees them (seo-pages.mjs).
// The built HTML of each post carries the article text inside #root; this opens
// that HTML in Chrome with JavaScript off and checks it is readable at desktop and
// phone width. No server needed: pages are generated from the real posts.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { test, expect } from '@playwright/test';
// @ts-expect-error plain ES module without type declarations
import { allPages, pageHtml, homeHtml } from '../../artifacts/chargeback-os/seo-pages.mjs';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../artifacts/chargeback-os');
const src = readFileSync(path.join(APP, 'src/lib/mini-markdown.ts'), 'utf8');
const mod: { exports: { parseMarkdown?: unknown } } = { exports: {} };
vm.runInNewContext(ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, { module: mod, exports: mod.exports });
const index = readFileSync(path.join(APP, 'index.html'), 'utf8');
type Page = { route: string; title: string; html?: string };
const pages: Page[] = allPages(APP, mod.exports.parseMarkdown);
const ORIGIN = 'http://prerender.test';
const served = new Map<string, string>(pages.map(p => [p.route, pageHtml(index, p)]));
served.set('/', homeHtml(index, APP, mod.exports.parseMarkdown));
const sample = ['/', '/example', '/guide', '/audit', '/privacy', '/blog', '/blog/card-push-stablecoin-what-agent-can-claw-back', '/blog/mastercard-agent-probability-score'];

test.use({ javaScriptEnabled: false });

test.beforeEach(async ({ page }) => {
  await page.route(`${ORIGIN}/**`, route => {
    const body = served.get(new URL(route.request().url()).pathname);
    return body ? route.fulfill({ contentType: 'text/html', body }) : route.fulfill({ status: 404, body: '' });
  });
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 375, height: 812 }]] as const) {
  test.describe(`${name} width, JavaScript off`, () => {
    test.use({ viewport });
    for (const route of sample) {
      test(`${route} is readable: one H1, body text, no sideways scroll`, async ({ page }) => {
        await page.goto(ORIGIN + route);
        const h1 = page.getByRole('heading', { level: 1 });
        await expect(h1).toHaveCount(1);
        await expect(h1).toBeVisible();
        const main = page.locator('[data-prerender]');
        const box = (await main.boundingBox())!;
        // Column fits the screen with a gutter, and is not wider than a comfortable reading width.
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
        expect(box.width).toBeLessThanOrEqual(721);
        const padLeft = await main.evaluate(el => parseFloat(getComputedStyle(el).paddingLeft));
        expect(padLeft).toBeGreaterThanOrEqual(16);
        // Text is a readable size and the heading has room (wraps, not clipped).
        const para = route === '/blog' ? main.locator('li').first() : main.locator('p').nth(2);
        await expect(para).toBeVisible();
        const fontSize = await para.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
        expect(fontSize).toBeGreaterThanOrEqual(15);
        const h1Box = (await h1.boundingBox())!;
        expect(h1Box.width).toBeLessThanOrEqual(box.width);
        expect(h1Box.height).toBeGreaterThan(20);
        expect((await main.innerText()).length).toBeGreaterThan(route.startsWith('/blog/') ? 2500 : 900);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(1);
      });
    }
  });
}

test.describe('JavaScript on', () => {
  test.use({ javaScriptEnabled: true });
  test('the plain copy is hidden at once, so the app never flashes it', async ({ page }) => {
    for (const route of ['/', '/audit', '/blog/mastercard-agent-probability-score']) {
      await page.goto(ORIGIN + route);
      await expect(page.locator('[data-prerender]')).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.classList.contains('js'))).toBe(true);
    }
  });
});

// Blog tables on phones, JavaScript off (DES-4): stacked cards, column name above each value.
test.describe('blog tables, JavaScript off', () => {
  const route = '/blog/agent-payment-rules-tracker';
  for (const [name, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 375, height: 812 }]] as const) {
    test(`${name}: tables keep their text; on a phone rows are cards with labels and no sideways scroll`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(ORIGIN + route);
      const tables = page.locator('[data-prerender="blog-post"] table');
      await expect(tables).toHaveCount(4);
      const heads = await tables.first().locator('th').allInnerTexts();
      expect(heads).toEqual(['Rule', 'Status', 'What it means for agent disputes and refunds', 'Source']);
      const cells = tables.first().locator('tbody tr').first().locator('td');
      for (let k = 0; k < 4; k++) expect(await cells.nth(k).getAttribute('data-label')).toBe(heads[k]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      const phone = viewport.width < 600;
      const wrap = page.locator('[data-prerender="blog-post"] .sb-prerender-table').first();
      const w = await wrap.evaluate(el => ({ scroll: el.scrollWidth, client: el.clientWidth }));
      if (phone) expect(w.scroll).toBeLessThanOrEqual(w.client + 1);
      for (let k = 0; k < 4; k++) {
        const info = await cells.nth(k).evaluate(el => {
          const cs = getComputedStyle(el), before = getComputedStyle(el, '::before');
          return { display: cs.display, fontSize: parseFloat(cs.fontSize), label: before.content, labelSize: parseFloat(before.fontSize), width: el.getBoundingClientRect().width };
        });
        expect(info.fontSize).toBeGreaterThanOrEqual(15);
        if (phone) {
          expect(info.display).toBe('block');
          expect(info.label).toBe(`"${heads[k]}"`);
          expect(info.labelSize).toBeGreaterThanOrEqual(15);
          expect(info.width).toBeGreaterThanOrEqual(viewport.width - 80);
        } else {
          expect(info.display).toBe('table-cell');
        }
      }
      const link = cells.nth(3).locator('a').first();
      await expect(link).toBeVisible();
      const lb = (await link.boundingBox())!;
      expect(lb.x + lb.width).toBeLessThanOrEqual(viewport.width + 1);
    });
  }
});
