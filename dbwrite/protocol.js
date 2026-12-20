import { toBcd } from '../utils/binary.js';
import { delay } from '../utils/async.js';
import { writePort } from '../utils/serial.js';
// Only one command is active. Keep an early reply until the write completes,
// including across a baud switch, but never carry it into the next command.
export class DeviceReplies {
    escape = false;
    expected = [];
    received = false;
    lastCode;
    finish;
    get lastResponse() { return this.lastCode; }
    reset() {
        this.finish?.(false);
        this.escape = false;
        this.expected = [];
        this.received = false;
        this.lastCode = undefined;
    }
    // Match in order even if both replies arrive in the same serial chunk.
    begin(first, ...following) {
        this.reset();
        this.expected = [first, ...following];
    }
    feed(data, report) {
        for (const byte of data) {
            if (byte === 0xff)
                continue;
            if (!this.escape) {
                this.escape = byte === 0x1b;
                continue;
            }
            this.escape = false;
            this.lastCode = byte;
            const next = this.expected[0];
            if (next === 'any' || (typeof next === 'number' ? byte === next : next?.includes(byte))) {
                this.expected.shift();
                if (!this.expected.length) {
                    this.received = true;
                    this.finish?.(true);
                }
            }
            report(byte);
        }
    }
    async wait(timeoutMs = 15000) {
        return this.received || new Promise(resolve => {
            const timer = setTimeout(() => this.finish?.(false), timeoutMs);
            this.finish = result => {
                clearTimeout(timer);
                this.finish = undefined;
                resolve(result);
            };
        });
    }
}
export async function sendImage(port, header, data, preambleDelay, progress, changeRate) {
    await writePort(port, header, 2);
    for (let i = 0; i < Math.min(256, data.length); i++) {
        await writePort(port, data.subarray(i, i + 1), 0);
        progress(i + 1);
    }
    await delay(preambleDelay);
    if (changeRate)
        await changeRate(115200);
    try {
        for (let i = 256; i < data.length; i += 64) {
            const block = data.subarray(i, i + 64);
            await writePort(port, block, 0);
            // Keep the UART FIFO from overrunning. Switch immediately after a short tail.
            if (block.length === 64)
                await delay(5);
            progress(i + block.length);
        }
    }
    finally {
        if (changeRate)
            await changeRate(57600);
    }
}
export function dateForYear(year, now = new Date()) {
    if (!Number.isInteger(year) || year < 1992 || year > 2037)
        return null;
    const date = new Date(now);
    date.setFullYear(year);
    // Reject February 29 rolling into March in a non-leap year.
    return date.getMonth() === now.getMonth() && date.getDate() === now.getDate() ? date : null;
}
export function buildClockCommand(command, date) {
    const packet = new Uint8Array(24);
    packet.set(command.subarray(8, 24));
    packet.set([
        toBcd(date.getHours()), toBcd(date.getMinutes()), date.getTimezoneOffset() > 0 ? 1 : 0,
        toBcd(date.getDate()), toBcd(date.getMonth() + 1), toBcd(date.getFullYear() % 100),
        (date.getDay() + 6) % 7 + 1
    ], 16);
    for (let i = 16; i < 23; i++)
        packet[23] += packet[i];
    return packet;
}
