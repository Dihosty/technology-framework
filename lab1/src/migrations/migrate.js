import path from 'path';
import { createHash } from 'crypto';
import { pathToFileURL } from 'url';
import { StudentModel } from '#models/student.model';
import { mkDir, readJson, writeJson, listJson } from '#utils/fileSystem';

const dataRoot = path.join(process.cwd(), 'data');
const studentsDir = path.join(dataRoot, 'students');
const versionFile = path.join(dataRoot, 'version.json');

function hashModel() {
  return createHash('md5').update(JSON.stringify(StudentModel)).digest('hex');
}

async function checkVersion() {
  await mkDir(dataRoot);
  await mkDir(studentsDir);

  const currentHash = hashModel();
  const version = await readJson(versionFile);

  if (!version) {
    await writeJson(versionFile, { modelHash: currentHash });
    return {
      changed: false,
      currentHash,
      savedHash: currentHash,
      initialized: true,
    };
  }

  const savedHash = version.modelHash;
  return {
    changed: currentHash !== savedHash,
    currentHash,
    savedHash,
    initialized: false,
  };
}

async function migrate() {
  await mkDir(dataRoot);
  await mkDir(studentsDir);

  const currentHash = hashModel();
  const version = await readJson(versionFile);
  const savedHash = version?.modelHash || null;

  if (savedHash === currentHash) {
    return { migrated: false, updated: 0, currentHash, savedHash };
  }

  const files = await listJson(studentsDir);

  let updated = 0;
  for (const fileName of files) {
    const filePath = path.join(studentsDir, fileName);
    const payload = await readJson(filePath);

    if (!payload) {
      continue;
    }

    const normalized = {
      ...StudentModel,
      ...payload,
      id: payload.id,
    };

    await writeJson(filePath, normalized);
    updated += 1;
  }

  await writeJson(versionFile, { modelHash: currentHash });
  return { migrated: true, updated, currentHash, savedHash };
}

const isDirectRun = process.argv[1]
  ? import.meta.url === pathToFileURL(process.argv[1]).href
  : false;

if (isDirectRun) {
  try {
    const result = await migrate();

    if (result.migrated) {
      console.log(`Migration completed. Updated files: ${result.updated}.`);
    } else {
      console.log('Migration is not required.');
    }
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
  }
}

export { hashModel, checkVersion, migrate };
