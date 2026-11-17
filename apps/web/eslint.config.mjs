import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FlatCompat } from '@eslint/eslintrc'

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) })

const networkRules = {
  'no-restricted-globals': [
    'error',
    { name: 'fetch', message: '네트워크 호출은 lib/preregister.ts 와 lib/consent.ts 에서만 쓴다.' },
    { name: 'XMLHttpRequest', message: '네트워크 호출은 lib/preregister.ts 와 lib/consent.ts 에서만 쓴다.' },
  ],
  'no-restricted-properties': [
    'error',
    ...['window', 'globalThis', 'self'].flatMap((object) => [
      { object, property: 'fetch', message: '네트워크 호출은 lib/preregister.ts 와 lib/consent.ts 에서만 쓴다.' },
      { object, property: 'XMLHttpRequest', message: '네트워크 호출은 lib/preregister.ts 와 lib/consent.ts 에서만 쓴다.' },
    ]),
    { object: 'navigator', property: 'sendBeacon', message: '네트워크 호출은 lib/preregister.ts 와 lib/consent.ts 에서만 쓴다.' },
  ],
  'no-restricted-syntax': [
    'error',
    {
      selector: "MemberExpression[property.name='sendBeacon']",
      message: '네트워크 호출은 lib/preregister.ts 와 lib/consent.ts 에서만 쓴다.',
    },
  ],
}

const networkRulesOff = Object.fromEntries(Object.keys(networkRules).map((name) => [name, 'off']))

const xlsxPopulateMessage = 'xlsx-populate 는 시험 자료 만들기 전용이라 앱 코드에서 쓰지 않는다.'

const xlsxPopulateRule = {
  'no-restricted-imports': [
    'error',
    {
      paths: [{ name: 'xlsx-populate', message: xlsxPopulateMessage }],
      patterns: [{ group: ['xlsx-populate/*'], message: xlsxPopulateMessage }],
    },
  ],
}

const eslintConfig = [
  { ignores: ['.next/**', 'out/**', 'node_modules/**', '.ultra/**', 'next-env.d.ts'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    languageOptions: { globals: { fetch: 'readonly', XMLHttpRequest: 'readonly' } },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-console': 'error',
      ...networkRules,
    },
  },
  { files: ['lib/preregister.ts', 'lib/consent.ts'], rules: networkRulesOff },
  {
    files: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}', 'lib/**/*.{ts,tsx}'],
    ignores: ['**/*.test.ts', '**/*.test.tsx'],
    rules: xlsxPopulateRule,
  },
  { files: ['test/**'], rules: { ...networkRulesOff, 'no-console': 'off' } },
]

export default eslintConfig
