import path from 'node:path';
import { sharedConfig, env } from './wdio.shared.conf.ts';

const appPackage = env('ANDROID_APP_PACKAGE');
const appActivity = env('ANDROID_APP_ACTIVITY');
const udid = env('ANDROID_UDID');
const platformVersion = env('ANDROID_PLATFORM_VERSION');

// Pakai APK kalau package/activity tidak di-set
const appCaps: WebdriverIO.Capabilities = appPackage
    ? { 'appium:appPackage': appPackage, 'appium:appActivity': appActivity }
    : { 'appium:app': path.resolve(env('ANDROID_APP_PATH', './apps/android.wdio.native.app.apk')) };

export const config: WebdriverIO.Config = {
    ...sharedConfig,
    specs: ['../test/specs/android/**/*.spec.ts'],
    port: 4723,
    services: [
        [
            'appium',
            {
                command: 'appium',
                // Load driver bisa lama di cold start (Windows), default 30s sering kurang
                appiumStartTimeout: 120000,
                args: {
                    relaxedSecurity: true,
                    useDrivers: 'uiautomator2',
                    log: './logs/appium.log',
                },
            },
        ],
    ],
    capabilities: [
        {
            platformName: 'Android',
            'appium:automationName': 'UiAutomator2',
            'appium:deviceName': env('ANDROID_DEVICE_NAME', 'Android Emulator'),
            ...(platformVersion && { 'appium:platformVersion': platformVersion }),
            ...(udid && { 'appium:udid': udid }),
            ...appCaps,
            'appium:autoGrantPermissions': true,
            'appium:newCommandTimeout': 240,
            'appium:noReset': false,
        },
    ],
};
