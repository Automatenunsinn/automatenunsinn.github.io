export type Format = 'oki' | 'adpcm' | 'pcm8' | 'pcm16';

const okiSteps = [
    16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73,
    80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307,
    337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166,
    1282, 1411, 1552
];
const okiShifts = [-1, -1, -1, -1, 2, 4, 6, 8];
const ymzScales = [0xe6, 0xe6, 0xe6, 0xe6, 0x133, 0x199, 0x200, 0x266];

export function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}

function pcmInteger(value: number, scale: number): number {
    return clamp(Math.round(value * scale), -scale, scale - 1);
}

function okiDelta(code: number, step: number): number {
    return (step >> 3) + ((code & 1) ? step >> 2 : 0) +
        ((code & 2) ? step >> 1 : 0) + ((code & 4) ? step : 0);
}

function ymzSignal(signal: number, step: number, code: number): number {
    const diff = (code & 8 ? -1 : 1) * ((code & 7) * 2 + 1);
    return clamp(signal + Math.trunc(step * diff / 8), -32768, 32767);
}

export function okiBlocks(data: Uint8Array, start = 0): { end: number; samples: number } {
    let end = start;
    let samples = 0;
    while (end < data.length) {
        const count = data[end++] & 127;
        if (!count) break;
        samples += Math.min(count, data.length - end) * 2;
        end += count;
    }
    return { end: Math.min(end, data.length), samples };
}

function decodeOki(data: Uint8Array): Float32Array {
    const samples = new Float32Array(data.length * 2);
    let signal = -2;
    let index = 0;
    let written = 0;
    for (let offset = 0; offset < data.length;) {
        const count = data[offset++] & 127;
        if (!count) break;
        const end = Math.min(offset + count, data.length);
        for (; offset < end; offset++) {
            for (const shift of [4, 0]) {
                const code = (data[offset] >> shift) & 15;
                const diff = okiDelta(code, okiSteps[index]);
                signal = clamp(signal + (code & 8 ? -diff : diff), -2048, 2047);
                index = clamp(index + okiShifts[code & 7], 0, 48);
                samples[written++] = signal / 2048;
            }
        }
    }
    return samples.subarray(0, written);
}

export function decode(data: Uint8Array, format: Format): Float32Array {
    if (format === 'oki') return decodeOki(data);
    if (format === 'pcm8') return Float32Array.from(new Int8Array(data.buffer, data.byteOffset, data.length), n => n / 128);
    if (format === 'pcm16') {
        const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
        const samples = new Float32Array(Math.floor(data.length / 2));
        for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32768;
        return samples;
    }

    const samples = new Float32Array(data.length * 2);
    let signal = 0;
    let step = 0x7f;
    for (let i = 0; i < samples.length; i++) {
        const code = (data[i >> 1] >> (i & 1 ? 0 : 4)) & 15;
        signal = ymzSignal(signal, step, code);
        step = clamp((step * ymzScales[code & 7]) >> 8, 0x7f, 0x6000);
        samples[i] = signal / 32768;
    }
    return samples;
}

function encodeOki(samples: Float32Array): Uint8Array<ArrayBuffer> {
    const bytes = Math.ceil(samples.length / 2);
    const data = new Uint8Array(bytes + Math.ceil(bytes / 127) + 1);
    let signal = -2;
    let index = 0;
    let offset = 0;
    for (let i = 0; i < bytes; i++) {
        if (i % 127 === 0) data[offset++] = Math.min(127, bytes - i);
        for (const half of [0, 1]) {
            const delta = pcmInteger(samples[i * 2 + half] ?? 0, 2048) - signal;
            const step = okiSteps[index];
            let magnitude = Math.abs(delta);
            let code = delta < 0 ? 8 : 0;
            for (let bit = 4, threshold = step; bit; bit >>= 1, threshold >>= 1) {
                if (magnitude >= threshold) {
                    code |= bit;
                    magnitude -= threshold;
                }
            }
            const diff = okiDelta(code, step);
            signal = clamp(signal + (code & 8 ? -diff : diff), -2048, 2047);
            index = clamp(index + okiShifts[code & 7], 0, 48);
            data[offset] |= code << (half ? 0 : 4);
        }
        offset++;
    }
    return data;
}

export function encode(samples: Float32Array, format: Format): Uint8Array<ArrayBuffer> {
    if (format === 'oki') return encodeOki(samples);
    if (format === 'pcm8') return Uint8Array.from(samples, n => pcmInteger(n, 128));
    if (format === 'pcm16') {
        const data = new Uint8Array(samples.length * 2);
        const view = new DataView(data.buffer);
        samples.forEach((value, i) => view.setInt16(i * 2, pcmInteger(value, 32768), true));
        return data;
    }

    const data = new Uint8Array(Math.ceil(samples.length / 2));
    let signal = 0;
    let step = 0x7f;
    for (let i = 0; i < data.length * 2; i++) {
        const target = pcmInteger(samples[i] ?? 0, 32768);
        let bestCode = 0;
        let bestSignal = signal;
        let bestError = Infinity;
        for (let code = 0; code < 16; code++) {
            const candidate = ymzSignal(signal, step, code);
            const error = Math.abs(target - candidate);
            if (error < bestError) {
                bestCode = code;
                bestSignal = candidate;
                bestError = error;
            }
        }
        signal = bestSignal;
        step = clamp((step * ymzScales[bestCode & 7]) >> 8, 0x7f, 0x6000);
        data[i >> 1] |= bestCode << (i & 1 ? 0 : 4);
    }
    return data;
}
