import { createApp } from './app.js';
import { buildMetadata, env } from './config/env.js';
import { logger } from './utils/logger.js';

const app = createApp();
const server = app.listen(env.PORT, env.HOST, () => {
  logger.info(
    {
      host: env.HOST,
      port: env.PORT,
      environment: env.APP_ENV,
      version: buildMetadata.appVersion,
      commit: buildMetadata.gitCommit,
    },
    'Personal webpage server started',
  );
});

server.on('error', (error: NodeJS.ErrnoException) => {
  logger.fatal({ err: error, port: env.PORT }, 'Personal webpage server failed to start');
  process.exitCode = 1;
});

let shutdownStarted = false;

function shutdown(signal: NodeJS.Signals): void {
  if (shutdownStarted) return;
  shutdownStarted = true;
  logger.info({ signal }, 'Personal webpage server shutting down');

  const timeout = setTimeout(() => {
    logger.error({ signal }, 'Graceful shutdown timed out; closing active connections');
    server.closeAllConnections();
  }, 10_000);
  timeout.unref();

  server.close((error) => {
    clearTimeout(timeout);
    if (error) {
      logger.error({ err: error, signal }, 'Personal webpage server shutdown failed');
      process.exitCode = 1;
      return;
    }

    logger.info({ signal }, 'Personal webpage server stopped');
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
