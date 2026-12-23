/**
 * Fonts are served from this site. A `url()` that resolves to nothing does not fail the build: the
 * page quietly falls back to a system font, so each one is checked against the disk.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const read = (file) => readFileSync(join(ROOT, file), 'utf8');

const covers = (range, code) => range.split(',').some((part) => {
  const [from, to = from] = part.trim().replace(/^U\+/, '').split('-').map((hex) => parseInt(hex, 16));
  return code >= from && code <= to;
});

const facesIn = (file) => [...read(file).matchAll(/@font-face \{([\s\S]*?)\n\}/g)].map(([, body]) => ({
  family: body.match(/font-family: '([^']+)'/)[1],
  url: body.match(/url\('([^']+)'\)/)[1],
  range: body.match(/unicode-range: ([^;]+);/)[1],
  swap: body.includes('font-display: swap'),
}));

describe.each(['src/styles/fonts.css', 'src/components/blog/fonts.css'])('%s', (file) => {
  const faces = facesIn(file);

  it.each(faces.map((face) => [face.url]))('%s exists', (url) => {
    const path = url.startsWith('.') ? resolve(ROOT, dirname(file), url) : require.resolve(url);
    expect(existsSync(path)).toBe(true);
  });

  it('never hides text while a font loads', () => {
    expect(faces.length).toBeGreaterThan(0);
    expect(faces.every((face) => face.swap)).toBe(true);
  });
});

describe('what a page actually downloads', () => {
  const faces = facesIn('src/styles/fonts.css');

  it.each(['Inter', 'JetBrains Mono'])('%s serves a rupee sign from the small currency file', (family) => {
    // The last matching rule wins, which is the one the browser fetches.
    const winner = faces.filter((face) => face.family === family && covers(face.range, 0x20b9)).at(-1);
    expect(winner.url).toMatch(/-currency\.woff2$/);
  });

  it('asks no other site for a font', () => {
    for (const file of ['index.html', 'src/bootstrap.js', 'src/main.jsx', 'src/index.css']) {
      expect(read(file), file).not.toMatch(/fonts\.(?:googleapis|gstatic)\.com/);
    }
  });
});
