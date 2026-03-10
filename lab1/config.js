const fs = require('fs');
const { validate, formatErrors } = require('./schemas/validator');
const configSchema = require('./schemas/config.schema');

if (fs.existsSync('.env')) {
  const envFile = fs.readFileSync('.env', 'utf-8');

  envFile.split('\n').forEach((line) => {
    const [key, value] = line.split('=');
    if (key && value) {
      let val = value.trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      process.env[key.trim()] = val;
    }
  });
}

// Extract variables
const envConfig = {
  PORT: process.env.PORT,
  HOSTNAME: process.env.HOSTNAME,
  NODE_ENV: process.env.NODE_ENV,
};

// Validate configuration
const { valid, errors } = validate(configSchema, envConfig);

if (!valid) {
  console.error('Configuration validation failed:');
  console.error(formatErrors(errors));
  process.exit(1);
}

// Export configuration
module.exports = {
  PORT: Number(envConfig.PORT),
  HOSTNAME: envConfig.HOSTNAME,
  NODE_ENV: envConfig.NODE_ENV,
};
