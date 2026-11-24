import { findAdpPatchSites, redirectBranch } from './adpPatterns';
import { interleaveBytes, deinterleaveBytes, readUint32BE } from './utils/binary';

export interface AdpOptions {
    autoInit: boolean;
    skipFAE: boolean;
    skipFAA: boolean;
    checksum: 'preserve' | 'bypass' | 'none';
}

export interface AdpResult {
    rom: Uint8Array;
    changes: string[];
    checksumMethod: 'unchanged' | 'tail' | 'bypass';
}

function put32(b: Uint8Array, at: number, v: number): void {
    new DataView(b.buffer, b.byteOffset, b.byteLength).setUint32(at, v, false);
}

export function mergeAdpRoms(u2: Uint8Array, u6: Uint8Array): Uint8Array {
    if (![0x8000, 0x10000, 0x20000].includes(u2.length) || u6.length !== u2.length)
        throw new Error('U2 und U6 müssen gleich groß sein (je 32, 64 oder 128 KiB).');
    return interleaveBytes(u2, u6); // U2 even/high byte; U6 odd/low byte.
}

export const splitAdpRom = deinterleaveBytes;

export function adpChecksum(b: Uint8Array): number {
    const end = readUint32BE(b, 0x1004);
    if (end < 0x1007 || end >= b.length) throw new Error('Ungültiger Prüfsummenbereich.');
    let sum = 0;
    for (let i = 8; i < 0x400; i++) sum += b[i];
    for (let i = 0x1004; i <= end; i++) sum += b[i];
    return sum >>> 0;
}

export function patchAdpRom(source: Uint8Array, options: AdpOptions): AdpResult {
    const sites = findAdpPatchSites(source);
    if (adpChecksum(source) !== readUint32BE(source, 0x1000))
        throw new Error('Original-Prüfsumme stimmt nicht.');
    const rom = new Uint8Array(source);
    const changes: string[] = [];
    const record = (label: string, at: number) =>
        changes.push(label + ' @ 0x' + at.toString(16).toUpperCase());
    if (options.autoInit) {
        // Only invalid NVRAM markers enter the existing confirmation handler.
        // It clears RAM, installs markers, and sets defaults; valid RAM is retained.
        redirectBranch(rom, sites.initFirst, sites.initFirstTarget);
        redirectBranch(rom, sites.initSecond, sites.initHandler);
        record('F IN: vorhandene Initialisierung automatisch ausführen', sites.initFirst);
    }
    if (options.skipFAE) {
        for (let i = 0; i < 14; i += 2) rom.set([0x4e, 0x71], sites.fae + i);
        record('F AE: Meldungsaufruf auslassen', sites.fae);
    }
    // Skip only the wait loop; Big Winner has further checks before its epilogue.
    if (options.skipFAA) {
        const delta = sites.faaExit - sites.faa - 2;
        if (delta <= 0 || delta > 127) throw new Error('F AA Sprungweite ungültig.');
        rom.set([0x60, delta], sites.faa);
        record('F AA: Warteschleife auslassen', sites.faa);
    }
    if (!changes.length) return { rom, changes, checksumMethod: 'unchanged' };
    if (options.checksum === 'none') {
        changes.push('Checksumme nicht angepasst.');
        return { rom, changes, checksumMethod: 'unchanged' };
    }
    if (options.checksum === 'preserve') {
        const oldEnd = readUint32BE(source, 0x1004),
            target = readUint32BE(source, 0x1000);
        const baseSum = adpChecksum(rom);
        const headerSum = (b: Uint8Array) => b[0x1004] + b[0x1005] + b[0x1006] + b[0x1007];
        // Append inside erased EPROM capacity and extend the inclusive limit.
        for (let count = 1; oldEnd + count < rom.length; count++) {
            if (source[oldEnd + count] !== 0xff) break;
            put32(rom, 0x1004, oldEnd + count);
            rom[oldEnd + count] = 0;
            const remaining = target - (baseSum + headerSum(rom) - headerSum(source));
            if (remaining < 0 || remaining > count * 255) continue;
            let value = remaining;
            for (let at = oldEnd + 1; at <= oldEnd + count; at++) {
                rom[at] = Math.min(value, 255);
                value -= rom[at];
            }
            if (adpChecksum(rom) !== target) throw new Error('Prüfsummenkorrektur fehlgeschlagen.');
            changes.push(
                'Prüfsumme erhalten: ' + count + ' Ausgleichsbytes ab 0x' + (oldEnd + 1).toString(16)
            );
            return { rom, changes, checksumMethod: 'tail' };
        }
        rom.set(source.subarray(oldEnd + 1), oldEnd + 1);
        rom.set(source.subarray(0x1004, 0x1008), 0x1004);
    }
    rom[sites.checksumBranch] = 0x60;
    record('ROM-Prüfsumme übergehen (RAM-Test bleibt aktiv)', sites.checksumBranch);
    return { rom, changes, checksumMethod: 'bypass' };
}
