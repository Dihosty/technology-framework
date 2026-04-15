import { getSharedReposV1Handler } from '#controllers/githubController';
import {
  githubErrorResponseSchema,
  sharedReposQuerySchema,
  sharedReposResponseSchema,
} from '#schemas/github.schema';

async function githubRoutesV1(fastify) {
  fastify.get('/github/shared-repos', {
    schema: {
      querystring: sharedReposQuerySchema,
      response: {
        200: sharedReposResponseSchema,
        400: githubErrorResponseSchema,
      },
    },
    handler: getSharedReposV1Handler,
  });
}

export default githubRoutesV1;
