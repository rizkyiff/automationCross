import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['test/specs/api/**/*.spec.ts'],
        setupFiles: ['dotenv/config', 'allure-vitest/setup'],
        reporters: [
            'default',
            ['allure-vitest/reporter', { resultsDir: 'allure-results' }],
        ],
        testTimeout: 30000,
    },
});
