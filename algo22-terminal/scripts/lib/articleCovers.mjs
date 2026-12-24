/**
 * The cover of an article: one drawing per topic, varied by the article's address.
 *
 * Decoration, so it states nothing. In particular no price or balance line ever ends higher than it
 * began, because on a trading site that reads as a promise.
 */

/** A small repeatable generator, so the same article always gets the same cover. */
function numbersFrom(slug) {
  let state = 2166136261;
  for (const c of slug) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822519) + 0x6d2b79f5 | 0;
    return ((state ^ (state >>> 13)) >>> 0) / 4294967296;
  };
}

const BLUE = '#4a9bf5';
const AQUA = '#1fc7a8';
const DIM = '#33415c';
const n = (value) => Math.round(value * 10) / 10;

function candles(next, w, h) {
  const step = w / 34;
  const closes = [];
  for (let i = 0; i < 34; i += 1) closes.push((closes[i - 1] ?? 0) * 0.72 + (next() - 0.5) * h * 0.3);
  // Turned over when it would end above its start.
  const turn = closes[33] > 0 ? -1 : 1;
  let out = '';
  for (let i = 0; i < 34; i += 1) {
    const open = turn * (closes[i - 1] ?? 0);
    const price = turn * closes[i];
    const y = (v) => h / 2 - v;
    const high = Math.max(open, price) + next() * h * 0.08;
    const low = Math.min(open, price) - next() * h * 0.08;
    const x = i * step + step / 2;
    const color = price >= open ? BLUE : '#7f8ea8';
    out += `<path d="M${n(x)} ${n(y(high))}V${n(y(low))}" stroke="${color}" stroke-width="2"/>`
      + `<rect x="${n(x - step * 0.3)}" y="${n(y(Math.max(open, price)))}" width="${n(step * 0.6)}" height="${n(Math.max(4, Math.abs(price - open)))}" rx="2" fill="${color}"/>`;
  }
  return out;
}

function spread(next, w, h) {
  const count = 31;
  const step = w / count;
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const z = (i - count / 2) / (count / 6);
    const tall = h * (0.05 + 0.78 * Math.exp(-z * z / 2) * (0.82 + next() * 0.3));
    out += `<rect x="${n(i * step + 3)}" y="${n(h * 0.92 - tall)}" width="${n(step - 6)}" height="${n(tall)}" rx="4" fill="${i < 6 ? AQUA : BLUE}" opacity="${i < 6 ? 1 : 0.8}"/>`;
  }
  return `${out}<path d="M0 ${n(h * 0.92)}H${w}" stroke="#7f8ea8" stroke-width="2"/>`;
}

function blocks(next, w, h) {
  const columns = [1, 2, 3, 2, 1];
  const at = columns.map((count, c) => Array.from({ length: count }, (_, r) => ({
    x: (w / 5) * c + w * 0.02, y: (h / count) * (r + 0.5) - h * 0.08 + (next() - 0.5) * h * 0.06,
  })));
  const bw = w * 0.13;
  const bh = h * 0.16;
  let out = '';
  for (let c = 0; c < 4; c += 1) {
    for (const from of at[c]) {
      for (const to of at[c + 1]) {
        const x1 = from.x + bw;
        const middle = (x1 + to.x) / 2;
        out += `<path d="M${n(x1)} ${n(from.y + bh / 2)}C${n(middle)} ${n(from.y + bh / 2)} ${n(middle)} ${n(to.y + bh / 2)} ${n(to.x)} ${n(to.y + bh / 2)}" fill="none" stroke="#5a6a86" stroke-width="2"/>`;
      }
    }
  }
  at.flat().forEach((box, i) => {
    out += `<rect x="${n(box.x)}" y="${n(box.y)}" width="${n(bw)}" height="${n(bh)}" rx="10" fill="#1b2740" stroke="${i % 3 === 0 ? AQUA : BLUE}" stroke-width="2.5"/>`
      + `<path d="M${n(box.x + 14)} ${n(box.y + bh * 0.4)}h${n(bw * (0.3 + next() * 0.4))}M${n(box.x + 14)} ${n(box.y + bh * 0.65)}h${n(bw * 0.3)}" stroke="#7f8ea8" stroke-width="4" stroke-linecap="round"/>`;
  });
  return out;
}

function limit(next, w, h) {
  const points = [];
  let y = h * 0.42;
  for (let i = 0; i <= 40; i += 1) {
    points.push(`${n((w / 40) * i)} ${n(Math.min(i === 40 ? Math.max(y, h * 0.42) : y, h * 0.76))}`);
    y += (h * 0.52 - y) * 0.1 + (next() - 0.46) * h * 0.2;
  }
  return `<rect y="${n(h * 0.8)}" width="${w}" height="${n(h * 0.2)}" fill="${AQUA}" opacity="0.14"/>`
    + `<path d="M${points.join('L')}" fill="none" stroke="${BLUE}" stroke-width="5" stroke-linejoin="round"/>`
    + `<path d="M0 ${n(h * 0.8)}H${w}" stroke="${AQUA}" stroke-width="4" stroke-dasharray="18 12"/>`;
}

function page(next, w, h) {
  let out = '';
  const column = w / 4;
  for (let c = 0; c < 4; c += 1) {
    const x = c * column + 10;
    out += `<rect x="${n(x)}" y="0" width="${n(column - 30)}" height="${n(h * 0.28)}" rx="6" fill="${c % 2 ? AQUA : BLUE}" opacity="0.85"/>`;
    for (let y = h * 0.4; y < h; y += h * 0.12) {
      out += `<path d="M${n(x + 4)} ${n(y)}h${n((column - 38) * (0.55 + next() * 0.45))}" stroke="#5a6a86" stroke-width="8" stroke-linecap="round"/>`;
    }
  }
  return out;
}

const ART = {
  'algorithmic-trading': blocks,
  'crypto-markets': candles,
  'quantitative-finance': spread,
  'trading-strategies': candles,
  backtesting: spread,
  'risk-management': limit,
  'trading-automation': blocks,
  'strategy-development': blocks,
  'trading-infrastructure': blocks,
  'market-news': page,
};

function grid(w, h) {
  let out = '';
  for (let x = 60; x < w; x += 60) out += `M${x} 0V${h}`;
  for (let y = 60; y < h; y += 60) out += `M0 ${y}H${w}`;
  return `<path d="${out}" stroke="${DIM}" stroke-width="1" opacity="0.45"/>`;
}

const svg = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#0e1626"/>${grid(w, h)}${inner}</svg>`;

const draw = (article, w, h) => (ART[article.category] ?? candles)(numbersFrom(article.slug), w, h);

export const ART_SIZE = { width: 1200, height: 420 };
export const CARD_SIZE = { width: 1200, height: 630 };

/** The picture on the article and in the article lists. It carries no words. */
export function coverArt(article) {
  const { width, height } = ART_SIZE;
  return svg(width, height, `<g transform="translate(60 50)">${draw(article, width - 120, height - 100)}</g>`);
}

const safe = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** The picture other sites show with a link: the same drawing under the title. */
export function shareCard(article, section) {
  const { width, height } = CARD_SIZE;
  const rows = [''];
  for (const word of article.title.split(' ')) {
    if (`${rows.at(-1)} ${word}`.length > 34 && rows.at(-1) !== '') rows.push(word);
    else rows[rows.length - 1] = `${rows.at(-1)} ${word}`.trim();
  }
  const size = rows.length > 3 ? 48 : 60;
  const gap = size * 1.18;
  const words = rows.map((row, i) => `<text x="70" y="${n(150 + size * 0.6 + i * gap)}" font-size="${size}" font-weight="700" fill="#fff">${safe(row)}</text>`).join('');
  return svg(width, height,
    `<g transform="translate(70 400) scale(1 0.42)" opacity="0.9">${draw(article, width - 140, 420)}</g>`
    + `<g font-family="Inter, system-ui, Arial, sans-serif"><text x="70" y="92" font-size="28" font-weight="600" fill="${AQUA}">${safe(section)}</text>`
    + `${words}<text x="1130" y="92" font-size="28" font-weight="700" fill="#fff" text-anchor="end">VyomQuant</text></g>`);
}
