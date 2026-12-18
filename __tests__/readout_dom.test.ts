/** @jest-environment jsdom */
import { readFileSync } from 'node:fs';
import { TextEncoder } from 'node:util';
import { dumpXcInfo } from '../src/xcfunctions';

jest.mock('../src/xcfunctions', () => ({ dumpXcInfo: jest.fn() }));

test('only a complete serial read enables download, including after a retry', async () => {
    document.body.innerHTML = readFileSync('src/pages/readout.html', 'utf8');
    Object.assign(globalThis, { TextEncoder });
    const read = jest.fn();
    const releaseLock = jest.fn();
    const port = {
        open: jest.fn(), close: jest.fn(),
        writable: { getWriter: () => ({ write: jest.fn(), releaseLock }) },
        readable: { getReader: () => ({ read, releaseLock }) }
    };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    await import('../src/readout');
    const send = document.getElementById('sendBtn') as HTMLButtonElement;
    const download = document.getElementById('downloadBtn') as HTMLButtonElement;
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.useFakeTimers();
    try {
        document.getElementById('connectBtn')!.click();
        await jest.advanceTimersByTimeAsync(0);
        const data = Uint8Array.from({ length: 524288 }, (_, i) => i % 256);
        read.mockResolvedValueOnce({ value: data });
        send.click();
        await jest.advanceTimersByTimeAsync(30);
        expect(download.disabled).toBe(false);
        expect(read).toHaveBeenCalledTimes(1);
        expect(jest.getTimerCount()).toBe(0);

        read.mockResolvedValueOnce({ value: data.slice(0, 512) }).mockReturnValueOnce(new Promise(() => {}));
        send.click();
        expect(download.disabled).toBe(true);
        await jest.advanceTimersByTimeAsync(5100);
        expect(download.disabled).toBe(true);
        expect(send.disabled).toBe(false);
        expect(send.classList.contains('btn-danger')).toBe(true);
        expect(releaseLock).toHaveBeenCalledTimes(4);
        expect(dumpXcInfo).toHaveBeenCalledTimes(3);
    } finally {
        jest.useRealTimers();
        warn.mockRestore();
    }
});
