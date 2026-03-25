const studentSchema = {
  type: 'object',
  required: ['id', 'name', 'grades', 'course', 'email', 'image'],
  properties: {
    id: { type: 'integer', minimum: 1 },
    name: { type: 'string', minLength: 1, maxLength: 50 },
    grades: {
      type: 'array',
      minItems: 1,
      items: { type: 'integer', minimum: 1, maximum: 5 },
    },
    course: { type: 'integer', minimum: 1, maximum: 5 },
    email: { type: 'string' },
    image: {
      anyOf: [{ type: 'string', minLength: 1 }, { type: 'null' }],
    },
  },
  additionalProperties: false,
};

const studentListResponseSchema = {
  type: 'array',
  items: studentSchema,
};

const studentResponseSchema = studentSchema;

const createStudentBodySchema = {
  type: 'object',
  required: ['name', 'grades', 'course', 'email'],
  properties: {
    name: { type: 'string', minLength: 1, maxLength: 50 },
    grades: {
      type: 'array',
      minItems: 1,
      items: { type: 'integer', minimum: 1, maximum: 5 },
    },
    course: { type: 'integer', minimum: 1, maximum: 5 },
    email: { type: 'string' },
    image: {
      anyOf: [{ type: 'string', minLength: 1 }, { type: 'null' }],
    },
  },
  additionalProperties: false,
};

const updateStudentBodySchema = {
  type: 'object',
  minProperties: 1,
  properties: {
    name: { type: 'string', minLength: 1, maxLength: 50 },
    grades: {
      type: 'array',
      minItems: 1,
      items: { type: 'integer', minimum: 1, maximum: 5 },
    },
    course: { type: 'integer', minimum: 1, maximum: 5 },
    email: { type: 'string' },
    image: {
      anyOf: [{ type: 'string', minLength: 1 }, { type: 'null' }],
    },
  },
  additionalProperties: false,
};

const studentIdParamSchema = {
  type: 'object',
  required: ['id'],
  properties: {
    id: { type: 'integer', minimum: 1 },
  },
  additionalProperties: false,
};

const getStudentsQuerySchema = {
  type: 'object',
  properties: {
    course: { type: 'integer', minimum: 1, maximum: 5 },
  },
  additionalProperties: false,
};

const deleteStudentResponseSchema = {
  type: 'object',
  required: ['message'],
  properties: {
    message: { type: 'string' },
  },
  additionalProperties: false,
};

const importStudentResponseSchema = {
  type: 'object',
  required: ['imported', 'rejectedCount', 'rejected'],
  properties: {
    imported: { type: 'integer', minimum: 0 },
    rejectedCount: { type: 'integer', minimum: 0 },
    rejected: {
      type: 'array',
      items: {
        type: 'object',
        required: ['row', 'reason'],
        properties: {
          row: { type: 'integer', minimum: 1 },
          reason: { type: 'string', minLength: 1 },
        },
        additionalProperties: false,
      },
    },
  },
  additionalProperties: false,
};

const exportStudentResponseSchema = { type: 'string' };

const errorResponseSchema = {
  type: 'object',
  properties: {
    statusCode: { type: 'number' },
    error: { type: 'string' },
    message: { type: 'string' },
  },
  required: ['statusCode', 'error', 'message'],
  additionalProperties: false,
};

export {
  getStudentsQuerySchema,
  createStudentBodySchema,
  updateStudentBodySchema,
  studentIdParamSchema,
  studentListResponseSchema,
  studentResponseSchema,
  deleteStudentResponseSchema,
  importStudentResponseSchema,
  exportStudentResponseSchema,
  errorResponseSchema,
};
