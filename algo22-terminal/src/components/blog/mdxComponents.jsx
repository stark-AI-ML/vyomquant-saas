/**
 * src/components/blog/mdxComponents.jsx — the element map every article renders with.
 *
 * PASSED AS A `components` PROP, NOT THROUGH MDXProvider. `@mdx-js/react`'s provider would add
 * a runtime dependency and a context read per MDX element; this object is plain data and costs
 * nothing. It is also why `providerImportSource` is unset in mdx.config.mjs.
 *
 * Three elements can exceed the 68ch measure: a code listing, a wide table and a display
 * formula. Each scrolls in its own container, so the PAGE never scrolls horizontally -- the
 * defect the visual QA brief names first. The first two are wrapped; the formula's own
 * `.katex-display` span is the container, so it is given the same attributes in place.
 *
 * ON THE `no-noninteractive-tabindex` SUPPRESSION BELOW
 * ----------------------------------------------------
 * `tabIndex={0}` on these three containers IS THE WCAG 2.1.1 FIX, not a violation of it. A
 * horizontally scrollable region has to be reachable by keyboard or its overflowed content is
 * unreachable for anyone not using a mouse; axe-core reports the absence of exactly this as
 * `scrollable-region-focusable`, and `tabindex="0"` with `role="region"` plus an accessible
 * name is the documented remedy.
 *
 * The lint rule's heuristic -- tabindex belongs only on interactive elements -- has no notion
 * of a scroll container, so it is wrong in this specific case. Suppressed narrowly, with a
 * reason, rather than by deleting the attribute: that would trade a lint error for a real
 * accessibility failure, which is the opposite of the trade worth making. The behaviour is
 * asserted in tests/unit/blogRoutes.test.jsx, and `14 Accessibility` sweeps the rendered page.
 */

/* eslint-disable jsx-a11y-x/no-noninteractive-tabindex -- see the header: tabindex on a
   scrollable region is the WCAG 2.1.1 remedy, and the rule cannot tell a scroll container
   from a decorative div. Re-enabled immediately after the three containers. */

/** Syntax highlighting already happened at build time; this only provides the container. */
function Pre(props) {
  return (
    <div className="vq-blog__code" tabIndex={0} role="region" aria-label="Code example">
      <pre {...props} />
    </div>
  );
}

function Table(props) {
  return (
    <div className="vq-blog__table-wrap" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  );
}

/**
 * A display formula. `rehype-katex` renders one as `<span class="katex-display">`, which
 * blog.css lets scroll sideways; on a phone a long formula does. It gets the same remedy as a
 * code block (Phase 4 follow-up, axe `scrollable-region-focusable` at 320px). Every other
 * span, inline maths included, passes through untouched.
 */
function Span(props) {
  const { className } = props;
  // `includes` first: rehype-katex emits dozens of spans per formula, and only one is this.
  if (typeof className === 'string' && className.includes('katex-display')
    && className.split(/\s+/).includes('katex-display')) {
    // The attributes come last, so nothing passed through can undo the fix.
    return <span {...props} tabIndex={0} role="region" aria-label="Formula" />;
  }
  return <span {...props} />;
}

/* eslint-enable jsx-a11y-x/no-noninteractive-tabindex */

/**
 * A callout. `risk` is the only one that uses the warning colour.
 *
 * In this subject a yellow box means "this can lose you money", so the token is not spent on
 * emphasis, tips or asides -- see the colour system in the design system document.
 */
export function Callout({ kind = 'note', title, children }) {
  const variant = kind === 'risk' ? 'risk' : 'note';
  const label = title ?? (variant === 'risk' ? 'Risk' : 'Note');
  return (
    <aside className={`vq-blog__callout vq-blog__callout--${variant}`}>
      <strong className="vq-blog__callout-label">{label}</strong>
      {children}
    </aside>
  );
}

/** An image with a required caption. Articles have no decorative images. */
export function Figure({ src, alt, caption }) {
  return (
    <figure>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/**
 * The elements of one article, with its figures. The body names a figure as `![…](#figure-id)`, and
 * its address, size and caption come from the build. The size keeps the text from jumping while the
 * picture loads.
 */
export function componentsFor(article) {
  const figures = article.images?.figures ?? {};
  function Image({ src = '', alt = '', ...rest }) {
    const figure = figures[src.replace('#figure-', '')];
    if (!figure) return <img src={src} alt={alt} loading="lazy" {...rest} />;
    return (
      <figure>
        <img src={figure.path} alt={figure.alt} width={figure.width} height={figure.height} loading="lazy" decoding="async" />
        <figcaption>{figure.caption}</figcaption>
      </figure>
    );
  }
  /** Markdown puts a picture inside a paragraph, where a `<figure>` is not allowed. */
  function Paragraph({ children, ...rest }) {
    return children?.type === Image ? children : <p {...rest}>{children}</p>;
  }
  return { ...mdxComponents, img: Image, p: Paragraph };
}

/** A references list, rendered as real markup so citations are machine-readable. */
export function References({ items = [] }) {
  if (items.length === 0) return null;
  return (
    <>
      <h2 id="references">References</h2>
      <ol>
        {items.map((item) => (
          <li key={item.href ?? item.text}>
            {item.href
              ? <a href={item.href} rel="noopener noreferrer">{item.text}</a>
              : item.text}
          </li>
        ))}
      </ol>
    </>
  );
}

export const mdxComponents = {
  pre: Pre,
  table: Table,
  span: Span,
  Callout,
  Figure,
  References,
};

export default mdxComponents;
