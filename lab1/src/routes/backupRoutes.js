import { verifyAdminApiKey } from '#controllers/healthController';
import { downloadBackup } from '#controllers/backupController';
import {
  backupTimestampParamSchema,
  backupDownloadResponseSchema,
} from '#schemas/backup.schema';
import { errorResponseSchema } from '#schemas/student.schema';

async function backupRoutes(fastify) {
  fastify.get('/backups/:timestamp', {
    onRequest: [verifyAdminApiKey],
    schema: {
      security: [{ ApiKeyAuth: [] }],
      params: backupTimestampParamSchema,
      response: {
        200: backupDownloadResponseSchema,
        400: errorResponseSchema,
        401: errorResponseSchema,
        404: errorResponseSchema,
      },
    },
    handler: downloadBackup,
  });
}

export default backupRoutes;
