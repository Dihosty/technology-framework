const getStudentsQuerySchema = {
  type: 'object',
  properties: {
    course: {
      type: 'string',
      pattern: '^[1-5]$',
      description: 'Filter by course number (1-5)',
    },
  },
  additionalProperties: false,
};

module.exports = {
  getStudentsQuerySchema,
};
