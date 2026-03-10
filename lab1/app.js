const { createServer } = require('node:http');
const config = require('#config');
const router = require('#routes');
const { logRequest, logError, logInfo } = require('#utils/logger');
const messages = require('#constants/messages');

/**
 * Create HTTP server with router
 */
const server = createServer((req, res) => {
  const originalEnd = res.end;

  // Override res.end to log request after response
  res.end = function (...args) {
    logRequest(req, res.statusCode);
    originalEnd.apply(res, args);
  };

  router(req, res);
});

function gracefulShutdown(signal) {
  logInfo(messages.SHUTDOWN_SIGNAL.replace('%s', signal));

  server.close((err) => {
    if (err) {
      logError(messages.SHUTDOWN_ERROR, err);
      process.exit(1);
    }
    logInfo(messages.SHUTDOWN_SUCCESS);
    process.exit(0);
  });

  setTimeout(() => {
    logError(messages.SHUTDOWN_FORCED);
    process.exit(1);
  }, 10000);
}

// Signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// error handlers
process.on('uncaughtException', (err) => {
  logError(messages.UNCAUGHT_EXCEPTION, err);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (err) => {
  logError(messages.UNHANDLED_REJECTION, err);
  gracefulShutdown('unhandledRejection');
});

// Start server
server.listen(config.PORT, config.HOSTNAME, () => {
  logInfo(
    messages.SERVER_STARTED.replace('%s', config.HOSTNAME).replace(
      '%d',
      config.PORT,
    ),
  );
});
