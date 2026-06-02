import typescript from 'typescript-eslint'

export default [
  { ignores: ['dist/**', 'coverage/**'] },
  ...typescript.configs.recommended,
  { rules: { 'no-else-return': 'error', 'no-var': 'error', 'prefer-const': 'error' } },
]
