import Fastify from 'fastify';
import fastifyEnv from '@fastify/env';
import configSchema from '#schemas/config.schema';

async function loadConfig() {
  const configApp = Fastify({ logger: false });

  await configApp.register(fastifyEnv, {
    confKey: 'config',
    schema: configSchema,
    dotenv: true,
  });

  await configApp.ready();

  const config = { ...configApp.config };
  await configApp.close();

  return config;
}

export { loadConfig };
