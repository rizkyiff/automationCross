import { expect } from '@wdio/globals';
import LoginPage from '../../pageobjects/web/login.page.ts';
import InventoryPage from '../../pageobjects/web/inventory.page.ts';
import { requireEnv } from '../../helpers/env.ts';

const WEB_USERNAME = requireEnv('WEB_USERNAME');
const WEB_LOCKED_USERNAME = requireEnv('WEB_LOCKED_USERNAME');
const WEB_PASSWORD = requireEnv('WEB_PASSWORD');

describe('Web - Login', () => {
    beforeEach(async () => {
        await LoginPage.open();
    });

    it('login dengan kredensial valid masuk ke halaman Products', async () => {
        await LoginPage.login(WEB_USERNAME, WEB_PASSWORD);

        await expect(browser).toHaveUrl(expect.stringContaining('/inventory.html'));
        expect(await InventoryPage.getTitle()).toBe('Products');
        await expect(InventoryPage.items).toBeElementsArrayOfSize({ gte: 1 });
    });

    it('login dengan user terkunci menampilkan error', async () => {
        await LoginPage.login(WEB_LOCKED_USERNAME, WEB_PASSWORD);

        expect(await LoginPage.getError()).toContain('Sorry, this user has been locked out');
    });
});
