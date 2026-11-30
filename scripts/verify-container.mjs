import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { publicFiles } from './public-files.mjs';

const baseURL = new URL(process.argv[2] ?? 'http://127.0.0.1:3000');
const { GIT_COMMIT, APP_ENV = 'local' } = process.env;
assert.ok(GIT_COMMIT, 'Set GIT_COMMIT to the SHA supplied when building the image.');

const root = new URL('../', import.meta.url);
const { version } = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
const mediaTypes = {
  '.html': 'text/html',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
};

async function request(path, expectedStatus, mediaType) {
  const response = await fetch(new URL(path, baseURL), {
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(response.status, expectedStatus, `HTTP status for ${path}`);
  assert.equal(response.headers.get('content-type')?.split(';')[0], mediaType, `MIME for ${path}`);
  return response;
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

for (const file of publicFiles) {
  const response = await request(
    file === 'index.html' ? '/' : `/${file}`,
    200,
    mediaTypes[extname(file)],
  );
  const source = await readFile(new URL(file, root));
  const served = Buffer.from(await response.arrayBuffer());
  assert.equal(sha256(served), sha256(source), `SHA-256 for served ${file}`);
}

const apiCases = [
  ['/api/v1/health', 200, { status: 'ok', service: 'personal-webpage' }],
  [
    '/api/v1/version',
    200,
    { service: 'personal-webpage', version, environment: APP_ENV, commit: GIT_COMMIT },
  ],
  ['/api/v1/unknown', 404, { error: { code: 'NOT_FOUND', message: 'API route not found' } }],
];

for (const [path, status, payload] of apiCases) {
  const response = await request(path, status, 'application/json');
  assert.match(response.headers.get('cache-control') ?? '', /\bno-store\b/, `Caching for ${path}`);
  assert.deepEqual(await response.json(), payload, `JSON payload for ${path}`);
}

const privatePaths = [
  '/unknown',
  '/.git/HEAD',
  '/.env',
  '/CNAME',
  '/AGENTS.md',
  '/docs/openapi.yaml',
  '/dist/build-info.json',
  '/src/server/server.ts',
  '/package-lock.json',
];
for (const path of privatePaths) {
  const response = await request(path, 404, 'text/plain');
  assert.equal(await response.text(), 'Not Found', `404 payload for ${path}`);
}

console.info(
  `Verified ${publicFiles.length} website files by SHA-256 and MIME type, ${apiCases.length} API responses, and ${privatePaths.length} static 404s at ${baseURL.origin}.`,
);
