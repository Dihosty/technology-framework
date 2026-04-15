const sharedRepoSchema = {
  type: 'object',
  required: ['fullName', 'htmlUrl', 'sharedContributors'],
  properties: {
    fullName: { type: 'string' },
    htmlUrl: { type: 'string' },
    sharedContributors: { type: 'integer', minimum: 1 },
  },
  additionalProperties: false,
};

const sharedReposResponseSchema = {
  type: 'array',
  items: sharedRepoSchema,
};

const sharedReposQuerySchema = {
  type: 'object',
  required: ['repo'],
  properties: {
    repo: { type: 'string', minLength: 1 },
  },
  additionalProperties: false,
};

const githubErrorResponseSchema = {
  type: 'object',
  required: ['statusCode', 'error', 'message'],
  properties: {
    statusCode: { type: 'number' },
    error: { type: 'string' },
    message: { type: 'string' },
  },
  additionalProperties: false,
};

export {
  githubErrorResponseSchema,
  sharedReposQuerySchema,
  sharedReposResponseSchema,
};
