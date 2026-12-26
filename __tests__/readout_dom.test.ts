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
    let baud = 0;
    const commandRates: number[] = [];
    const port = {
        open: jest.fn(({ baudRate }) => { baud = baudRate; }),
        close: jest.fn(() => { baud = 0; }),
        writable: { getWriter: () => ({ write: () => { commandRates.push(baud); }, releaseLock }) },
        readable: { getReader: () => ({ read, releaseLock, cancel: async () => {} }) }
    };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    await import('../src/readout');
    const send = document.getElementById('sendBtn') as HTMLButtonElement;
    const download = document.getElementById('downloadBtn') as HTMLButtonElement;
    const partial = document.getElementById('downloadPartialBtn') as HTMLButtonElement;
    const status = document.getElementById('statusText')!;
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.useFakeTimers();
    try {
        document.getElementById('connectBtn')!.click();
        await jest.advanceTimersByTimeAsync(0);
        const data = Uint8Array.from({ length: 524288 }, (_, i) => i % 256);
        data[0x3ff] = 0x7e;
        data.fill(0xff, 0x400, 0x800);
        read.mockResolvedValueOnce({ value: data });
        send.click();
        await jest.advanceTimersByTimeAsync(30);
        expect(download.disabled).toBe(false);
        expect(read).toHaveBeenCalledTimes(1);
        expect(jest.getTimerCount()).toBe(0);

        const hashes = ['md5Field', 'crc32Field'].map(id => document.getElementById(id)!);
        hashes.forEach(field => { field.textContent = 'previous'; });
        read.mockResolvedValueOnce({ value: data.slice(0, 512) }).mockReturnValueOnce(new Promise(() => {}));
        send.click();
        expect(download.disabled).toBe(true);
        await jest.advanceTimersByTimeAsync(5100);
        expect(download.disabled).toBe(true);
        hashes.forEach(field => expect(field.textContent).toBe(''));
        expect(status.textContent).toContain('512 von 524288 Bytes');
        expect(partial.hidden).toBe(false);
        expect(send.disabled).toBe(false);
        expect(send.classList.contains('btn-danger')).toBe(true);
        expect(releaseLock).toHaveBeenCalledTimes(4);
        expect(dumpXcInfo).toHaveBeenCalledTimes(3);

        read.mockResolvedValueOnce({ value: data });
        send.click();
        await jest.advanceTimersByTimeAsync(30);
        expect(download.disabled).toBe(false);
        expect(partial.hidden).toBe(true);
        expect(status.textContent).toBe('Auslesen abgeschlossen.');
        expect(commandRates).toEqual([9600, 9600, 9600, 9600, 9600, 9600]);
        expect(port.open.mock.calls.map(([options]) => options.baudRate))
            .toEqual([9600, 19200, 9600, 19200, 9600, 19200]);
        const protectedData = data.slice(0, 0x500);
        protectedData.fill(0, 0x3ff);
        read.mockResolvedValueOnce({ value: protectedData.slice(0, 0x440) })
            .mockResolvedValueOnce({ value: protectedData.slice(0x440) });
        send.click();
        await jest.advanceTimersByTimeAsync(30);
        expect(download.disabled).toBe(true);
        expect(status.textContent).toContain('gegen Auslesen geschützt');
        expect(partial.hidden).toBe(true);
        expect(warn).toHaveBeenLastCalledWith(expect.objectContaining({ message: expect.stringContaining("Readout protection") }));
    } finally {
        jest.useRealTimers();
        warn.mockRestore();
    }
});
