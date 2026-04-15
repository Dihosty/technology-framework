import path from 'path';
import { fetchWithRetry } from '#utils/httpFetch';
import { mkDir, readJson, writeJson } from '#utils/fileSystem';

const cacheDir = path.join(process.cwd(), 'data', 'cache');
const cacheFile = path.join(cacheDir, 'reference.json');
const ttlMs = 120 * 1000;
const externalBaseUrl = 'http://127.0.0.1:3001';

async function readCache() {
  await mkDir(cacheDir);
  return (await readJson(cacheFile)) || {};
}

async function writeCache(cache) {
  await mkDir(cacheDir);
  await writeJson(cacheFile, cache);
}

function isFresh(entry) {
  return entry && Date.now() - entry.savedAt < ttlMs;
}

async function getCourseDetails(courseId) {
  const cache = await readCache();
  const key = String(courseId);
  const cached = cache[key];

  if (isFresh(cached)) {
    return cached.data;
  }

  try {
    const response = await fetchWithRetry(
      `${externalBaseUrl}/courses/${courseId}`,
    );
    const data = await response.json();
    cache[key] = { savedAt: Date.now(), data };
    await writeCache(cache);
    return data;
  } catch {
    return null;
  }
}

export { getCourseDetails };
