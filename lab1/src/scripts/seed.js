import path from 'path';
import { StudentModel } from '#models/student.model';
import { mkDir, rmDir, writeJson } from '#utils/fileSystem';

const seedStudents = [
  {
    id: 1,
    name: 'nazarij',
    grades: [5, 4, 5],
    course: 2,
    email: 'nazarij@nazarij.com',
  },
  {
    id: 2,
    name: 'test',
    grades: [5, 5, 4],
    course: 3,
    email: 'test@test.com',
  },
  {
    id: 3,
    name: 'student',
    grades: [4, 4, 5],
    course: 1,
    email: 'student@student.com',
  },
];

const studentsDir = path.join(process.cwd(), 'data', 'students');

async function seed() {
  await rmDir(studentsDir);
  await mkDir(studentsDir);

  for (const student of seedStudents) {
    const normalized = {
      ...StudentModel,
      ...student,
      id: student.id,
    };

    const filePath = path.join(studentsDir, `${student.id}.json`);
    await writeJson(filePath, normalized);
  }

  console.log(`Seed completed. Total students: ${seedStudents.length}.`);
}

seed().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
