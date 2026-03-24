import healthRoutes from '#routes/healthRoutes';
import studentRoutes from '#routes/studentRoutes';

async function routes(fastify) {
  await fastify.register(healthRoutes);
  await fastify.register(studentRoutes);
}

export default routes;
