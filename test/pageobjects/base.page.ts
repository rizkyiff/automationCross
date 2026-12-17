/**
 * Base class untuk semua page/screen object (web & android).
 * Taruh helper yang platform-agnostic di sini.
 */
export default abstract class BasePage {
    protected async tap(el: ChainablePromiseElement) {
        await el.waitForDisplayed();
        await el.click();
    }

    protected async type(el: ChainablePromiseElement, value: string) {
        await el.waitForDisplayed();
        await el.clearValue();
        await el.setValue(value);
    }

    protected async textOf(el: ChainablePromiseElement): Promise<string> {
        await el.waitForDisplayed();
        return el.getText();
    }
}
