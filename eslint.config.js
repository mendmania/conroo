import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import vue from 'eslint-plugin-vue'
import prettier from 'eslint-config-prettier'

export default defineConfigWithVueTs(
  { ignores: ['dist/**', 'coverage/**', 'test-results/**', 'playwright-report/**'] },
  vue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'vue/require-explicit-emits': 'error',
      'vue/no-setup-props-reactivity-loss': 'error',
      'vue/prefer-use-template-ref': 'error',
      'vue/no-unused-refs': 'error',
    },
  },
  prettier,
)
