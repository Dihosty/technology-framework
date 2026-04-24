import mongoose from 'mongoose';
import { loadConfig } from '#config';
import { getStudentModel } from '../../db/models/student.js';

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

async function seed() {
  const force = process.argv.includes('--force');
  const config = await loadConfig();
  const connection = await mongoose
    .createConnection(config.MONGO_URL, {
      dbName: config.MONGO_DB_NAME,
    })
    .asPromise();

  try {
    const Student = getStudentModel(connection);

    if (force) {
      await Student.deleteMany({});
    }

    const count = await Student.countDocuments();
    if (count > 0) {
      console.log(`Seed skipped. Database already has ${count} students.`);
      return;
    }

    const documents = seedStudents.map(({ id, ...student }) => ({
      _id: id,
      ...student,
      image: student.image ?? null,
    }));

    await Student.insertMany(documents, { ordered: true });

    const insertedCount = await Student.countDocuments();
    console.log(`Seed completed. Total students: ${insertedCount}.`);
  } finally {
    await connection.close();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
