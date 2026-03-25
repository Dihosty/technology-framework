import fs from 'fs/promises';
import path from 'path';

async function mkDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function readJson(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }

    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON in file: ${filePath}`);
    }

    throw error;
  }
}

async function writeJson(filePath, value) {
  const dir = path.dirname(filePath);
  await mkDir(dir);

  const tmpPath = filePath.replace(/\.json$/i, '.tmp.json');
  await fs.writeFile(tmpPath, JSON.stringify(value, null, 2), 'utf-8');
  await fs.rename(tmpPath, filePath);
}

async function delFile(filePath) {
  try {
    await fs.unlink(filePath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }

    throw error;
  }
}

async function listJson(dirPath) {
  await mkDir(dirPath);
  const files = await fs.readdir(dirPath);
  return files.filter(
    (name) => name.endsWith('.json') && !name.endsWith('.tmp.json'),
  );
}

async function rmDir(dirPath) {
  await fs.rm(dirPath, { recursive: true, force: true });
}

export { mkDir, readJson, writeJson, delFile, listJson, rmDir };
