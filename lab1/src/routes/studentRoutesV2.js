import { getStudentsPaged } from '#controllers/studentController';
import {
  errorResponseSchema,
  paginatedStudentListResponseSchema,
} from '#schemas/student.schema';

async function studentRoutesV2(fastify) {
  fastify.get('/students', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, default: 10 },
        },
        additionalProperties: false,
      },
      response: {
        200: paginatedStudentListResponseSchema,
        400: errorResponseSchema,
      },
    },
    handler: getStudentsPaged,
  });
}

export default studentRoutesV2;
