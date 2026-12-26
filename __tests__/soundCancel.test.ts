/** @jest-environment jsdom */
import { button, openPage, settle } from '../test/pageDom';

test('a running sound flash can be cancelled', async () => {
    let finishWrite = () => {};
    const write = jest.fn(() => new Promise<void>(resolve => { finishWrite = resolve; }));
    const port = { open: jest.fn(), close: jest.fn(), writable: { getWriter: () => ({ write, releaseLock: jest.fn() }) } };
    Object.defineProperty(navigator, 'serial', { value: { requestPort: async () => port }, configurable: true });
    openPage('sound');
    button('connectBtn').click();
    await settle();
    const picker = jest.spyOn(HTMLInputElement.prototype, 'click').mockImplementationOnce(function (this: HTMLInputElement) {
        const size = 0x200000;
        Object.defineProperty(this, 'files', { value: [{ name: 'test.bin', size, arrayBuffer: async () => new ArrayBuffer(size) }] });
        this.dispatchEvent(new Event('change'));
    });
    button('loadCustomFileBtn').click();
    await settle();
    picker.mockRestore();
    expect(button('cancelBtn').disabled).toBe(true);
    button('flashBtn').click();
    expect(button('cancelBtn').disabled).toBe(false);
    button('cancelBtn').click();
    finishWrite();
    await settle();
    expect(write).toHaveBeenCalledTimes(1);
    expect(button('cancelBtn').disabled).toBe(true);
    expect(button('flashBtn').disabled).toBe(false);
});
