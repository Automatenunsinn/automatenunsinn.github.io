import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';
import { SerialPort } from '../src/types/webserial';

jest.mock('../src/utils/ui', () => ({
    ...jest.requireActual('../src/utils/ui'), downloadBlob: jest.fn()
}));

let dom: JSDOM;
let download: jest.Mock;
const globals = ['window', 'document', 'navigator'] as const;
const originals = globals.map(name => Object.getOwnPropertyDescriptor(globalThis, name));

beforeEach(() => {
    dom = new JSDOM(readFileSync('src/pages/druck.html', 'utf8'), { url: 'http://localhost/druck.html' });
    for (const name of globals) {
        Object.defineProperty(globalThis, name, { value: dom.window[name], configurable: true });
    }
    jest.isolateModules(() => {
        require('../src/druck');
        download = require('../src/utils/ui').downloadBlob;
    });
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
    // Exercise the dormant protocol only with a simulated port.
    const radio = button('size-' + mode);
    radio.removeAttribute('data-untested');
    radio.disabled = false;
    radio.click();
    button('connectBtn').click();
    await settle();
    if (mode === 'vdai') button('sendBtn').click();
    if (mode === 'adp') button('einsatBtn').click();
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
    if (mode !== 'bally') expect(log).toContain('Auslesen abgebrochen.');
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
    // Exercise the dormant DTR sequence only with a simulated port.
    button('size-berg').removeAttribute('data-untested');
    button('size-berg').disabled = false;
    button('size-berg').click();
    button('connectBtn').click();
    await settle();
    button('bergBtn').click();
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

async function startComputer(mode: string, initial?: string, identification?: string) {
    const device = mockPort();
    const identity = '\x1bPPTB/' + 'TEST DEVICE'.padEnd(30) + '/SPG001261210KE0001261210100000\x03\n';
    device.write.mockImplementation((data: Uint8Array) => {
        const command = new TextDecoder().decode(data);
        if (command === '\x05\n') device.controller.enqueue(new TextEncoder().encode(identification ?? identity));
        if (command === '\x1bM' + mode + '\n') device.controller.enqueue(data);
        if (command === '\x11\n') device.controller.enqueue(new TextEncoder().encode(initial ??
            (['1', '2'].includes(mode) ? '\x1bE\n' : '\x1bD\nT001001234567\x03')));
    });
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(device.port) } });
    const protocol = dom.window.document.getElementById('vdaiProtocol') as HTMLSelectElement;
    protocol.value = 'computer';
    const configuration = dom.window.document.getElementById('vdaiComputerConfig') as HTMLSelectElement;
    configuration.value = mode;
    protocol.dispatchEvent(new dom.window.Event('change'));
    button('connectBtn').click();
    await settle();
    button('sendBtn').click();
    await settle();
    return device;
}

function computerWrites(device: ReturnType<typeof mockPort>): string[] {
    return device.write.mock.calls.map(([data]) => new TextDecoder().decode(data));
}

test('C shows live traffic, locks settings, and saves on protocol-aware stop', async () => {
    const device = await startComputer('4');
    expect((dom.window.document.getElementById('vdaiBookingControls') as HTMLFieldSetElement).hidden).toBe(true);
    expect((dom.window.document.getElementById('vdaiReplyControls') as HTMLFieldSetElement).hidden).toBe(true);
    expect((dom.window.document.getElementById('vdaiProtocol') as HTMLSelectElement).disabled).toBe(true);
    expect(button('vdaiComputerStop').disabled).toBe(false);
    expect(device.port.close).not.toHaveBeenCalled();
    expect(dom.window.document.getElementById('vdaiComputerTraffic')!.textContent).toContain('T001001234567[ETX]');
    button('vdaiComputerStop').click();
    await settle();
    expect(computerWrites(device)).toEqual(['\x05\n', '\x1bM4\n', '\x11\n', '\x04\n']);
    expect(device.port.close).toHaveBeenCalledTimes(1);
    expect(button('connectBtn').disabled).toBe(false);
    expect(button('vdaiComputerStop').disabled).toBe(true);
    expect((dom.window.document.getElementById('vdaiProtocol') as HTMLSelectElement).disabled).toBe(false);
    expect(download).toHaveBeenCalledTimes(1);
    expect(dom.window.document.getElementById('vdaiComputerStatus')!.textContent).toBe('Messung beendet.');
});

test('A sends GUI booking fields, prevents concurrent requests, and re-enables sending on a KE answer', async () => {
    const device = await startComputer('2');
    (dom.window.document.getElementById('vdaiBookingAmount') as HTMLInputElement).value = '20';
    (dom.window.document.getElementById('vdaiBookingTime') as HTMLInputElement).value = '2026-12-10T12:34:56.700';
    button('vdaiBookingSend').click();
    await settle();
    expect(computerWrites(device)).toContain('020261210123456700\x03');
    expect(button('vdaiBookingSend').disabled).toBe(true);
    device.controller.enqueue(new TextEncoder().encode('Y020261210123456\x03'));
    await settle();
    expect(button('vdaiBookingSend').disabled).toBe(false);
    button('vdaiComputerStop').click();
    await settle();
    expect(computerWrites(device)[computerWrites(device).length - 1]).toBe('\x04\n');
});

test('B enables reply controls only for a pending request and sends the selected KE response', async () => {
    const device = await startComputer('3');
    const controls = dom.window.document.getElementById('vdaiReplyControls') as HTMLFieldSetElement;
    expect(controls.hidden).toBe(false);
    expect(controls.disabled).toBe(true);
    device.controller.enqueue(new TextEncoder().encode('ABCD261210123456700\x03'));
    await settle();
    expect(controls.disabled).toBe(false);
    expect(dom.window.document.getElementById('vdaiPendingBooking')!.textContent).toContain('ABCD');
    button('vdaiReplyYes').click();
    await settle();
    expect(computerWrites(device)).toContain('YABCD261210123456\x03');
    expect(controls.disabled).toBe(true);
    button('disconnectBtn').click();
    await settle();
    expect(device.port.close).toHaveBeenCalledTimes(1);
    expect(computerWrites(device)[computerWrites(device).length - 1]).toBe('\x04\n');
});

test('a protocol error exits with EOT and restores the GUI', async () => {
    const device = await startComputer('4', '\x1bF\n');
    expect(device.port.close).toHaveBeenCalledTimes(1);
    expect(computerWrites(device)[computerWrites(device).length - 1]).toBe('\x04\n');
    expect(button('connectBtn').disabled).toBe(false);
    expect(button('vdaiComputerStop').disabled).toBe(true);
    expect(dom.window.document.getElementById('vdaiComputerStatus')!.textContent).toContain('Ungültige Bereitschaftsmeldung');
});


test('shows the actual Mega Fifty-Five printer response and preserves its six raw bytes', async () => {
    const device = await startComputer('4', undefined, '\x11\x1bS\x1a\x01\n');
    expect(computerWrites(device)).toEqual(['\x05\n', '\x04\n']);
    expect(device.port.close).toHaveBeenCalledTimes(1);
    expect(dom.window.document.getElementById('vdaiComputerStatus')!.textContent).toContain('VDAI-Druckerantwort statt PTB-Gerätekenndaten');
    expect(dom.window.document.getElementById('vdaiComputerTraffic')!.textContent).toContain('[0x11][ESC]S[0x1A][0x01]');
    const log = (dom.window.document.getElementById('logArea') as HTMLTextAreaElement).value;
    expect(log).toContain('11 1B 53 1A 01 0A');
    expect(download).toHaveBeenCalledTimes(1);
    expect(download.mock.calls[0][0].size).toBe(6);
    expect(download.mock.calls[0][1]).toMatch(/^messcomputer_.*\.bin$/);
});

// Synthetic data only. Model the UART exchange observed in MAME: command
// echoes, byte-by-byte terminal echoes, then one RSOK per complete record.
function ramsetDevice(ignoredWakeups = 0) {
    const device = mockPort();
    const records = Array.from({ length: 41 }, (_, i) =>
        'RAMSET' + i.toString(16).padStart(2, '0').toUpperCase() + '00A5');
    records[13] = 'RAMSET0D' + 'BA'.repeat(7);
    records[40] = 'RAMSET28' + 'CD'.repeat(15);
    const commands: string[] = [];
    let index = 0;
    let pending = '';
    const enqueue = (text: string) => device.controller.enqueue(new TextEncoder().encode(text));
    device.write.mockImplementation((bytes: Uint8Array) => {
        const sent = new TextDecoder().decode(bytes);
        if (pending) {
            if (sent !== pending[0]) throw new Error('Missing terminal echo');
            pending = pending.slice(1);
            if (pending) enqueue(pending[0]);
            return;
        }
        commands.push(sent);
        if (sent === '\r') {
            if (ignoredWakeups > 0) ignoredWakeups--;
            else enqueue(sent);
            return;
        }
        if (sent === 'GIRADA\r') index = 0;
        if (sent === 'RSOK\r') index++;
        pending = sent.startsWith('RAMSET') ? 'RSOK\r' : index < 41 ? records[index] + '\r' : '';
        enqueue(sent.slice(0, 2));
        enqueue(sent.slice(2) + pending.slice(0, 1));
    });
    return { ...device, records, commands };
}

async function runRamsetButton(id: string) {
    jest.useFakeTimers({ doNotFake: ['setImmediate'] });
    try {
        button(id).click();
        await jest.advanceTimersByTimeAsync(3000);
        await settle();
    } finally {
        jest.useRealTimers();
    }
}

test.each(['giradaBtn', 'ramsetDumpBtn'])('%s reads 41 records without writing RAM', async id => {
    const { port, commands, records } = ramsetDevice(2);
    Object.assign(navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('size-adpalt').click();
    button('connectBtn').click();
    await settle();
    await runRamsetButton(id);
    expect(commands).toEqual(['\r', '\r', '\r', 'GIRADA\r', ...Array(41).fill('RSOK\r')]);
    const log = (document.getElementById('logArea') as HTMLTextAreaElement).value;
    expect(log).toContain(records[40]);
    expect(log).not.toContain(records[13]);
    if (id === 'ramsetDumpBtn') {
        expect(await download.mock.calls[0][0].text()).toBe(records.join('\r\n') + '\r\n');
        expect(download.mock.calls[0][1]).toBe('ramset.txt');
    } else {
        expect(download).not.toHaveBeenCalled();
    }
    button('disconnectBtn').click();
    await settle();
});

test.each([
    ['AB', 'Erwartete Datenlänge', 1],
    ['ABCD', 'Rückleseprüfung fehlgeschlagen', 2],
    ['00A5', 'geschrieben und geprüft', 2]
])('RAMSET checks size and independent readback for %s', async (data, status, passes) => {
    const { port, commands } = ramsetDevice();
    Object.assign(navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('size-adpalt').click();
    button('connectBtn').click();
    await settle();
    dom.window.confirm = jest.fn(() => true);
    (document.getElementById('ramsetData') as HTMLInputElement).value = data;
    await runRamsetButton('ramsetWriteBtn');
    expect(commands.filter(c => c === 'GIRADA\r')).toHaveLength(passes);
    expect(commands.filter(c => c.startsWith('RAMSET'))).toEqual(passes === 2 ? ['RAMSET00' + data + '\r'] : []);
    expect((document.getElementById('logArea') as HTMLTextAreaElement).value).toContain(status);
    button('disconnectBtn').click();
    await settle();
});

test('out-of-order records stop the dump before RSOK', async () => {
    const { port, records, commands } = ramsetDevice();
    records[0] = records[1];
    Object.assign(navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('size-adpalt').click();
    button('connectBtn').click();
    await settle();
    await runRamsetButton('ramsetDumpBtn');
    expect(commands).toEqual(['\r', 'GIRADA\r']);
    expect(download).not.toHaveBeenCalled();
    expect(port.close).toHaveBeenCalledTimes(1);
});

test('white CPU acknowledges each accounting byte and saves the complete report', async () => {
    const report = new TextEncoder().encode('\x11TEST\n\x02KASSENINHALT:\n 00042\n\x05\r');
    const { port, controller, write } = mockPort();
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('size-adpalt').click();
    button('connectBtn').click();
    await settle();
    const code = document.getElementById('adpAccountingCode') as HTMLInputElement;
    expect(code.value).toBe('000000');
    code.value = '123456';
    dom.window.confirm = jest.fn(() => true);
    let next = 0;
    write.mockImplementation((bytes: Uint8Array) => {
        const sent = new TextDecoder().decode(bytes);
        if (sent === '123456\r') {
            controller.enqueue(bytes.slice(0, 3));
            controller.enqueue(Uint8Array.of(...bytes.slice(3), report[next++]));
        } else if (sent === '@' && next < report.length) {
            controller.enqueue(Uint8Array.of(report[next++]));
        }
    });
    jest.useFakeTimers({ doNotFake: ['setImmediate'] });
    try {
        button('adpAccountingBtn').click();
        await jest.advanceTimersByTimeAsync(500);
        await settle();
    } finally {
        jest.useRealTimers();
    }
    expect(write.mock.calls.map(([bytes]) => new TextDecoder().decode(bytes))).toEqual([
        '\r', '123456\r', ...Array(report.length).fill('@')
    ]);
    expect(port.close).toHaveBeenCalledTimes(1);
    expect(code.value).toBe('000000');

    const log = (document.getElementById('logArea') as HTMLTextAreaElement).value;
    expect(log).not.toContain('123456');
    expect(log).toContain('TEST\nKASSENINHALT:\n 00042');
    expect(download).toHaveBeenCalledTimes(1);
    expect(new Uint8Array(await download.mock.calls[0][0].arrayBuffer())).toEqual(report);
});

test('white CPU requires a valid code and confirmation before requesting accounting', async () => {
    const { port, write } = mockPort();
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('size-adpalt').click();
    button('connectBtn').click();
    await settle();
    const code = document.getElementById('adpAccountingCode') as HTMLInputElement;
    dom.window.confirm = jest.fn(() => false);
    code.value = '12345';
    button('adpAccountingBtn').click();
    expect(dom.window.confirm).not.toHaveBeenCalled();
    code.value = '123456';
    button('adpAccountingBtn').click();
    await settle();
    expect(dom.window.confirm).toHaveBeenCalledWith(expect.stringContaining('Abrechnungszähler'));
    expect(write).not.toHaveBeenCalled();
    expect(port.close).not.toHaveBeenCalled();
    button('disconnectBtn').click();
    await settle();
});

test('white CPU logs idle bytes and consecutive commands around a RAMSET read', async () => {
    const { port, controller, write, cancel } = ramsetDevice();
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('size-adpalt').click();
    expect(button('sendBtn').hidden).toBe(true);
    button('connectBtn').click();
    await settle();
    const logArea = document.getElementById('logArea') as HTMLTextAreaElement;
    const receive = async (text: string) => {
        controller.enqueue(new TextEncoder().encode(text));
        await settle();
    };
    await receive('\x11READY \r');
    expect(logArea.value).toContain('[0x11]READY \n');
    expect(write).not.toHaveBeenCalled();
    await runRamsetButton('ramsetReadBtn');
    expect(logArea.value).toContain('RAMSET0000A5');
    expect((document.getElementById('ramsetData') as HTMLInputElement).value).toBe('00A5');
    write.mockImplementation((bytes: Uint8Array) => controller.enqueue(bytes));
    (document.getElementById('adpaltTime') as HTMLInputElement).value = '2031-03-07T13:45';
    button('adpaltTimeBtn').click();
    await settle();
    expect(write.mock.calls.slice(-2).map(([bytes]) => new TextDecoder().decode(bytes))).toEqual([
        '\r', '**ZEIT*:13450703310600\r'
    ]);
    expect(logArea.value).toContain('Zeitbefehl bestätigt.');
    expect(port.close).not.toHaveBeenCalled();
    button('disconnectBtn').click();
    await settle();
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(port.close).toHaveBeenCalledTimes(1);
    button('size-vdai').click();
    expect(button('sendBtn').hidden).toBe(false);
});

test('disconnecting during a white CPU command releases the monitor without saving a partial dump', async () => {
    const { port, cancel, controller } = mockPort();
    Object.assign(dom.window.navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('size-adpalt').click();
    button('connectBtn').click();
    await settle();
    button('ramsetDumpBtn').click();
    controller.enqueue(Uint8Array.of(13));
    await settle();
    controller.enqueue(new TextEncoder().encode('GIRADA\rRAMSET00'));
    await settle();
    button('disconnectBtn').click();
    await settle();
    expect(port.close).toHaveBeenCalledTimes(1);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(download).not.toHaveBeenCalled();
    expect(button('connectBtn').disabled).toBe(false);
});

test('switches serial settings on the same port and keeps all enabled modes in the live log', async () => {
    let device = mockPort();
    const open = jest.fn(async () => { device = mockPort(); });
    const close = jest.fn(async () => device.port.close());
    const port = {
        open, close,
        get readable() { return device.port.readable; },
        get writable() { return device.port.writable; }
    };
    const requestPort = jest.fn().mockResolvedValue(port);
    Object.assign(navigator, { serial: { requestPort } });
    button('connectBtn').click();
    await settle();
    const logArea = document.getElementById('logArea') as HTMLTextAreaElement;
    const modes = [
        ['vdai', 9600, 8], ['adpalt', 4800, 8],
        ['bally', 110, 7], ['adpsus', 9600, 8], ['vdai', 9600, 8]
    ] as const;
    for (const [i, [mode, baudRate, dataBits]] of modes.entries()) {
        expect(button('size-adp').disabled).toBe(true);
        expect(button('size-berg').disabled).toBe(true);
        const radio = button('size-' + mode);
        expect(radio.disabled).toBe(false);
        if (i) radio.click();
        await settle();
        expect(open).toHaveBeenLastCalledWith({ baudRate, dataBits, stopBits: 1, parity: 'none' });
        expect(button('sendBtn').hidden).toBe(mode !== 'vdai');
        expect(device.write).not.toHaveBeenCalled();
        device.controller.enqueue(new TextEncoder().encode('RX-' + i + '-' + mode));
        await settle();
        expect(logArea.value).toContain('RX-' + i + '-' + mode);
    }
    expect(requestPort).toHaveBeenCalledTimes(1);
    expect(logArea.value).toContain('RX-0-vdai');
    expect(button('sendBtn').closest('#vdaiOptions')).not.toBeNull();
    expect((document.getElementById('sendCommandField') as HTMLInputElement).value).toBe('S01010101LES     ');
    button('disconnectBtn').click();
    await settle();
    expect(close).toHaveBeenCalledTimes(open.mock.calls.length);
    expect(button('size-adp').disabled).toBe(true);
    expect(button('size-berg').disabled).toBe(true);
});

test('VDAI ignores earlier log traffic and sends the configured printer command on Auslesen', async () => {
    const { port, controller, write } = mockPort();
    Object.assign(navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('connectBtn').click();
    await settle();
    const encoder = new TextEncoder();
    controller.enqueue(encoder.encode('idle\r'));
    await settle();
    expect(write).not.toHaveBeenCalled();
    write.mockImplementation((bytes: Uint8Array) => {
        if (bytes[0] === 5) controller.enqueue(encoder.encode('\x11\x1bS\x1a\x01\n'));
        if (bytes[0] === 27) controller.enqueue(encoder.encode('\x1bK!\nREPORT\n\x04\x16'));
    });
    jest.useFakeTimers({ doNotFake: ['setImmediate'] });
    try {
        button('sendBtn').click();
        await jest.advanceTimersByTimeAsync(100);
        await settle();
    } finally {
        jest.useRealTimers();
    }
    expect(write.mock.calls.map(([bytes]) => new TextDecoder().decode(bytes))).toEqual([
        '\x05', '\x1bS01010101LES     \n', '\x16'
    ]);
    const logArea = document.getElementById('logArea') as HTMLTextAreaElement;
    expect(logArea.value).toContain('idle');
    expect(logArea.value).toContain('REPORT');
});

test('MILLIONENSPIEL acknowledges the header, delayed progress and final summary', async () => {
    const { port, controller, write } = mockPort();
    Object.assign(navigator, { serial: { requestPort: jest.fn().mockResolvedValue(port) } });
    button('size-adpalt').click();
    button('connectBtn').click();
    await settle();
    const header = '\x11 \n\n\x02TEST\n 07.03.31  13:45\n\x02\r';
    const progress = '\x11 \n\x02LAUF: 1\n\x02\r';
    const summary = '\x11 \n\x01ZUSAMMENFASSUNG\n\x02\r';
    const enqueue = (s: string) => controller.enqueue(new TextEncoder().encode(s));
    write.mockImplementation((bytes: Uint8Array) => {
        const sent = new TextDecoder().decode(bytes);
        if (sent === '\r') enqueue(sent);
        if (sent === 'MILLIONENSPIEL\r') {
            enqueue('MILLIONEN');
            enqueue('SPIEL\r' + header);
        }
    });
    jest.useFakeTimers({ doNotFake: ['setImmediate'] });
    try {
        button('milBtn').click();
        await jest.advanceTimersByTimeAsync(60000);
        const log = document.getElementById('logArea') as HTMLTextAreaElement;
        expect(log.value).toContain('MILLIONENSPIEL gestartet');
        expect(button('adpaltOptions').disabled).toBe(true);
        enqueue(progress + summary.slice(0, -1));
        enqueue('\r');
        await settle();
        expect(log.value).toContain('Testbericht abgeschlossen');
        expect(button('adpaltOptions').disabled).toBe(false);
        expect(write.mock.calls.map(([bytes]) => new TextDecoder().decode(bytes))).toEqual([
            '\r', 'MILLIONENSPIEL\r', ...Array(header.length + progress.length + summary.length).fill('@')
        ]);
    } finally {
        jest.useRealTimers();
    }
    button('disconnectBtn').click();
    await settle();
    expect(port.close).toHaveBeenCalledTimes(1);
});
