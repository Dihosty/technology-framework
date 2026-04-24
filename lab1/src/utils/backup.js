import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { createGzip } from 'zlib';
import { mkDir, listJson } from '#utils/fileSystem';

const studentsDir = path.join(process.cwd(), 'data', 'students');
const backupsDir = path.join(process.cwd(), 'data', 'backups');

function toTimestamp(date = new Date()) {
  const twoDigits = (n) => String(n).padStart(2, '0');

  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}_${twoDigits(date.getHours())}-${twoDigits(date.getMinutes())}-${twoDigits(date.getSeconds())}`;
}

async function* mergeStudentFiles(studentFiles) {
  for (const fileName of studentFiles) {
    const sourcePath = path.join(studentsDir, fileName);
    const sourceStream = fs.createReadStream(sourcePath, { encoding: 'utf-8' });

    for await (const chunk of sourceStream) {
      yield chunk;
    }

    yield '\n';
  }
}

async function removeOldBackups(max = 5) {
  const entries = await fsp.readdir(backupsDir, { withFileTypes: true });
  const datedEntries = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(backupsDir, entry.name);
      const stat = await fsp.stat(fullPath);

      return {
        name: entry.name,
        isDirectory: entry.isDirectory(),
        time: stat.mtimeMs,
      };
    }),
  );

  datedEntries.sort((a, b) => b.time - a.time);
  const staleEntries = datedEntries.slice(max);

  await Promise.all(
    staleEntries.map(async (entry) => {
      const targetPath = path.join(backupsDir, entry.name);

      if (entry.isDirectory) {
        await fsp.rm(targetPath, { recursive: true, force: true });
        return;
      }

      await fsp.unlink(targetPath);
    }),
  );
}

async function backup(max = 5) {
  await mkDir(studentsDir);
  await mkDir(backupsDir);

  const studentFiles = await listJson(studentsDir);
  studentFiles.sort(
    (a, b) => Number(a.replace('.json', '')) - Number(b.replace('.json', '')),
  );

  const stamp = toTimestamp();
  const backupFile = path.join(backupsDir, `${stamp}.gz`);

  await pipeline(
    Readable.from(mergeStudentFiles(studentFiles)),
    createGzip(),
    fs.createWriteStream(backupFile),
  );

  await removeOldBackups(max);

  return { backupFile, copiedFiles: studentFiles.length };
}

export { backup, studentsDir, backupsDir };
