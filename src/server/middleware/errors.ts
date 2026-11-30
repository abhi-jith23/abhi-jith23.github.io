import type { ErrorRequestHandler, RequestHandler } from 'express';
import { logger } from '../utils/logger.js';

export function publicErrorResponse(): { error: { code: string; message: string } } {
  return {
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
    },
  };
}

export const apiNotFoundHandler: RequestHandler = (_request, response) => {
  response.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  });
  response.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'API route not found',
    },
  });
};

export const notFoundHandler: RequestHandler = (_request, response) => {
  response.status(404).type('text/plain').send('Not Found');
};

export const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  logger.error({ err: error }, 'Unhandled request error');
  response.status(500).json(publicErrorResponse());
};
