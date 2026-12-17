import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';

export const env = (key: string, fallback = ''): string => process.env[key]?.trim() || fallback;

/**
 * Config yang dipakai bareng oleh web & android.
 * Platform config tinggal spread ini lalu tambah specs/capabilities/services.
 */
export const sharedConfig: WebdriverIO.Config = {
    runner: 'local',
    tsConfigPath: './tsconfig.json',

    capabilities: [],
    maxInstances: Number(env('MAX_INSTANCES', '1')),

    logLevel: env('LOG_LEVEL', 'warn') as WebdriverIO.Config['logLevel'],
    outputDir: './logs',
    bail: 0,
    waitforTimeout: 15000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 2,

    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 120000,
    },

    reporters: [
        'spec',
        [
            'allure',
            {
                outputDir: 'allure-results',
                disableWebdriverStepsReporting: true,
                disableWebdriverScreenshotsReporting: false,
            },
        ],
    ],

    afterTest: async function (test, _context, { passed }) {
        if (passed) return;
        const dir = path.resolve('screenshots');
        fs.mkdirSync(dir, { recursive: true });
        const name = `${test.parent} - ${test.title}`.replace(/[^a-z0-9-_ ]/gi, '_');
        await browser.saveScreenshot(path.join(dir, `${name}.png`));
    },
};
