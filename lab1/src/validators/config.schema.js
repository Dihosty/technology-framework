module.exports = {
  type: 'object',
  properties: {
    PORT: {
      type: 'string',
      pattern: '^[0-9]+$',
      description: 'Server port number',
    },
    HOSTNAME: {
      type: 'string',
      minLength: 1,
      description: 'Server hostname',
    },
    NODE_ENV: {
      type: 'string',
      enum: ['development', 'production'],
      description: 'Node environment',
    },
  },
  required: ['PORT', 'HOSTNAME', 'NODE_ENV'],
  additionalProperties: false,
};
