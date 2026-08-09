import { defineConfig } from 'vitest/config';

const enforceCoverageThresholds = process.env.SALLYTEST_COVERAGE_CHECK === '1';

export default defineConfig({
    test: {
        include: ['test/**/*.test.ts'],
        environment: 'node',
        coverage: {
            provider: 'v8',
            include: ['src/**/*.ts'],
            reporter: ['text', 'text-summary'],
            ...(enforceCoverageThresholds
                ? {
                    thresholds: {
                        statements: 100,
                        branches: 100,
                        functions: 100,
                        lines: 100,
                    },
                }
                : {}),
        },
    },
});
