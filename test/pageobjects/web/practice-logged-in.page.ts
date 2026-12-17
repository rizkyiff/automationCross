import { $, browser } from '@wdio/globals';
import BasePage from '../base.page.ts';

class PracticeLoggedInPage extends BasePage {
    get heading() { return $('h1.post-title'); }
    get successMessage() { return $('.post-content strong'); }
    get logoutButton() { return $('.post-content a[href*="practice-test-login"]'); }

    async waitForLoaded(): Promise<void> {
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes('/logged-in-successfully/'),
            { timeoutMsg: 'Expected URL to contain /logged-in-successfully/' },
        );
        await this.heading.waitForDisplayed();
        await this.logoutButton.waitForDisplayed();
    }

    async getHeading(): Promise<string> {
        return (await this.textOf(this.heading)).trim();
    }

    async getSuccessMessage(): Promise<string> {
        return (await this.textOf(this.successMessage)).trim();
    }

    async logout(): Promise<void> {
        await this.logoutButton.waitForClickable();
        await this.logoutButton.click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes('/practice-test-login/'),
            { timeoutMsg: 'Expected URL to return to /practice-test-login/ after logout' },
        );
    }
}

export default new PracticeLoggedInPage();
