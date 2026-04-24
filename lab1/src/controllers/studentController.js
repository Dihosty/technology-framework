import fs from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';
import Ajv from 'ajv';
import { parse as parseCsv } from 'csv-parse/sync';
import { stringify as stringifyCsvStream } from 'csv-stringify';
import * as studentService from '#services/studentService';
import * as studentRepository from '#data/studentRepository';
import { getCourseDetails } from '#services/studentDetailsService';
import * as messages from '#constants/messages';
import { createStudentBodySchema } from '#schemas/student.schema';
import { mkDir, listJson, readJson } from '#utils/fileSystem';
import { addImageUrl } from '#utils/imageUrl';
import { StudentAvgGradeTransform } from '../transforms/studentAvgGradeTransform.js';
import { NdjsonStringifyTransform } from '../transforms/ndjsonStringifyTransform.js';
import { studentEvents } from '#utils/events';

const ajv = new Ajv({ allErrors: true, removeAdditional: false });
const checkStudent = ajv.compile(createStudentBodySchema);

const maxSize = 5 * 1024 * 1024;
const imageTypes = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

function toGrades(raw) {
  if (Array.isArray(raw)) {
    return raw.map(Number);
  }

  if (typeof raw !== 'string') {
    return [];
  }

  const text = raw.trim();

  if (text.startsWith('[')) {
    try {
      return JSON.parse(text).map(Number);
    } catch {
      return [];
    }
  }

  return text
    .split(/[|,]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map(Number);
}

function toStudent(raw) {
  return {
    name: String(raw.name || '').trim(),
    grades: toGrades(raw.grades),
    course: Number(raw.course),
    email: raw.email ? String(raw.email).trim() : '',
    image: raw.image ? String(raw.image).trim() : null,
  };
}

function pickDelim(text) {
  const line = String(text || '').split(/\r?\n/, 1)[0] || '';
  const commas = (line.match(/,/g) || []).length;
  const semis = (line.match(/;/g) || []).length;
  return semis >= commas ? ';' : ',';
}

function parseRows(text) {
  let headers = [];
  const rows = parseCsv(text, {
    columns: (h) => {
      headers = h.map((x) =>
        String(x || '')
          .replace(/^\ufeff/, '')
          .trim()
          .toLowerCase(),
      );
      return headers;
    },
    delimiter: pickDelim(text),
    bom: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
  });
  const need = ['name', 'grades', 'course', 'email'];
  if (!need.every((n) => headers.includes(n))) {
    throw new Error('CSV must contain columns name,grades,course,email');
  }
  return rows;
}

function err(errors = []) {
  return errors
    .map((e) => (e.instancePath.slice(1) || 'record') + ' ' + e.message)
    .join('; ');
}

function sortByFileId(a, b) {
  const aId = Number(String(a).replace(/\.json$/i, ''));
  const bId = Number(String(b).replace(/\.json$/i, ''));
  return aId - bId;
}

function createStudentsStream(mapper = (student) => student) {
  return Readable.from(
    (async function* readStudents() {
      const files = await listJson(studentRepository.studentsDir);
      files.sort(sortByFileId);

      for (const file of files) {
        const student = await readJson(
          path.join(studentRepository.studentsDir, file),
        );
        if (!student) {
          continue;
        }

        yield mapper(student);
      }
    })(),
    { objectMode: true },
  );
}

async function getStudents(request) {
  const course = request.query.course;
  const students = await studentService.getAllStudents(course);
  return students.map((student) => addImageUrl(request, student));
}

async function getStudentsPaged(request) {
  const page = Number(request.query.page || 1);
  const limit = Number(request.query.limit || 10);
  const result = await studentService.getStudentsPage(page, limit);

  return {
    ...result,
    data: result.data.map((student) => addImageUrl(request, student)),
  };
}

async function createStudent(request, reply) {
  const newStudent = await studentService.createStudent(request.body);
  studentEvents.emit('student:created', addImageUrl(request, newStudent));
  reply.code(201);
  return addImageUrl(request, newStudent);
}

async function getStudentById(request, reply) {
  const id = request.params.id;

  const student = await studentService.getStudentById(id);
  if (!student) {
    return reply.notFound(messages.NOT_FOUND);
  }

  return addImageUrl(request, student);
}

async function getStudentDetails(request, reply) {
  const id = request.params.id;

  const student = await studentService.getStudentById(id);
  if (!student) {
    return reply.notFound(messages.NOT_FOUND);
  }

  const courseDetails = await getCourseDetails(student.course);

  return addImageUrl(request, {
    ...student,
    courseDetails,
  });
}

async function updateStudent(request, reply) {
  const id = request.params.id;

  const student = await studentService.getStudentById(id);
  if (!student) {
    return reply.notFound(messages.NOT_FOUND);
  }

  const updatedStudent = await studentService.updateStudent(id, request.body);
  studentEvents.emit('student:updated', addImageUrl(request, updatedStudent));
  return addImageUrl(request, updatedStudent);
}

async function deleteStudent(request, reply) {
  const id = request.params.id;
  const deleted = await studentService.deleteStudent(id);

  if (!deleted) {
    return reply.notFound(messages.NOT_FOUND);
  }

  studentEvents.emit('student:deleted', Number(id));

  return { message: messages.STUDENT_REMOVED };
}

async function exportStudents(request, reply) {
  const transform = request.query.transform === true;

  let sourceStream = createStudentsStream();
  if (transform) {
    sourceStream = sourceStream.pipe(new StudentAvgGradeTransform());
  }

  const csvStream = stringifyCsvStream({
    header: true,
    delimiter: ';',
    columns: transform
      ? ['id', 'name', 'avgGrade', 'course', 'email', 'image']
      : ['id', 'name', 'grades', 'course', 'email', 'image'],
    cast: {
      object(value) {
        return JSON.stringify(value);
      },
    },
  });

  reply.headers({
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="export.csv"',
  });

  return reply.send(sourceStream.pipe(csvStream));
}

async function streamStudents(request, reply) {
  reply.type('application/x-ndjson');

  const sourceStream = createStudentsStream((student) =>
    addImageUrl(request, student),
  );

  return reply.send(sourceStream.pipe(new NdjsonStringifyTransform()));
}

async function importStudents(request, reply) {
  const file = await request.file();

  if (!file) {
    reply.code(400);
    return {
      statusCode: 400,
      error: 'Bad Request',
      message: 'File is required',
    };
  }

  const rawBuffer = await file.toBuffer();
  const ext = path.extname(file.filename || '').toLowerCase();

  let sourceRows = [];
  try {
    if (file.mimetype === 'application/json' || ext === '.json') {
      const parsed = JSON.parse(rawBuffer.toString('utf-8'));
      sourceRows = Array.isArray(parsed) ? parsed : [parsed];
    } else if (
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      ext === '.csv'
    ) {
      sourceRows = parseRows(rawBuffer.toString('utf-8'));
    } else {
      reply.code(400);
      return {
        statusCode: 400,
        error: 'Bad Request',
        message: 'Only CSV and JSON files are supported',
      };
    }
  } catch (error) {
    reply.code(400);
    return {
      statusCode: 400,
      error: 'Bad Request',
      message: `Invalid file format: ${error.message}`,
    };
  }

  let imported = 0;
  const rejected = [];

  for (let i = 0; i < sourceRows.length; i += 1) {
    const rowNumber = i + 1;
    const payload = toStudent(sourceRows[i]);
    const valid = checkStudent(payload);

    if (!valid) {
      rejected.push({
        row: rowNumber,
        reason: err(checkStudent.errors),
      });
      continue;
    }

    await studentService.createStudent(payload);
    imported += 1;
  }

  reply.code(201);
  return {
    imported,
    rejectedCount: rejected.length,
    rejected,
  };
}

async function uploadStudentImage(request, reply) {
  const id = request.params.id;
  const student = await studentService.getStudentById(id);

  if (!student) {
    return reply.notFound(messages.NOT_FOUND);
  }

  const file = await request.file();
  if (!file) {
    return reply.badRequest('Image file is required');
  }

  const extension = imageTypes[file.mimetype];
  if (!extension) {
    return reply.badRequest('Only image/jpeg and image/png supported');
  }

  const buffer = await file.toBuffer();
  if (buffer.length > maxSize) {
    return reply.badRequest('Image size exceeds 5MB limit');
  }

  const uploadDir = path.join(process.cwd(), 'uploads', String(id));
  await mkDir(uploadDir);

  const fileName = `image.${extension}`;
  const filePath = path.join(uploadDir, fileName);
  await fs.writeFile(filePath, buffer);

  const relativeImagePath = `/${id}/${fileName}`;
  const updated = await studentService.updateStudent(id, {
    image: relativeImagePath,
  });

  return addImageUrl(request, updated);
}

export {
  getStudents,
  getStudentsPaged,
  getStudentById,
  getStudentDetails,
  createStudent,
  updateStudent,
  deleteStudent,
  exportStudents,
  streamStudents,
  importStudents,
  uploadStudentImage,
};
