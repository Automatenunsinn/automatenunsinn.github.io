import { toBcd } from '../utils/binary.js';
import { delay } from '../utils/async.js';
import { writePort } from '../utils/serial.js';
import type { SerialPort } from '../types/webserial.js';

type ExpectedReply = number | readonly number[] | 'any';

// Only one command is active. Keep an early reply until the write completes,
// including across a baud switch, but never carry it into the next command.
export class DeviceReplies {
    private escape = false;
    private expected: ExpectedReply[] = [];
    private received = false;
    private lastCode?: number;

    private finish?: (received: boolean) => void;

    get lastResponse(): number | undefined { return this.lastCode; }

    reset(): void {
        this.finish?.(false);
        this.escape = false;
        this.expected = [];
        this.received = false;
        this.lastCode = undefined;
    }

    // Match in order even if both replies arrive in the same serial chunk.
    begin(first: ExpectedReply, ...following: number[]): void {
        this.reset();
        this.expected = [first, ...following];
    }

    feed(data: Uint8Array, report: (code: number) => void): void {
        for (const byte of data) {
            if (byte === 0xff) continue;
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

    async wait(timeoutMs = 15000): Promise<boolean> {
        return this.received || new Promise<boolean>(resolve => {
            const timer = setTimeout(() => this.finish?.(false), timeoutMs);
            this.finish = result => {
                clearTimeout(timer);
                this.finish = undefined;
                resolve(result);
            };
        });
    }
}

export async function sendImage(
    port: SerialPort, header: Uint8Array, data: Uint8Array, preambleDelay: number,
    progress: (sent: number) => void, changeRate?: (baud: number) => Promise<void>
): Promise<void> {
    await writePort(port, header, 2);
    for (let i = 0; i < Math.min(256, data.length); i++) {
        await writePort(port, data.subarray(i, i + 1), 0);
        progress(i + 1);
    }
    await delay(preambleDelay);
    if (changeRate) await changeRate(115200);
    try {
        for (let i = 256; i < data.length; i += 64) {
            const block = data.subarray(i, i + 64);
            await writePort(port, block, 0);
            // Keep the UART FIFO from overrunning. Switch immediately after a short tail.
            if (block.length === 64) await delay(5);
            progress(i + block.length);
        }
    } finally {
        if (changeRate) await changeRate(57600);
    }
}

export function dateForYear(year: number, now = new Date()): Date | null {
    if (!Number.isInteger(year) || year < 1992 || year > 2037) return null;
    const date = new Date(now);
    date.setFullYear(year);
    // Reject February 29 rolling into March in a non-leap year.
    return date.getMonth() === now.getMonth() && date.getDate() === now.getDate() ? date : null;
}

export function buildClockCommand(command: Uint8Array, date: Date): Uint8Array {
    const packet = new Uint8Array(24);
    packet.set(command.subarray(8, 24));
    packet.set([
        toBcd(date.getHours()), toBcd(date.getMinutes()), date.getTimezoneOffset() > 0 ? 1 : 0,
        toBcd(date.getDate()), toBcd(date.getMonth() + 1), toBcd(date.getFullYear() % 100),
        (date.getDay() + 6) % 7 + 1
    ], 16);
    for (let i = 16; i < 23; i++) packet[23] += packet[i];
    return packet;
}
