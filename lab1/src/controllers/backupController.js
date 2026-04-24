import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { backupsDir } from '#utils/backup';

function isValidTimestamp(value) {
  return /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$/.test(String(value || ''));
}

async function downloadBackup(request, reply) {
  const { timestamp } = request.params;

  if (!isValidTimestamp(timestamp)) {
    return reply.badRequest('Invalid backup timestamp format');
  }

  const filePath = path.join(backupsDir, `${timestamp}.gz`);

  try {
    await fsp.access(filePath);
  } catch {
    return reply.notFound('Backup not found');
  }

  reply.type('application/gzip');
  reply.header('Content-Disposition', `attachment; filename="${timestamp}.gz"`);

  return reply.send(fs.createReadStream(filePath));
}

export { downloadBackup };
