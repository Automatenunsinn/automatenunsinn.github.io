import { bytesToHex } from './utils/binary.js';
import { delay } from './utils/async.js';
import Stk500 from 'stk500';
import intel_hex from 'intel-hex';
import buffer from 'buffer';
import events from 'events';
import statics from 'stk500/lib/statics.js';

const { Buffer } = buffer;
const { EventEmitter } = events;

function debugLog(...args: any[]): void {
    if (typeof console !== 'undefined') console.debug('[stk500]', ...args);
}

export interface BoardConfig {
    name: string;
    protocol: string;
    baudRate: number;
    signature: Buffer;
    deviceCode: number;
    pageSize: number;
    timeout: number;
    flashSize: number;
    eepromSize: number;
    eepromPageSize: number;
}

export const ATMEGA48_BOARD: BoardConfig = {
    name: 'ATmega48V',
    protocol: 'stk500v1',
    baudRate: 19200,
    signature: Buffer.from([0x1E, 0x92, 0x05]),
    deviceCode: 0x59,
    pageSize: 64,
    timeout: 10000,
    flashSize: 4096,
    eepromSize: 256,
    eepromPageSize: 4
};

export const ATMEGA48P_BOARD: BoardConfig = {
    name: 'ATmega48P',
    protocol: 'stk500v1',
    baudRate: 19200,
    signature: Buffer.from([0x1E, 0x92, 0x0A]),
    deviceCode: 0x59,
    pageSize: 64,
    timeout: 10000,
    flashSize: 4096,
    eepromSize: 256,
    eepromPageSize: 4
};

export const AT90S1200_BOARD: BoardConfig = {
    name: 'AT90S1200',
    protocol: 'stk500v1',
    baudRate: 19200,
    signature: Buffer.from([0x1E, 0x90, 0x01]),
    deviceCode: 0x33,
    pageSize: 128,
    timeout: 10000,
    flashSize: 1024,
    eepromSize: 64,
    eepromPageSize: 1
};

export const ATMEGA328P_BOARD: BoardConfig = {
    name: 'ATmega328P',
    protocol: 'stk500v1',
    baudRate: 115200,
    signature: Buffer.from([0x1E, 0x95, 0x0F]),
    deviceCode: 0x86,
    pageSize: 128,
    timeout: 400,
    flashSize: 32768,
    eepromSize: 1024,
    eepromPageSize: 4
};

export function nanoBootloaderResetDelay(baudRate: number): number {
    // Optiboot can spend nearly half a second flashing the startup LED.
    return baudRate === ATMEGA328P_BOARD.baudRate ? 500 : 50;
}

// The ZLK card detector only accepts the chips used on supported cards.
export const KNOWN_BOARDS: BoardConfig[] = [ATMEGA48_BOARD, ATMEGA48P_BOARD, AT90S1200_BOARD];

export function validateImageSize(board: BoardConfig, kind: 'Flash' | 'EEPROM', image: Uint8Array): void {
    const isAt90Flash = kind === 'Flash' && board.signature.equals(AT90S1200_BOARD.signature);
    const min = isAt90Flash ? board.flashSize : 1;
    // AT90S1200 dumps can include a trailer that is stripped before programming.
    const max = kind === 'EEPROM' ? board.eepromSize : board.flashSize + (isAt90Flash ? 64 : 0);
    if (image.length < min || image.length > max) {
        throw new Error(`${kind}-Abbild hat ${image.length} Bytes. Erlaubt sind ${min} bis ${max} Bytes.`);
    }
}

/** Find the board configuration matching a device signature read from the MCU. */
export function findBoardBySignature(signature: Buffer): BoardConfig | undefined {
    return KNOWN_BOARDS.find(board => board.signature.equals(signature));
}

/** STK500 "set device" parameters for a board. */
export function buildStkOptions(board: BoardConfig) {
    return {
        devicecode: board.deviceCode, parmode: 0x01, polling: 0x01, selftimed: 0x01,
        lockbytes: 1, fusebytes: 3, flashpollval1: 0xFF, flashpollval2: 0xFF,
        eeprompollval1: 0xFF, eeprompollval2: 0xFF,
        pagesizehigh: (board.pageSize >> 8) & 0xFF,
        pagesizelow: board.pageSize & 0xFF,
        eepromsizehigh: (board.eepromSize >> 8) & 0xFF,
        eepromsizelow: board.eepromSize & 0xFF,
        flashsize2: (board.flashSize >> 8) & 0xFF,
        flashsize1: board.flashSize & 0xFF
    };
}

export class SerialPortWrapper extends EventEmitter {
    private port: any;
    private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
    private isClosing: boolean = false;
    private readBuffer: Buffer = Buffer.alloc(0);

    constructor(port: any) {
        super();
        this.port = port;
    }

    public clearBuffer() {
        this.readBuffer = Buffer.alloc(0);
    }

    on(event: string | symbol, listener: (...args: any[]) => void): this {
        super.on(event, listener);
        if (event === 'data' && this.readBuffer.length > 0) {
            const data = this.readBuffer;
            this.readBuffer = Buffer.alloc(0);
            setTimeout(() => this.emit('data', data), 0);
        }
        return this;
    }

    async write(data: Buffer, callback?: (err?: any) => void) {
        try {
            const writer = this.port.writable.getWriter();
            try {
                await writer.write(new Uint8Array(data));
                if (callback) callback();
            } finally {
                writer.releaseLock();
            }
        } catch (err) {
            console.error('Write error:', err);
            if (callback) callback(err);
        }
    }

    async close(callback?: (err?: any) => void) {
        this.isClosing = true;
        try {
            if (this.reader) {
                await this.reader.cancel();
                this.reader = null;
            }
            if (this.port && this.port.close) {
                await this.port.close();
            }
            if (callback) callback();
        } catch (err) {
            if (callback) callback(err);
        }
    }

    async startReading() {
        while (this.port.readable && !this.isClosing) {
            const reader = this.port.readable.getReader();
            this.reader = reader;
            try {
                while (true) {
                    const { value, done } = await reader.read();
                    if (done) break;
                    if (value) {
                        const chunk = Buffer.from(value);
                        if (this.listenerCount('data') > 0) {
                            this.emit('data', chunk);
                        } else {
                            this.readBuffer = Buffer.concat([this.readBuffer, chunk]);
                        }
                    }
                }
            } catch (err) {
                if (!this.isClosing) console.error('Serial read error:', err);
                break;
            } finally {
                if (this.reader) {
                    this.reader.releaseLock();
                    this.reader = null;
                }
            }
        }
    }
}

export async function fetchHex(url: string): Promise<Buffer> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    
    if (url.endsWith('.hex')) {
        const text = await response.text();
        const parsed = intel_hex.parse(text);
        return parsed.data;
    } else {
        const buffer = await response.arrayBuffer();
        return Buffer.from(buffer);
    }
}

export async function syncNanoBootloader(stk: any, wrapper: SerialPortWrapper): Promise<void> {
    // Probe frequently during the short bootloader window after reset.
    await new Promise<void>((resolve, reject) =>
        stk.sync(wrapper, 12, 100, (error: Error | null) => error ? reject(error) : resolve()));
}

export async function sendStkCommand(wrapper: SerialPortWrapper, cmd: Buffer, responseLength: number, timeout: number): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        let buffer = Buffer.alloc(0);
        let started = false;
        let timeoutId: any = null;

        const cleanup = () => {
            if (timeoutId) clearTimeout(timeoutId);
            wrapper.removeListener('data', handleChunk);
        };

        const handleChunk = (data: Buffer) => {
            let i = 0;
            if (!started) {
                for (; i < data.length; i++) {
                    if (data[i] === statics.Resp_STK_INSYNC) {
                        started = true;
                        break;
                    }
                }
            }
            if (started) {
                if (i < data.length) buffer = Buffer.concat([buffer, data.slice(i)]);
                if (buffer.length >= responseLength) {
                    cleanup();
                    resolve(buffer);
                }
            }
        };

        if (timeout > 0) {
            timeoutId = setTimeout(() => {
                cleanup();
                reject(new Error(`STK500 command ${cmd.toString('hex')} timed out after ${timeout} ms (received ${buffer.length}/${responseLength} response bytes)`));
            }, timeout);
        }

        wrapper.on('data', handleChunk);
        wrapper.write(cmd, (err: any) => {
            if (err) {
                cleanup();
                reject(err);
            }
        });
    });
}

/** Read the 3 byte device signature of the MCU currently in programming mode. */
export async function readDeviceSignature(wrapper: SerialPortWrapper, timeout: number = 2000): Promise<Buffer> {
    const cmd = Buffer.from([statics.Cmnd_STK_READ_SIGN, statics.Sync_CRC_EOP]);
    const resp = await sendStkCommand(wrapper, cmd, 5, timeout);
    if (resp[resp.length - 1] !== statics.Resp_STK_OK) {
        throw new Error('MCU-Signatur konnte nicht gelesen werden.');
    }
    return resp.slice(1, 4);
}

export async function verifyDeviceSignature(wrapper: SerialPortWrapper, expected: Buffer, timeout: number = 2000): Promise<void> {
    const signature = await readDeviceSignature(wrapper, timeout);
    if (!signature.equals(expected)) {
        throw new Error(`Ungültige MCU-Signatur: erwartet ${expected.toString('hex')}, erhalten ${signature.toString('hex')}`);
    }
}

export async function uploadEeprom(wrapper: SerialPortWrapper, stk: any, data: Buffer, updateProgress?: (status: string, pct: number) => void, pageSize = ATMEGA48_BOARD.eepromPageSize): Promise<void> {
    for (let addr = 0; addr < data.length; addr += pageSize) {
        const chunk = data.slice(addr, Math.min(addr + pageSize, data.length));
        if (updateProgress && addr % 16 === 0) {
            updateProgress(`EEPROM schreiben... (${addr}/${data.length})`, 70 + Math.floor((addr / data.length) * 20));
        }
        // Chip erase leaves these pages at 0xFF; avoid needlessly invoking
        // ArduinoISP's slow byte-at-a-time EEPROM writer for them.
        if (chunk.every(byte => byte === 0xFF)) continue;
        
        // ArduinoISP's `here` is a word address and converts it to an EEPROM
        // byte address by multiplying by two.
        await new Promise<void>((res, rej) => stk.loadAddress(wrapper, addr >> 1, 2000, (err: any) => err ? rej(err) : res()));
        
        const cmd = Buffer.concat([
            Buffer.from([statics.Cmnd_STK_PROG_PAGE, (chunk.length >> 8) & 0xff, chunk.length & 0xff, 0x45]),
            chunk,
            Buffer.from([statics.Sync_CRC_EOP])
        ]);
        const resp = await sendStkCommand(wrapper, cmd, 2, 2000);
        if (resp[1] !== statics.Resp_STK_OK) throw new Error('EEPROM programming failed');
    }
}

export async function uploadFirmware(wrapper: SerialPortWrapper, stk: any, data: Buffer, pageSize: number, timeout: number, updateProgress?: (status: string, pct: number) => void): Promise<void> {
    const totalBytes = data.length;
    for (let pageaddr = 0; pageaddr < totalBytes; pageaddr += pageSize) {
        const useaddr = pageaddr >> 1;
        await new Promise<void>((res, rej) => stk.loadAddress(wrapper, useaddr, timeout, (err: any) => err ? rej(err) : res()));
        
        const writeBytes = data.slice(pageaddr, Math.min(pageaddr + pageSize, totalBytes));
        await new Promise<void>((res, rej) => stk.loadPage(wrapper, writeBytes, timeout, (err: any) => err ? rej(err) : res()));
        
        if (updateProgress && pageaddr % (pageSize * 4) === 0) {
            const pct = Math.floor((pageaddr / totalBytes) * 100);
            updateProgress(`Firmware schreiben... (${pageaddr}/${totalBytes})`, pct);
        }
    }
}

export async function verifyEeprom(wrapper: SerialPortWrapper, stk: any, data: Buffer, updateProgress?: (status: string, pct: number) => void, pageSize = ATMEGA48_BOARD.eepromPageSize): Promise<void> {
    for (let addr = 0; addr < data.length; addr += pageSize) {
        const chunk = data.slice(addr, Math.min(addr + pageSize, data.length));
        updateProgress?.(`EEPROM verifizieren... (${addr}/${data.length})`, 90 + Math.floor((addr / data.length) * 10));
        await new Promise<void>((res, rej) => stk.loadAddress(wrapper, addr >> 1, 2000, (err: any) => err ? rej(err) : res()));

        const cmd = Buffer.from([statics.Cmnd_STK_READ_PAGE, (chunk.length >> 8) & 0xff, chunk.length & 0xff, 0x45, statics.Sync_CRC_EOP]);
        const resp = await sendStkCommand(wrapper, cmd, chunk.length + 2, 2000);
        if (resp[resp.length - 1] !== statics.Resp_STK_OK) throw new Error('EEPROM read failed');

        const readData = resp.slice(1, resp.length - 1);
        if (!readData.equals(chunk)) {
            const mismatch = readData.findIndex((value, i) => value !== chunk[i]);
            const at = mismatch >= 0 ? addr + mismatch : addr;
            throw new Error(`EEPROM mismatch at 0x${at.toString(16)} (expected ${chunk[mismatch]?.toString(16).padStart(2, '0')}, got ${readData[mismatch]?.toString(16).padStart(2, '0')})`);
        }
    }
}

export async function verifyFirmware(wrapper: SerialPortWrapper, stk: any, data: Buffer, pageSize: number = 64, updateProgress?: (status: string, pct: number) => void): Promise<void> {
    for (let addr = 0; addr < data.length; addr += pageSize) {
        const chunk = data.slice(addr, Math.min(addr + pageSize, data.length));
        updateProgress?.(`Firmware verifizieren... (${addr}/${data.length})`, Math.floor((addr / data.length) * 100));
        await new Promise<void>((res, rej) => stk.loadAddress(wrapper, addr >> 1, 2000, (err: any) => err ? rej(err) : res()));
        const cmd = Buffer.from([statics.Cmnd_STK_READ_PAGE, (chunk.length >> 8) & 0xff, chunk.length & 0xff, 0x46, statics.Sync_CRC_EOP]);
        const resp = await sendStkCommand(wrapper, cmd, chunk.length + 2, 2000);
        const readData = resp.slice(1, resp.length - 1);
        if (resp[resp.length - 1] !== statics.Resp_STK_OK || !readData.equals(chunk)) {
            const mismatch = readData.findIndex((value, i) => value !== chunk[i]);
            throw new Error(`Firmware mismatch at 0x${(addr + Math.max(0, mismatch)).toString(16)}`);
        }
    }
}

/** Erase, program and verify a chip that is already in ISP programming mode. */
export async function flashChip(
    wrapper: SerialPortWrapper,
    stk: any,
    board: BoardConfig,
    images: { Flash?: Uint8Array | null; EEPROM?: Uint8Array | null },
    options: { resetFuses?: boolean; updateProgress?: (status: string, pct: number) => void } = {}
): Promise<void> {
    if (!images.Flash && !images.EEPROM) throw new Error('Kein Abbild zum Schreiben ausgewählt.');
    if (images.Flash) validateImageSize(board, 'Flash', images.Flash);
    if (images.EEPROM) validateImageSize(board, 'EEPROM', images.EEPROM);

    const flash = images.Flash ? Buffer.from(images.Flash.subarray(0, board.flashSize)) : null;
    const eeprom = images.EEPROM ? Buffer.from(images.EEPROM) : null;
    const { resetFuses, updateProgress } = options;
    const exitProgrammingMode = () => new Promise<void>((resolve, reject) =>
        stk.exitProgrammingMode(wrapper, 2000, (err: Error | null) => err ? reject(err) : resolve()));
    const reenterProgrammingMode = async () => {
        await exitProgrammingMode();
        await delay(100);
        await new Promise<void>((resolve, reject) =>
            stk.enterProgrammingMode(wrapper, 2000, (err: Error | null) => err ? reject(err) : resolve()));
        await verifyDeviceSignature(wrapper, board.signature);
    };

    if (resetFuses) {
        updateProgress?.('Setze Fuses zurück...', 5);
        await resetFusesToFactoryDefaults(wrapper);
        // Re-enter ISP so the new EESAVE setting takes effect before erase.
        await reenterProgrammingMode();
    }

    updateProgress?.('Lösche Speicher...', 8);
    await eraseChip(wrapper);
    await reenterProgrammingMode();

    if (flash) {
        updateProgress?.('Flash wird beschrieben...', 10);
        await uploadFirmware(wrapper, stk, flash, board.pageSize, board.timeout, (status, pct) =>
            updateProgress?.(status, 10 + Math.floor(pct * 0.45)));
        updateProgress?.('Flash wird verifiziert...', 55);
        await verifyFirmware(wrapper, stk, flash, board.pageSize, (status, pct) =>
            updateProgress?.(status, 55 + Math.floor(pct * 0.15)));
    }
    if (eeprom) {
        updateProgress?.('EEPROM wird beschrieben...', 70);
        await uploadEeprom(wrapper, stk, eeprom, updateProgress, board.eepromPageSize);
        updateProgress?.('EEPROM wird verifiziert...', 90);
        await verifyEeprom(wrapper, stk, eeprom, updateProgress, board.eepromPageSize);
    }
    await exitProgrammingMode();
}

export async function eraseChip(wrapper: SerialPortWrapper): Promise<void> {
    const universal = async (a: number, b: number, c: number, d: number): Promise<number> => {
        debugLog('UNIVERSAL request', bytesToHex([a, b, c, d], ' '));
        const resp = await sendStkCommand(wrapper, Buffer.from([0x56, a, b, c, d, statics.Sync_CRC_EOP]), 3, 2000);
        debugLog('UNIVERSAL response', resp.toString('hex'));
        if (resp[resp.length - 1] !== statics.Resp_STK_OK) throw new Error('Universal command failed');
        return resp[1];
    };
    await universal(0xAC, 0x80, 0x00, 0x00);
    debugLog('chip erase requested');
    await delay(100);
}

/** Restore the ATmega48P's documented factory fuse values. */
export async function resetFusesToFactoryDefaults(wrapper: SerialPortWrapper): Promise<void> {
    const writeFuse = async (value: number, instruction: number) => {
        const resp = await sendStkCommand(
            wrapper,
            Buffer.from([0x56, 0xAC, instruction, 0x00, value, statics.Sync_CRC_EOP]),
            3,
            2000
        );
        if (resp[resp.length - 1] !== statics.Resp_STK_OK) throw new Error('Fuse programming failed');
        // Fuse programming is self-timed; ArduinoISP returns before it ends.
        await delay(20);
    };

    // Factory defaults: LFUSE=0x62, HFUSE=0xDF, EFUSE=0x01.
    await writeFuse(0x62, 0xA0);
    await writeFuse(0xDF, 0xA8);
    await writeFuse(0x01, 0xA4);
}
