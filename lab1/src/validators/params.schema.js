const studentIdParamSchema = {
  type: 'object',
  properties: {
    id: {
      type: 'string',
      pattern: '^[0-9]+$',
      description: 'Student ID',
    },
  },
  required: ['id'],
  additionalProperties: false,
};

module.exports = {
  studentIdParamSchema,
};
