export default [{
  ignores: ['dist/**', '.portfolio-build-*/**'],
}, {
  files: ['**/*.js'],
  rules: {
    'no-constant-binary-expression': 'error',
    'no-dupe-keys': 'error',
    'no-empty': 'error',
    'no-unreachable': 'error',
    'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-var': 'error',
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    'no-script-url': 'error',
    'prefer-const': 'error',
  },
}, {
  files: ['app.js', 'src/**/*.js'],
  rules: {
    'no-restricted-syntax': [
      'error',
      'MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML)$/]',
      'MemberExpression[object.name="document"][property.name=/^(write|writeln)$/]',
    ],
  },
}];
