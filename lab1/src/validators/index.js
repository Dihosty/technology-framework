/**
 * Barrel export for validators
 */

const { validate, formatErrors, ajv } = require('./validator');
const configSchema = require('./config.schema');
const {
  createStudentSchema,
  updateStudentSchema,
} = require('./student.schema');
const { getStudentsQuerySchema } = require('./query.schema');
const { studentIdParamSchema } = require('./params.schema');

module.exports = {
  validate,
  formatErrors,
  ajv,
  configSchema,
  createStudentSchema,
  updateStudentSchema,
  getStudentsQuerySchema,
  studentIdParamSchema,
};
