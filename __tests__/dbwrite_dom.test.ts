/** @jest-environment jsdom */
import { readFileSync } from 'node:fs';
import { loadFileFromUrl, writePort } from '../src/utils/serial';

jest.mock('../src/utils/serial', () => ({
    loadFileFromUrl: jest.fn(), writePort: jest.fn(), readLoop: jest.fn()
}));
jest.mock('../src/xcfunctions', () => ({ dumpXcInfo: () => ({ dbtype: 0x31415902 }) }));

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
