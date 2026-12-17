import { sharedConfig, env } from './wdio.shared.conf.ts';

const browserName = env('BROWSER', 'chrome');
const headless = env('HEADLESS', 'false') === 'true';

const browserArgs = (): WebdriverIO.Capabilities => {
    switch (browserName) {
        case 'firefox':
            return { 'moz:firefoxOptions': { args: headless ? ['-headless'] : [] } };
        case 'MicrosoftEdge':
            return { 'ms:edgeOptions': { args: headless ? ['--headless=new'] : [] } };
        default:
            return {
                'goog:chromeOptions': {
                    args: [
                        '--window-size=1366,768',
                        ...(headless ? ['--headless=new', '--disable-gpu'] : []),
                        ...(process.env.CI === 'true' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
                    ],
                },
            };
    }
};

export const config: WebdriverIO.Config = {
    ...sharedConfig,
    specs: ['../test/specs/web/**/*.spec.ts'],
    baseUrl: env('WEB_BASE_URL', 'https://www.saucedemo.com'),
    capabilities: [
        {
            browserName,
            ...browserArgs(),
        },
    ],
};
