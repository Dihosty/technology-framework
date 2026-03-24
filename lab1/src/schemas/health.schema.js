const healthResponseSchema = {
  type: 'object',
  required: ['status'],
  properties: {
    status: { type: 'string' },
  },
  additionalProperties: false,
};

const healthDetailsResponseSchema = {
  type: 'object',
  required: ['pid', 'nodeVersion', 'platform', 'uptime', 'memoryUsage'],
  properties: {
    pid: { type: 'number' },
    nodeVersion: { type: 'string' },
    platform: { type: 'string' },
    uptime: { type: 'number' },
    memoryUsage: {
      type: 'object',
      additionalProperties: { type: 'number' },
    },
  },
  additionalProperties: false,
};

export { healthResponseSchema, healthDetailsResponseSchema };
