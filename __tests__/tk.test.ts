import { patchTimekeeper, readTimekeeper } from '../src/tk';

describe('Timekeeper clock editor', () => {
    it('reads the stored clock including seconds and ignores the STOP flag', () => {
        const image = patchTimekeeper(new Uint8Array(0x2000), '2024-02-29T23:58:47');
        image[0x1FF9] |= 0x80;
        expect(readTimekeeper(image)).toBe('2024-02-29T23:58:47');
    });

    it('reads rolled-over year 1998 and displays as 1998', () => {
        // With rollover, BCD "98" should display as 1998 (not 2098)
        const image = patchTimekeeper(new Uint8Array(0x2000), '1998-05-17T10:30:45');
        expect(readTimekeeper(image)).toBe('1998-05-17T10:30:45');
    });

    it('accepts year 1999 which should display as 1999 (not rejected)', () => {
        const image = patchTimekeeper(new Uint8Array(0x2000), '1999-12-31T23:59:00');
        expect(readTimekeeper(image)).toBe('1999-12-31T23:59:00');
    });

    it.each([[0x1FFE, 0x13], [0x1FFD, 0x30], [0x1FFF, 0x2A], [0x1FFB, 0x24], [0x1FFA, 0x60], [0x1FF9, 0x60]])('rejects invalid clock register %i = %i', (offset, value) => {
        const image = patchTimekeeper(new Uint8Array(0x2000), '2024-02-29T23:58:47');
        image[offset] = value;
        expect(readTimekeeper(image)).toBeNull();
    });

    it.each([0x0800, 0x8000])('reads and writes the clock for image size %i', size => {
        const image = patchTimekeeper(new Uint8Array(size), '2024-02-29T23:58:47');
        expect(readTimekeeper(image)).toBe('2024-02-29T23:58:47');
        expect(Array.from(image.slice(size - 8))).toEqual([
            0x00, 0x47, 0x58, 0x23, 0x05, 0x29, 0x02, 0x24
        ]);
    });

    it('writes the BCD clock registers and keeps calibration while clearing latch and stop flags', () => {
        const image = new Uint8Array(0x2000).fill(0xFF);
        const result = patchTimekeeper(image, '2024-02-29T23:58:47');
        expect(Array.from(result.slice(0x1FF8))).toEqual([
            0x3F, 0x47, 0x58, 0x23, 0x05, 0x29, 0x02, 0x24
        ]);
        expect(result.slice(0, 0x1FF8)).toEqual(image.slice(0, 0x1FF8));
        expect(image.every(byte => byte === 0xFF)).toBe(true);
    });

    it.each([0, 0x07FF, 0x0801, 0x0FFF, 0x1000, 0x1FFF, 0x2001, 0x7FFF, 0x8001])('rejects image size %i', size => {
        expect(() => patchTimekeeper(new Uint8Array(size), '2024-02-29T23:58:47')).toThrow('2048, 8192 oder 32768');
    });

    it.each([
        '', 
        '2100-01-01T00:00',  // Year > 2069 is invalid
        '1969-01-01T00:00',  // Year < 1970 is invalid
        '2023-02-29T00:00',  // Invalid date (not a leap year)
        '2024-01-01T24:00',  // Hour > 23
        '2024-01-01T00:60',  // Minute > 59
        '2024-01-01T00:00:60' // Second > 59
    ])('rejects invalid clock %s', value => {
        expect(() => patchTimekeeper(new Uint8Array(0x2000), value)).toThrow();
    });
});
