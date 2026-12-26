/**
 * An article's main points as cards the reader can swipe, scroll or step through.
 *
 * Every slide is in the page as ordinary text, side by side in a list that scrolls sideways, so a
 * search engine, a screen reader and a reader without JavaScript all get all of them. The buttons
 * are an extra. Nothing moves on its own. The shape of a slide is in `src/lib/blog/schema.js`.
 */

import { useEffect, useRef, useState } from 'react';

function Items({ items }) {
  return <ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul>;
}

function Slide({ slide, position }) {
  return (
    <li className="vq-blog__slide">
      <p className="vq-blog__slide-position">{position}</p>
      {slide.value && <p className="vq-blog__slide-value">{slide.value}</p>}
      <h3>{slide.title}</h3>
      {slide.text && <p>{slide.text}</p>}
      {slide.items && <Items items={slide.items} />}
      {slide.columns && (
        <div className="vq-blog__slide-columns">
          {slide.columns.map((column, i) => (
            <div key={i}>
              <h4>{column.title}</h4>
              <Items items={column.items} />
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

export default function ArticleSlides({ slides }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = () => {
    const box = track.current;
    if (box === null) return;
    const start = box.scrollLeft <= 1;
    const end = box.scrollLeft + box.clientWidth >= box.scrollWidth - 1;
    setEdge((was) => (was.start === start && was.end === end ? was : { start, end }));
  };

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const step = (direction) => {
    const box = track.current;
    const [first, second] = box.children;
    const left = direction * (second.offsetLeft - first.offsetLeft);
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    box.scrollBy({ left, behavior: calm ? 'auto' : 'smooth' });
  };

  return (
    <section className="vq-blog__slides" aria-labelledby="slides-heading">
      <div className="vq-blog__slides-head">
        <h2 id="slides-heading">The main points</h2>
        {/* aria-disabled, not disabled: a disabled button drops keyboard focus at the last slide. */}
        {!(edge.start && edge.end) && (
          <div className="vq-blog__slides-steps">
            <button type="button" aria-label="Previous slide" aria-disabled={edge.start} onClick={() => !edge.start && step(-1)}>←</button>
            <button type="button" aria-label="Next slide" aria-disabled={edge.end} onClick={() => !edge.end && step(1)}>→</button>
          </div>
        )}
      </div>
      {/* A box that scrolls has to be reachable by keyboard (WCAG 2.1.1); see mdxComponents.jsx. */}
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- as above */}
      <ol className="vq-blog__slides-track" ref={track} onScroll={measure} tabIndex={0} aria-labelledby="slides-heading">
        {slides.map((slide, i) => (
          <Slide key={slide.title} slide={slide} position={`${i + 1} of ${slides.length}`} />
        ))}
      </ol>
    </section>
  );
}
