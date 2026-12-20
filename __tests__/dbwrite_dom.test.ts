/** @jest-environment jsdom */
import { readFileSync } from 'node:fs';
import { loadFileFromUrl, writePort } from '../src/utils/serial';

jest.mock('../src/utils/serial', () => ({
    loadFileFromUrl: jest.fn(), writePort: jest.fn(), readLoop: jest.fn()
}));
let mockDbtype = 0x31415902;
jest.mock('../src/xcfunctions', () => ({ dumpXcInfo: () => ({ dbtype: mockDbtype }) }));

const button = (id: string) => document.getElementById(id) as HTMLButtonElement;
const settle = () => new Promise(resolve => setTimeout(resolve, 0));
const download = jest.mocked(loadFileFromUrl);
const bytes = new Uint8Array(512);

beforeAll(async () => {
    document.body.innerHTML = readFileSync('src/pages/dbwrite.html', 'utf8');
    await import('../src/dbwrite');
    document.dispatchEvent(new Event('DOMContentLoaded'));
    // Catalog controls are disabled in the published template.
    button('loadFileBtn').disabled = false;
    button('fileSelect').value = document.querySelector<HTMLOptionElement>('#fileList option')!.value;
    download.mockResolvedValue(bytes);
});

test.each([0, 1, 2])('failed download at step %i invalidates the entire selection', async step => {
    button('loadFileBtn').click();
    await settle();
    expect(button('fullFlashBtn').disabled).toBe(false);
    for (let i = 0; i < step; i++) download.mockResolvedValueOnce(bytes);
    download.mockResolvedValueOnce(null);
    button('loadFileBtn').click();
    expect(button('fullFlashBtn').disabled).toBe(true);
    await settle();
    for (const id of ['uploadLoaderBtn', 'uploadFactoryBtn', 'fullFlashBtn']) {
        expect(button(id).disabled).toBe(true);
    }
});

test('changing module invalidates all upload steps', async () => {
    button('loadFileBtn').click();
    await settle();
    expect(button('fullFlashBtn').disabled).toBe(false);
    button('size61647000').click();
    expect(button('fileSelect').value).toBe('');
    for (const id of ['uploadLoaderBtn', 'uploadFactoryBtn', 'fullFlashBtn', 'setTimeBtn', 'uploadXcBtn']) {
        expect(button(id).disabled).toBe(true);
    }
});

test('pending serial command excludes other commands and disconnect', async () => {
    const port = { open: jest.fn(), close: jest.fn(), writable: {} };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    button('connectBtn').click();
    await settle();
    let finish!: () => void;
    jest.mocked(writePort).mockReturnValueOnce(new Promise<void>(resolve => { finish = resolve; }));
    button('killBtn').click();
    for (const id of ['killBtn', 'setTimeBtn', 'connectBtn']) {
        button(id).dispatchEvent(new Event('click'));
    }
    await settle();
    expect(writePort).toHaveBeenCalledTimes(1);
    expect(port.close).not.toHaveBeenCalled();
    finish();
    await settle();
    button('connectBtn').click();
    await settle();
    expect(port.close).toHaveBeenCalledTimes(1);
    expect(button('killBtn').disabled).toBe(true);
});

test('unreadable custom XC clears a previously loaded selection', async () => {
    button('fileSelect').value = document.querySelector<HTMLOptionElement>('#fileList option')!.value;
    button('loadFileBtn').click();
    await settle();
    expect(button('fullFlashBtn').disabled).toBe(false);
    const picker = jest.spyOn(HTMLInputElement.prototype, 'click').mockImplementationOnce(function (this: HTMLInputElement) {
        Object.defineProperty(this, 'files', { value: [{ arrayBuffer: async () => { throw new Error('read failed'); } }] });
        this.dispatchEvent(new Event('change'));
    });
    try {
        button('loadCustomXcBtn').click();
        await settle();
        expect(button('fullFlashBtn').disabled).toBe(true);
        expect(button('uploadLoaderBtn').disabled).toBe(true);
    } finally {
        picker.mockRestore();
    }
});

async function chooseXc(type: number): Promise<void> {
    mockDbtype = type;
    const picker = jest.spyOn(HTMLInputElement.prototype, 'click').mockImplementationOnce(function (this: HTMLInputElement) {
        Object.defineProperty(this, 'files', { value: [{ name: 'test.xc', arrayBuffer: async () => bytes.buffer }] });
        this.dispatchEvent(new Event('change'));
    });
    try {
        button('loadCustomXcBtn').click();
        await settle();
    } finally {
        picker.mockRestore();
        mockDbtype = 0x31415902;
    }
}

test('replaces both components on prefix change and retains them for incomplete XC headers', async () => {
    button('size31415900').click();
    await chooseXc(0x31415902);
    download.mockClear();
    await chooseXc(0x61640302);
    expect(download.mock.calls).toEqual([
        [expect.stringMatching(/loader\/61640300.bin$/)],
        [expect.stringMatching(/factory\/61640302.bin$/)]
    ]);
    download.mockClear();
    await chooseXc(0x61640311);
    await chooseXc(0);
    expect(download).not.toHaveBeenCalled();
    expect(document.querySelector<HTMLInputElement>('#size61640300')!.checked).toBe(true);
    expect(button('fullFlashBtn').disabled).toBe(false);
});

test('full flash sends all steps without RX and reports missing confirmations', async () => {
    await chooseXc(0x31415902);
    const port = { open: jest.fn(), close: jest.fn(), writable: {} };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    button('connectBtn').click();
    await settle();
    jest.mocked(writePort).mockClear();
    jest.useFakeTimers();
    try {
        button('fullFlashBtn').click();
        await jest.runAllTimersAsync();
        const writes = jest.mocked(writePort).mock.calls;
        expect(writes.reduce((sum, [, block]) => sum + block.length, 0)).toBe(3 * bytes.length + 3 * 24);
        expect(button('logArea').value).toContain('Bestätigung unvollständig');
    } finally {
        jest.useRealTimers();
        button('connectBtn').click();
        await settle();
    }
});

test('failed fast baud reopen allows a fresh connection', async () => {
    await chooseXc(0x61640302);
    const open = jest.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('reopen failed'));
    const port = { open, close: jest.fn(), writable: {} };
    const requestPort = jest.fn(async () => port);
    Object.assign(navigator, { serial: { requestPort } });
    button('connectBtn').click();
    await settle();
    button('uploadFactoryBtn').click();
    await new Promise(resolve => setTimeout(resolve, 200));
    expect(open).toHaveBeenLastCalledWith({ baudRate: 115200 });
    expect(button('killBtn').disabled).toBe(true);
    button('connectBtn').click();
    await settle();
    expect(requestPort).toHaveBeenCalledTimes(2);
    expect(port.close).toHaveBeenCalledTimes(1);
    button('connectBtn').click();
    await settle();
});

test('failed automatic factory download leaves manual uploads available and retries cleanly', async () => {
    button('size61647000').click();
    download.mockResolvedValueOnce(bytes).mockResolvedValueOnce(null);
    await chooseXc(0x31415902);
    expect(button('fullFlashBtn').disabled).toBe(true);
    expect(button('uploadLoaderBtn').disabled).toBe(false);
    expect(button('uploadFactoryBtn').disabled).toBe(true);
    await chooseXc(0x31415902);
    expect(button('fullFlashBtn').disabled).toBe(false);
});
