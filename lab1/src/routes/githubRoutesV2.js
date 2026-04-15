import { getSharedReposV2Handler } from '#controllers/githubController';
import {
  githubErrorResponseSchema,
  sharedReposQuerySchema,
  sharedReposResponseSchema,
} from '#schemas/github.schema';

async function githubRoutesV2(fastify) {
  fastify.get('/github/shared-repos', {
    schema: {
      querystring: sharedReposQuerySchema,
      response: {
        200: sharedReposResponseSchema,
        400: githubErrorResponseSchema,
      },
    },
    handler: getSharedReposV2Handler,
  });
}

export default githubRoutesV2;
