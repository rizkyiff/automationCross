import { $, browser } from '@wdio/globals';
import BasePage from '../base.page.ts';

const DEFAULT_PRACTICE_LOGIN_URL = 'https://practicetestautomation.com/practice-test-login/';

class PracticeLoginPage extends BasePage {
    get heading() { return $('#login h2'); }
    get usernameInput() { return $('#username'); }
    get passwordInput() { return $('#password'); }
    get submitButton() { return $('#submit'); }
    get errorBanner() { return $('#error'); }

    get pageUrl(): string {
        return process.env.PRACTICE_LOGIN_URL?.trim() || DEFAULT_PRACTICE_LOGIN_URL;
    }

    async open(): Promise<void> {
        await browser.url(this.pageUrl);
        await this.waitForLoaded();
    }

    async waitForLoaded(): Promise<void> {
        await this.usernameInput.waitForDisplayed();
        await this.passwordInput.waitForDisplayed();
        await this.submitButton.waitForClickable();
    }

    async fillInput(el: ChainablePromiseElement, value: string): Promise<void> {
        await el.waitForDisplayed();
        await el.clearValue();
        if (value.length > 0) {
            await el.setValue(value);
        }
    }

    async login(username: string, password: string): Promise<void> {
        await this.fillInput(this.usernameInput, username);
        await this.fillInput(this.passwordInput, password);
        await this.submit();
    }

    async submit(): Promise<void> {
        await this.submitButton.waitForClickable();
        await this.submitButton.click();
    }

    async waitForErrorMessage(): Promise<string> {
        await this.errorBanner.waitForDisplayed();
        return (await this.errorBanner.getText()).trim();
    }

    async isErrorDisplayed(): Promise<boolean> {
        return this.errorBanner.isDisplayed();
    }

    async getFieldValues(): Promise<{ username: string; password: string }> {
        const [username, password] = await Promise.all([
            this.usernameInput.getValue(),
            this.passwordInput.getValue(),
        ]);
        return { username, password };
    }

    async getPasswordInputType(): Promise<string | null> {
        await this.passwordInput.waitForDisplayed();
        return this.passwordInput.getAttribute('type');
    }
}

export default new PracticeLoginPage();
