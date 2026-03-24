import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import sensible from '@fastify/sensible';
import { loadConfig } from '#config';
import routes from '#routes';
import * as messages from '#constants/messages';

const config = await loadConfig();

const fastify = Fastify({
  logger:
    config.NODE_ENV === 'development'
      ? {
          level: 'info',
          transport: {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'HH:MM:ss',
            },
          },
        }
      : { level: 'error' },
});

fastify.decorate('config', config);

await fastify.register(sensible);
await fastify.register(cors, {
  origin: config.NODE_ENV === 'development' ? '*' : config.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
});
await fastify.register(helmet, { global: true });

fastify.addHook('onClose', async (instance) => {
  instance.log.info(messages.SHUTDOWN_SUCCESS);
});

fastify.setErrorHandler((error, request, reply) => {
  request.log.error({ err: error }, messages.HANDLER_ERROR);

  if (error.validation) {
    reply.badRequest(error.message);
    return;
  }

  const statusCode = error.statusCode ?? 500;
  const message =
    statusCode >= 500 ? messages.INTERNAL_SERVER_ERROR : error.message;

  reply.code(statusCode).send({ error: message });
});

await fastify.register(routes);

async function gracefulShutdown(signal) {
  fastify.log.info(messages.SHUTDOWN_SIGNAL.replace('%s', signal));

  const forcedShutdownTimer = setTimeout(() => {
    fastify.log.error(messages.SHUTDOWN_FORCED);
    process.exit(1);
  }, 10000);

  try {
    await fastify.close();
    clearTimeout(forcedShutdownTimer);
    process.exit(0);
  } catch (err) {
    fastify.log.error({ err }, messages.SHUTDOWN_ERROR);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  void gracefulShutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void gracefulShutdown('SIGTERM');
});

process.on('uncaughtException', (err) => {
  fastify.log.error({ err }, messages.UNCAUGHT_EXCEPTION);
  void gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (err) => {
  fastify.log.error({ err }, messages.UNHANDLED_REJECTION);
  void gracefulShutdown('unhandledRejection');
});

try {
  await fastify.listen({ port: config.PORT, host: config.HOSTNAME });
  fastify.log.info(
    messages.SERVER_STARTED.replace('%s', config.HOSTNAME).replace(
      '%d',
      config.PORT,
    ),
  );
} catch (err) {
  fastify.log.error({ err }, messages.STARTUP_ERROR);
  process.exit(1);
}
