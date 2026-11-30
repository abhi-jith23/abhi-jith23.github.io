import { readFile, stat } from 'node:fs/promises';
import type { Server } from 'node:http';
import express from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app.js';
import { errorHandler } from '../../src/server/middleware/errors.js';

const app = createApp();
let server: Server;

beforeAll(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

describe('website and REST API HTTP behavior', () => {
  it('serves the original index.html byte for byte at the root URL', async () => {
    const [response, original] = await Promise.all([
      request(server).get('/'),
      readFile('index.html', 'utf8'),
    ]);

    expect(response.status).toBe(200);
    expect(response.type).toBe('text/html');
    expect(response.text).toBe(original);

    const cached = await request(server).get('/').set('If-None-Match', response.headers.etag);
    expect(cached.status).toBe(304);
  });

  it('returns the no-cache health response contract', async () => {
    const response = await request(server).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', service: 'personal-webpage' });
    expect(response.headers['cache-control']).toContain('no-store');
  });

  it('returns the version response with package version and environment metadata', async () => {
    const packageMetadata = JSON.parse(await readFile('package.json', 'utf8')) as {
      version: string;
    };
    const response = await request(server).get('/api/v1/version');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      service: 'personal-webpage',
      version: expect.stringMatching(new RegExp(`^${packageMetadata.version}(?:-local)?$`)),
      environment: 'test',
      commit: expect.stringMatching(/^(?:[a-f0-9]{40,64}|local)$/),
    });
    expect(response.headers['cache-control']).toContain('no-store');
  });

  it.each(['/api/v1/unknown', '/api/v2/health', '/api'])(
    'returns a JSON 404 for %s',
    async (path) => {
      const response = await request(server).get(path);

      expect(response.status).toBe(404);
      expect(response.type).toBe('application/json');
      expect(response.body.error.code).toBe('NOT_FOUND');
      expect(response.headers['cache-control']).toContain('no-store');
    },
  );

  it('returns 404 for unknown static paths', async () => {
    const response = await request(server).get('/missing-page.html');

    expect(response.status).toBe(404);
    expect(response.text).toBe('Not Found');
  });

  it('makes the profile image and font available with their expected content types', async () => {
    for (const { path, contentType } of [
      { path: 'img/profile_picture.png', contentType: 'image/png' },
      { path: 'fonts/Inter-VariableFont_opsz,wght.ttf', contentType: 'font/ttf' },
    ]) {
      const [response, originalStats] = await Promise.all([
        request(server).head(`/${path}`),
        stat(path),
      ]);

      expect(response.status, path).toBe(200);
      expect(response.headers['content-type'], path).toMatch(new RegExp(`^${contentType}`));
      expect(Number(response.headers['content-length']), path).toBe(originalStats.size);
    }
  });

  it('serves the resume as a PDF with unchanged bytes', async () => {
    const [response, original] = await Promise.all([
      request(server).get('/resume.pdf'),
      readFile('resume.pdf'),
    ]);

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/^application\/pdf/);
    expect(Buffer.from(response.body)).toEqual(original);
  });

  it.each([
    '/.env.example',
    '/.gitignore',
    '/.git/HEAD',
    '/package.json',
    '/src/server/app.ts',
    '/README.md',
    '/AGENTS.md',
    '/unmarked/update_instructions.md',
    '/CNAME',
  ])('does not serve private or developer file %s', async (path) => {
    expect((await request(server).get(path)).status).toBe(404);
  });

  it('keeps internal exception details out of HTTP error responses', async () => {
    const errorProbe = express();
    errorProbe.get('/failure', (_request, _response, next) => {
      next(new Error('private stack sentinel'));
    });
    errorProbe.use(errorHandler);

    const response = await request(errorProbe).get('/failure');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'Internal server error' },
    });
    expect(JSON.stringify(response.body)).not.toContain('private stack sentinel');
    expect(JSON.stringify(response.body)).not.toContain('stack');
  });
});
