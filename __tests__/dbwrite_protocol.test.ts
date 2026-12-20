import { dateForYear, buildClockCommand, DeviceReplies, sendImage } from '../src/dbwrite/protocol';
import { resolveConfig } from '../src/dbwrite/firmware';

test('loader selection compares three bytes and respects the selected variant', () => {
    expect(resolveConfig(0x31415902, '31415926')).toBe('31415926');
    expect(resolveConfig(0x31415926, '31415900')).toBe('31415900');
    expect(resolveConfig(0x61647003, '31415900')).toBe('61647000');
    expect(resolveConfig(0x53746c02, '31415900')).toBe('53746c00');
    expect(resolveConfig(0, '31415900')).toBeUndefined();
});

describe('device replies', () => {
    beforeEach(() => { jest.useFakeTimers(); });
    afterEach(() => { jest.useRealTimers(); });

    test('split early response survives until wait', async () => {
        const replies = new DeviceReplies();
        const report = jest.fn();
        replies.begin(0x33);
        replies.feed(Uint8Array.of(0x1b, 0x32, 0x1b), report);
        replies.feed(Uint8Array.of(0xff, 0x33), report);
        const result = replies.wait();
        await jest.advanceTimersByTimeAsync(5000);
        expect(await result).toBe(true);
        expect(report.mock.calls).toEqual([[0x32], [0x33]]);
    });

    test('factory and loader replies can arrive together before wait', async () => {
        const replies = new DeviceReplies();
        replies.begin(0x33, 0x32);
        const report = jest.fn();
        replies.feed(Uint8Array.of(0x1b, 0x33, 0xff, 0x1b, 0x32), report);
        expect(await replies.wait()).toBe(true);
        expect(report.mock.calls).toEqual([[0x33], [0x32]]);
    });

    test('no queued or partial reply crosses a command boundary', async () => {
        const replies = new DeviceReplies();
        replies.begin(0x33);
        replies.feed(Uint8Array.of(0x1b, 0x33, 0x1b), jest.fn());
        replies.begin(0x33);
        replies.feed(Uint8Array.of(0x33, 0x1b, 0x32), jest.fn());
        const result = replies.wait();
        await jest.advanceTimersByTimeAsync(15000);
        expect(await result).toBe(false);
    });

    test('a reply during wait cancels the timeout', async () => {
        const replies = new DeviceReplies();
        replies.begin(0x31);
        const result = replies.wait();
        replies.feed(Uint8Array.of(0x1b, 0x31), jest.fn());
        await jest.advanceTimersByTimeAsync(5000);
        expect(await result).toBe(true);
        expect(jest.getTimerCount()).toBe(0);
    });
});

test('fast payload failure restores command baud before reporting the error', async () => {
    jest.useFakeTimers();
    try {
        const rate = jest.fn().mockResolvedValue(undefined);
        const port = {
            writable: { getWriter: () => ({
                releaseLock: jest.fn(),
                write: async (bytes: Uint8Array) => {
                    if (bytes.length === 64) throw new Error('payload failed');
                }
            }) }
        } as unknown as import('../src/types/webserial').SerialPort;
        const failed = expect(sendImage(port, new Uint8Array(24), new Uint8Array(320), 20,
            jest.fn(), rate)).rejects.toThrow('payload failed');
        await jest.runAllTimersAsync();
        await failed;
        expect(rate.mock.calls).toEqual([[115200], [57600]]);
    } finally {
        jest.useRealTimers();
    }
});

test('clock rejects calendar rollover and encodes a valid leap day', () => {
    const now = new Date(2024, 1, 29, 13, 59);
    expect(dateForYear(2023, now)).toBeNull();
    const date = dateForYear(2020, now)!;
    const packet = buildClockCommand(new Uint8Array(24), date);
    expect(Array.from(packet.slice(16, 23))).toEqual([0x13, 0x59, date.getTimezoneOffset() > 0 ? 1 : 0, 0x29, 2, 0x20, 6]);
    expect(packet[23]).toBe(packet.slice(16, 23).reduce((a, b) => a + b) & 255);
});
