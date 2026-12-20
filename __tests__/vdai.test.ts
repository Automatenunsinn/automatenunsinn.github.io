import { SerialPort } from '../src/types/webserial';
import { assembleChunks } from '../src/utils/serial';
import { receiveAdpAccounting, buildVdaiBooking, buildVdaiCode, formatVdaiComputerReadout, formatVdaiPrintout, receiveVdaiPrintout, receiveVdaiComputerReadout, VdaiComputerSession } from '../src/utils/vdai';

const options = {
    deleteData: false, accounting: 'E', statistics: true,
    lastCollections: false, copy: false, checksum: false
};
const encoder = new TextEncoder();
// Header, section markers and terminator observed on the Mega Fifty-Five F1.
const handshake = new Uint8Array([0x11, 0x1b, 0x53, 0x1a, 0x01, 0x0a]);
const printout = encoder.encode('\x1bK!\nADP                00.02\n\x1bK"\nMEGA FIFTY-FIVE       F1\n\nENDE NC NL\n\n\x04\x16');

function device({ fragmented = false, finish = true, answer = true, greeting = handshake, report = printout, split = false } = {}) {
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    const writes: Uint8Array[] = [];
    const cancel = jest.fn();
    const readable = new ReadableStream<Uint8Array>({
        start(value) { controller = value; }, cancel
    });
    const enqueue = (data: Uint8Array) => {
        if (fragmented) data.forEach(byte => controller.enqueue(new Uint8Array([byte])));
        else controller.enqueue(data);
    };
    const writable = new WritableStream<Uint8Array>({
        write(data) {
            writes.push(data.slice());
            if (writes.length === 1 && answer) enqueue(greeting);
            if (writes.length === (split ? 3 : 2)) enqueue(finish ? report : report.subarray(0, report.length - 1));
        }
    });
    const port: SerialPort = {
        readable, writable, open: jest.fn(), getInfo: () => ({}),
        close: jest.fn(async () => {
            expect(readable.locked).toBe(false);
            expect(writable.locked).toBe(false);
        })
    };
    return { port, writes, cancel, controller };
}

test('places the base code and all options in the ROM-defined slots, including an empty accounting selection', () => {
    expect(buildVdaiCode(options)).toBe('S01010101lES     ');
    expect(buildVdaiCode({ ...options, accounting: '' })).toBe('S01010101l S     ');
    expect(buildVdaiCode({
        ...options, deleteData: true, lastCollections: true, copy: true, checksum: true
    })).toBe('S01010101LESLKC  ');
});

test('renders printer sections as text with amounts aligned and no control bytes', () => {
    const data = new Uint8Array([
        ...encoder.encode('\x1bK!\r\nMEGA FIFTY-FIVE       F1\r\n\r\n\x1bK'), 0x81,
        ...encoder.encode('\r\nKASSE         :     5,00\r\nENDE NC NL\r\n\x04\x1bC1234\n\x16')
    ]);
    expect(formatVdaiPrintout(data)).toBe(
        '\nMEGA FIFTY-FIVE       F1\n\n\nKASSE         :     5,00\nENDE NC NL'
    );
});

test.each([false, true])('receives and acknowledges the printout with fragmented=%s', async fragmented => {
    const { port, writes, cancel } = device({ fragmented });
    const chunks: Uint8Array[] = [];
    await receiveVdaiPrintout(port, buildVdaiCode(options), chunk => chunks.push(chunk), jest.fn());
    expect(writes.map(data => Array.from(data))).toEqual([
        [0x05], Array.from(encoder.encode('\x1bS01010101lES     \n')), [0x16]
    ]);
    expect(assembleChunks(chunks, chunks.reduce((sum, chunk) => sum + chunk.length, 0))).toEqual(printout);
    expect(cancel).toHaveBeenCalledTimes(1);
    await port.close();
});

const identity = '\x1bPPTB/' + 'TEST DEVICE'.padEnd(30) + '/SPG001261210KE0001261210100000\x03\n';
const stake = '020261210123456700';
const win = 'ABCD261210123456700';
const balance = 'T001001234567\x03';

function computerDevice(mode: string, initial?: string, fragmented = false, identification = identity) {
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    const writes: string[] = [];
    const enqueue = (text: string) => {
        if (fragmented) for (const byte of encoder.encode(text)) controller.enqueue(new Uint8Array([byte]));
        else controller.enqueue(encoder.encode(text));
    };
    const readable = new ReadableStream<Uint8Array>({ start(value) { controller = value; } });
    let onWrite = (_text: string): void => {};
    const writable = new WritableStream<Uint8Array>({ write(data) {
        const text = new TextDecoder().decode(data);
        writes.push(text);
        if (text === '\x05\n') enqueue(identification);
        else if (text === '\x1bM' + mode + '\n') enqueue(text);
        else if (text === '\x11\n') enqueue(initial ?? (['1', '2'].includes(mode) ? '\x1bE\n' : '\x1bD\n' + balance));
        onWrite(text);
    } });
    const port: SerialPort = { readable, writable, open: jest.fn(), getInfo: () => ({}), close: jest.fn() };
    return { port, writes, enqueue, setWrite: (callback: typeof onWrite) => { onWrite = callback; } };
}

async function turn(): Promise<void> { await new Promise<void>(resolve => setImmediate(resolve)); }

// Device fixtures use Table 8 identification and Table 9–14 records, rather than printer text.
test.each([false, true])('C monitors past ESC D, including fragmented=%s, and exits with EOT LF', async fragmented => {
    const device = computerDevice('4', undefined, fragmented);
    const abort = new AbortController();
    const records: string[] = [];
    let session!: VdaiComputerSession;
    const operation = receiveVdaiComputerReadout(device.port, '4', chunk => {
        records.push(new TextDecoder().decode(chunk));
    }, jest.fn(), 20, abort.signal, { onReady: value => { session = value; } });
    await turn();
    expect(session).toBeDefined();
    expect(records).toContain(balance);
    await expect(session.sendBooking(stake)).rejects.toThrow();
    device.enqueue(stake + '\x03Y020261210123456\x03' + balance);
    await turn();
    expect(records).toContain(stake + '\x03');
    expect(records).toContain('Y020261210123456\x03');
    abort.abort();
    await operation;
    expect(device.writes).toEqual(['\x05\n', '\x1bM4\n', '\x11\n', '\x04\n']);
    expect(device.port.readable!.locked).toBe(false);
    expect(device.port.writable!.locked).toBe(false);
});

test.each(['1', '2'])('A (%s) sends a booking after ESC E and receives its KE answer', async mode => {
    const device = computerDevice(mode);
    const abort = new AbortController();
    const records: string[] = [];
    let session!: VdaiComputerSession;
    const operation = receiveVdaiComputerReadout(device.port, mode, chunk => records.push(new TextDecoder().decode(chunk)), jest.fn(), 20, abort.signal,
        { onReady: value => { session = value; } });
    await turn();
    await session.sendBooking(stake);
    await expect(session.sendBooking(stake)).rejects.toThrow();
    device.enqueue('Y020261210123456\x03');
    await turn();
    expect(records).toContain('Y020261210123456\x03');
    await session.sendBooking(win);
    device.enqueue('YABCD261210123456\x03');
    await turn();
    abort.abort();
    await operation;
    expect(device.writes).toEqual(['\x05\n', '\x1bM' + mode + '\n', '\x11\n', stake + '\x03', win + '\x03', '\x04\n']);
});

test.each([
    [stake, true, 'Y020261210123456'],
    [stake, false, 'N123456'],
    [win, true, 'YABCD261210123456'],
    [win, false, 'N123456'],
    ['000261210123456710', true, 'y000261210123456'],
    ['000261210123456710', false, 'n123456']
])('B replies to %s (allow=%s) using the request amount, date and time', async (request, allow, answer) => {
    const device = computerDevice('3');
    const abort = new AbortController();
    let session!: VdaiComputerSession;
    const onBooking = jest.fn();
    const operation = receiveVdaiComputerReadout(device.port, '3', jest.fn(), jest.fn(), 20, abort.signal,
        { onReady: value => { session = value; }, onBooking });
    await turn();
    await expect(session.reply(true)).rejects.toThrow();
    device.enqueue(request + '\x03');
    await turn();
    expect(onBooking).toHaveBeenLastCalledWith(request);
    await session.reply(allow);
    expect(device.writes).toContain(answer + '\x03');
    expect(onBooking).toHaveBeenLastCalledWith(null);
    await expect(session.reply(allow)).rejects.toThrow();
    abort.abort();
    await operation;
});

test('monitoring tolerates an 80-second quiet period', async () => {
    jest.useFakeTimers();
    try {
        const device = computerDevice('4');
        const abort = new AbortController();
        let ready!: () => void;
        const readiness = new Promise<void>(resolve => { ready = resolve; });
        let finished = false;
        const operation = receiveVdaiComputerReadout(device.port, '4', jest.fn(), jest.fn(), 5000, abort.signal,
            { onReady: ready }).finally(() => { finished = true; });
        await readiness;
        await jest.advanceTimersByTimeAsync(80000);
        expect(finished).toBe(false);
        abort.abort();
        await operation;
    } finally { jest.useRealTimers(); }
});

test('accepts long identification tables and a separate KE identification', async () => {
    const longIdentity = identity.replace('0000\x03', '0020\x03' + 'TABLE001\x03'.repeat(20));
    const device = computerDevice('4', undefined, true, longIdentity + identity);
    const abort = new AbortController();
    const operation = receiveVdaiComputerReadout(device.port, '4', jest.fn(), jest.fn(), 20, abort.signal,
        { onReady: () => abort.abort() });
    await operation;
    expect(device.writes).toContain('\x11\n');
});

test.each(['\x1bF\n', '\x04\n'])('rejects erroneous initial control %j and sends EOT', async initial => {
    const device = computerDevice('4', initial);
    await expect(receiveVdaiComputerReadout(device.port, '4', jest.fn(), jest.fn(), 20)).rejects.toThrow();
    expect(device.writes[device.writes.length - 1]).toBe('\x04\n');
    expect(device.port.readable!.locked).toBe(false);
});

test('validates identification before selecting a mode', async () => {
    const device = computerDevice('4', undefined, false, '\x1bPGLORIA\n');
    await expect(receiveVdaiComputerReadout(device.port, '4', jest.fn(), jest.fn(), 20)).rejects.toThrow('Gerätekenndaten');
    expect(device.writes).toEqual(['\x05\n', '\x04\n']);
});

test.each([false, true])('recognizes the live Mega Fifty-Five printer handshake (fragmented=%s)', async fragmented => {
    const device = computerDevice('4', undefined, fragmented, '\x11\x1bS\x1a\x01\n');
    const onStatus = jest.fn();
    const onReceive = jest.fn();
    const onReady = jest.fn();
    await expect(receiveVdaiComputerReadout(device.port, '4', jest.fn(), onStatus, 20, undefined,
        { onReceive, onReady })).rejects.toThrow('VDAI-Druckerantwort statt PTB-Gerätekenndaten');
    expect(onReady).not.toHaveBeenCalled();
    expect(device.writes).toEqual(['\x05\n', '\x04\n']);
    expect(onStatus.mock.calls.map(([text]) => text).join(' ')).toContain('11 1B 53 1A 01 0A');
    const captured = onReceive.mock.calls.map(([chunk]) => chunk as Uint8Array);
    expect(assembleChunks(captured, captured.reduce((sum, chunk) => sum + chunk.length, 0))).toEqual(handshake);
    expect(device.port.readable!.locked).toBe(false);
    expect(device.port.writable!.locked).toBe(false);
});

test('reports a rejected byte with phase and raw receive bytes without masking it', async () => {
    const device = computerDevice('4', undefined, false, '\x00\x1bP\n');
    const onReceive = jest.fn();
    await expect(receiveVdaiComputerReadout(device.port, '4', jest.fn(), jest.fn(), 20, undefined,
        { onReceive })).rejects.toThrow('Ungültiges Zeichen 0x00 im Messprotokoll. Phase: Gerätekenndaten. RX (Hex, letzte 64 Bytes): 00 1B 50 0A');
    expect(onReceive).toHaveBeenCalledWith(new Uint8Array([0x00, 0x1b, 0x50, 0x0a]));
});

test('renders binary diagnostic bytes explicitly', () => {
    expect(formatVdaiComputerReadout(handshake)).toBe('[0x11][ESC]S[0x1A][0x01]');
    expect(formatVdaiComputerReadout(new Uint8Array([0x00, 0xff]))).toBe('[0x00][0xFF]');
});

test('encodes request amounts and rejects invalid or out-of-range requests', () => {
    expect(buildVdaiBooking('stake', 20, '2612101234567', false)).toBe(stake);
    expect(buildVdaiBooking('win', 123, '2612101234567', false)).toBe(win);
    expect(() => buildVdaiBooking('stake', 300, '2612101234567', false)).toThrow();
    expect(() => buildVdaiBooking('win', 3000, '2612101234567', false)).toThrow();
    expect(() => buildVdaiBooking('win', 100, '2612101234567', true)).toThrow();
});

test.each([true, false])('times out without acknowledging incomplete output (handshake=%s) and releases streams', async answer => {
    const { port, writes } = device({ finish: false, answer });
    await expect(receiveVdaiPrintout(port, buildVdaiCode(options), jest.fn(), jest.fn(), 10))
        .rejects.toThrow('Zeitüberschreitung');
    expect(writes.some(data => data.length === 1 && data[0] === 0x16)).toBe(false);
    await port.close();
});

test('rejects a malformed command before contacting the machine', async () => {
    const { port, writes } = device();
    await expect(receiveVdaiPrintout(port, 'lES              ', jest.fn(), jest.fn())).rejects.toThrow('Ungültiger');
    expect(writes).toEqual([]);
    await port.close();
});

test('disconnecting during a printout cancels the read without acknowledging it', async () => {
    const { port, writes } = device({ finish: false });
    const abort = new AbortController();
    await expect(receiveVdaiPrintout(
        port, buildVdaiCode(options), () => abort.abort(), jest.fn(), 5000, abort.signal
    )).rejects.toMatchObject({ name: 'AbortError' });
    expect(writes).toHaveLength(2);
    await port.close();
});

test.each(['V', '&', ''])('splits the ST25 command before LF for greeting suffix "%s"', async suffix => {
    const greeting = encoder.encode(`\x11\x1bS\x0e\x01${suffix}\n`);
    const { port, writes } = device({ greeting, split: true, fragmented: suffix !== '' });
    const chunks: Uint8Array[] = [];
    await receiveVdaiPrintout(port, buildVdaiCode(options), chunk => chunks.push(chunk), jest.fn());
    expect(writes.map(data => new TextDecoder().decode(data))).toEqual([
        '\x05', '\x1bS01010101lES     ', '\n', '\x16'
    ]);
    expect(chunks.flatMap(chunk => Array.from(chunk))).toEqual(Array.from(printout));
    await port.close();
});

test.each(['f1', 'f2'])('reports fragmented ST25 rejection %s without acknowledging', async error => {
    const greeting = encoder.encode('\x11\x1bS\x0e\x01\n');
    const report = encoder.encode(`\x1b${error}\n`);
    const { port, writes } = device({ greeting, report, split: true, fragmented: true });
    await expect(receiveVdaiPrintout(port, buildVdaiCode(options), jest.fn(), jest.fn())).rejects.toThrow(error);
    expect(writes).toHaveLength(3);
    await port.close();
});

// mamed disc2000 -debug -rs232 pty, 4800 8N1, UART port 0x67.
// After a wake-up CR the ROM echoed the command. The capture terminal
// echoed each subsequent machine byte back to let the reply finish.
test.each([
    ['GIRADA\rRAMSET000000\r', 'GIRADA\nRAMSET000000'],
    ['SERINI\rGIRADA\r', 'SERINI\nGIRADA'],
    ['RAMSET00\rRSOK\r', 'RAMSET00\nRSOK']
])('formats the Disc 2000 serial capture %j', (received, displayed) => {
    expect(formatVdaiPrintout(encoder.encode(received))).toBe(displayed);
});

test.each([
    ['123457\r', 'Echo'],
    ['123456\rX', 'Beginn'],
    ['123456\r\x11ADP\x05', 'Zeitlimit']
])('Disc 2000 rejects an unexpected or truncated response %j', async (reply, message) => {
    jest.useFakeTimers();
    try {
        const { port, writes } = device({ answer: false, report: encoder.encode(reply) });
        const result = receiveAdpAccounting(port, '123456', new AbortController().signal);
        const rejected = expect(result).rejects.toThrow(message);
        await jest.advanceTimersByTimeAsync(5500);
        await rejected;
        expect(writes.length).toBe(message === 'Zeitlimit' ? 7 : 2);
        await port.close();
    } finally {
        jest.useRealTimers();
    }
});

test('disconnecting during Disc 2000 wake-up keeps the code off the wire', async () => {
    jest.useFakeTimers();
    try {
        const { port, writes } = device({ answer: false });
        const abort = new AbortController();
        const result = receiveAdpAccounting(port, '123456', abort.signal);
        await jest.advanceTimersByTimeAsync(100);
        abort.abort();
        const rejected = expect(result).rejects.toThrow();
        await jest.advanceTimersByTimeAsync(400);
        await rejected;
        expect(writes).toEqual([Uint8Array.of(13)]);
        await port.close();
    } finally {
        jest.useRealTimers();
    }
});
