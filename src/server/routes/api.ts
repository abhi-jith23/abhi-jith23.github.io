import { Router, type Response } from 'express';
import { buildMetadata, env } from '../config/env.js';
import { apiNotFoundHandler } from '../middleware/errors.js';

function disableCaching(response: Response): void {
  response.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  });
}

export const apiRouter = Router();

apiRouter.get('/health', (_request, response) => {
  disableCaching(response);
  response.status(200).json({
    status: 'ok',
    service: 'personal-webpage',
  });
});

apiRouter.get('/version', (_request, response) => {
  disableCaching(response);
  response.status(200).json({
    service: 'personal-webpage',
    version: buildMetadata.appVersion,
    environment: env.APP_ENV,
    commit: buildMetadata.gitCommit,
  });
});

apiRouter.use(apiNotFoundHandler);
