import path from 'path';
import {
  mkDir,
  readJson,
  writeJson,
  delFile,
  listJson,
} from '#utils/fileSystem';
import { StudentModel } from '#models/student.model';

const dir = path.join(process.cwd(), 'data', 'students');

export async function findAll() {
  await mkDir(dir);
  const files = await listJson(dir);

  const students = await Promise.all(
    files.map((file) => readJson(path.join(dir, file))),
  );

  return students.filter(Boolean);
}

export async function findByCourse(course) {
  const students = await findAll();
  return students.filter((student) => student.course === course);
}

async function getNextId() {
  const students = await findAll();
  if (students.length === 0) {
    return 1;
  }

  return (
    students.reduce(
      (max, student) => Math.max(max, Number(student.id) || 0),
      0,
    ) + 1
  );
}

export async function findById(id) {
  await mkDir(dir);
  const filePath = path.join(dir, `${id}.json`);
  return readJson(filePath);
}

export async function create(item) {
  await mkDir(dir);

  const id = await getNextId();
  const newItem = { ...StudentModel, ...item, id, image: item.image ?? null };

  const filePath = path.join(dir, `${id}.json`);

  await writeJson(filePath, newItem);

  return newItem;
}

export async function update(id, updates) {
  await mkDir(dir);

  const item = await findById(id);
  if (!item) {
    return null;
  }

  const updated = { ...item, ...updates, id: item.id };

  const filePath = path.join(dir, `${id}.json`);

  await writeJson(filePath, updated);

  return updated;
}

export async function remove(id) {
  const filePath = path.join(dir, `${id}.json`);
  return delFile(filePath);
}
