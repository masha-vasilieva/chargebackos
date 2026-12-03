import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const shell = readFileSync(new URL('../src/components/sandbox-ui.tsx', import.meta.url), 'utf8');
const credit = shell.match(/<span data-testid="text-footer-credit">([\s\S]*?)<\/span>/)?.[1] ?? '';

test('footer credit is only the LinkedIn link (no "Made by" name, decided 2026-12-02)', () => {
  assert.ok(credit, 'footer credit span exists');
  assert.doesNotMatch(shell, /Made by/);
  assert.match(credit, /^<a href="https:\/\/www\.linkedin\.com\/in\/mashavsl"[^>]*rel="noopener noreferrer"[^>]*>LinkedIn<\/a>$/);
});

const css = readFileSync(new URL('../src/sandbox.css', import.meta.url), 'utf8');
test('footer links never wrap mid-link (regression 2026-12-02, phone width)', () => {
  assert.match(css, /\.sb-footer a \{ white-space: nowrap; \}/);
});
