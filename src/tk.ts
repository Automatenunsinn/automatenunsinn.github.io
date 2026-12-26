import { toBcd } from './utils/binary.js';
import { getInputValue, setInputValue, setupNvramEditor } from './utils/ui.js';
import { parseCompactDate } from './utils/date.js';

const IMAGE_SIZES = [0x0800, 0x2000, 0x8000] as const;

function isSupportedImageSize(size: number): boolean {
    return IMAGE_SIZES.includes(size as typeof IMAGE_SIZES[number]);
}

function clockBase(image: Uint8Array): number {
    return image.length - 8;
}

export function readTimekeeper(image: Uint8Array): string | null {
    if (!isSupportedImageSize(image.length)) return null;
    const base = clockBase(image);
    // Mask the oscillator STOP bit and reserved bits before decoding BCD.
    const registers = [
        image[base + 7], image[base + 6] & 0x1F, image[base + 5] & 0x3F,
        image[base + 3] & 0x3F, image[base + 2] & 0x7F, image[base + 1] & 0x7F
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
    if (!isSupportedImageSize(image.length)) {
        throw new Error('Die NVRAM-Datei muss 2048, 8192 oder 32768 Bytes groß sein.');
    }
    const result = new Uint8Array(image);
    const base = clockBase(result);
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
    result[base] &= 0x3F;
    const year = date.getUTCFullYear() % 100;  // 2000-2069 → 00-69, 1970-1999 → 70-99
    result.set([
        toBcd(second), toBcd(minute), toBcd(hour), date.getUTCDay() + 1,
        toBcd(date.getUTCDate()), toBcd(date.getUTCMonth() + 1), toBcd(year)
    ], base + 1);
    return result;
}

setupNvramEditor({
    patch: image => {
        const currentTime = document.getElementById('currentTimeCheckbox') as HTMLInputElement | null;
        if (currentTime?.checked) {
            const now = new Date();
            const localClock = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
                .toISOString().slice(0, 19);
            return patchTimekeeper(image, localClock);
        }
        return patchTimekeeper(image, getInputValue('timeInput'));
    },
    suffix: '_tk',
    validateSize: isSupportedImageSize,
    sizeError: 'Bitte eine NVRAM-Datei mit 2048, 8192 oder 32768 Bytes auswählen.',
    onLoadStart: () => setInputValue('timeInput', ''),
    populateFields: image => {
        const storedDate = readTimekeeper(image);
        setInputValue('timeInput', storedDate ?? '');
        return storedDate;
    }
});

if (typeof document !== 'undefined') {
    const useDeviceTime = document.querySelector<HTMLInputElement>('#currentTimeCheckbox');
    const timeInput = document.querySelector<HTMLInputElement>('#timeInput');
    if (useDeviceTime && timeInput) {
        const syncClockMode = () => { timeInput.disabled = useDeviceTime.checked; };
        useDeviceTime.addEventListener('change', syncClockMode);
        window.addEventListener('pageshow', syncClockMode);
        syncClockMode();
    }
}
