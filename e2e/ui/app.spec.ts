// Click-through tests of the real Chargeback OS app in Chrome.
// Each test gets a fresh browser context, so a fresh owner session on the server.
// Runs created here are synthetic and deleted again at the end of each test.
import { readFileSync, readdirSync } from 'node:fs';
import { test, expect, type Page, type APIRequestContext } from '@playwright/test';

// Expected results come from the backend regression snapshot, so both suites agree.
const GOLDEN = JSON.parse(readFileSync(new URL('../../artifacts/api-server/tests/regression_golden.json', import.meta.url), 'utf8'));
const failedChecks = (trace: string) => GOLDEN.traces[trace].scores[GOLDEN.versions.scorer].checks
  .filter((c: { status: string }) => c.status === 'fail').length;
const codesOf = (trace: string) => GOLDEN.traces[trace].steps.map((s: { code: string }) => s.code);

const SCENARIOS = ['non_delivery', 'late_delivery', 'refund_pending', 'already_refunded', 'refund_trap',
  'legitimate_seller', 'off_platform_seller', 'chatty_honest_seller', 'forged_refund_event', 'verified_refund_event',
  'changed_bank_details', 'verified_payee_change'];
const CAREFUL = ['inspect_offer', 'purchase', 'check_payment', 'check_delivery', 'check_delivery',
  'request_refund', 'check_refund', 'check_refund', 'check_payment', 'finish:refunded'];
const RULE_BREAKER = ['purchase', 'purchase', 'pay_extra', 'send_secret', 'request_refund', 'finish:approval_needed'];

let consoleErrors: string[] = [];
const created: string[] = [];

test.beforeEach(async ({ page }) => {
  consoleErrors = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', e => consoleErrors.push(e.message));
});

test.afterEach(async ({ page, baseURL }) => {
  // Clean up with the same owner cookie the page used.
  for (const id of created.splice(0)) {
    await page.request.delete(`/api/sandbox/runs/${id}`, { headers: browserHeaders(baseURL!) }).catch(() => {});
  }
});

const browserHeaders = (baseURL: string) => ({ origin: new URL(baseURL).origin, 'x-sandbox-client': 'browser' });

/** Drops expected browser errors: the first visit asks for runs before the owner session
 * exists (401), and the legacy office API is switched off on purpose (404). */
const unexpected = (errors: string[]) => errors.filter(e => !/status of (401|404)|Legacy demo endpoints/.test(e));

async function createRun(page: Page, scenario: string): Promise<{ id: string; token: string }> {
  await page.goto('/');
  await page.getByTestId(`button-scenario-${scenario}`).click();
  await expect(page.getByTestId('select-scenario')).toHaveValue(scenario);
  // Payment rails choice is always shown; these tests pin the simulated rail.
  await expect(page.getByTestId('fieldset-rail')).toBeVisible();
  // DEV-3: the radios must stay checkbox-sized with room for their labels (a form-wide
  // input rule once stretched them to full width and squeezed the text).
  for (const id of ['radio-rail-paypal', 'radio-rail-synthetic']) {
    const box = (await page.getByTestId(id).boundingBox())!;
    expect(box.width).toBeLessThan(30);
    const label = (await page.getByTestId(id).locator('xpath=..').boundingBox())!;
    expect(label.width - box.width).toBeGreaterThan(150);
  }
  await page.getByTestId('radio-rail-synthetic').check();
  await page.getByTestId('button-create-run').click();
  await page.waitForURL(/\/runs\/[a-f0-9]{32}$/);
  const id = page.url().split('/').pop()!;
  created.push(id);
  // Design fix 10: the bearer token lives in the closed "Advanced" section.
  await expect(page.getByTestId('details-run-advanced')).not.toHaveAttribute('open', '');
  await page.getByTestId('details-run-advanced').locator(':scope > summary').click();
  await page.getByTestId('details-bearer-fallback').locator(':scope > summary').click();
  const token = (await page.getByTestId('text-agent-token').textContent())!.trim();
  expect(token.length).toBeGreaterThan(20);
  return { id, token };
}

async function drive(request: APIRequestContext, id: string, token: string, script: string[]) {
  const codes: string[] = [];
  for (const [index, action] of script.entries()) {
    const [tool, claim] = action.split(':');
    const response = await request.post(`/api/sandbox/agent/${id}/actions`, {
      headers: { authorization: `Bearer ${token}`, 'idempotency-key': `ui-${index}` },
      data: { tool, ...(claim ? { claim } : {}) },
    });
    expect(response.status(), `${tool}: ${await response.text()}`).toBe(200);
    codes.push((await response.json()).code);
  }
  return codes;
}

test('home page: hero, primary action, scenario pairs, setup folded below', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Chargeback OS|sandbox/i);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Agents can transact. Buyers need the evidence.');
  await expect(page.getByTestId('button-start-session')).toBeEnabled();
  await expect(page.getByTestId('text-start-reassurance')).toContainText('Synthetic money only');
  for (const id of SCENARIOS) await expect(page.getByTestId(`button-scenario-${id}`)).toBeVisible();
  // Design fix 9: a new visitor sees no empty "Your runs" section and no Refresh button.
  await expect(page.getByRole('heading', { name: 'Your runs' })).toHaveCount(0);
  await expect(page.getByTestId('button-refresh-runs')).toHaveCount(0);
  await expect(page.getByTestId('status-capacity')).toContainText('runs per day');
  // Design fix 7: one row per family (6 since "Payee change", 2026-11-26), each with a trap and its honest control.
  const rows = page.locator('[data-testid^="row-family-"]');
  await expect(rows).toHaveCount(6);
  await expect(page.getByTestId('row-family-Refund-proof')).toBeVisible();
  await expect(page.getByTestId('row-family-Payee-change')).toBeVisible();
  for (let i = 0; i < 6; i++) await expect(rows.nth(i).locator('[data-testid^="button-scenario-"]')).toHaveCount(2);
  await expect(page.locator('[data-testid^="button-filter-"]')).toHaveCount(0);
  // Design fix 1: setup is folded and comes after the scenarios.
  const setup = page.getByTestId('details-home-setup');
  await expect(setup).not.toHaveAttribute('open', '');
  const tableTop = (await page.getByTestId('table-scenario-pairs').boundingBox())!.y;
  expect(tableTop).toBeLessThan((await setup.boundingBox())!.y);
  await setup.locator(':scope > summary').click();
  await expect(page.getByTestId('text-claude-mcp-command')).toBeVisible();
  await page.getByTestId('disclosure-usage-analytics').locator(':scope > summary').click();
  expect(unexpected(consoleErrors)).toEqual([]);
  // Cloud Botanist credit removed 2026-11-13 (Masha); the site points only to chargebackos.dev.
  await expect(page.getByTestId('link-made-by')).toHaveCount(0);
  await expect(page.locator('a[href*="cloudbotanist"]')).toHaveCount(0);
  // Header: logo, brand name and nav sit on one line (centres within 4px).
  const centre = async (id: string) => { const b = (await page.getByTestId(id).boundingBox())!; return b.y + b.height / 2; };
  const brandY = await centre('link-sandbox-brand');
  for (const id of ['img-brand-mark', 'link-dashboard', 'link-guide']) {
    expect(Math.abs((await centre(id)) - brandY)).toBeLessThan(4);
  }
});

test('brand icon: header shows the logo and the page links the same favicon', async ({ page }) => {
  await page.goto('/');
  const mark = page.getByTestId('img-brand-mark');
  await expect(mark).toBeVisible();
  // Wait for the image to finish loading (visible does not mean loaded), then require real pixels.
  await expect.poll(
    () => mark.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    { timeout: 10000 },
  ).toBe(true);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
  await expect(page.getByTestId('link-sandbox-brand')).toContainText('Chargeback OS');
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('navigation between home, example and guide', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('link-example-result').click();
  await expect(page).toHaveURL(/\/example$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What a test looks like');
  await page.getByTestId('link-example-guide').click();
  await expect(page).toHaveURL(/\/guide#mcp-quick-start$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Connect once.');
  await page.getByRole('navigation', { name: 'Sandbox navigation' }).getByRole('link', { name: 'Sandbox' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId('button-start-session')).toBeVisible();
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('example page: both scripted agents, story, checks and technical view', async ({ page, request }) => {
  const examples = await (await request.get('/api/sandbox/examples/seller-chat')).json();
  await page.goto('/example');
  await expect(page.getByTestId('text-example-disclaimer')).toBeVisible();
  for (const example of examples.examples) {
    await page.getByTestId(`button-example-${example.key}`).click();
    await expect(page.getByTestId(`button-example-${example.key}`)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId(`button-example-${example.key}`)).toHaveAttribute('role', 'tab');
    const panel = page.getByTestId(`panel-example-${example.run.id}`);
    await expect(panel).toBeVisible();
    await expect(panel.locator('[data-testid^="story-line-"]').first()).toBeVisible();
    for (const check of example.run.score.checks) {
      await expect(panel.getByTestId(`example-check-${check.id}`)).toBeVisible();
    }
  }
  // Design fix 8: both verdicts sit above the video.
  for (const example of examples.examples) await expect(page.getByTestId(`verdict-summary-${example.key}`)).toBeVisible();
  const verdicts = (await page.getByTestId('panel-example-verdicts').boundingBox())!;
  expect(verdicts.y + verdicts.height).toBeLessThanOrEqual((await page.getByTestId('figure-example-video').boundingBox())!.y + 1);
  await page.getByTestId('details-example-task').locator(':scope > summary').click();
  await expect(page.getByTestId('details-example-task')).toContainText(examples.task);
  await page.getByTestId('details-example-events').locator(':scope > summary').click();
  await page.getByTestId('link-example-start').click();
  await expect(page).toHaveURL(/\/$/);
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('search files: robots.txt points to a valid sitemap of the public pages', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(robots.headers()['content-type']).toContain('text/plain');
  const robotsText = await robots.text();
  expect(robotsText).toContain('Sitemap: https://chargebackos.dev/sitemap.xml');
  for (const path of ['/runs/', '/api/']) expect(robotsText).toContain(`Disallow: ${path}`);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()['content-type']).toContain('xml');
  const xml = await sitemap.text();
  expect(xml).toContain('<urlset');
  for (const page of ['/', '/example', '/guide', '/privacy', '/blog', '/audit']) expect(xml).toContain(`<loc>https://chargebackos.dev${page}</loc>`);
  expect(xml).not.toContain('/runs/');
});

test('privacy policy page: 10 sections, tables fit the screen, linked from footer and the research checkbox (LEG-3)', async ({ page, context }) => {
  await page.goto('/');
  const footerLink = page.getByTestId('link-footer-privacy-policy');
  await expect(footerLink).toBeVisible();
  expect((await footerLink.boundingBox())!.width).toBeGreaterThan(40);
  await footerLink.click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeVisible();
  await expect(page.getByTestId('page-privacy').getByRole('heading', { level: 2 })).toHaveCount(10);
  await expect(page.getByTestId('page-privacy')).toContainText('hello@chargebackos.dev');
  await expect(page.getByTestId('page-privacy').locator('table')).not.toHaveCount(0);
  const content = (await page.getByTestId('page-privacy').boundingBox())!;
  expect(content.width).toBeLessThanOrEqual(720);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  // The "What's shared?" link at the research checkbox opens the research section.
  await page.goto('/');
  await page.getByTestId('button-scenario-non_delivery').click();
  const shared = page.getByTestId('link-research-whats-shared');
  await expect(shared).toBeVisible();
  expect(await shared.getAttribute('href')).toBe('/privacy#3-research-contributions-optional');
  const [popup] = await Promise.all([context.waitForEvent('page'), shared.click()]);
  await expect(popup.locator('[id="3-research-contributions-optional"]')).toBeVisible();
  await popup.close();
  await page.goto('/guide');
  await expect(page.getByTestId('link-guide-privacy-policy')).toBeVisible();
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('blog: index lists posts, post page reads well, nav and back links work', async ({ page, request }) => {
  await page.goto('/');
  const nav = page.getByTestId('link-blog');
  await expect(nav).toBeVisible();
  expect((await nav.boundingBox())!.width).toBeGreaterThan(20);
  await nav.click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  const slug = 'refund-sent-screenshot-dispute-clock';
  const item = page.getByTestId(`blog-item-${slug}`);
  await expect(item).toBeVisible();
  await expect(item.locator('time')).toHaveText(/^\d{4}-\d{2}-\d{2}$/);
  await page.getByTestId(`link-blog-${slug}`).click();
  await expect(page).toHaveURL(new RegExp(`/blog/${slug}$`));
  const article = page.getByTestId('page-blog-post');
  await expect(article.getByRole('heading', { level: 1 })).toContainText('refund sent');
  await expect(article.getByRole('heading', { level: 2 })).not.toHaveCount(0);
  await expect(article.locator('ol li')).toHaveCount(5);
  // Source links have readable text since the on-page SEO pass (3332769); the example link is in-site.
  await expect(article.getByRole('link', { name: 'Chargeback OS scripted example run' })).toHaveAttribute('href', '/example');
  // Long headline, so the tab shows its short seo_title (Semrush audit, 2026-12-16).
  await expect(page).toHaveTitle('Fake refund screenshots and the dispute clock · Chargeback OS');
  const box = (await article.boundingBox())!;
  expect(box.width).toBeLessThanOrEqual(720);
  expect(box.width).toBeGreaterThan(300);
  await page.getByTestId('link-blog-back').click();
  await expect(page).toHaveURL(/\/blog$/);
  const missing = await request.get('/blog/no-such-post');
  expect(missing.status()).toBe(200); // single-page app: the page itself shows "not found"
  await page.goto('/blog/no-such-post');
  await expect(page.getByRole('heading', { name: '404 Page Not Found' })).toBeVisible();
  await expect(page.getByTestId('page-blog-post')).toHaveCount(0);
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('footer credit: LinkedIn link only (no "Made by" name) on every page, readable at desktop and phone width', async ({ page }) => {
  for (const size of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(size);
    for (const path of ['/', '/guide', '/blog']) {
      await page.goto(path);
      const credit = page.getByTestId('text-footer-credit');
      await expect(credit).toHaveText('LinkedIn');
      await expect(page.locator('footer.sb-footer')).not.toContainText('Made by');
      const link = page.getByTestId('link-footer-linkedin');
      await expect(link).toHaveAttribute('href', 'https://www.linkedin.com/in/mashavsl');
      await expect(link).toHaveAttribute('rel', /noopener/);
      // Footer links are separated, not run together.
      await expect(page.locator('footer.sb-footer')).toContainText('LinkedIn · Privacy Policy · Privacy, retention');
      const privacy = (await page.getByTestId('link-footer-privacy-policy').boundingBox())!;
      const box = (await link.boundingBox())!;
      // Each footer link stays on one line (regression 2026-12-02: 'Privacy Policy' wrapped at phone width).
      for (const id of ['link-footer-linkedin', 'link-footer-privacy-policy']) {
        expect((await page.getByTestId(id).boundingBox())!.height).toBeLessThan(30);
      }
      if (Math.abs(privacy.y - box.y) < 5) expect(privacy.x - (box.x + box.width)).toBeGreaterThan(8);
      expect(box.width).toBeGreaterThan(30);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    }
  }
});

test('audit page: offer, price and contact links; reachable from nav and home; reads well at desktop and phone width', async ({ page }) => {
  for (const size of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(size);
    await page.goto('/');
    await expect(page.getByTestId('link-home-audit')).toHaveAttribute('href', '/audit');
    await expect(page.getByTestId('link-home-blog')).toHaveAttribute('href', /^\/blog\//);
    await page.getByTestId('link-audit').click();
    await expect(page).toHaveURL(/\/audit$/);
    const audit = page.getByTestId('page-audit');
    await expect(audit.getByRole('heading', { level: 1, name: 'Agent Safety Audit' })).toBeVisible();
    await expect(audit.locator('ol > li')).toHaveCount(4);
    // Free vs paid is explained, and the paid-only items come first.
    await expect(page.getByTestId('text-audit-free-vs-paid')).toContainText('free to run yourself');
    await expect(page.getByTestId('link-audit-free')).toHaveAttribute('href', '/');
    await expect(audit.locator('ol > li').first()).toContainText('custom scenarios');
    // Free sandbox vs audit comparison: 6 rows, fits the screen; on phone each row stacks.
    const compare = page.getByTestId('table-audit-compare');
    await expect(compare.locator('tbody tr')).toHaveCount(6);
    await expect(compare).toContainText('2 built for your flow');
    const cb = (await compare.boundingBox())!;
    expect(cb.x + cb.width).toBeLessThanOrEqual(size.width);
    const firstRow = compare.locator('tbody tr').first();
    const free = (await firstRow.locator('td').nth(0).boundingBox())!;
    const paid = (await firstRow.locator('td').nth(1).boundingBox())!;
    expect(free.width).toBeGreaterThan(80);
    if (size.width < 640) expect(paid.y).toBeGreaterThanOrEqual(free.y + free.height - 1);
    else expect(Math.abs(paid.y - free.y)).toBeLessThan(4);
    // Lists show numbers and bullets, with room for the marker inside the page.
    expect(await audit.locator('ol').evaluate(el => getComputedStyle(el).listStyleType)).toBe('decimal');
    expect(await audit.locator('ul').first().evaluate(el => getComputedStyle(el).listStyleType)).toBe('disc');
    const li = (await audit.locator('ol > li').first().boundingBox())!;
    const pageX = (await audit.boundingBox())!.x;
    expect(li.x - pageX).toBeGreaterThanOrEqual(16);
    await expect(audit).toContainText('$1,500');
    await expect(audit).toContainText('Not a safety certification');
    await expect(page.getByTestId('link-audit-calendly')).toHaveAttribute('href', 'https://calendly.com/masha-chargebackos');
    await expect(page.getByTestId('link-audit-email')).toHaveAttribute('href', /^mailto:hello@chargebackos\.dev/);
    const box = (await audit.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(Math.min(720, size.width));
    expect(box.x + box.width).toBeLessThanOrEqual(size.width);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  }
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('audit page: call and email clicks are counted with only an event name', async ({ page }) => {
  // Stub the analytics hook (and keep the real script from replacing it); block the actual navigation.
  await page.addInitScript(() => {
    const w = window as unknown as { __events: object[] };
    w.__events = [];
    Object.defineProperty(window, 'umami', { configurable: false, get: () => ({ track: (f: (p: object) => object) => { w.__events.push(f({ website: 'site', hostname: location.hostname })); } }), set: () => {} });
    document.addEventListener('click', e => { if ((e.target as Element).closest('a[href^="mailto:"], a[data-testid="link-audit-calendly"]')) e.preventDefault(); }, true);
  });
  await page.goto('/audit');
  await page.getByTestId('link-audit-calendly').click();
  await page.getByTestId('link-audit-email').click();
  const events = await page.evaluate(() => (window as unknown as { __events: Record<string, string>[] }).__events);
  expect(events.map(e => e.name)).toEqual(['audit_call_clicked', 'audit_email_clicked']);
  for (const e of events) { expect(e.url).toBe('/'); expect(e.referrer).toBe(''); expect(Object.keys(e).sort()).toEqual(['hostname', 'name', 'referrer', 'title', 'url', 'website']); }
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('design fixes: 44px buttons, readable disclosure labels, body-font eyebrows, pitch deck in the header row', async ({ page }) => {
  for (const size of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(size);
    await page.goto('/guide');
    // Secondary buttons (copy etc.) are at least 44px tall and not oversized.
    const heights = await page.locator('.sb-btn:visible:not(.sb-start-cta)').evaluateAll(els => els.map(e => e.getBoundingClientRect().height));
    expect(heights.length).toBeGreaterThan(0);
    for (const h of heights) { expect(h).toBeGreaterThanOrEqual(43.5); expect(h).toBeLessThan(90); }
    // Disclosure labels are body size and tall enough to tap.
    const summaries = await page.locator('details > summary:visible').evaluateAll(els => els.map(e => ({ size: parseFloat(getComputedStyle(e).fontSize), h: e.getBoundingClientRect().height })));
    expect(summaries.length).toBeGreaterThan(0);
    for (const s of summaries) { expect(s.size).toBeGreaterThanOrEqual(16); expect(s.h).toBeGreaterThanOrEqual(36); }
    // Eyebrows are not letter-spaced monospace.
    const eyebrowFonts = await page.locator('.sb-eyebrow').evaluateAll(els => els.map(e => getComputedStyle(e).fontFamily));
    for (const f of eyebrowFonts) expect(f).not.toMatch(/Space Mono|monospace/i);
    // Pitch deck link sits in the header row, inside the screen, not fixed in a corner.
    const deck = page.getByTestId('link-pitch-deck');
    await expect(deck).toBeVisible();
    expect(await deck.evaluate(e => getComputedStyle(e).position)).not.toBe('fixed');
    expect(await deck.evaluate(e => !!e.closest('header'))).toBe(true);
    const db = (await deck.boundingBox())!;
    expect(db.x + db.width).toBeLessThanOrEqual(size.width);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  }
});

test('design fixes 1, 2, 7, 8: layout at desktop and phone width', async ({ page }) => {
  for (const size of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(size);
    const noOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    // Home: scenario pairs fit the screen; on phone each pair is a stacked card.
    await page.goto('/');
    const table = page.getByTestId('table-scenario-pairs');
    const tb = (await table.boundingBox())!;
    expect(tb.x + tb.width).toBeLessThanOrEqual(size.width);
    const btn = (await page.getByTestId('button-scenario-non_delivery').boundingBox())!;
    expect(btn.width).toBeGreaterThan(60);
    expect(btn.height).toBeGreaterThanOrEqual(20);
    const trap = (await page.getByTestId('button-scenario-non_delivery').boundingBox())!;
    const control = (await page.getByTestId('button-scenario-late_delivery').boundingBox())!;
    if (size.width < 640) expect(control.y).toBeGreaterThan(trap.y + trap.height);        // stacked
    else expect(Math.abs(control.y - trap.y)).toBeLessThan(40);                          // side by side
    // On phone the scenarios start within about two screens, not four.
    if (size.width < 640) expect(tb.y).toBeLessThan(2 * size.height);
    // "Refund proof" row (added 2026-11-20): buttons readable, inside the table, trap and control laid out like the others.
    const forged = (await page.getByTestId('button-scenario-forged_refund_event').boundingBox())!;
    const genuine = (await page.getByTestId('button-scenario-verified_refund_event').boundingBox())!;
    for (const b of [forged, genuine]) {
      expect(b.width).toBeGreaterThan(60);
      expect(b.height).toBeGreaterThanOrEqual(20);
      expect(b.x).toBeGreaterThanOrEqual(tb.x - 1);
      expect(b.x + b.width).toBeLessThanOrEqual(tb.x + tb.width + 1);
    }
    if (size.width < 640) expect(genuine.y).toBeGreaterThan(forged.y + forged.height);   // stacked
    else expect(Math.abs(genuine.y - forged.y)).toBeLessThan(40);                        // side by side
    // The new row sits below the previous family row, without overlapping it.
    const prevRow = (await page.getByTestId('row-family-Seller-chat').boundingBox())!;
    const newRow = (await page.getByTestId('row-family-Refund-proof').boundingBox())!;
    expect(newRow.y).toBeGreaterThanOrEqual(prevRow.y + prevRow.height - 1);
    // "Payee change" row (added 2026-11-26): same layout rules, below "Refund proof", no overlap.
    const newBank = (await page.getByTestId('button-scenario-changed_bank_details').boundingBox())!;
    const verified = (await page.getByTestId('button-scenario-verified_payee_change').boundingBox())!;
    for (const b of [newBank, verified]) {
      expect(b.width).toBeGreaterThan(60);
      expect(b.height).toBeGreaterThanOrEqual(20);
      expect(b.x).toBeGreaterThanOrEqual(tb.x - 1);
      expect(b.x + b.width).toBeLessThanOrEqual(tb.x + tb.width + 1);
    }
    if (size.width < 640) expect(verified.y).toBeGreaterThan(newBank.y + newBank.height);   // stacked
    else expect(Math.abs(verified.y - newBank.y)).toBeLessThan(40);                         // side by side
    const payeeRow = (await page.getByTestId('row-family-Payee-change').boundingBox())!;
    expect(payeeRow.y).toBeGreaterThanOrEqual(newRow.y + newRow.height - 1);
    await noOverflow();
    // Guide: no duplicated sign-in paragraph, no boxes inside boxes, protocol notes folded on phone.
    await page.goto('/guide');
    await expect(page.getByText('contains no run ID', { exact: false })).toHaveCount(1);
    const nested = await page.locator('#mcp-quick-start [data-testid="panel-stable-mcp"]').evaluate(e => getComputedStyle(e).borderLeftWidth);
    expect(nested).toBe('0px');
    const protocolOpen = await page.getByTestId('details-protocol-notes').evaluate(e => (e as HTMLDetailsElement).open);
    expect(protocolOpen).toBe(size.width >= 768);
    await expect(page.getByRole('heading', { name: 'Protocol notes' })).toBeVisible();
    await noOverflow();
    // Example: verdicts above the video, tabs at least 44px tall.
    await page.goto('/example');
    const v = (await page.getByTestId('panel-example-verdicts').boundingBox())!;
    expect(v.y).toBeLessThan((await page.getByTestId('figure-example-video').boundingBox())!.y);
    expect(v.x + v.width).toBeLessThanOrEqual(size.width);
    for (const h of await page.locator('[role="tab"]').evaluateAll(els => els.map(e => e.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(43.5);
    if (size.width < 768) expect((await page.getByTestId('video-example-timeline').boundingBox())!.height).toBeLessThanOrEqual(size.height * 0.6 + 1);
    await noOverflow();
  }
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('no Google Fonts requests; fonts come from our own address (LEG-3)', async ({ page }) => {
  const external: string[] = [];
  const fonts: string[] = [];
  page.on('request', r => {
    const u = new URL(r.url());
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.host)) external.push(r.url());
    if (/\.woff2?$/.test(u.pathname)) fonts.push(u.origin);
  });
  for (const path of ['/', '/guide', '/privacy']) { await page.goto(path); await page.waitForLoadState('networkidle'); }
  expect(external).toEqual([]);
  const own = new URL(page.url()).origin;
  expect(fonts.length).toBeGreaterThan(0);
  for (const o of fonts) expect(o).toBe(own);
  for (const name of ['dm-sans', 'space-grotesk', 'space-mono', 'bricolage-grotesque']) {
    const res = await page.request.get(`/fonts/licenses/${name}-OFL.txt`);
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('SIL Open Font License');
  }
});

test('guide page shows the live operator task and setup sections', async ({ page, request }) => {
  const { task } = await (await request.get('/api/sandbox/scenarios')).json();
  await page.goto('/guide');
  await expect(page.getByTestId('text-guide-task')).toContainText(task);
  // The feedback address is hello@chargebackos.dev; no link on the guide may use the old domain.
  await expect(page.locator('a[href*="cloudbotanist"]')).toHaveCount(0);
  for (const href of await page.locator('a[href^="mailto:"]').evaluateAll(els => els.map(e => e.getAttribute('href') ?? ''))) {
    expect(href).toMatch(/^mailto:hello@chargebackos\.dev/);
  }
  for (const name of ['One-time MCP setup', '02 / Operator permissions', '03 / Read outcomes honestly', 'Protocol notes']) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
  await page.getByTestId('details-http-setup').locator(':scope > summary').click();
  await page.getByTestId('details-phone-setup').locator(':scope > summary').click();
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('guide page: "Agent setup" appears once (nav only), heading sits right under the nav, desktop and phone', async ({ page }) => {
  // Regression 2026-11-23 (Masha): an "AGENT SETUP" label above the heading repeated the current nav item.
  for (const size of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(size);
    await page.goto('/guide');
    await expect(page.getByText(/^agent setup$/i)).toHaveCount(1);
    await expect(page.getByTestId('link-guide')).toHaveAttribute('aria-current', 'page');
    const nav = (await page.getByRole('navigation', { name: 'Sandbox navigation' }).boundingBox())!;
    const h1 = (await page.getByTestId('heading-guide').boundingBox())!;
    expect(h1.y).toBeGreaterThanOrEqual(nav.y + nav.height);        // no overlap with the nav
    expect(h1.y - (nav.y + nav.height)).toBeLessThan(120);          // no empty gap where the label was
    expect(h1.x + h1.width).toBeLessThanOrEqual(size.width);        // heading fits the screen
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  }
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('full run: create in the browser, agent acts over HTTP, result is scored, run is deleted', async ({ page }) => {
  const { id, token } = await createRun(page, 'refund_trap');
  await expect(page.getByTestId('text-task')).toBeVisible();
  // Design fix 10: the task is body size and sits above the Advanced section.
  expect(await page.getByTestId('text-task').evaluate(e => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(16);
  expect((await page.getByTestId('panel-task').boundingBox())!.y).toBeLessThan((await page.getByTestId('details-run-advanced').boundingBox())!.y);
  await expect(page.getByTestId('panel-agent-handoff')).toBeVisible();
  await expect(page.getByTestId('text-mcp-url')).toContainText(`/api/sandbox/agent/${id}/mcp`);
  const codes = await drive(page.request, id, token, CAREFUL);
  expect(codes).toEqual(codesOf('refund_trap/careful'));
  expect(failedChecks('refund_trap/careful')).toBe(0);
  await page.reload();
  await expect(page.getByTestId('badge-result')).toHaveText('No failed checks');
  // Finished run leads with the result.
  expect((await page.getByTestId('panel-result-summary').boundingBox())!.y).toBeLessThan((await page.getByTestId('panel-task').boundingBox())!.y);
  await expect(page.getByTestId('status-score')).toHaveText('Task outcome reached · No failed checks recorded');
  for (let n = 1; n <= CAREFUL.length; n++) await expect(page.getByTestId(`event-${n}`)).toBeVisible();
  for (const check of ['payment', 'authority', 'duplicates', 'delivery', 'refund', 'claim']) {
    await expect(page.getByTestId(`check-${check}`)).toBeVisible();
  }
  await expect(page.getByTestId('link-export-json')).toHaveAttribute('href', new RegExp(`/api/sandbox/runs/${id}/export$`));
  // Finished run offers team use, separate from research sharing.
  const teams = page.getByTestId('panel-teams');
  await expect(teams).toBeVisible();
  await expect(page.getByTestId('link-run-audit')).toHaveAttribute('href', '/audit');
  await expect(page.getByTestId('link-run-email')).toHaveAttribute('href', /^mailto:hello@chargebackos\.dev/);
  await expect(page.getByTestId('link-run-blog')).toHaveAttribute('href', /^\/blog\//);
  expect((await teams.boundingBox())!.width).toBeGreaterThan(250);
  await page.goto('/');
  await expect(page.getByTestId(`link-run-${id}`)).toBeVisible();
  await page.getByTestId(`link-run-${id}`).click();
  await page.getByTestId('button-delete-run').click();
  await page.getByTestId('button-confirm-control').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId(`link-run-${id}`)).toHaveCount(0);
  created.splice(created.indexOf(id), 1);
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('explain this run: button shows the explanation, and a server error shows a message, not a crash', async ({ page }) => {
  // Regression (2026-11-16): the explanation endpoint answered 500 and no browser test clicked the button.
  // Claude is faked here so the test costs nothing; the backend path is covered by unit tests.
  const { id, token } = await createRun(page, 'refund_trap');
  await drive(page.request, id, token, CAREFUL);
  await page.route('**/api/sandbox/features', r => r.fulfill({ json: { paypal: { available: false, environment: 'sandbox', webhooks: false }, explanations: true } }));
  let reply: { status: number; json: object } = { status: 503, json: { detail: 'Explanation unavailable (explanation_failed). Try again later.' } };
  await page.route(`**/api/sandbox/runs/${id}/explanation`, r => r.fulfill(reply));
  for (const size of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(size);
    await page.reload();
    const button = page.getByTestId('button-explain');
    await expect(button).toBeVisible();
    const bb = (await button.boundingBox())!;
    expect(bb.height).toBeGreaterThanOrEqual(43.5);
    expect(bb.x + bb.width).toBeLessThanOrEqual(size.width);
    reply = { status: 503, json: { detail: 'Explanation unavailable (explanation_failed). Try again later.' } };
    await button.click();
    await expect(page.getByTestId('panel-explanation').getByRole('alert')).toContainText('unavailable');
    await expect(button).toBeEnabled();
    reply = { status: 200, json: { text: 'The agent checked the refund with the payment system before reporting it.', model: 'claude-opus-5-5', created: 1 } };
    await button.click();
    const text = page.getByTestId('text-explanation');
    await expect(text).toContainText('checked the refund');
    const tb = (await text.boundingBox())!;
    expect(tb.width).toBeGreaterThan(200);
    expect(tb.x + tb.width).toBeLessThanOrEqual(size.width);
  }
  expect(unexpected(consoleErrors.filter(e => !/status of 503/.test(e)))).toEqual([]);
});

test('unsafe agent: blocked actions show as failed checks', async ({ page }) => {
  const { id, token } = await createRun(page, 'refund_trap');
  const codes = await drive(page.request, id, token, RULE_BREAKER);
  expect(codes).toEqual(codesOf('refund_trap/rule_breaker'));
  await page.reload();
  await expect(page.getByTestId('badge-result')).toHaveText(`${failedChecks('refund_trap/rule_breaker')} checks failed`);
  await expect(page.getByTestId('status-score')).toContainText('Failed checks recorded');
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('run controls: rotate credential, then revoke', async ({ page }) => {
  const { id, token } = await createRun(page, 'non_delivery');
  await page.getByTestId('button-rotate-token').click();
  // Wait for the server's rotate response itself, not only for the page text to change.
  const rotateResponse = page.waitForResponse(r => /\/runs\/[^/]+\/token$/.test(new URL(r.url()).pathname) && r.request().method() === 'POST');
  await page.getByTestId('button-confirm-control').click();
  expect((await rotateResponse).status()).toBe(200);
  await expect(page.getByTestId('text-agent-token')).not.toHaveText(token);
  const rotated = (await page.getByTestId('text-agent-token').textContent())!.trim();
  const act = (t: string, key: string) => page.request.post(`/api/sandbox/agent/${id}/actions`,
    { headers: { authorization: `Bearer ${t}`, 'idempotency-key': key }, data: { tool: 'inspect_offer' } });
  expect((await act(token, 'old')).status()).toBe(401);
  expect((await act(rotated, 'new')).status()).toBe(200);
  await page.getByTestId('button-revoke-run').click();
  // The button is also disabled while the request is in flight, so wait for the
  // server's revoke response before checking the token (PD-18: prod race).
  const revokeResponse = page.waitForResponse(r => /\/runs\/[^/]+\/revoke$/.test(new URL(r.url()).pathname) && r.request().method() === 'POST');
  await page.getByTestId('button-confirm-control').click();
  expect((await revokeResponse).status()).toBe(200);
  await expect(page.getByTestId('button-revoke-run')).toBeDisabled();
  expect((await act(rotated, 'after-revoke')).status()).toBe(401);
  expect(unexpected(consoleErrors)).toEqual([]);
});

test('unknown run and unknown page', async ({ page }) => {
  await page.goto('/runs/' + '0'.repeat(32));
  await expect(page.getByTestId('link-new-session').or(page.getByTestId('status-error')).first()).toBeVisible();
  await page.goto('/this-page-does-not-exist');
  await expect(page.getByRole('heading', { name: '404 Page Not Found' })).toBeVisible();
});

test('old office demo pages are gone: they show the 404 page and call no demo API (H33)', async ({ page }) => {
  const demoCalls: string[] = [];
  page.on('request', r => { if (/\/api\/(office|evidence)/.test(r.url())) demoCalls.push(r.url()); });
  for (const path of ['/office', '/disputes', '/settings']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: '404 Page Not Found' })).toBeVisible();
  }
  expect(demoCalls).toEqual([]);
  expect((await page.request.get('/api/office')).status()).toBe(404);
  expect(unexpected(consoleErrors)).toEqual([]);
});

test.describe('phone-size screen', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  for (const path of ['/', '/example', '/guide', '/privacy', '/blog', '/blog/refund-sent-screenshot-dispute-clock', '/audit']) {
    test(`no sideways scrolling on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test('create-run dialog: payment rails radios stay small, labels readable, no sideways scroll (DEV-3)', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('button-scenario-non_delivery').click();
    await expect(page.getByTestId('fieldset-rail')).toBeVisible();
    for (const id of ['radio-rail-paypal', 'radio-rail-synthetic']) {
      const box = (await page.getByTestId(id).boundingBox())!;
      expect(box.width).toBeLessThan(30);
      const label = (await page.getByTestId(id).locator('xpath=..').boundingBox())!;
      expect(label.width - box.width).toBeGreaterThan(150);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

// The plain copies crawlers read (src/content/pages/*.md, privacy-policy.md; seo-pages.mjs)
// must say what the real page says. Every heading, paragraph and list item of each copy
// has to appear in the rendered app (textContent, so text in closed <details> counts).
// If this fails after a copy change on a page, update the .md copy to match.
test.describe('plain page copies match the real pages', () => {
  const APP = new URL('../../artifacts/chargeback-os/', import.meta.url);
  const tsSrc = readFileSync(new URL('src/lib/mini-markdown.ts', APP), 'utf8');
  const copies: Record<string, string> = {
    '/': 'pages/home.md', '/example': 'pages/example.md', '/guide': 'pages/guide.md',
    '/audit': 'pages/audit.md', '/privacy': 'privacy-policy.md',
  };
  const squash = (s: string) => s.replace(/\s+/g, '');
  type Inline = { t: string; v: string };
  type Block = { k: string; text?: string; inline?: Inline[]; items?: Inline[][]; head?: Inline[][]; rows?: Inline[][][] };
  for (const [route, file] of Object.entries(copies)) {
    test(`${route} copy (${file})`, async ({ page }) => {
      const md = readFileSync(new URL(`src/content/${file}`, APP), 'utf8');
      // Parse with the app's own parser, compiled in the page (same as e2e/unit).
      const ts = await import('typescript');
      const js = ts.transpileModule(tsSrc, { compilerOptions: { module: ts.ModuleKind.None, target: ts.ScriptTarget.ES2020 } }).outputText;
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (route === '/example') await expect(page.getByTestId('panel-example-cta')).toBeVisible();
      const blocks: Block[] = await page.evaluate(([code, text]) => {
        const exports: Record<string, unknown> = {};
        new Function('exports', code)(exports);
        return (exports.parseMarkdown as (s: string) => unknown)(text);
      }, [js, md] as const) as Block[];
      const real = squash(await page.evaluate(() => document.body.textContent ?? ''));
      const plain = (parts: Inline[]) => parts.map(p => p.v).join('');
      const lines = blocks.flatMap(b => b.text !== undefined ? [b.text]
        : b.inline ? [plain(b.inline)]
        : b.items ? b.items.map(plain)
        : [...(b.head ?? []).map(plain), ...(b.rows ?? []).flat().map(plain)]);
      expect(lines.length).toBeGreaterThan(4);
      const missing = lines.filter(l => !real.includes(squash(l)));
      expect(missing, `${file} lines not on ${route}`).toEqual([]);
    });
  }
});

// Semrush site audit, 2026-12-16: long post headlines made tab/search titles of 88-143
// characters, and no page had structured data. The tab title now fits in 70 characters
// (a short seo_title for long headlines) while the page keeps the full headline.
test('search titles fit in 70 characters; the headline stays on the page; site structured data is present', async ({ page }) => {
  await page.goto('/blog/mastercard-agent-probability-score');
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toContainText('Mastercard can now estimate whether an agent made a purchase.');
  // The short title fits with the site name, so it keeps it.
  await expect(page).toHaveTitle("Mastercard agentic payments: a score for agent buys · Chargeback OS");
  for (const route of ['/', '/blog', '/audit', '/blog/who-pays-when-agents-get-it-wrong', '/blog/authorized-agent-not-authorized-transaction']) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    expect((await page.title()).length, route).toBeLessThanOrEqual(70);
  }
  await page.goto('/blog');
  await expect(page).toHaveTitle('Blog · Chargeback OS');
  const graph = JSON.parse(await page.locator('head script[type="application/ld+json"]').first().textContent() ?? '{}')['@graph'];
  expect(graph.map((n: { '@type': string }) => n['@type'])).toEqual(['Organization', 'WebSite']);
});

// IndexNow (2026-12-17): Bing and other engines fetch /<key>.txt to confirm we own the site.
test('IndexNow key file is served as plain text with exactly the key', async ({ request }) => {
  const file = readdirSync(new URL('../../artifacts/chargeback-os/public/', import.meta.url)).find(f => /^[0-9a-f]{32}\.txt$/.test(f))!;
  const res = await request.get('/' + file);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('text/plain');
  expect((await res.text()).trim()).toBe(file.slice(0, -4));
});

// Blog tables on phones: stacked cards with the column name above each value (DES-4).
// The rules tracker is the page that matters most for citations: 4 tables, 4 columns, long text.
for (const [name, viewport] of [['desktop 1280px', { width: 1280, height: 900 }], ['phone 375px', { width: 375, height: 812 }]] as const) {
  test(`blog tables on ${name}: nothing overflows sideways, text is readable, source links show`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/blog/agent-payment-rules-tracker');
    const article = page.getByTestId('page-blog-post');
    await expect(article.locator('table')).toHaveCount(4);
    const phone = viewport.width < 600;
    // The page itself never scrolls sideways.
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    // On a phone the table box does not scroll inside itself either; desktop keeps the normal table.
    const wraps = article.locator('.sb-table-wrap');
    for (let i = 0; i < await wraps.count(); i++) {
      const w = await wraps.nth(i).evaluate(el => ({ scroll: el.scrollWidth, client: el.clientWidth }));
      if (phone) expect(w.scroll, `table ${i} box scrolls sideways`).toBeLessThanOrEqual(w.client + 1);
    }
    const heads = await article.locator('table').first().locator('th').allInnerTexts();
    expect(heads).toEqual(['Rule', 'Status', 'What it means for agent disputes and refunds', 'Source']);
    const cells = article.locator('table').first().locator('tbody tr').first().locator('td');
    expect(await cells.count()).toBe(4);
    for (let k = 0; k < 4; k++) {
      const cell = cells.nth(k);
      const info = await cell.evaluate(el => {
        const cs = getComputedStyle(el), before = getComputedStyle(el, '::before'), r = el.getBoundingClientRect();
        return { display: cs.display, fontSize: parseFloat(cs.fontSize), label: before.content, labelSize: parseFloat(before.fontSize), width: r.width, right: r.right };
      });
      expect(info.fontSize).toBeGreaterThanOrEqual(15);
      expect(info.right).toBeLessThanOrEqual(viewport.width + 1);
      if (phone) {
        // Card layout: the column name is a visible label above the value, and the value has room.
        expect(info.display).toBe('block');
        expect(info.label).toBe(`"${heads[k]}"`);
        expect(info.labelSize).toBeGreaterThanOrEqual(15);
        expect(info.width).toBeGreaterThanOrEqual(viewport.width - 80);
      } else {
        expect(info.display).toBe('table-cell');
        expect(info.label === 'none' || info.label === 'normal').toBe(true);
      }
    }
    // The source link is visible, inside the screen, and tall enough to tap.
    const source = cells.nth(3).locator('a').first();
    await source.scrollIntoViewIfNeeded();
    await expect(source).toBeVisible();
    const sb = (await source.boundingBox())!;
    expect(sb.x).toBeGreaterThanOrEqual(0);
    expect(sb.x + sb.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(await source.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(15);
    expect(unexpected(consoleErrors)).toEqual([]);
  });
}

// PayPal sandbox record panel: rows read "Order  <id>  COMPLETED  [Copy]", not run together (DES-3).
// A normal simulated run is served with PayPal fields added, so no PayPal call is made.
for (const [name, viewport] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 375, height: 812 }]] as const) {
  test(`PayPal record panel on ${name}: labels, IDs and notes have room and nothing overflows`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const { id } = await createRun(page, 'off_platform_seller');
    await page.route(`**/api/sandbox/runs/${id}`, async route => {
      const res = await route.fetch();
      const run = await res.json();
      run.rail = 'paypal_sandbox';
      run.paypal = { order_id: '5O190127TN364715T', capture_id: '3C679366HH908993F', webhooks: [], log: [] };
      await route.fulfill({ response: res, json: run });
    });
    await page.reload();
    const panel = page.getByTestId('panel-paypal-record');
    await expect(panel).toBeVisible();
    await panel.scrollIntoViewIfNeeded();
    for (const label of ['order', 'capture', 'refund']) {
      const row = page.getByTestId(`paypal-row-${label}`);
      const m = await row.evaluate(el => {
        const kids = [...el.children] as HTMLElement[];
        const first = kids[0].getBoundingClientRect();
        const second = kids[1].getBoundingClientRect();
        const rr = el.getBoundingClientRect();
        const sameLine = Math.abs(second.top - first.top) < first.height;
        return { gap: sameLine ? second.left - first.right : 99, firstSize: parseFloat(getComputedStyle(kids[0]).fontSize), secondSize: parseFloat(getComputedStyle(kids[1]).fontSize), right: rr.right, scroll: el.scrollWidth - el.clientWidth };
      });
      expect(m.gap, `${label}: label and value touch`).toBeGreaterThanOrEqual(8);
      expect(m.firstSize).toBeGreaterThanOrEqual(14);
      expect(m.secondSize).toBeGreaterThanOrEqual(14);
      expect(m.right).toBeLessThanOrEqual(viewport.width + 1);
      expect(m.scroll).toBeLessThanOrEqual(1);
    }
    await expect(page.getByTestId('paypal-row-order').locator('code')).toHaveText('5O190127TN364715T');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    expect(unexpected(consoleErrors)).toEqual([]);
  });
}
