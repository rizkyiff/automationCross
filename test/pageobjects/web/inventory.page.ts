import { $, $$ } from '@wdio/globals';
import BasePage from '../base.page.ts';

class InventoryPage extends BasePage {
    get title() { return $('[data-test="title"]'); }
    get items() { return $$('[data-test="inventory-item"]'); }

    async getTitle() {
        return this.textOf(this.title);
    }
}

export default new InventoryPage();
