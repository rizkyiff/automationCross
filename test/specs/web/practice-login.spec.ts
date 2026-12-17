import { browser, expect } from '@wdio/globals';
import allure from '@wdio/allure-reporter';
import PracticeLoginPage from '../../pageobjects/web/practice-login.page.ts';
import PracticeLoggedInPage from '../../pageobjects/web/practice-logged-in.page.ts';
import { requireEnv } from '../../helpers/env.ts';

const VALID_USERNAME = requireEnv('PRACTICE_USERNAME');
const VALID_PASSWORD = requireEnv('PRACTICE_PASSWORD');

describe('Web Desktop - Practice Test Automation Login', () => {
    beforeEach(async () => {
        await allure.addFeature('Practice Test Login');
        await allure.addTag('web-desktop');
        await PracticeLoginPage.open();
    });

    it('TC-01 @smoke login dengan kredensial valid redirect ke halaman Logged In Successfully', async () => {
        await allure.addTestId('TC-01');
        await allure.addStory('Positive Login');
        await allure.addSeverity('blocker');

        await allure.addStep('Submit valid username and password');
        await PracticeLoginPage.login(VALID_USERNAME, VALID_PASSWORD);

        await allure.addStep('Verify redirect URL, success content, and Log out CTA');
        await PracticeLoggedInPage.waitForLoaded();
        await expect(browser).toHaveUrl(expect.stringContaining('practicetestautomation.com/logged-in-successfully/'));
        expect(await PracticeLoggedInPage.getHeading()).toBe('Logged In Successfully');
        expect(await PracticeLoggedInPage.getSuccessMessage()).toContain(`Congratulations ${VALID_USERNAME}. You successfully logged in!`);
        await expect(PracticeLoggedInPage.logoutButton).toBeDisplayed();
        await expect(PracticeLoggedInPage.logoutButton).toBeClickable();
    });

    it('TC-02 @smoke tombol Log out mengembalikan user ke halaman login', async () => {
        await allure.addTestId('TC-02');
        await allure.addStory('Logout Flow');
        await allure.addSeverity('critical');

        await PracticeLoginPage.login(VALID_USERNAME, VALID_PASSWORD);
        await PracticeLoggedInPage.waitForLoaded();

        await allure.addStep('Click Log out and verify return to login page');
        await PracticeLoggedInPage.logout();
        await PracticeLoginPage.waitForLoaded();

        await expect(browser).toHaveUrl(expect.stringContaining('/practice-test-login/'));
        expect(await PracticeLoginPage.isErrorDisplayed()).toBe(false);
    });

    it('TC-03 @smoke username salah menampilkan error "Your username is invalid!" dan mereset input', async () => {
        await allure.addTestId('TC-03');
        await allure.addStory('Negative Username');
        await allure.addSeverity('critical');

        await PracticeLoginPage.login('incorrectUser', VALID_PASSWORD);

        const errorText = await PracticeLoginPage.waitForErrorMessage();
        expect(errorText).toBe('Your username is invalid!');
        await expect(browser).toHaveUrl(expect.stringContaining('/practice-test-login/'));
        expect(await PracticeLoginPage.getFieldValues()).toEqual({ username: '', password: '' });
    });

    it('TC-04 @smoke password salah menampilkan error "Your password is invalid!" dan mereset input', async () => {
        await allure.addTestId('TC-04');
        await allure.addStory('Negative Password');
        await allure.addSeverity('critical');

        await PracticeLoginPage.login(VALID_USERNAME, 'incorrectPassword');

        const errorText = await PracticeLoginPage.waitForErrorMessage();
        expect(errorText).toBe('Your password is invalid!');
        await expect(browser).toHaveUrl(expect.stringContaining('/practice-test-login/'));
        expect(await PracticeLoginPage.getFieldValues()).toEqual({ username: '', password: '' });
    });

    it('TC-05 @regression submit dengan kedua field kosong menampilkan error username invalid', async () => {
        await allure.addTestId('TC-05');
        await allure.addStory('Empty Input Validation');
        await allure.addSeverity('normal');

        await PracticeLoginPage.login('', '');

        const errorText = await PracticeLoginPage.waitForErrorMessage();
        expect(errorText).toBe('Your username is invalid!');
        await expect(browser).toHaveUrl(expect.stringContaining('/practice-test-login/'));
    });

    it('TC-06 @regression submit dengan username valid dan password kosong menampilkan error password invalid', async () => {
        await allure.addTestId('TC-06');
        await allure.addStory('Empty Password Validation');
        await allure.addSeverity('normal');

        await PracticeLoginPage.login(VALID_USERNAME, '');

        const errorText = await PracticeLoginPage.waitForErrorMessage();
        expect(errorText).toBe('Your password is invalid!');
        await expect(browser).toHaveUrl(expect.stringContaining('/practice-test-login/'));
    });

    it('TC-07 @regression validasi case-sensitivity dan whitespace pada kredensial', async () => {
        await allure.addTestId('TC-07');
        await allure.addStory('Boundary & Format Validation');
        await allure.addSeverity('normal');

        await allure.addStep('Uppercase username should be rejected');
        const capitalizedUsername = VALID_USERNAME.charAt(0).toUpperCase() + VALID_USERNAME.slice(1);
        await PracticeLoginPage.login(capitalizedUsername, VALID_PASSWORD);
        expect(await PracticeLoginPage.waitForErrorMessage()).toBe('Your username is invalid!');

        await allure.addStep('Username with leading/trailing whitespace should be rejected');
        await PracticeLoginPage.login(` ${VALID_USERNAME} `, VALID_PASSWORD);
        expect(await PracticeLoginPage.waitForErrorMessage()).toBe('Your username is invalid!');

        await allure.addStep('Lowercase password should be rejected');
        await PracticeLoginPage.login(VALID_USERNAME, VALID_PASSWORD.toLowerCase());
        expect(await PracticeLoginPage.waitForErrorMessage()).toBe('Your password is invalid!');
    });

    it('TC-08 @regression password field masked dan input payload XSS/SQLi ditolak dengan aman', async () => {
        await allure.addTestId('TC-08');
        await allure.addStory('Security Sanity');
        await allure.addSeverity('normal');

        expect(await PracticeLoginPage.getPasswordInputType()).toBe('password');

        await allure.addStep('Submit XSS payload');
        await PracticeLoginPage.login('<script>window.__xss=1</script>', VALID_PASSWORD);
        expect(await PracticeLoginPage.waitForErrorMessage()).toBe('Your username is invalid!');
        const xssTriggered = await browser.execute(() => Boolean((window as unknown as Record<string, unknown>).__xss));
        expect(xssTriggered).toBe(false);

        await allure.addStep('Submit SQLi-style payload');
        await PracticeLoginPage.login("' OR '1'='1", "' OR '1'='1");
        expect(await PracticeLoginPage.waitForErrorMessage()).toBe('Your username is invalid!');
    });

    it('TC-09 @regression navigasi keyboard desktop (Tab ke Submit lalu Enter) berhasil login', async () => {
        await allure.addTestId('TC-09');
        await allure.addStory('Desktop Keyboard Accessibility');
        await allure.addSeverity('normal');

        await PracticeLoginPage.usernameInput.click();
        await browser.keys([...VALID_USERNAME, 'Tab', ...VALID_PASSWORD, 'Tab', 'Enter']);

        await PracticeLoggedInPage.waitForLoaded();
        expect(await PracticeLoggedInPage.getHeading()).toBe('Logged In Successfully');
    });

    it('TC-10 @regression refresh di halaman logged-in tetap stabil dan browser Back setelah logout mendokumentasikan stateless redirect', async () => {
        await allure.addTestId('TC-10');
        await allure.addStory('Browser Navigation & Refresh');
        await allure.addSeverity('minor');

        await PracticeLoginPage.login(VALID_USERNAME, VALID_PASSWORD);
        await PracticeLoggedInPage.waitForLoaded();

        await allure.addStep('Refresh logged-in page and verify content remains displayed');
        await browser.refresh();
        await PracticeLoggedInPage.waitForLoaded();
        expect(await PracticeLoggedInPage.getSuccessMessage()).toContain('successfully logged in');

        await allure.addStep('Logout then press browser Back (SUT has no server session guard)');
        await PracticeLoggedInPage.logout();
        await PracticeLoginPage.waitForLoaded();
        await browser.back();
        await PracticeLoggedInPage.waitForLoaded();
        await expect(browser).toHaveUrl(expect.stringContaining('/logged-in-successfully/'));
    });
});
