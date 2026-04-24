import Fastify from 'fastify';
import path from 'path';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import sensible from '@fastify/sensible';
import fastifyStatic from '@fastify/static';
import websocket from '@fastify/websocket';
import { loadConfig } from '#config';
import routes from '#routes';
import * as messages from '#constants/messages';
import { backup } from '#utils/backup';
import { checkVersion } from '#migrations/migrate';
import { mkDir } from '#utils/fileSystem';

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
await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});
await fastify.register(swagger, {
  openapi: {
    info: {
      title: 'Students API',
      description: 'API documentation for the students project',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
        },
      },
    },
  },
});
await fastify.register(swaggerUi, {
  routePrefix: '/docs',
});
await fastify.register(multipart, {
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

await mkDir(path.join(process.cwd(), 'uploads'));

await fastify.register(fastifyStatic, {
  root: path.join(process.cwd(), 'uploads'),
  prefix: '/',
});
await fastify.register(websocket);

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

try {
  const backupInfo = await backup();
  fastify.log.info(
    `Backup at ${backupInfo.backupFile}, files copied: ${backupInfo.copiedFiles}`,
  );
} catch (error) {
  fastify.log.warn({ err: error }, 'Backup failed Server continue');
}

try {
  const versionInfo = await checkVersion();
  if (versionInfo.changed) {
    fastify.log.warn(
      'Data schema changed. Run "npm run migrate" to update existing files.',
    );
  }
} catch (error) {
  fastify.log.warn(
    { err: error },
    'Schema version check failed. Server continue',
  );
}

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
  fastify.log.info(
    messages.DOCS_AVAILABLE.replace('%s', config.HOSTNAME)
      .replace('%d', config.PORT)
      .replace('%s', '/docs'),
  );
} catch (err) {
  fastify.log.error({ err }, messages.STARTUP_ERROR);
  process.exit(1);
}
