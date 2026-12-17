import { expect } from '@wdio/globals';
import LoginScreen from '../../pageobjects/android/login.screen.ts';
import { requireEnv } from '../../helpers/env.ts';

const ANDROID_EMAIL = requireEnv('ANDROID_EMAIL');
const ANDROID_PASSWORD = requireEnv('ANDROID_PASSWORD');

describe('Android - Login', () => {
    beforeEach(async () => {
        await LoginScreen.open();
    });

    it('login dengan kredensial valid menampilkan alert sukses', async () => {
        await LoginScreen.login(ANDROID_EMAIL, ANDROID_PASSWORD);

        expect(await LoginScreen.getAlertText()).toContain('You are logged in!');
        await LoginScreen.dismissAlert();
    });
});
