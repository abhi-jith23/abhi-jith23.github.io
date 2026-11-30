import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { apiNotFoundHandler, errorHandler, notFoundHandler } from './middleware/errors.js';
import { apiRouter } from './routes/api.js';
import { logger } from './utils/logger.js';

function inlineHashes(html: string, tagName: 'script' | 'style'): string[] {
  const tagPattern = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}\\s*>`, 'gi');
  const hashes: string[] = [];

  for (const match of html.matchAll(tagPattern)) {
    const digest = createHash('sha256')
      .update(match[1] ?? '', 'utf8')
      .digest('base64');
    hashes.push(`'sha256-${digest}'`);
  }

  return hashes;
}

function readIndexHtml(publicDirectory: string): Buffer {
  try {
    return readFileSync(resolve(publicDirectory, 'index.html'));
  } catch {
    throw new Error('Built website was not found in dist/public. Run npm run build first.');
  }
}

function safeRequestPath(url: string | undefined): string {
  if (!url) return '/';
  const path = url.split('?', 1)[0];
  return path || '/';
}

export function createApp(): express.Express {
  const publicDirectory = resolve(process.cwd(), 'dist', 'public');
  const indexHtml = readIndexHtml(publicDirectory);
  const html = indexHtml.toString('utf8');
  const indexETag = `"${createHash('sha256').update(indexHtml).digest('hex')}"`;
  const app = express();

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          fontSrc: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
          imgSrc: ["'self'", 'data:'],
          objectSrc: ["'none'"],
          scriptSrc: ["'self'", ...inlineHashes(html, 'script')],
          scriptSrcAttr: ["'none'"],
          styleSrc: ["'self'", ...inlineHashes(html, 'style')],
          styleSrcAttr: ["'none'"],
          connectSrc: ["'self'"],
          upgradeInsecureRequests: env.APP_ENV === 'local' || env.APP_ENV === 'test' ? null : [],
        },
      },
    }),
  );

  app.use(
    pinoHttp({
      logger,
      serializers: {
        req: (request) => ({
          method: request.method,
          path: safeRequestPath(request.url),
        }),
        res: (response) => ({
          statusCode: response.statusCode,
        }),
      },
      customLogLevel: (_request, response, error) => {
        if (error || response.statusCode >= 500) return 'error';
        if (response.statusCode >= 400) return 'warn';
        return 'info';
      },
    }),
  );

  app.use('/api/v1', apiRouter);
  app.use('/api', apiNotFoundHandler);

  app.get('/', (_request, response) => {
    response
      .set({ 'Cache-Control': 'public, max-age=0', ETag: indexETag })
      .type('html')
      .send(indexHtml);
  });

  app.use(
    express.static(publicDirectory, {
      dotfiles: 'deny',
      fallthrough: true,
      index: false,
      redirect: false,
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
