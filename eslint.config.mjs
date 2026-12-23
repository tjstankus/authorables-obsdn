import { defineConfig, globalIgnores } from 'eslint/config';
import obsidianmd from 'eslint-plugin-obsidianmd';
import tseslint from 'typescript-eslint';

const obsidianOnlyAtTheEdge = {
  name: 'obsidian',
  message: 'Only src/obsidian/** and src/main.ts may import obsidian. Depend on a port instead.',
};

export default defineConfig([
  globalIgnores(['node_modules', 'coverage', 'main.js', 'esbuild.config.mjs', 'scripts']),
  ...obsidianmd.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['eslint.config.mjs'] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.strictTypeChecked],
    rules: {
      complexity: ['error', 6],
      'max-depth': ['error', 2],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
  {
    // Everything except the adapters and the composition root stays free of Obsidian.
    files: ['src/**'],
    ignores: ['src/obsidian/**', 'src/main.ts'],
    rules: { 'no-restricted-imports': ['error', { paths: [obsidianOnlyAtTheEdge] }] },
  },
  {
    // The live test runs under Node, where Obsidian's requestUrl does not exist.
    files: ['test/live/**'],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    // The domain knows only itself: sibling modules, nothing else.
    files: ['src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!\\./)',
              message: 'src/domain may import only from src/domain (./sibling).',
            },
          ],
        },
      ],
    },
  },
]);
