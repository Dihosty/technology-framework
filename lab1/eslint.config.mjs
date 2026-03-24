import globals from 'globals';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  { files: ['**/*.js'], languageOptions: { sourceType: 'module' } },
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message: 'Use fastify.config instead of process.env.',
        },
      ],
    },
  },
  {
    files: ['src/config/index.js'],
    rules: {
      'no-restricted-properties': 'off',
    },
  },
]);
