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

const paginatedStudentListResponseSchema = {
  type: 'object',
  required: ['data', 'total', 'page', 'limit', 'totalPages'],
  properties: {
    data: studentListResponseSchema,
    total: { type: 'integer', minimum: 0 },
    page: { type: 'integer', minimum: 1 },
    limit: { type: 'integer', minimum: 1 },
    totalPages: { type: 'integer', minimum: 0 },
  },
  additionalProperties: false,
};

const studentResponseSchema = studentSchema;

const studentCourseDetailsSchema = {
  type: 'object',
  nullable: true,
  required: ['id', 'name', 'credits'],
  properties: {
    id: { type: 'integer', minimum: 1 },
    name: { type: 'string' },
    credits: { type: 'integer', minimum: 0 },
  },
  additionalProperties: true,
};

const studentDetailsResponseSchema = {
  type: 'object',
  required: [
    'id',
    'name',
    'grades',
    'course',
    'email',
    'image',
    'courseDetails',
  ],
  properties: {
    ...studentSchema.properties,
    courseDetails: studentCourseDetailsSchema,
  },
  additionalProperties: false,
};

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

const exportStudentsQuerySchema = {
  type: 'object',
  properties: {
    transform: { type: 'boolean', default: false },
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
  exportStudentsQuerySchema,
  createStudentBodySchema,
  updateStudentBodySchema,
  studentIdParamSchema,
  studentListResponseSchema,
  paginatedStudentListResponseSchema,
  studentResponseSchema,
  studentDetailsResponseSchema,
  deleteStudentResponseSchema,
  importStudentResponseSchema,
  exportStudentResponseSchema,
  errorResponseSchema,
};
