import { buildV2Eeprom, patchV1Firmware } from '../src/zlk';
import { AT90S1200_BOARD, ATMEGA48_BOARD, eraseChip, flashChip, SerialPortWrapper, validateImageSize } from '../src/stk500utils';

test.each([
    [AT90S1200_BOARD, { Flash: new Uint8Array(1023) }],
    [AT90S1200_BOARD, { Flash: new Uint8Array(1089) }],
    [ATMEGA48_BOARD, { Flash: new Uint8Array(4097) }],
    [ATMEGA48_BOARD, { Flash: new Uint8Array(4096), EEPROM: new Uint8Array(257) }]
])('rejects invalid images for $name before sending the chip erase command', async (board, images) => {
    const wrapper = new SerialPortWrapper(null);
    const write = jest.spyOn(wrapper, 'write');

    await expect(flashChip(wrapper, {}, board, images)).rejects.toThrow('Erlaubt sind');
    expect(write).not.toHaveBeenCalled();
});

test.each([1024, 1088])('accepts AT90S1200 firmware dumps with %i bytes', size => {
    expect(() => validateImageSize(AT90S1200_BOARD, 'Flash', new Uint8Array(size))).not.toThrow();
});

test('eraseChip can erase without any images', async () => {
    const wrapper = new SerialPortWrapper(null);
    const write = jest.spyOn(wrapper, 'write').mockImplementation(async () => {
        wrapper.emit('data', Buffer.from([0x14, 0x00, 0x10]));
    });

    await eraseChip(wrapper);

    expect(write).toHaveBeenCalledWith(Buffer.from([0x56, 0xAC, 0x80, 0x00, 0x00, 0x20]), expect.any(Function));
});

test('flashChip erases, writes and verifies a one-byte ATmega48 image', async () => {
    const wrapper = new SerialPortWrapper(null);
    const board = ATMEGA48_BOARD;
    const firmware = Buffer.from([0x2A]);
    const write = jest.spyOn(wrapper, 'write').mockImplementation(async command => {
        const response = command[0] === 0x75 ? board.signature
            : command[0] === 0x74 ? firmware
                : Buffer.from([0x00]);
        wrapper.emit('data', Buffer.concat([Buffer.from([0x14]), response, Buffer.from([0x10])]));
    });
    const complete = (...args: unknown[]) => (args[args.length - 1] as () => void)();
    const stk = {
        enterProgrammingMode: jest.fn(complete),
        exitProgrammingMode: jest.fn(complete),
        loadAddress: jest.fn(complete),
        loadPage: jest.fn(complete)
    };

    await flashChip(wrapper, stk, board, { Flash: firmware });

    expect(stk.loadPage).toHaveBeenCalledWith(wrapper, firmware, board.timeout, expect.any(Function));
    expect(write.mock.calls.map(([command]) => command[0])).toEqual([0x56, 0x75, 0x74]);
    expect(write.mock.invocationCallOrder[0]).toBeLessThan(stk.loadPage.mock.invocationCallOrder[0]);
    expect(stk.loadPage.mock.invocationCallOrder[0]).toBeLessThan(write.mock.invocationCallOrder[2]);
});

/** Minimal V1 firmware: magic bytes at both ends of a 1 KB image. */
function createV1Firmware(): Uint8Array {
    const firmware = new Uint8Array(1024).fill(0xFF);
    firmware[0] = 0x8C;
    firmware[1] = 0xC0;
    firmware[1022] = 0xA5;
    firmware[1023] = 0xCE;
    return firmware;
}

describe('patchV1Firmware', () => {
    const serial = '123456789';
    const machineBytes = new Uint8Array([0x02, 0x87]); // ADP 1002, PTB "0287"

    test('writes machine code, registration number and date', () => {
        const patched = patchV1Firmware(createV1Firmware(), serial, machineBytes);

        // Machine code (case ID "0287") at offset 534.
        expect(Array.from(patched.slice(534, 538))).toEqual([0x92, 0xE0, 0xA7, 0xE8]);
        // Registration number at offset 556.
        expect(Array.from(patched.slice(556, 566))).toEqual([
            0x91, 0xE0, 0xA3, 0xE2, 0xB5, 0xE4, 0xC7, 0xE6, 0xD9, 0xE8
        ]);
        // Default date 12/85 at offset 566.
        expect(Array.from(patched.slice(566, 570))).toEqual([0xE2, 0xE1, 0xF5, 0xE8]);
    });

    test('keeps size and magic bytes of the base firmware', () => {
        const firmware = createV1Firmware();
        const patched = patchV1Firmware(firmware, serial, machineBytes);

        expect(patched.length).toBe(1024);
        expect([patched[0], patched[1], patched[1022], patched[1023]]).toEqual([0x8C, 0xC0, 0xA5, 0xCE]);
        expect(firmware[534]).toBe(0xFF); // the base firmware is not modified
    });
});

describe('buildV2Eeprom', () => {
    const serial = '123456789';
    const key = 'NEW STAR';

    test('writes serial, date and machine bytes at the expected offsets', () => {
        const eeprom = buildV2Eeprom(serial, key);

        expect(eeprom.length).toBe(256);
        // 5 bytes serial, date 12/85 and the machine bytes of the ADP 1002.
        expect(Array.from(eeprom.slice(0x40, 0x49))).toEqual([
            0x01, 0x23, 0x45, 0x67, 0x89, 0x12, 0x85, 0x02, 0x87
        ]);
        // Serial as ASCII at offset 0x28.
        expect(Array.from(eeprom.slice(0x28, 0x31))).toEqual([
            0x31, 0x32, 0x33, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39
        ]);
    });

    test('leaves the rest of the EEPROM untouched', () => {
        const eeprom = buildV2Eeprom(serial, key);
        expect(eeprom[0x4A]).toBe(0x00); // cleared prefix
        expect(eeprom[0xFF]).toBe(0xFF);
    });

    test('throws for an unknown machine', () => {
        expect(() => buildV2Eeprom(serial, 'GIBTS NICHT')).toThrow('Unbekannter Automat.');
    });
});


test('encodes a selected end month/year in V1 instructions and V2 EEPROM', () => {
    const v1 = patchV1Firmware(createV1Firmware(), '123456789', new Uint8Array([2, 0x87]), '2045-12-31');
    expect(Array.from(v1.slice(566, 570))).toEqual([0xE2, 0xE1, 0xF5, 0xE4]);
    expect(Array.from(buildV2Eeprom('123456789', 'NEW STAR', '2045-12-31').slice(0x45, 0x47))).toEqual([0x12, 0x45]);
    expect(() => buildV2Eeprom('123456789', 'NEW STAR', '')).toThrow();
    expect(() => buildV2Eeprom('123456789', 'NEW STAR', '2032-02-31')).toThrow();
});
