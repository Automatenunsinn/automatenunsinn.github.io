import { watchConnection } from '../src/utils/serialConnection';
import { SerialPort } from '../src/types/webserial';
import { assembleChunks, readWithTimeout, readLoop, writePort } from '../src/utils/serial';

test('writePort rejects when the port has disconnected', async () => {
    const port: SerialPort = {
        readable: null, writable: null, open: jest.fn(), close: jest.fn(), getInfo: () => ({})
    };
    await expect(writePort(port, new Uint8Array([1]))).rejects.toThrow('not writable');
});

describe('readLoop', () => {
    test('cancels a pending read, releases the lock and reads again on a reopened port', async () => {
        const cancel = jest.fn();
        const initialStream = new ReadableStream<Uint8Array>({ cancel });
        const data = new Uint8Array([0x1b, 0x33]);
        const reopenedStream = new ReadableStream<Uint8Array>({
            start(controller) {
                controller.enqueue(data);
            }
        });
        let readable = initialStream;
        const port: SerialPort = {
            get readable() {
                return readable;
            },
            writable: null,
            close: jest.fn(async () => {
                expect(port.readable?.locked).toBe(false);
            }),
            open: jest.fn(async () => {
                readable = reopenedStream;
            }),
            getInfo: () => ({})
        };
        const onData = jest.fn();
        const loop = readLoop(port, onData);

        expect(initialStream.locked).toBe(true);
        await Promise.all([loop.stop(), loop.stop()]);
        expect(cancel).toHaveBeenCalledTimes(1);
        await port.close();
        await port.open({ baudRate: 115200 });

        let reopenedLoop!: ReturnType<typeof readLoop>;
        const received = new Promise<Uint8Array>(resolve => {
            reopenedLoop = readLoop(port, resolve);
        });
        expect(await received).toEqual(data);
        await reopenedLoop.stop();
        await port.close();
    });
});

describe('assembleChunks', () => {
    test('concatenates chunks in order', () => {
        const result = assembleChunks(
            [new Uint8Array([1, 2]), new Uint8Array([3]), new Uint8Array([4, 5])],
            5
        );
        expect(Array.from(result)).toEqual([1, 2, 3, 4, 5]);
    });

    test('returns a buffer of the requested total length', () => {
        const result = assembleChunks([new Uint8Array([1, 2])], 5);
        expect(result.length).toBe(5);
        // trailing bytes are zero-filled
        expect(Array.from(result)).toEqual([1, 2, 0, 0, 0]);
    });

    test('handles an empty chunk list', () => {
        const result = assembleChunks([], 0);
        expect(result.length).toBe(0);
    });

    test('ignores empty chunks', () => {
        const result = assembleChunks(
            [new Uint8Array([1]), new Uint8Array([]), new Uint8Array([2])],
            2
        );
        expect(Array.from(result)).toEqual([1, 2]);
    });
});

describe('serial connection changes', () => {
    function adapter() {
        return Object.assign(new EventTarget(), {
            readable: null, writable: null, getInfo: () => ({}),
            open: jest.fn(), close: jest.fn()
        });
    }

    test('a baud switch tolerates a temporary disconnect and retries the same port', async () => {
        jest.useFakeTimers();
        try {
            const port = adapter();
            const reset = jest.fn();
            const connection = watchConnection(port, reset);
            port.close.mockImplementation(() => port.dispatchEvent(new Event('disconnect')));
            port.open.mockRejectedValueOnce(new Error('adapter resetting')).mockResolvedValueOnce(undefined);
            const switching = connection.reopen(115200);
            await jest.advanceTimersByTimeAsync(100);
            await switching;
            expect(port.open).toHaveBeenCalledTimes(2);
            expect(port.open).toHaveBeenLastCalledWith({ baudRate: 115200 });
            port.dispatchEvent(new Event('disconnect'));
            port.dispatchEvent(new Event('connect'));
            await jest.advanceTimersByTimeAsync(500);
            expect(reset).not.toHaveBeenCalled();
            port.dispatchEvent(new Event('disconnect'));
            expect(reset).toHaveBeenCalledTimes(1);
            connection.stop();
            port.dispatchEvent(new Event('disconnect'));
            expect(reset).toHaveBeenCalledTimes(1);
        } finally {
            jest.useRealTimers();
        }
    });

    test('an unplug during a baud change resets after the retry window', async () => {
        jest.useFakeTimers();
        try {
            const port = adapter();
            const reset = jest.fn();
            port.close.mockImplementation(() => port.dispatchEvent(new Event('disconnect')));
            port.open.mockRejectedValue(new Error('unplugged'));
            const failed = expect(watchConnection(port, reset).reopen(57600)).rejects.toThrow('unplugged');
            await jest.runAllTimersAsync();
            await failed;
            expect(reset).toHaveBeenCalledTimes(1);
        } finally {
            jest.useRealTimers();
        }
    });
});

test('read timeout cancels the pending stream before retrying on a fresh stream', async () => {
    const cancel = jest.fn();
    const reader = new ReadableStream<Uint8Array>({ cancel }).getReader();
    await expect(readWithTimeout(reader, 5)).rejects.toThrow('Timeout');
    expect(cancel).toHaveBeenCalledTimes(1);
    await expect(reader.read()).resolves.toMatchObject({ done: true });
    reader.releaseLock();
    const retry = new ReadableStream<Uint8Array>({ start(controller) { controller.enqueue(Uint8Array.of(42)); } }).getReader();
    expect((await readWithTimeout(retry)).value).toEqual(Uint8Array.of(42));
    retry.releaseLock();
});
