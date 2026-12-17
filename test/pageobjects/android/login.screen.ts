import { $ } from '@wdio/globals';
import BasePage from '../base.page.ts';

/** Screen Login di WebdriverIO native demo app */
class LoginScreen extends BasePage {
    get loginTab() { return $('~Login'); }
    get email() { return $('~input-email'); }
    get password() { return $('~input-password'); }
    get loginButton() { return $('~button-LOGIN'); }
    get alertMessage() { return $('id=android:id/message'); }
    get alertOk() { return $('id=android:id/button1'); }

    async open() {
        await this.tap(this.loginTab);
    }

    async login(email: string, password: string) {
        await this.type(this.email, email);
        await this.type(this.password, password);
        if (await driver.isKeyboardShown()) await driver.hideKeyboard();
        await this.tap(this.loginButton);
    }

    async getAlertText() {
        return this.textOf(this.alertMessage);
    }

    async dismissAlert() {
        await this.tap(this.alertOk);
    }
}

export default new LoginScreen();
