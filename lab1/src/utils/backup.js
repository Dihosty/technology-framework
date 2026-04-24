import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { createGzip } from 'zlib';
import { mkDir } from '#utils/fileSystem';
import { createStudentRepository } from '#data/studentRepository';

const backupsDir = path.join(process.cwd(), 'data', 'backups');

function toTimestamp(date = new Date()) {
  const twoDigits = (n) => String(n).padStart(2, '0');

  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}_${twoDigits(date.getHours())}-${twoDigits(date.getMinutes())}-${twoDigits(date.getSeconds())}`;
}

async function* stringifyStudents(students) {
  for (const student of students) {
    yield `${JSON.stringify(student)}\n`;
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

async function backup(db, max = 5) {
  await mkDir(backupsDir);

  const repository = createStudentRepository(db);
  const students = await repository.findAll();

  const stamp = toTimestamp();
  const backupFile = path.join(backupsDir, `${stamp}.gz`);

  await pipeline(
    Readable.from(stringifyStudents(students)),
    createGzip(),
    fs.createWriteStream(backupFile),
  );

  await removeOldBackups(max);

  return { backupFile, copiedFiles: students.length };
}

export { backup, backupsDir };
