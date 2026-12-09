import { SerialPort } from '../src/types/webserial';
import { assembleChunks } from '../src/utils/serial';
import { buildVdaiCode, formatVdaiPrintout, receiveVdaiPrintout } from '../src/utils/vdai';

const options = {
    deleteData: false, accounting: 'E', statistics: true,
    lastCollections: false, copy: false, checksum: false
};
const encoder = new TextEncoder();
// Header, section markers and terminator observed on the Mega Fifty-Five F1.
const handshake = new Uint8Array([0x11, 0x1b, 0x53, 0x1a, 0x01, 0x0a]);
const printout = encoder.encode('\x1bK!\nADP                00.02\n\x1bK"\nMEGA FIFTY-FIVE       F1\n\nENDE NC NL\n\n\x04\x16');

function device({ fragmented = false, finish = true, answer = true } = {}) {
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
            if (writes.length === 1 && answer) enqueue(handshake);
            if (writes.length === 2) enqueue(finish ? printout : printout.subarray(0, printout.length - 1));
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

test('receives computer readout identification, configures the test mode and requests records', async () => {
    const writes: Uint8Array[] = [];
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    const readable = new ReadableStream<Uint8Array>({ start(value) { controller = value; } });
    const writable = new WritableStream<Uint8Array>({
        write(data) {
            writes.push(data.slice());
            if (writes.length === 1) controller.enqueue(encoder.encode('\x1bPGLORIA\n'));
            if (writes.length === 2) controller.enqueue(encoder.encode('\x1bM3\n'));
            if (writes.length === 3) controller.enqueue(encoder.encode('SALDO (1): 100\x03\x1bD\n'));
        }
    });
    const port: SerialPort = {
        readable, writable, open: jest.fn(), getInfo: () => ({}),
        close: jest.fn(async () => {
            expect(readable.locked).toBe(false);
            expect(writable.locked).toBe(false);
        })
    };
    const chunks: Uint8Array[] = [];
    const { receiveVdaiComputerReadout } = await import('../src/utils/vdai');
    await receiveVdaiComputerReadout(port, '3', chunk => chunks.push(chunk), jest.fn());
    expect(writes.map(data => Array.from(data))).toEqual([
        [0x05, 0x0a], [0x1b, 0x4d, 0x33, 0x0a], [0x11, 0x0a]
    ]);
    expect(assembleChunks(chunks, chunks.reduce((sum, chunk) => sum + chunk.length, 0)))
        .toEqual(encoder.encode('SALDO (1): 100\x03\x1bD\n'));
    await port.close();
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
