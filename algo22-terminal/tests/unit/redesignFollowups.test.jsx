/**
 * Phase 4 follow-ups (docs/redesign/STATUS.md) that have no page test file of their own:
 * - the blog's display formula takes keyboard focus, as its code blocks do (axe
 *   `scrollable-region-focusable` at 320px);
 * - the sign-up page's unmet password requirements are set in readable text, not the
 *   non-text muted token.
 */
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { mdxComponents } from '../../src/components/blog/mdxComponents';
import AuthPage from '../../src/pages/AuthPage';

afterEach(() => cleanup());

describe('blog display formula', () => {
  const Span = mdxComponents.span;

  it('makes a KaTeX display formula a named, focusable region', () => {
    const { container } = render(<Span className="katex-display">x</Span>);
    const el = container.firstChild;
    expect(el.getAttribute('tabindex')).toBe('0');
    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('aria-label')).toBe('Formula');
    expect(el.className).toBe('katex-display');
  });

  it('leaves every other span, inline maths included, untouched', () => {
    const { container } = render(<Span className="katex">y</Span>);
    expect(container.firstChild.hasAttribute('tabindex')).toBe(false);
    expect(container.firstChild.hasAttribute('role')).toBe(false);
  });
});

describe('sign-up password requirements', () => {
  it('sets an unmet requirement in content-secondary, not the non-text muted token', () => {
    const { container } = render(
      <MemoryRouter>
        <AuthPage mode="signup" />
      </MemoryRouter>,
    );
    const password = container.querySelector('input[autocomplete="new-password"]');
    fireEvent.change(password, { target: { value: 'abc' } });
    const symbol = screen.getByText('Symbol');
    expect(symbol.style.color).toBe('var(--color-content-secondary)');
  });
});
