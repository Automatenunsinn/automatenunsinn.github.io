import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';
import { SerialPort } from '../src/types/webserial';

jest.mock('../src/utils/ui', () => ({
    ...jest.requireActual('../src/utils/ui'), downloadBlob: jest.fn()
}));

let dom: JSDOM;
const globals = ['window', 'document', 'navigator'] as const;
const originals = globals.map(name => Object.getOwnPropertyDescriptor(globalThis, name));

beforeEach(() => {
    dom = new JSDOM(readFileSync('src/pages/druck.html', 'utf8'), { url: 'http://localhost/druck.html' });
    for (const name of globals) {
        Object.defineProperty(globalThis, name, { value: dom.window[name], configurable: true });
    }
    jest.isolateModules(() => { require('../src/druck'); });
});

afterEach(() => {
    dom.window.close();
    globals.forEach((name, i) => {
        const descriptor = originals[i];
        if (descriptor) Object.defineProperty(globalThis, name, descriptor);
        else Reflect.deleteProperty(globalThis, name);
    });
});

function button(id: string): HTMLButtonElement {
    return dom.window.document.getElementById(id) as HTMLButtonElement;
}

async function settle(): Promise<void> {
    await new Promise<void>(resolve => setImmediate(resolve));
}

function mockPort() {
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    const cancel = jest.fn();
    const write = jest.fn();
    const readable = new ReadableStream<Uint8Array>({ start(value) { controller = value; }, cancel });
    const writable = new WritableStream<Uint8Array>({ write });
    const port: SerialPort = {
        readable, writable, getInfo: () => ({}), open: jest.fn(), setSignals: jest.fn(),
        close: jest.fn(async () => {
            expect(readable.locked).toBe(false);
            expect(writable.locked).toBe(false);
        })
    };
    return { port, cancel, write, controller };
}

test('disconnects an idle connection and enables reconnecting', async () => {
    const first = mockPort();
    const second = mockPort();
    Object.assign(dom.window.navigator, {
        serial: { requestPort: jest.fn().mockResolvedValueOnce(first.port).mockResolvedValueOnce(second.port) }
    });
    expect(button('disconnectBtn').disabled).toBe(true);
    button('connectBtn').click();
    await settle();
    expect(button('disconnectBtn').disabled).toBe(false);
    button('disconnectBtn').click();
    await settle();
    expect(first.port.close).toHaveBeenCalledTimes(1);
    expect(button('disconnectBtn').disabled).toBe(true);
    expect(button('sendBtn').disabled).toBe(true);
    expect(button('connectBtn').disabled).toBe(false);
    button('connectBtn').click();
    await settle();
    expect(button('sendBtn').disabled).toBe(false);
    button('disconnectBtn').click();
    await settle();
    expect(second.port.close).toHaveBeenCalledTimes(1);
});

test.each(['vdai', 'adp', 'bally'])('disconnects a pending %s read before closing the port', async mode => {
    const { port, cancel, write } = mockPort();
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    (dom.window.document.getElementById(`size-${mode}`) as HTMLInputElement).checked = true;
    button('connectBtn').click();
    await settle();
    button('sendBtn').click();
    await settle();
    expect(port.readable?.locked).toBe(true);
    button('disconnectBtn').click();
    await settle();
    expect(cancel).toHaveBeenCalled();
    expect(port.close).toHaveBeenCalledTimes(1);
    expect(button('connectBtn').disabled).toBe(false);
    expect(button('disconnectBtn').disabled).toBe(true);
    expect(button('sendBtn').disabled).toBe(true);
    const log = (dom.window.document.getElementById('logArea') as HTMLTextAreaElement).value;
    expect(log).toContain('Auslesen abgebrochen.');
    expect(log).not.toContain('Fehler');
    expect(write.mock.calls.some(([data]) => data.length === 1 && data[0] === 0x16)).toBe(false);
});

test('pulses DTR to trigger the Alte Bergmann printout and deasserts it after disconnect', async () => {
    const { port, controller } = mockPort();
    const setSignals = port.setSignals as jest.Mock;
    setSignals.mockImplementation(async ({ dataTerminalReady }: { dataTerminalReady: boolean }) => {
        if (dataTerminalReady) {
            controller.enqueue(new TextEncoder().encode('BERGMANN printout'));
            controller.close();
        }
    });
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    (dom.window.document.getElementById('size-berg') as HTMLInputElement).checked = true;
    (dom.window.document.getElementById('size-vdai') as HTMLInputElement).checked = false;
    button('connectBtn').click();
    await settle();
    button('sendBtn').click();
    await settle();

    expect(setSignals.mock.calls.map(([signals]) => signals)).toEqual([
        { dataTerminalReady: false }, { dataTerminalReady: true }, { dataTerminalReady: false }
    ]);
    expect(port.close).toHaveBeenCalledTimes(1);
});

test('SuS service buttons use 9600 8N1, keep the connection open, display replies and disconnect cleanly', async () => {
    const { port, write, cancel, controller } = mockPort();
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    const radio = dom.window.document.getElementById('size-adpsus') as HTMLInputElement;
    radio.checked = true;
    radio.dispatchEvent(new dom.window.Event('change'));
    const options = dom.window.document.getElementById('adpsusOptions') as HTMLFieldSetElement;
    expect(options.style.display).toBe('block');
    expect(options.disabled).toBe(true);
    expect(button('sendBtn').hidden).toBe(true);
    button('connectBtn').click();
    await settle();
    expect(port.open).toHaveBeenCalledWith({ baudRate: 9600, dataBits: 8, stopBits: 1, parity: 'none' });
    expect(options.disabled).toBe(false);
    button('susMillioBtn').click();
    await settle();
    button('susRaminiBtn').click();
    await settle();
    expect(write.mock.calls.map(([data]) => new TextDecoder().decode(data))).toEqual([
        '\x1bXMILLIO\n', '\x1bXRAMINI\n'
    ]);
    expect(port.close).not.toHaveBeenCalled();
    controller.enqueue(new TextEncoder().encode('\x11 \n\x02MEGA FIFTY-FIVE   F1\nDATE: 07 12 26 20 30\r'));
    await settle();
    button('disconnectBtn').click();
    await settle();
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(port.close).toHaveBeenCalledTimes(1);
    expect(options.disabled).toBe(true);
    const log = (dom.window.document.getElementById('logArea') as HTMLTextAreaElement).value;
    expect(log).toContain('MEGA FIFTY-FIVE   F1');
    expect(log).toContain('DATE: 07 12 26 20 30');
    expect(log).not.toContain('\x02');
    expect(button('connectBtn').disabled).toBe(false);
});

test('Eurotec computer-readout mode opens with the documented serial format and baud rate', async () => {
    const { port } = mockPort();
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    (dom.window.document.getElementById('size-vdai') as HTMLInputElement).checked = true;
    const protocol = dom.window.document.getElementById('vdaiProtocol') as HTMLSelectElement;
    protocol.value = 'computer';
    protocol.dispatchEvent(new dom.window.Event('change'));
    (dom.window.document.getElementById('vdaiComputerBaud') as HTMLSelectElement).value = '19200';

    expect((dom.window.document.getElementById('vdaiComputerOptions') as HTMLDivElement).hidden).toBe(false);
    expect((dom.window.document.getElementById('vdaiPrinterOptions') as HTMLDivElement).hidden).toBe(true);
    button('connectBtn').click();
    await settle();
    expect(port.open).toHaveBeenCalledWith({ baudRate: 19200, dataBits: 7, stopBits: 1, parity: 'even' });
    button('disconnectBtn').click();
    await settle();
});
