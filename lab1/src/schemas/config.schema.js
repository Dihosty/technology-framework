const configSchema = {
  type: 'object',
  required: ['PORT', 'HOSTNAME', 'NODE_ENV', 'ADMIN_API_KEY', 'CORS_ORIGIN'],
  properties: {
    PORT: {
      type: 'number',
      default: 3000,
      minimum: 1,
      maximum: 65535,
    },
    HOSTNAME: {
      type: 'string',
      default: 'localhost',
      minLength: 1,
    },
    NODE_ENV: {
      type: 'string',
      enum: ['development', 'production'],
      default: 'development',
    },
    ADMIN_API_KEY: {
      type: 'string',
      minLength: 8,
    },
    CORS_ORIGIN: {
      type: 'string',
      minLength: 1,
    },
    GITHUB_TOKEN: {
      type: 'string',
      minLength: 1,
      nullable: true,
      default: null,
    },
  },
};

export default configSchema;
