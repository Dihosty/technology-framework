const backupTimestampParamSchema = {
  type: 'object',
  required: ['timestamp'],
  properties: {
    timestamp: {
      type: 'string',
      pattern: '^\\d{4}-\\d{2}-\\d{2}_\\d{2}-\\d{2}-\\d{2}$',
    },
  },
  additionalProperties: false,
};

const backupDownloadResponseSchema = {
  type: 'string',
  format: 'binary',
};

export { backupTimestampParamSchema, backupDownloadResponseSchema };
