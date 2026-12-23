// @vitest-environment node
/** The server `15 Lighthouse` measures through answers the way production does. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDistServer } from '../../scripts/serve-dist.mjs';

const FILES = {
  'index.html': 'shell',
  'home/index.html': 'home',
  'legal/terms/index.html': 'terms',
  '404.html': 'not found',
  'assets/app.js': 'x'.repeat(5000),
};

let dist;
let server;
let origin;

beforeAll(async () => {
  dist = mkdtempSync(join(tmpdir(), 'vq-dist-'));
  for (const [name, body] of Object.entries(FILES)) {
    mkdirSync(dirname(join(dist, name)), { recursive: true });
    writeFileSync(join(dist, name), body);
  }
  server = createDistServer(dist);
  await new Promise((resolve) => { server.listen(0, resolve); });
  origin = `http://localhost:${server.address().port}`;
});

afterAll(() => {
  server.close();
  rmSync(dist, { recursive: true, force: true });
});

const get = (path) => fetch(origin + path, { redirect: 'manual' });

describe('serve-dist', () => {
  it.each([
    ['/', 200, 'home'],
    ['/legal/terms', 200, 'terms'],
    ['/app/dashboard', 200, 'shell'],
    ['/no-such-page', 404, 'not found'],
  ])('%s answers %i', async (path, status, body) => {
    const response = await get(path);
    expect(response.status).toBe(status);
    expect(await response.text()).toBe(body);
  });

  it('redirects a document path to its page, as the edge does', async () => {
    const response = await get('/legal/terms/index.html');
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('/legal/terms');
  });

  it('compresses scripts, so measured bytes resemble real ones', async () => {
    const response = await get('/assets/app.js');
    expect(Number(response.headers.get('content-length'))).toBeLessThan(500);
    expect((await response.text()).length).toBe(5000);
  });

  it('serves nothing outside the directory', async () => {
    expect((await get('/%2e%2e%2f%2e%2e%2fetc/passwd.txt')).status).toBe(404);
  });
});
