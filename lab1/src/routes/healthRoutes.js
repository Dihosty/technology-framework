import {
  getHealth,
  getHealthDetails,
  verifyAdminApiKey,
} from '#controllers/healthController';
import {
  healthResponseSchema,
  healthDetailsResponseSchema,
} from '#schemas/health.schema';

async function healthRoutes(fastify) {
  fastify.get('/health', {
    schema: {
      response: {
        200: healthResponseSchema,
      },
    },
    handler: getHealth,
  });

  fastify.get('/health/details', {
    onRequest: [verifyAdminApiKey],
    schema: {
      security: [{ ApiKeyAuth: [] }],
      response: {
        200: healthDetailsResponseSchema,
      },
    },
    handler: getHealthDetails,
  });
}

export default healthRoutes;
