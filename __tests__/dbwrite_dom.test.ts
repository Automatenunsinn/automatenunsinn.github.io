/** @jest-environment jsdom */
import { readFileSync } from 'node:fs';
import { loadFileFromUrl, writePort } from '../src/utils/serial';

jest.mock('../src/utils/serial', () => ({
    loadFileFromUrl: jest.fn(), writePort: jest.fn(), readLoop: jest.fn()
}));
let mockExpectedSize = 512;
let mockLengthValid = true;
let mockDate = '';
let mockCopyright = '';
let mockDbtype = 0x31415902;
jest.mock('../src/xcfunctions', () => ({ dumpXcInfo: () => ({ date: mockDate, copyright: mockCopyright, dbtype: mockDbtype, lengthValid: mockLengthValid, expectedSize: mockExpectedSize, size: 512 }) }));

const button = (id: string) => document.getElementById(id) as HTMLButtonElement;
const settle = () => new Promise(resolve => setTimeout(resolve, 0));
const download = jest.mocked(loadFileFromUrl);
const bytes = new Uint8Array(512);
const loader = new Uint8Array(3008);

beforeAll(async () => {
    document.body.innerHTML = readFileSync('src/pages/dbwrite.html', 'utf8');
    await import('../src/dbwrite');
    document.dispatchEvent(new Event('DOMContentLoaded'));
    // Catalog controls are disabled in the published template.
    button('loadFileBtn').disabled = false;
    button('fileSelect').value = document.querySelector<HTMLOptionElement>('#fileList option')!.value;
    download.mockImplementation(async url => url.includes('/loader/') ? loader : bytes);
});

test('time and erase are available on startup without files or a connection', async () => {
    for (const id of ['setTimeBtn', 'killBtn']) {
        expect(button(id).disabled).toBe(false);
        const start = button('logArea').value.length;
        button(id).click();
        await settle();
        expect(button('logArea').value.slice(start)).toContain('Nicht verbunden');
    }
    expect(writePort).not.toHaveBeenCalled();
});

test.each([0, 1, 2])('failed download at step %i invalidates the entire selection', async step => {
    button('loadFileBtn').click();
    await settle();
    expect(button('fullFlashBtn').disabled).toBe(false);
    for (let i = 0; i < step; i++) download.mockResolvedValueOnce(i ? bytes : loader);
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
    for (const id of ['uploadLoaderBtn', 'uploadFactoryBtn', 'fullFlashBtn', 'uploadInitBtn', 'uploadXcBtn']) {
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
    expect(button('killBtn').disabled).toBe(false);
    expect(button('setTimeBtn').disabled).toBe(false);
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
    expect(button('killBtn').disabled).toBe(false);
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
        expect(writes.reduce((sum, [, block]) => sum + block.length, 0)).toBe(loader.length + 2 * bytes.length + 3 * 24);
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
    expect(button('killBtn').disabled).toBe(false);
    button('connectBtn').click();
    await settle();
    expect(requestPort).toHaveBeenCalledTimes(2);
    expect(port.close).toHaveBeenCalledTimes(1);
    button('connectBtn').click();
    await settle();
});

test('failed automatic factory download leaves manual uploads available and retries cleanly', async () => {
    button('size61647000').click();
    download.mockResolvedValueOnce(loader).mockResolvedValueOnce(null);
    await chooseXc(0x31415902);
    expect(button('fullFlashBtn').disabled).toBe(true);
    expect(button('uploadLoaderBtn').disabled).toBe(false);
    expect(button('uploadFactoryBtn').disabled).toBe(true);
    await chooseXc(0x31415902);
    expect(button('fullFlashBtn').disabled).toBe(false);
});

test.each([511, 513])('rejects custom XC with declared size %i and clears previous data', async size => {
    mockExpectedSize = size;
    try {
        await chooseXc(0x31415902);
        expect(button('fullFlashBtn').disabled).toBe(true);
        expect(button('uploadXcBtn').disabled).toBe(true);
        expect(button('logArea').value).toContain(`erwartet ${size} Bytes`);
    } finally {
        mockExpectedSize = 512;
    }
});

test('the startup reply belongs to the loader, not the clock', async () => {
    await chooseXc(0x61640302);
    const { readLoop } = await import('../src/utils/serial');
    const port = { open: jest.fn(), close: jest.fn(), writable: {} };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    button('connectBtn').click();
    await settle();
    const receive = jest.mocked(readLoop).mock.calls.at(-1)![1];
    jest.useFakeTimers();
    try {
        const start = button('logArea').value.length;
        button('uploadLoaderBtn').click();
        await jest.advanceTimersByTimeAsync(1);
        expect(button('setTimeBtn').disabled).toBe(false);
        receive(Uint8Array.of(0x00, 0xff, 0x1b, 0x32, 0xff, 0xff));
        await jest.advanceTimersByTimeAsync(5000);
        expect(button('setTimeBtn').disabled).toBe(false);
        button('setTimeBtn').click();
        receive(Uint8Array.of(0xff, 0x1b, 0x77));
        await jest.advanceTimersByTimeAsync(250);
        expect(button('connectBtn').disabled).toBe(true);
        receive(Uint8Array.of(0x1b, 0x31));
        await jest.advanceTimersByTimeAsync(1200);
        expect(button('connectBtn').disabled).toBe(true);
        receive(Uint8Array.of(0x1b, 0x32));
        await jest.advanceTimersByTimeAsync(1000);
        const log = button('logArea').value.slice(start);
        expect(log).toContain('Loader-Start: bestätigt.');
        expect(log).toContain('Zeit gesendet:');
        expect(log).toContain('Zeit bestätigt.');
        expect(log).not.toContain('keine Antwort');
        expect(button('connectBtn').disabled).toBe(false);
    } finally {
        jest.useRealTimers();
        button('connectBtn').click();
        await settle();
    }
});

test('rejects a catalog XC with inconsistent length and inverse length', async () => {
    button('fileSelect').value = document.querySelector<HTMLOptionElement>('#fileList option')!.value;
    mockLengthValid = false;
    try {
        button('loadFileBtn').click();
        await settle();
        expect(button('logArea').value).toContain('Ungültige Längenangabe');
        expect(button('fullFlashBtn').disabled).toBe(true);
    } finally {
        mockLengthValid = true;
    }
});

test('factory status 31 then 32 is a reply, without confirming the image or stopping XC', async () => {
    await chooseXc(0x31415902);
    const { readLoop } = await import('../src/utils/serial');
    const port = { open: jest.fn(), close: jest.fn(), writable: {} };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    button('connectBtn').click();
    await settle();
    const receive = jest.mocked(readLoop).mock.calls.at(-1)![1];
    const start = button('logArea').value.length;
    jest.useFakeTimers();
    try {
        button('fullFlashBtn').click();
        receive(Uint8Array.of(0x1b, 0x32));
        await jest.advanceTimersByTimeAsync(1000);
        expect(button('logArea').value.slice(start)).toContain('Zeit gesendet:');
        const writesAfterTime = jest.mocked(writePort).mock.calls.length;
        await jest.advanceTimersByTimeAsync(4999);
        expect(writePort).toHaveBeenCalledTimes(writesAfterTime);
        await jest.advanceTimersByTimeAsync(1);
        expect(jest.mocked(writePort).mock.calls[writesAfterTime][1]).toHaveLength(24);
        await jest.advanceTimersByTimeAsync(500);
        expect(button('logArea').value.slice(start)).toContain('Factory Reset gesendet.');
        receive(Uint8Array.of(0x1b, 0x31, 0xff, 0x1b, 0x32));
        await jest.runAllTimersAsync();
        const log = button('logArea').value.slice(start);
        expect(log).toContain('Factory Reset: Loader wartet auf weitere Daten.');
        expect(log).not.toContain('möglicher Fehler');
        expect(log).not.toContain('Factory Reset: keine Antwort');
        expect(log).not.toContain('Factory Reset: bestätigt.');
        expect(log).toContain('XC: keine Antwort');
    } finally {
        jest.useRealTimers();
        button('connectBtn').click();
        await settle();
    }
});

test.each([[0x31, 0x32], [0x33, 0x33], [0x31, 0x34]])(
    'automatic flash waits for Init status %i and accepts final XC reply %i', async (initStatus, xcStatus) => {
    await chooseXc(0x31415902);
    await chooseExtraImage('loadCustomInitBtn', bytes);
    const { readLoop } = await import('../src/utils/serial');
    const port = { open: jest.fn(), close: jest.fn(), writable: {} };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    button('connectBtn').click();
    await settle();
    const receive = jest.mocked(readLoop).mock.calls.at(-1)![1];
    const start = button('logArea').value.length;
    const log = () => button('logArea').value.slice(start);
    const checkPause = async (next: string) => {
        await jest.advanceTimersByTimeAsync(999);
        expect(log()).not.toContain(next);
        await jest.advanceTimersByTimeAsync(1);
        expect(log()).toContain(next);
    };
    jest.useFakeTimers();
    try {
        button('fullFlashBtn').click();
        receive(Uint8Array.of(0x1b, 0x32));
        await checkPause('Zeit gesendet:');
        receive(Uint8Array.of(0x1b, 0x32, 0x1b, 0x31));
        await jest.advanceTimersByTimeAsync(2000);
        expect(log()).not.toContain('Zeit bestätigt.');
        receive(Uint8Array.of(0x1b, 0x32));
        await checkPause('Uploade Factory Reset');
        expect(log()).toContain('Zeit bestätigt.');
        await jest.advanceTimersByTimeAsync(500);
        receive(Uint8Array.of(0x1b, 0x33));
        await jest.advanceTimersByTimeAsync(11000);
        expect(log()).not.toContain('Factory Reset: bestätigt.');
        receive(Uint8Array.of(0x1b, 0x32));
        await checkPause('Uploade Init');
        expect(log()).toContain('Factory Reset: bestätigt.');
        await jest.advanceTimersByTimeAsync(500);
        receive(Uint8Array.of(0x1b, initStatus));
        await jest.advanceTimersByTimeAsync(1500);
        expect(log()).not.toContain('Init: bestätigt.');
        receive(Uint8Array.of(0x1b, 0x32));
        await checkPause('Uploade XC');
        expect(log()).toContain('Init: bestätigt.');
        expect(log()).not.toContain('Bestätigung unvollständig');
        await jest.advanceTimersByTimeAsync(500);
        expect(log()).toContain('XC gesendet.');
        receive(Uint8Array.of(0x1b, xcStatus));
        await jest.advanceTimersByTimeAsync(1000);
        expect(log()).toContain('XC: bestätigt.');
        expect(log()).not.toContain('Bestätigung unvollständig');
        expect(log()).toContain('Kompletter Flash-Vorgang abgeschlossen!');
    } finally {
        jest.useRealTimers();
        button('connectBtn').click();
        await settle();
    }
});

async function chooseExtraImage(id: string, data: Uint8Array): Promise<void> {
    const picker = jest.spyOn(HTMLInputElement.prototype, 'click').mockImplementationOnce(function (this: HTMLInputElement) {
        Object.defineProperty(this, 'files', { value: [{ name: 'extra.xc', arrayBuffer: async () => data.buffer }] });
        this.dispatchEvent(new Event('change'));
    });
    try {
        button(id).click();
        await settle();
    } finally {
        picker.mockRestore();
    }
}

test('optional Init is sent once between factory and XC and can be removed', async () => {
    await chooseXc(0x31415902);
    const init = new Uint8Array(512).fill(0x55);
    await chooseExtraImage('loadCustomInitBtn', init);
    expect(button('uploadInitBtn').disabled).toBe(false);
    const port = { open: jest.fn(), close: jest.fn(), writable: {} };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    button('connectBtn').click();
    await settle();
    jest.mocked(writePort).mockClear();
    const start = button('logArea').value.length;
    jest.useFakeTimers();
    try {
        button('fullFlashBtn').click();
        expect(button('clearInitBtn').disabled).toBe(true);
        await jest.runAllTimersAsync();
        const log = button('logArea').value.slice(start);
        expect(log).toMatch(/Factory Reset gesendet\.[\s\S]*Init gesendet\.[\s\S]*XC gesendet\./);
        const wire = Buffer.concat(jest.mocked(writePort).mock.calls.map(([, data]) => data));
        expect(wire).toHaveLength(loader.length + 3 * bytes.length + 4 * 24);
        const offset = loader.length + bytes.length + 3 * 24;
        expect(wire.subarray(offset, offset + init.length)).toEqual(Buffer.from(init));
        button('clearInitBtn').click();
        expect(button('uploadInitBtn').disabled).toBe(true);
        expect(button('fullFlashBtn').disabled).toBe(false);
    } finally {
        jest.useRealTimers();
        button('connectBtn').click();
        await settle();
    }
});

test.each(['loadCustomFactoryBtn', 'loadCustomInitBtn'])('%s rejects truncated XC images', async id => {
    await chooseXc(0x31415902);
    const start = button('logArea').value.length;
    await chooseExtraImage(id, new Uint8Array(511));
    expect(button('logArea').value.slice(start)).toContain('XC-Größe falsch');
    expect(button('fullFlashBtn').disabled).toBe(true);
    expect(button('uploadInitBtn').disabled).toBe(true);
    expect(button('uploadFactoryBtn').disabled).toBe(true);
});

test('rejects a truncated automatic factory image before full flash', async () => {
    download.mockResolvedValueOnce(loader).mockResolvedValueOnce(new Uint8Array(511));
    await chooseXc(0x31415902);
    expect(button('fullFlashBtn').disabled).toBe(true);
    expect(button('uploadFactoryBtn').disabled).toBe(true);
});

test('main XC defaults to the header year, then copyright, then current year', async () => {
    const year = button('yearSelect');
    try {
        mockDate = '2014-04-23';
        mockCopyright = 'COPYRIGHT BY ADP LUEBBECKE GERMANY 2011';
        await chooseXc(0x31415902);
        expect(year.value).toBe('2014');
        year.value = '2007';
        mockDate = '2001-01-01';
        await chooseExtraImage('loadCustomFactoryBtn', bytes);
        await chooseExtraImage('loadCustomInitBtn', bytes);
        expect(year.value).toBe('2007');
        mockDate = '';
        await chooseXc(0x31415902);
        expect(year.value).toBe('2011');
        mockCopyright = '';
        await chooseXc(0x31415902);
        expect(year.value).toBe(String(new Date().getFullYear()));
    } finally {
        mockDate = '';
        mockCopyright = '';
    }
});

test('manual uploads require only their own file and survive a disconnect', async () => {
    button('size61647000').click();
    await chooseExtraImage('loadCustomFactoryBtn', bytes);
    expect(button('uploadFactoryBtn').disabled).toBe(false);
    expect(button('uploadLoaderBtn').disabled).toBe(true);
    expect(button('uploadXcBtn').disabled).toBe(true);
    await chooseXc(0x61647002);
    await chooseExtraImage('loadCustomInitBtn', bytes);
    const port = { open: jest.fn(), close: jest.fn(), writable: {} };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    button('connectBtn').click();
    await settle();
    button('connectBtn').click();
    await settle();
    const ids = ['killBtn', 'setTimeBtn', 'uploadFactoryBtn', 'uploadXcBtn', 'uploadInitBtn'];
    for (const id of [...ids, 'uploadLoaderBtn']) expect(button(id).disabled).toBe(false);
    button('resetLoaderBtn').dispatchEvent(new Event('click'));
    expect(button('uploadLoaderBtn').disabled).toBe(true);
    expect(button('fullFlashBtn').disabled).toBe(true);
    for (const id of ids) expect(button(id).disabled).toBe(false);
});

test('invalid years block both clock writes and the loader phase of full flash', async () => {
    await chooseXc(0x31415902);
    const port = { open: jest.fn(), close: jest.fn(), writable: {} };
    Object.assign(navigator, { serial: { requestPort: async () => port } });
    button('connectBtn').click();
    await settle();
    jest.mocked(writePort).mockClear();
    try {
        for (const year of ['', '1991', '2038', '2005.5']) {
            button('yearSelect').value = year;
            for (const id of ['setTimeBtn', 'fullFlashBtn']) {
                expect(button(id).disabled).toBe(false);
                button(id).click();
                await settle();
                expect(writePort).not.toHaveBeenCalled();
            }
        }
    } finally {
        button('connectBtn').click();
        await settle();
    }
});

describe.each([0, 16, 3007, 3009])('a loader with %i bytes', size => {
    const expectRejected = (start: number) => {
        expect(button('logArea').value.slice(start)).toContain(`Loader-Größe falsch: ${size} Bytes`);
        expect(button('uploadLoaderBtn').disabled).toBe(true);
        expect(button('fullFlashBtn').disabled).toBe(true);
    };

    beforeEach(() => button('size31415900').dispatchEvent(new Event('change', { bubbles: true })));

    test('is rejected from the catalog', async () => {
        button('fileSelect').value = document.querySelector<HTMLOptionElement>('#fileList option')!.value;
        const start = button('logArea').value.length;
        download.mockResolvedValueOnce(new Uint8Array(size));
        button('loadFileBtn').click();
        await settle();
        expectRejected(start);
    });

    test('is rejected when loaded for a custom XC', async () => {
        const start = button('logArea').value.length;
        download.mockResolvedValueOnce(new Uint8Array(size));
        await chooseXc(0x31415902);
        expectRejected(start);
        expect(button('uploadXcBtn').disabled).toBe(false);
    });
});

test('a custom loader must have the exact size', async () => {
    await chooseExtraImage('loadCustomLoaderBtn', loader);
    expect(button('uploadLoaderBtn').disabled).toBe(false);
    const start = button('logArea').value.length;
    await chooseExtraImage('loadCustomLoaderBtn', new Uint8Array(3007));
    expect(button('logArea').value.slice(start)).toContain('Loader-Größe falsch: 3007 Bytes');
    expect(button('uploadLoaderBtn').disabled).toBe(true);
});
