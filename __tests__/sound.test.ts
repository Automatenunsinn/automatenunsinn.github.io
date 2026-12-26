/** @jest-environment jsdom */
import { button, openPage, settle } from '../test/pageDom';

test('sound flasher retains the file on reconnect and locks erase during writes', async () => {
    const write = jest.fn(() => new Promise<void>(() => {}));
    const port = {
        open: jest.fn(), close: jest.fn(),
        writable: { getWriter: () => ({ write, releaseLock: jest.fn() }) }
    };
    Object.defineProperty(navigator, 'serial', { value: { requestPort: async () => port }, configurable: true });
    openPage('sound');
    const connect = button('connectBtn');
    const flash = button('flashBtn');
    const erase = button('killBtn');
    connect.click();
    await settle();
    const picker = jest.spyOn(HTMLInputElement.prototype, 'click').mockImplementationOnce(function (this: HTMLInputElement) {
        const size = 0x200000;
        Object.defineProperty(this, 'files', { value: [{ name: "test.bin", size, arrayBuffer: async () => new ArrayBuffer(size) }] });
        this.dispatchEvent(new Event('change'));
    });
    button('loadCustomFileBtn').click();
    await settle();
    picker.mockRestore();
    expect(flash.disabled).toBe(false);
    connect.click();
    await settle();
    expect(flash.disabled).toBe(true);
    connect.click();
    await settle();
    expect(flash.disabled).toBe(false);
    expect(erase.disabled).toBe(false);
    flash.click();
    expect(erase.disabled).toBe(true);
    erase.dispatchEvent(new Event('click'));
    expect(write).toHaveBeenCalledTimes(1);
});
