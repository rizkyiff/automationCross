import { $ } from '@wdio/globals';
import BasePage from '../base.page.ts';

class LoginPage extends BasePage {
    get username() { return $('#user-name'); }
    get password() { return $('#password'); }
    get loginButton() { return $('#login-button'); }
    get errorMessage() { return $('[data-test="error"]'); }

    async open() {
        await browser.url('/');
    }

    async login(username: string, password: string) {
        await this.type(this.username, username);
        await this.type(this.password, password);
        await this.tap(this.loginButton);
    }

    async getError() {
        return this.textOf(this.errorMessage);
    }
}

export default new LoginPage();
