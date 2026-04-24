import healthRoutes from '#routes/healthRoutes';
import githubRoutesV1 from '#routes/githubRoutesV1';
import githubRoutesV2 from '#routes/githubRoutesV2';
import backupRoutes from '#routes/backupRoutes';
import studentRoutes from '#routes/studentRoutes';
import studentWsRoutes from '#routes/studentWsRoutes';
import studentRoutesV2 from '#routes/studentRoutesV2';

async function routes(fastify) {
  await fastify.register(healthRoutes, { prefix: '/api/v1' });
  await fastify.register(studentRoutes, { prefix: '/api/v1' });
  await fastify.register(studentWsRoutes, { prefix: '/api/v1' });
  await fastify.register(backupRoutes, { prefix: '/api/v1' });
  await fastify.register(githubRoutesV1, { prefix: '/api/v1' });
  await fastify.register(studentRoutesV2, { prefix: '/api/v2' });
  await fastify.register(githubRoutesV2, { prefix: '/api/v2' });
}

export default routes;
