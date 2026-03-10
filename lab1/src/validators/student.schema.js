const createStudentSchema = {
  type: 'object',
  properties: {
    name: {
      type: 'string',
      minLength: 1,
      maxLength: 50,
      description: 'Student name',
    },
    grades: {
      type: 'array',
      items: {
        type: 'number',
        minimum: 1,
        maximum: 5,
      },
      minItems: 1,
      description: 'Array of student grades (1-5)',
    },
    course: {
      type: 'number',
      minimum: 1,
      maximum: 5,
      description: 'Course number (1-5)',
    },
  },
  required: ['name', 'grades', 'course'],
  additionalProperties: false,
};

const updateStudentSchema = {
  type: 'object',
  properties: {
    name: {
      type: 'string',
      minLength: 1,
      maxLength: 50,
    },
    grades: {
      type: 'array',
      items: {
        type: 'number',
        minimum: 1,
        maximum: 5,
      },
      minItems: 1,
    },
    course: {
      type: 'number',
      minimum: 1,
      maximum: 5,
    },
    id: {
      not: {},
      description: 'ID cannot be updated',
    },
  },
  additionalProperties: false,
  minProperties: 1,
};

module.exports = {
  createStudentSchema,
  updateStudentSchema,
};
