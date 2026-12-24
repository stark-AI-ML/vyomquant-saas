/**
 * Phase 4 redesign (docs/redesign/inventory/download-blog.md), BL-1 and BL-2.
 *
 * BL-1: `--color-content-muted` is a non-text token. On the blog's background it measures
 * 4.46:1, under AA, so text rules use `--color-content-secondary`. The search placeholder is
 * the one deliberate exception.
 *
 * BL-2: a literal `\n` once sat in the middle of a line, so the browser discarded the rule
 * after it and the product band never got its top padding.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CSS = readFileSync(resolve(__dirname, '../../src/components/blog/blog.css'), 'utf8');

describe('blog.css, Phase 4', () => {
  it('BL-1: uses the muted token only for the search placeholder', () => {
    const lines = CSS.split('\n').filter((line) => line.includes('--color-content-muted'));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/\.vq-blog__search input::placeholder/);
  });

  it('BL-2: holds no literal backslash-n, and the product band rule starts its own line', () => {
    expect(CSS.includes('\\n')).toBe(false);
    expect(CSS).toMatch(/^\.vq-blog__section:has\(> \.vq-blog__product\) \{/m);
  });
});
