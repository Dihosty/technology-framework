import fs from 'fs/promises';
import path from 'path';
import { mkDir, listJson, rmDir } from '#utils/fileSystem';

const studentsDir = path.join(process.cwd(), 'data', 'students');
const backupsDir = path.join(process.cwd(), 'data', 'backups');

async function backup(max = 5) {
  await mkDir(studentsDir);
  await mkDir(backupsDir);

  const now = new Date();
  const twoDigits = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}_${twoDigits(now.getHours())}-${twoDigits(now.getMinutes())}-${twoDigits(now.getSeconds())}`;
  const backupDir = path.join(backupsDir, stamp);
  await mkDir(backupDir);

  const studentFiles = await listJson(studentsDir);

  await Promise.all(
    studentFiles.map(async (name) => {
      const source = path.join(studentsDir, name);
      const destination = path.join(backupDir, name);
      await fs.copyFile(source, destination);
    }),
  );

  const dirs = await fs.readdir(backupsDir, { withFileTypes: true });
  const sorted = await Promise.all(
    dirs
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const fullPath = path.join(backupsDir, entry.name);
        const stat = await fs.stat(fullPath);
        return { name: entry.name, time: stat.mtimeMs };
      }),
  );

  sorted.sort((a, b) => b.time - a.time);
  const stale = sorted.slice(max).map((item) => item.name);
  await Promise.all(stale.map((name) => rmDir(path.join(backupsDir, name))));

  return { backupDir, copiedFiles: studentFiles.length };
}

export { backup, studentsDir, backupsDir };
