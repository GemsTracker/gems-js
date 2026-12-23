import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import vitest from '@vitest/eslint-plugin';
import { configs, plugins } from 'eslint-config-airbnb-extended';

const testFiles = ['**/*.test.js', '**/*.spec.js', 'tests/**/*.js'];
const configFiles = ['*.config.js', '*.config.mjs'];

export default [
  { ignores: ['dist/', 'coverage/', 'node_modules/', 'public/'] },

  // Airbnb base (JavaScript)
  js.configs.recommended,
  plugins.stylistic,
  plugins.importX,
  ...configs.base.recommended,

  // Vue single-file components
  ...pluginVue.configs['flat/recommended'],

  // Vite, Vitest and ESLint config files may import devDependencies
  {
    files: configFiles,
    rules: {
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: true }],
    },
  },

  // Tests
  {
    files: testFiles,
    plugins: { vitest },
    languageOptions: {
      globals: { ...vitest.environments.env.globals },
    },
    rules: {
      ...vitest.configs.recommended.rules,
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: true }],
    },
  },

  // Project tweaks
  {
    rules: {
      // Allow mutating properties on DOM elements (directives), Pinia state and reducers
      'no-param-reassign': ['error', {
        props: true,
        ignorePropertyModificationsFor: ['el', 'state', 'acc'],
      }],
    },
  },
];