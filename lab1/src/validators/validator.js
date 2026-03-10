const Ajv = require('ajv');

const ajv = new Ajv({
  allErrors: true,
  removeAdditional: true,
  useDefaults: true,
  coerceTypes: false,
});

function validate(schema, data) {
  const validateFn = ajv.compile(schema);
  const valid = validateFn(data);

  return {
    valid,
    errors: valid ? null : validateFn.errors,
  };
}

function formatErrors(errors) {
  if (!errors || errors.length === 0) {
    return 'Validation failed';
  }

  return errors
    .map((err) => {
      const field = err.instancePath || err.params.missingProperty || 'data';
      return `${field}: ${err.message}`;
    })
    .join('; ');
}

module.exports = {
  validate,
  formatErrors,
  ajv,
};
