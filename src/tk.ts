import { toBcd } from './utils/binary.js';
import { getInputValue, setInputValue, setupNvramEditor } from './utils/ui.js';
import { parseCompactDate } from './utils/date.js';

const IMAGE_SIZE = 0x2000;

export function readTimekeeper(image: Uint8Array): string | null {
    if (image.length !== IMAGE_SIZE) return null;
    // Mask the oscillator STOP bit and reserved bits before decoding BCD.
    const registers = [
        image[0x1FFF], image[0x1FFE] & 0x1F, image[0x1FFD] & 0x3F,
        image[0x1FFB] & 0x3F, image[0x1FFA] & 0x7F, image[0x1FF9] & 0x7F
    ];
    if (registers.some(value => (value & 15) > 9 || (value >> 4) > 9)) return null;
    const [year, month, day, hour, minute, second] = registers.map(value => 
        ((value >> 4) * 10 + (value & 15)).toString().padStart(2, '0')
    );
    // M48T18 uses 2-digit year with rollover at 2069-1970:
    // Years 00-69 display as 2000-2069, years 70-99 display as 1970-1999.
    const fullYear = parseInt('20' + year, 10);
    try {
        parseCompactDate(fullYear.toString() + month + day);
        if (Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) return null;
        const prefix = parseInt(year, 10) >= 70 ? '19' : '20';
        return `${prefix}${year}-${month}-${day}T${hour}:${minute}:${second}`;
    } catch (_) {
        return null;
    }
}

export function patchTimekeeper(image: Uint8Array, clock: string): Uint8Array {
    if (image.length !== IMAGE_SIZE) {
        throw new Error('Die NVRAM-Datei muss genau 8192 Bytes (0x2000) groß sein.');
    }
    const result = new Uint8Array(image);
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.000)?)?$/.exec(clock);
    if (!match) throw new Error('Bitte ein gültiges Timekeeper-Datum mit Uhrzeit eingeben.');
    const date = parseCompactDate(match[1] + match[2] + match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6] || '0');
    // Accept years 1970-2069 with rollover at 2069-1970.
    // Years 1970-1999 map to BCD 70-99, years 2000-2069 map to BCD 00-69.
    if (date.getUTCFullYear() < 1970 || date.getUTCFullYear() > 2069 ||
        hour > 23 || minute > 59 || second > 59) {
        throw new Error('Die Timekeeper-Uhrzeit muss zwischen 1970 und 2069 liegen und gültig sein.');
    }
    // M48T18 register map (datasheet p. 15): preserve calibration,
    // release R/W latches, clear STOP and frequency-test flags.
    result[0x1FF8] &= 0x3F;
    const year = date.getUTCFullYear() % 100;  // 2000-2069 → 00-69, 1970-1999 → 70-99
    result.set([
        toBcd(second), toBcd(minute), toBcd(hour), date.getUTCDay() + 1,
        toBcd(date.getUTCDate()), toBcd(date.getUTCMonth() + 1), toBcd(year)
    ], 0x1FF9);
    return result;
}

setupNvramEditor({
    patch: image => patchTimekeeper(image, getInputValue('timeInput')),
    suffix: '_tk',
    validateSize: size => size === IMAGE_SIZE,
    sizeError: 'Bitte eine NVRAM-Datei mit genau 8192 Bytes (0x2000) auswählen.',
    populateFields: image => {
        const storedDate = readTimekeeper(image);
        setInputValue('timeInput', storedDate ?? '');
        return storedDate;
    }
});
