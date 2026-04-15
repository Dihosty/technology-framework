import path from 'path';
import {
  mkDir,
  readJson,
  writeJson,
  delFile,
  listJson,
} from '#utils/fileSystem';
import { StudentModel } from '#models/student.model';

const studentsDir = path.join(process.cwd(), 'data', 'students');

async function findAll() {
  const files = await listJson(studentsDir);
  const students = await Promise.all(
    files.map(async (fileName) => {
      const filePath = path.join(studentsDir, fileName);
      return readJson(filePath);
    }),
  );

  return students
    .filter(Boolean)
    .sort((a, b) => Number(a.id || 0) - Number(b.id || 0));
}

async function findById(id) {
  await mkDir(studentsDir);
  const filePath = path.join(studentsDir, `${id}.json`);
  return readJson(filePath);
}

async function findByCourse(course) {
  const students = await findAll();
  return students.filter((student) => student.course === course);
}

async function findPage(page = 1, limit = 10) {
  const students = await findAll();
  const total = students.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  const offset = (page - 1) * limit;

  return {
    data: students.slice(offset, offset + limit),
    total,
    page,
    limit,
    totalPages,
  };
}

function makeStudent(data, id) {
  return {
    ...StudentModel,
    ...data,
    id,
  };
}

async function getNextId() {
  const students = await findAll();
  if (students.length === 0) {
    return 1;
  }

  const maxId = students.reduce(
    (acc, student) => Math.max(acc, Number(student.id) || 0),
    0,
  );

  return maxId + 1;
}

async function create(studentData) {
  await mkDir(studentsDir);

  const id = await getNextId();
  const newStudent = makeStudent(studentData, id);

  const filePath = path.join(studentsDir, `${id}.json`);
  await writeJson(filePath, newStudent);

  return newStudent;
}

async function update(id, updates) {
  await mkDir(studentsDir);

  const existing = await findById(id);
  if (!existing) {
    return null;
  }

  const updated = {
    ...existing,
    ...updates,
    id: existing.id,
  };

  const filePath = path.join(studentsDir, `${id}.json`);
  await writeJson(filePath, updated);

  return updated;
}

async function remove(id) {
  await mkDir(studentsDir);

  const filePath = path.join(studentsDir, `${id}.json`);
  return delFile(filePath);
}

export {
  studentsDir,
  makeStudent,
  findAll,
  findById,
  findByCourse,
  findPage,
  create,
  update,
  remove,
};
