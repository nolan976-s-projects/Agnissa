const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  globalIgnores(['expo-env.d.ts', 'dist/*', '.expo/*', '.agents/*', '.claude/*', 'docs/*']),
  expoConfig,
  prettierRecommended,
  {
    rules: {
      // Les textes sont en français : l'apostrophe est partout et React Native l'affiche sans échappement.
      'react/no-unescaped-entities': 'off',
    },
  },
  {
    // Les écrans ne lisent jamais les données fictives : ils passent par src/services.
    files: ['src/app/**', 'src/components/**', 'src/hooks/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@/mocks/*', '@/services/mock/*'], message: 'Passe par @/services.' },
          ],
        },
      ],
    },
  },
]);
