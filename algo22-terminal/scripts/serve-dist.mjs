/**
 * serve-dist.mjs — serves `dist/` at the public URLs, the way CloudFront does.
 *
 *   node scripts/serve-dist.mjs [--dir dist] [--port 9223]
 *
 * `15 Lighthouse` needs this because the address matters to the page. Opened as
 * `/legal/terms/index.html`, which is what a plain static server offers, the app boots, finds no
 * such route, and replaces the page with "not found" and a `noindex`: the audit then measures the
 * 404 page. Here `/legal/terms` is `/legal/terms`.
 *
 * The URL-to-document rules are not repeated here. They are `infra/cloudfront/spa-rewrite-v2.js`,
 * evaluated as it is published.
 *
 * NOT A PRODUCTION SERVER. HTTP/1.1 on localhost, with no API behind it: `/api` answers 503, so a
 * page that lists something shows its error state.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FUNCTION_PATH = path.resolve(ROOT, '../infra/cloudfront/spa-rewrite-v2.js');

const TYPES = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};
const COMPRESSED = new Set(['.css', '.html', '.js', '.json', '.svg', '.txt', '.xml']);

function loadRewrite() {
  // eslint-disable-next-line no-new-func
  return new Function(`${fs.readFileSync(FUNCTION_PATH, 'utf-8')}\nreturn handler;`)();
}

/** An `http.Server` for one built directory. Not listening yet. */
export function createDistServer(distDir) {
  const dist = path.resolve(distDir);
  const rewrite = loadRewrite();

  return http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (pathname.startsWith('/api/') || pathname.startsWith('/auth/')) {
      response.writeHead(503, { 'content-type': 'application/json' }).end('{}');
      return;
    }

    const result = rewrite({
      request: { uri: pathname, headers: { host: { value: 'www.vyomquant.in' } } },
    });
    if (result.statusCode) {
      const location = new URL(result.headers.location.value);
      response.writeHead(result.statusCode, { location: location.pathname }).end();
      return;
    }

    const file = path.join(dist, path.normalize(decodeURIComponent(result.uri)));
    if (!file.startsWith(dist + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
      return;
    }

    const extension = path.extname(file);
    const headers = { 'content-type': TYPES[extension] ?? 'application/octet-stream' };
    let body = fs.readFileSync(file);
    if (COMPRESSED.has(extension)) {
      const accepted = request.headers['accept-encoding'] ?? '';
      if (/\bbr\b/.test(accepted)) {
        // CloudFront's own setting is not published; 5 is a usual one for compressing on demand.
        body = zlib.brotliCompressSync(body, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
        });
        headers['content-encoding'] = 'br';
      } else if (/\bgzip\b/.test(accepted)) {
        body = zlib.gzipSync(body);
        headers['content-encoding'] = 'gzip';
      }
    }
    headers['content-length'] = body.length;
    response.writeHead(result.uri === '/404.html' ? 404 : 200, headers).end(body);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const option = (name, fallback) => {
    const at = process.argv.indexOf(`--${name}`);
    return at === -1 ? fallback : process.argv[at + 1];
  };
  const port = Number(option('port', 9223));
  createDistServer(path.resolve(ROOT, option('dir', 'dist'))).listen(port, () => {
    // `lighthouserc.cjs` waits for this line.
    console.log(`Serving on http://localhost:${port}`);
  });
}
