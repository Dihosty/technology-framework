import { loadEnvFile } from './envLoader.js';
import { validate, formatErrors, configSchema } from '#validators';

// Load variables
loadEnvFile();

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
export default {
  PORT: Number(envConfig.PORT),
  HOSTNAME: envConfig.HOSTNAME,
  NODE_ENV: envConfig.NODE_ENV,
};
