import { okiBlocks, type Format } from './codecs.js';

export interface Sample {
    name: string;
    start: number;
    end: number;
    format: Format;
    replacement?: Uint8Array;
    command?: number;
    pitch?: number;
    loop?: { start: number; end: number };
    rate?: number;
}

const okiTableSize = 128 * 4;
const okiAddressMask = 0x1fffff;

export function readOki(data: Uint8Array): Sample[] {
    const samples: Sample[] = [];
    if (data.length <= okiTableSize) return samples;
    for (let command = 0; command < 128; command++) {
        const offset = command * 4;
        const start = ((data[offset] << 16) | (data[offset + 1] << 8) | data[offset + 2]) & okiAddressMask;
        if (start < okiTableSize || start >= data.length) continue;
        const { end } = okiBlocks(data, start);
        samples.push({ name: `Befehl ${command}`, command, start, end, format: 'oki' });
    }
    return samples;
}

export function readYmz(data: Uint8Array): { boundary: number; samples: Sample[] } | undefined {
    const recordSize = 24;
    if (data.length < recordSize) return;
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const boundary = view.getUint32(8, true);
    if (!boundary || boundary % recordSize || boundary > 256 * recordSize || boundary >= data.length) return;

    const formats = [undefined, 'adpcm', 'pcm8', 'pcm16'] as const;
    const samples: Sample[] = [];
    let previousEnd = boundary;
    for (let offset = 0; offset < boundary; offset += recordSize) {
        const flags = data[offset + 5];
        const format = formats[(flags >> 5) & 3];
        const start = view.getUint32(offset + 8, true);
        const end = view.getUint32(offset + 20, true);
        if (!format || start < previousEnd || end < start || start >= data.length || end > data.length ||
            (format === 'pcm16' && (end - start) % 2)) return;
        if (start === end) continue;

        const sample: Sample = {
            name: `Sample ${offset / recordSize}`, start, end, format,
            pitch: data[offset + 4] | (format === 'adpcm' ? 0 : (flags & 1) << 8)
        };
        if (flags & 0x10) {
            sample.loop = { start: view.getUint32(offset + 12, true), end: view.getUint32(offset + 16, true) };
        }
        samples.push(sample);
        previousEnd = end;
    }
    return { boundary, samples };
}

export function rebuild(data: Uint8Array, samples: Sample[], oki: boolean): Uint8Array {
    const output = data.slice();
    if (!oki || !samples.some(sample => sample.replacement)) {
        for (const sample of samples) {
            if (sample.replacement) output.set(sample.replacement, sample.start);
        }
        return output;
    }

    let cursor = okiTableSize;
    let previousEnd = 0;
    let shift = 0;
    const sorted = [...samples].sort((a, b) => a.start - b.start);
    const limit = Math.min(data.length, okiAddressMask + 1);

    function append(bytes: Uint8Array): void {
        if (cursor + bytes.length > limit) {
            throw new Error('Die Samples überschreiten die ROM-Kapazität. Kürze einen Ersatz und versuche es erneut.');
        }
        output.set(bytes, cursor);
        cursor += bytes.length;
    }

    function writePointer(sample: Sample, address: number): void {
        const offset = sample.command! * 4;
        output[offset] = (data[offset] & 0xe0) | (address >> 16);
        output[offset + 1] = address >> 8;
        output[offset + 2] = address;
    }

    // Shared and overlapping phrases keep their relative offsets in the copied data.
    for (const sample of sorted) {
        if (sample.replacement) continue;
        if (sample.start >= previousEnd) shift = cursor - sample.start;
        append(data.subarray(Math.max(sample.start, previousEnd), sample.end));
        previousEnd = Math.max(previousEnd, sample.end);
        writePointer(sample, sample.start + shift);
    }
    for (const sample of sorted) {
        if (!sample.replacement) continue;
        writePointer(sample, cursor);
        append(sample.replacement);
    }
    return output;
}
