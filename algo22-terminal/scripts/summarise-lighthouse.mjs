/**
 * scripts/summarise-lighthouse.mjs — turn the collected reports into a readable table.
 *
 * WHY THIS EXISTS
 * ===============
 * Lighthouse CI's own output is a 2 MB JSON document per run, and `15 Lighthouse` collects
 * twelve of them. Without this, reading the result of a run means downloading an artifact,
 * unzipping it and opening a report in a browser -- which nobody does on a green run, so
 * the numbers that a future budget has to be argued from are effectively invisible.
 *
 * The workflow pipes this into `$GITHUB_STEP_SUMMARY`, so the table renders on the run page
 * itself. That is also why the output is markdown rather than aligned plain text.
 *
 * THE MEDIAN, NOT THE MEAN
 * ========================
 * Three runs per URL exist so that one slow run cannot set the number (a shared runner has
 * noisy neighbours). A mean lets that outlier through in thirds; the median discards it,
 * and it is the same statistic `lhci assert` applies, so this table and the pass/fail
 * verdict cannot disagree about what was measured.
 *
 * REPORTS A VERDICT, NEVER DECIDES ONE
 * ====================================
 * Always exits 0. The workflow runs it with `if: always()`, including after the collector
 * failed, and a reporter that fails on top of a failure buries the real error under a
 * second one. `lhci assert` is what fails a run.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/*
 * The directory to read, defaulting to where `lhci collect` writes.
 *
 * The optional argument is what makes a DOWNLOADED artifact readable: the budgets in
 * `lighthouserc.cjs` have to come from numbers measured on a runner, so the normal way to
 * revise them is `gh run download --name lighthouse-reports` followed by this script
 * pointed at the unzipped directory. Without the argument that means copying files around
 * until they land where the script insists on looking, which is how reports get mixed
 * between a local run and a CI run and a budget gets set from the wrong machine.
 */
const REPORT_DIR = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(ROOT, '.lighthouseci');

/**
 * The metrics worth a column.
 *
 * `cumulative-layout-shift` is unitless and the rest are milliseconds, which is why the
 * formatter is per-metric rather than one shared rounding rule.
 */
const METRICS = [
  { id: 'first-contentful-paint', label: 'FCP', format: (v) => `${Math.round(v)} ms` },
  { id: 'largest-contentful-paint', label: 'LCP', format: (v) => `${Math.round(v)} ms` },
  { id: 'total-blocking-time', label: 'TBT', format: (v) => `${Math.round(v)} ms` },
  { id: 'cumulative-layout-shift', label: 'CLS', format: (v) => v.toFixed(3) },
  { id: 'total-byte-weight', label: 'Bytes', format: (v) => `${Math.round(v / 1024)} KiB` },
];

const CATEGORIES = [
  { id: 'performance', label: 'Perf' },
  { id: 'accessibility', label: 'A11y' },
  { id: 'best-practices', label: 'BP' },
  { id: 'seo', label: 'SEO' },
];

/** The middle value, for an array that may be empty. `null` rather than `NaN` on empty. */
function median(values) {
  const present = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (present.length === 0) return null;
  const sorted = [...present].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function loadReports() {
  if (!fs.existsSync(REPORT_DIR)) return [];
  return fs
    .readdirSync(REPORT_DIR)
    .filter((name) => name.startsWith('lhr-') && name.endsWith('.json'))
    .map((name) => {
      try {
        return JSON.parse(fs.readFileSync(path.join(REPORT_DIR, name), 'utf-8'));
      } catch {
        // A truncated report is a collector problem, not a reporting one. Skip it rather
        // than crash the summary and hide the eleven that are intact.
        return null;
      }
    })
    .filter(Boolean);
}

/*
 * Group by the PATH, not the full URL.
 *
 * The static server picks an ephemeral port, so `requestedUrl` carries a different
 * `localhost:PORT` on every run of the workflow. Grouping on it would produce one row per
 * run with a sample size of one each, which is the exact opposite of what three runs are
 * for.
 */
function pathOf(requestedUrl) {
  try {
    return new URL(requestedUrl).pathname;
  } catch {
    return requestedUrl;
  }
}

const reports = loadReports();

if (reports.length === 0) {
  console.log('### Lighthouse\n');
  console.log('No reports were collected. The collect step above is where the reason is.');
  process.exit(0);
}

const byPath = new Map();
for (const lhr of reports) {
  const key = pathOf(lhr.requestedUrl);
  if (!byPath.has(key)) byPath.set(key, []);
  byPath.get(key).push(lhr);
}

const header = ['Document', 'Runs', ...CATEGORIES.map((c) => c.label), ...METRICS.map((m) => m.label)];

console.log('### Lighthouse — median of each document\n');
console.log(`| ${header.join(' | ')} |`);
console.log(`| ${header.map(() => '---').join(' | ')} |`);

for (const [docPath, runs] of [...byPath.entries()].sort()) {
  const cells = [`\`${docPath}\``, String(runs.length)];

  for (const category of CATEGORIES) {
    const value = median(runs.map((lhr) => lhr.categories?.[category.id]?.score));
    // A category score is 0..1 and is reported out of 100, which is how every other
    // Lighthouse surface states it.
    cells.push(value === null ? '—' : String(Math.round(value * 100)));
  }

  for (const metric of METRICS) {
    const value = median(runs.map((lhr) => lhr.audits?.[metric.id]?.numericValue));
    cells.push(value === null ? '—' : metric.format(value));
  }

  console.log(`| ${cells.join(' | ')} |`);
}

console.log('');
console.log(
  '_Lab measurement of a build made without backend credentials: no Google tag and no '
    + 'Sentry loader, so these are optimistic against production. A regression detector, '
    + 'not a field measurement._',
);
