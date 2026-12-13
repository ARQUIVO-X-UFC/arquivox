// Contrato de execução dos testes unitários — plan.md §9.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/domain/**/*.js'],
      thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
    },
  },
});
