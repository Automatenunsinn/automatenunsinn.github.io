import { readUint32BE } from './utils/binary';

const pattern = (s: string) => s.split(' ').map((v) => (v === '??' ? -1 : parseInt(v, 16)));

function matches(b: Uint8Array, at: number, p: number[]): boolean {
    return at >= 0 && at + p.length <= b.length && p.every((v, i) => v < 0 || b[at + i] === v);
}

function unique(b: Uint8Array, signature: string, label: string): number {
    const p = pattern(signature),
        found: number[] = [];
    for (let at = 0; at <= b.length - p.length; at += 2) if (matches(b, at, p)) found.push(at);
    if (found.length !== 1)
        throw new Error('Unbekannte/geänderte ROM oder mehrdeutige Patch-Signatur: ' + label);
    return found[0];
}

export function branchTarget(b: Uint8Array, at: number): number {
    const d = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return at + 2 + (b[at + 1] ? d.getInt8(at + 1) : d.getInt16(at + 2));
}

export function wordBranch(b: Uint8Array, at: number, target: number): void {
    const delta = target - at - 2;
    if (delta < -32768 || delta > 32767 || target % 2 || target < 0 || target >= b.length)
        throw new Error('Ungültiges Sprungziel.');
    new DataView(b.buffer, b.byteOffset, b.byteLength).setInt16(at + 2, delta, false);
}

export function redirectBranch(b: Uint8Array, at: number, target: number): void {
    if (b[at + 1] === 0) {
        wordBranch(b, at, target);
        return;
    }
    const delta = target - at - 2;
    if (!delta || delta < -128 || delta > 127 || target % 2 || target < 0 || target >= b.length)
        throw new Error('Ungültiger kurzer Sprung.');
    b[at + 1] = delta & 255;
}

function stringAt(b: Uint8Array, at: number, value: string): boolean {
    return (
        at >= 0 &&
        at + value.length <= b.length &&
        Array.from(value).every((c, i) => b[at + i] === c.charCodeAt(0))
    );
}

export interface AdpSites {
    initFirst: number;
    initSecond: number;
    initHandler: number;
    initFirstTarget: number;
    fae: number;
    faa: number;
    faaExit: number;
    checksumBranch: number;
}

export function findAdpPatchSites(source: Uint8Array): AdpSites {
    if (![0x10000, 0x20000, 0x40000].includes(source.length)) throw new Error('Unbekannte ROM-Größe.');
    // Two shared marker layouts, with RAM bounds checked against the initializer.
    const shortAnchor = pattern('0c 38 00 5a dc 01 66 0a 0c 38 00 a5 ?? 00 67 00 ?? ??');
    const shortFirst = source.some((_, at) => at % 2 === 0 && matches(source, at, shortAnchor));
    const init = unique(
        source,
        shortFirst
            ? '0c 38 00 5a dc 01 66 0a 0c 38 00 a5 ?? 00 67 00 ?? ??'
            : '0c 38 00 5a dc 01 66 00 ?? ?? 0c 38 00 a5 ?? 00 67 00 ?? ?? 60 00 ?? ??',
        'NVRAM-Marker'
    );
    const ramEnd = source[init + (shortFirst ? 12 : 14)];
    if (![0xe2, 0xe4].includes(ramEnd)) throw new Error('Unbekannter NVRAM-Bereich.');
    const args = unique(source, '48 79 00 ff ?? 00 48 79 00 ff dc 01', 'NVRAM-Initialisierung');
    if (source[args + 4] !== ramEnd) throw new Error('NVRAM-Bereich stimmt nicht überein.');
    const clearerPattern = pattern(
        '22 6f 00 04 60 04 42 11 52 89 b3 ef 00 08 63 f6 20 6f 00 04 10 bc 00 5a 20 6f 00 08 10 bc 00 a5 4e 75'
    );
    let clearer = -1,
        cleanup = -1;
    if (matches(source, args + 12, pattern('4e b9 ?? ?? ?? ??'))) {
        clearer = readUint32BE(source, args + 14);
        cleanup = args + 18;
    } else if (
        source[args + 12] === 0x20 &&
        source[args + 13] >= 0x40 &&
        source[args + 13] <= 0x47 &&
        matches(source, args + 14, pattern('4e 90'))
    ) {
        cleanup = args + 16;
        const reg = source[args + 13] - 0x40,
            loads: number[] = [];
        for (let at = Math.max(0, init - 0x600); at < init; at += 2)
            if (
                source[at] === 0x20 + reg * 2 &&
                source[at + 1] === 0x3c &&
                matches(source, readUint32BE(source, at + 2), clearerPattern)
            )
                loads.push(readUint32BE(source, at + 2));
        if (loads.length === 1) clearer = loads[0];
    }
    if (
        !matches(source, clearer, clearerPattern) ||
        (!matches(source, cleanup, pattern('50 8f')) && !matches(source, cleanup, pattern('4f ef 00 0c')))
    )
        throw new Error('NVRAM-Initialisierer nicht bestätigt.');
    let handler = -1;
    for (const [distance, sig] of [
        [24, '3f 3c 88 77 4e b9 ?? ?? ?? ?? 54 8f 3f 3c 88 70 4e b9 ?? ?? ?? ?? 54 8f'],
        [20, '3f 3c 88 77 4e b9 ?? ?? ?? ?? 3f 3c 88 70 4e b9 ?? ?? ?? ??']
    ] as [number, string][])
        if (matches(source, args - distance, pattern(sig))) {
            const start = args - distance,
                second = distance === 24 ? 18 : 16;
            if (readUint32BE(source, start + 6) === readUint32BE(source, start + second)) handler = start;
        }
    if (handler < init + 24 || handler > init + 0x300)
        throw new Error('Initialisierungs-Handler nicht bestätigt.');
    let initSecond = init + 20;
    if (shortFirst) {
        let cursor = init + 18;
        if (matches(source, cursor, pattern('4e b9 ?? ?? ?? ??'))) cursor += 6;
        if (
            matches(source, cursor, pattern('76 01 74 00')) ||
            matches(source, cursor, pattern('78 01 74 00'))
        ) {
            cursor += 4;
            if (!matches(source, cursor, pattern('48 78 00 00 3f 3c 00 00 4e b9 ?? ?? ?? ?? 5c 8f')))
                throw new Error('NVRAM-Setup nicht bestätigt.');
            cursor += 16;
        }
        if (!matches(source, cursor, pattern('60 00 ?? ??'))) throw new Error('NVRAM-Schleifensprung fehlt.');
        initSecond = cursor;
    }
    const oldLoop = branchTarget(source, initSecond);
    const validTarget = branchTarget(source, init + (shortFirst ? 14 : 16));
    if (validTarget % 2 || validTarget >= source.length) throw new Error('NVRAM-Erfolgspfad ungültig.');
    if (shortFirst) {
        if (
            branchTarget(source, init + 6) !== init + 18 ||
            oldLoop <= initSecond ||
            oldLoop >= handler ||
            branchTarget(source, init + 14) <= handler
        )
            throw new Error('NVRAM-Kontrollfluss nicht bestätigt.');
    } else if (
        branchTarget(source, init + 6) !== oldLoop ||
        oldLoop < init + 24 ||
        oldLoop >= handler ||
        branchTarget(source, init + 16) <= handler
    )
        throw new Error('NVRAM-Kontrollfluss nicht bestätigt.');
    const fae = unique(
        source,
        '1f 3c 00 02 48 79 ?? ?? ?? ?? 4e 92 5c 8f 70 00 10 38 ?? ?? 02 40 00 0e 72 0e b0 81 66 ??',
        'F AE / F AA'
    );
    if (!stringAt(source, readUint32BE(source, fae + 6), 'F AE '))
        throw new Error('F AE Textreferenz fehlt.');
    const faa = fae + 14,
        exit = branchTarget(source, faa + 14);
    const faaCall =
        unique(
            source.subarray(faa, Math.min(source.length, exit)),
            '1f 3c 00 03 48 79 ?? ?? ?? ?? 4e 92 5c 8f 4e b9 ?? ?? ?? ?? 60 ??',
            'F AA Meldung'
        ) + faa;
    if (
        !stringAt(source, readUint32BE(source, faaCall + 6), 'F AA ') ||
        branchTarget(source, faaCall + 20) !== faa ||
        exit !== faaCall + 22
    )
        throw new Error('F AA Kontrollfluss nicht bestätigt.');
    const check = unique(
        source,
        '4e b9 ?? ?? ?? ?? b0 b8 10 00 67 0c 1f 3c 00 01 4e b9 ?? ?? ?? ?? 54 8f 0c 14 00 01',
        'ROM-Prüfsummenvergleich'
    );
    const sum = readUint32BE(source, check + 2);
    const shortSum =
        '72 00 70 08 20 40 43 f8 04 00 60 08 70 00 10 10 d2 80 52 88 b1 c9 65 f4 41 f8 10 04 70 01 d0 b8 10 04 22 40 60 08 70 00 10 10 d2 80 52 88 b1 c9 65 f4 20 01 4e 75';
    const longSum =
        '72 00 70 08 20 40 22 7c 00 00 04 00 60 08 70 00 10 10 d2 80 52 88 b1 c9 65 f4 20 7c 00 00 10 04 70 01 d0 b8 10 04 22 40 60 08 70 00 10 10 d2 80 52 88 b1 c9 65 f4 20 01 4e 75';
    if (!matches(source, sum, pattern(shortSum)) && !matches(source, sum, pattern(longSum)))
        throw new Error('Prüfsummenalgorithmus nicht bestätigt.');
    return {
        initFirst: init + 6,
        initSecond,
        initHandler: handler,
        initFirstTarget: shortFirst ? init + 18 : handler,
        fae,
        faa,
        faaExit: exit,
        checksumBranch: check + 10
    };
}
